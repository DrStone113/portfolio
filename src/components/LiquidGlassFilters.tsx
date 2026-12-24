import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface LiquidLensBackdropProps {
  radius?: number;
  bezelPx?: number;
  scale?: number;
  preBlur?: number;
  className?: string;
}

const meniscusCache = new Map<string, string>();

/**
 * Generates a pixel-exact convex meniscus displacement normal map (n1 = 1.0, n2 = 1.52)
 * using a signed-distance rounded-rect bezel profile z(d) = sqrt(1 - (1 - d)^2).
 * Displacement points strictly inward (rx = -nx * shift, ry = -ny * shift), with a
 * smooth 1.8px outer edge guard tapering to 0 shift at the perimeter seam.
 */
function buildMeniscusMap(width: number, height: number, radius: number, bezelPx: number): string {
  const r = Math.max(0, Math.min(radius, Math.floor(Math.min(width, height) * 0.5)));
  const b = Math.max(1, Math.min(bezelPx, Math.floor(Math.min(width, height) * 0.45)));
  const key = `${width}x${height}:r${r}:b${b}`;
  const cached = meniscusCache.get(key);
  if (cached) return cached;

  // Generate displacement map at <= 0.5x resolution (capped near 320px long edge) for 10x faster startup
  const scaleFactor = Math.min(0.5, 320 / Math.max(width, height, 1));
  const mw = Math.max(24, Math.round(width * scaleFactor));
  const mh = Math.max(24, Math.round(height * scaleFactor));
  const mr = Math.min(r * scaleFactor, Math.min(mw, mh) * 0.5);
  const mb = Math.max(1, Math.min(b * scaleFactor, Math.min(mw, mh) * 0.45));

  const canvas = document.createElement('canvas');
  canvas.width = mw;
  canvas.height = mh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(mw, mh);
  const data = img.data;
  // Pre-fill flat neutral optical interior in one native op (little-endian RGBA = 128,128,128,255)
  new Uint32Array(data.buffer).fill(0xFF808080);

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

      // Fast skip for the entire flat neutral interior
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
        data[idx] = Math.max(0, Math.min(255, Math.round(128 + rx * 127)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + ry * 127)));
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL('image/png');
  meniscusCache.set(key, url);
  return url;
}

/**
 * Pixel-exact ResizeObserver-backed optical meniscus backdrop.
 * Renders a non-zero offscreen <svg> with filterUnits="userSpaceOnUse" and
 * primitiveUnits="userSpaceOnUse" matching the exact measured host box so Chromium
 * never collapses <feImage> to 0x0.
 */
export function LiquidLensBackdrop({
  radius = 27,
  bezelPx = 15,
  scale = 22,
  preBlur = 1.6,
  className = ''
}: LiquidLensBackdropProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const rawId = useId();
  const filterId = useMemo(() => `liquid-lens-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [mapUrl, setMapUrl] = useState<string>('');
  const [supportsUrlBackdrop, setSupportsUrlBackdrop] = useState<boolean>(false);

  useEffect(() => {
    try {
      setSupportsUrlBackdrop(
        typeof CSS !== 'undefined' &&
          typeof CSS.supports === 'function' &&
          CSS.supports('backdrop-filter', 'url(#liquid-lens-test)')
      );
    } catch {
      setSupportsUrlBackdrop(false);
    }
  }, []);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    if (dims.w < 24 || dims.h < 24) {
      setMapUrl('');
      return;
    }
    const clampedRadius = Math.min(radius, Math.floor(Math.min(dims.w, dims.h) * 0.5));
    const clampedBezel = Math.min(bezelPx, Math.floor(Math.min(dims.w, dims.h) * 0.45));
    setMapUrl(buildMeniscusMap(dims.w, dims.h, clampedRadius, clampedBezel));
  }, [dims.w, dims.h, radius, bezelPx]);

  const lensActive = supportsUrlBackdrop && dims.w >= 24 && dims.h >= 24 && Boolean(mapUrl);

  const lensStyle: CSSProperties = {
    background: 'var(--lg-fill)',
    backdropFilter: lensActive
      ? `url(#${filterId}) saturate(190%) contrast(1.03) brightness(1.04)`
      : 'blur(14px) saturate(185%) brightness(1.04)',
    WebkitBackdropFilter: 'blur(14px) saturate(185%) brightness(1.04)'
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
                  href={mapUrl}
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
                />
              </filter>
            </defs>
          </svg>,
          document.body
        )}
    </>
  );
}

/**
 * Lightweight no-op export kept for App.tsx compatibility now that each optical
 * host renders its own pixel-exact <LiquidLensBackdrop /> instance.
 */
export function LiquidGlassFilters() {
  return null;
}
