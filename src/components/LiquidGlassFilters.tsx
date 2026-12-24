import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface LiquidLensBackdropProps {
  radius?: number;
  bezelPx?: number;
  scale?: number;
  preBlur?: number;
  className?: string;
}

interface LensMapPair {
  dispUrl: string;
  specUrl: string;
}

const meniscusCache = new Map<string, LensMapPair>();

/**
 * Generates pixel-exact convex borosilicate meniscus displacement + specular rim maps
 * (n1 = 1.0, n2 = 1.52) at <= 0.5x internal resolution with fast flat-interior skip.
 * - dispUrl: inward Snell's-law refraction vector with 1.8px smooth perimeter guard
 * - specUrl: key-light Phong specular + opposite TIR bounce + grazing Fresnel silver rim
 */
function buildMeniscusMaps(width: number, height: number, radius: number, bezelPx: number): LensMapPair {
  const r = Math.max(0, Math.min(radius, Math.floor(Math.min(width, height) * 0.5)));
  const b = Math.max(1, Math.min(bezelPx, Math.floor(Math.min(width, height) * 0.45)));
  const key = `${width}x${height}:r${r}:b${b}`;
  const cached = meniscusCache.get(key);
  if (cached) return cached;

  const scaleFactor = Math.min(0.5, 320 / Math.max(width, height, 1));
  const mw = Math.max(24, Math.round(width * scaleFactor));
  const mh = Math.max(24, Math.round(height * scaleFactor));
  const mr = Math.min(r * scaleFactor, Math.min(mw, mh) * 0.5);
  const mb = Math.max(1, Math.min(b * scaleFactor, Math.min(mw, mh) * 0.45));

  const dispCanvas = document.createElement('canvas');
  dispCanvas.width = mw;
  dispCanvas.height = mh;
  const dCtx = dispCanvas.getContext('2d');

  const specCanvas = document.createElement('canvas');
  specCanvas.width = mw;
  specCanvas.height = mh;
  const sCtx = specCanvas.getContext('2d');

  if (!dCtx || !sCtx) return { dispUrl: '', specUrl: '' };

  const dispImg = dCtx.createImageData(mw, mh);
  const specImg = sCtx.createImageData(mw, mh);
  const dData = dispImg.data;
  const sData = specImg.data;

  // Fast fill: neutral interior (RGBA = 128,128,128,255) for displacement, transparent for specular
  new Uint32Array(dData.buffer).fill(0xFF808080);

  const halfW = mw * 0.5;
  const halfH = mh * 0.5;
  const innerW = Math.max(0, halfW - mr);
  const innerH = Math.max(0, halfH - mr);
  const eta = 1.0 / 1.52;
  const edgeGuardSpan = Math.max(1, 1.8 * scaleFactor);

  for (let y = 0; y < mh; y += 1) {
    const py = y + 0.5 - halfH;
    const qy = Math.abs(py) - innerH;
    for (let x = 0; x < mw; x += 1) {
      const px = x + 0.5 - halfW;
      const qx = Math.abs(px) - innerW;

      // Fast skip for the flat distortion-free optical interior
      if (qx < -mb && qy < -mb) continue;

      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outside = Math.hypot(ox, oy);
      const inside = Math.min(Math.max(qx, qy), 0);
      const sd = outside + inside - mr; // negative inside shape
      const distFromEdge = Math.max(0, -sd);

      if (distFromEdge > 0 && distFromEdge < mb) {
        let nx = 0;
        let ny = 0;
        if (outside > 0.001) {
          nx = (ox / outside) * Math.sign(px);
          ny = (oy / outside) * Math.sign(py);
        } else if (qx > qy) {
          nx = Math.sign(px);
        } else {
          ny = Math.sign(py);
        }

        const d = Math.min(1, distFromEdge / mb);
        const u = 1 - d;
        const z = Math.sqrt(Math.max(0.0001, 1 - u * u));
        const rawSlope = u / z;
        const smoothFalloff = u * u * u * (u * (u * 6 - 15) + 10);
        const slope = Math.min(1.5, rawSlope * 0.42 + smoothFalloff * 0.58);

        const sinTheta = slope / Math.sqrt(1 + slope * slope);
        const refracted = Math.asin(Math.min(0.99, eta * sinTheta));
        const edgeGuard = Math.min(1, distFromEdge / edgeGuardSpan);
        const shift = Math.min(0.92, Math.sin(Math.atan(slope) - refracted) * 2.15) * edgeGuard;

        const rx = -nx * shift;
        const ry = -ny * shift;
        const idx = (y * mw + x) * 4;
        dData[idx] = Math.max(0, Math.min(255, Math.round(128 + rx * 127)));
        dData[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + ry * 127)));

        // Physical specular meniscus rim: key light + opposite TIR bounce + grazing Fresnel
        const keySpec = Math.pow(Math.max(0, -nx * 0.62 - ny * 0.78), 4.0);
        const tirBounce = Math.pow(Math.max(0, nx * 0.62 + ny * 0.78), 5.0) * 0.55;
        const grazing = Math.pow(1 - z, 3.0) * 0.32;
        const specAlpha = Math.min(1, (keySpec * 0.42 + tirBounce * 0.34 + grazing * 0.55) * edgeGuard);

        sData[idx] = 245;
        sData[idx + 1] = 248;
        sData[idx + 2] = 255;
        sData[idx + 3] = Math.round(specAlpha * 255);
      }
    }
  }

  dCtx.putImageData(dispImg, 0, 0);
  sCtx.putImageData(specImg, 0, 0);

  const pair: LensMapPair = {
    dispUrl: dispCanvas.toDataURL('image/png'),
    specUrl: specCanvas.toDataURL('image/png')
  };
  meniscusCache.set(key, pair);
  return pair;
}

function detectBlinkSvgBackdrop(): boolean {
  if (typeof navigator === 'undefined' || typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // iOS 18 Safari falsely reports CSS.supports('backdrop-filter', 'url(#...)') and drops the blur entirely
  const isBlink = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) && !isIOS;
  if (!isBlink) return false;
  try {
    return CSS.supports('backdrop-filter', 'url(#liquid-lens-test)');
  } catch {
    return false;
  }
}

const FALLBACK_BLUR = 'blur(18px) saturate(180%) brightness(1.06) contrast(1.04)';

/**
 * Pixel-exact ResizeObserver-backed borosilicate optical meniscus backdrop.
 * Uses strict Blink detection so iOS Safari / macOS Safari / Firefox receive
 * clean frosted blur instead of dropping backdrop-filter.
 */
export function LiquidLensBackdrop({
  radius = 27,
  bezelPx = 15,
  scale = 22,
  preBlur = 1.4,
  className = ''
}: LiquidLensBackdropProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const rawId = useId();
  const filterId = useMemo(() => `liquid-lens-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [maps, setMaps] = useState<LensMapPair>({ dispUrl: '', specUrl: '' });
  const [isBlinkSupported] = useState<boolean>(detectBlinkSvgBackdrop);

  useEffect(() => {
    if (!isBlinkSupported) return;
    const el = hostRef.current;
    if (!el) return;

    let raf = 0;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        setDims((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };

    measure();
    const ro = new ResizeObserver(() => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(measure);
    });
    ro.observe(el);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isBlinkSupported]);

  useEffect(() => {
    if (!isBlinkSupported || dims.w < 24 || dims.h < 24) {
      setMaps({ dispUrl: '', specUrl: '' });
      return;
    }
    const clampedRadius = Math.min(radius, Math.floor(Math.min(dims.w, dims.h) * 0.5));
    const clampedBezel = Math.min(bezelPx, Math.floor(Math.min(dims.w, dims.h) * 0.45));
    setMaps(buildMeniscusMaps(dims.w, dims.h, clampedRadius, clampedBezel));
  }, [isBlinkSupported, dims.w, dims.h, radius, bezelPx]);

  const lensActive = isBlinkSupported && dims.w >= 24 && dims.h >= 24 && Boolean(maps.dispUrl);

  const lensStyle: CSSProperties = {
    background: 'var(--lg-fill)',
    backdropFilter: lensActive
      ? `url(#${filterId}) saturate(165%) brightness(1.04) contrast(1.03)`
      : FALLBACK_BLUR,
    WebkitBackdropFilter: FALLBACK_BLUR
  };

  return (
    <>
      <span
        ref={hostRef}
        aria-hidden="true"
        className={`liquid-lens-backdrop pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] ${className}`}
        style={lensStyle}
      />
      {lensActive &&
        typeof document !== 'undefined' &&
        createPortal(
          <svg
            aria-hidden="true"
            width={dims.w}
            height={dims.h}
            viewBox={`0 0 ${dims.w} ${dims.h}`}
            style={{
              position: 'fixed',
              top: -9999,
              left: -9999,
              width: `${dims.w}px`,
              height: `${dims.h}px`,
              pointerEvents: 'none',
              opacity: 0
            }}
          >
            <defs>
              <filter
                id={filterId}
                filterUnits="userSpaceOnUse"
                primitiveUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={dims.w}
                height={dims.h}
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={preBlur}
                  edgeMode="duplicate"
                  result="preblur"
                />
                <feImage
                  href={maps.dispUrl}
                  x="0"
                  y="0"
                  width={dims.w}
                  height={dims.h}
                  preserveAspectRatio="none"
                  result="lensMap"
                />
                <feDisplacementMap
                  in="preblur"
                  in2="lensMap"
                  scale={scale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="refracted"
                />
                <feImage
                  href={maps.specUrl}
                  x="0"
                  y="0"
                  width={dims.w}
                  height={dims.h}
                  preserveAspectRatio="none"
                  result="specMap"
                />
                <feBlend in="refracted" in2="specMap" mode="screen" />
              </filter>
            </defs>
          </svg>,
          document.body
        )}
    </>
  );
}

/**
 * Lightweight no-op kept for App.tsx compatibility; each optical host mounts
 * its own pixel-exact <LiquidLensBackdrop /> instance.
 */
export function LiquidGlassFilters() {
  return null;
}
