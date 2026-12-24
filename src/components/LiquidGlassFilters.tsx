import { useEffect, useState } from 'react';

/**
 * Generates a neutral-center rounded-pill normal map PNG for subtle SVG edge refraction
 * inside `.liquid-glass-refract::before` (keeping text razor sharp in the interior).
 */
export function LiquidGlassFilters() {
  const [mapUrl, setMapUrl] = useState<string>('');

  useEffect(() => {
    const w = 256;
    const h = 64;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(w, h);
    const data = img.data;
    const rx = w * 0.5;
    const ry = h * 0.5;
    const bevelX = 24;
    const bevelY = 12;

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const dx = x - rx;
        const dy = y - ry;

        // Pill signed-distance approximation: straight middle with rounded ends
        const halfStraight = Math.max(0, rx - ry);
        const clampedX = Math.max(-halfStraight, Math.min(halfStraight, dx));
        const ex = dx - clampedX;
        const distFromCenter = Math.hypot(ex, dy);
        const distFromEdge = ry - distFromCenter;

        let nx = 0;
        let ny = 0;

        if (Math.abs(dx) <= halfStraight) {
          // Top / bottom curved glass lip
          if (y < bevelY) {
            const t = 1 - y / bevelY;
            ny = -(t * t);
          } else if (y > h - 1 - bevelY) {
            const t = 1 - (h - 1 - y) / bevelY;
            ny = t * t;
          }
        } else if (distFromEdge < bevelX && distFromCenter > 0.001) {
          // Rounded end caps
          const t = Math.max(0, Math.min(1, 1 - distFromEdge / bevelX));
          const mag = t * t;
          nx = (ex / distFromCenter) * mag;
          ny = (dy / distFromCenter) * mag;
        }

        const idx = (y * w + x) * 4;
        data[idx] = Math.round(128 + nx * 96);
        data[idx + 1] = Math.round(128 + ny * 96);
        data[idx + 2] = 255;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    setMapUrl(canvas.toDataURL('image/png'));
  }, []);

  if (!mapUrl) return null;

  return (
    <svg aria-hidden="true" className="pointer-events-none fixed h-0 w-0 overflow-hidden">
      <defs>
        <filter
          id="liquid-pill-refraction"
          x="-4%"
          y="-10%"
          width="108%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={mapUrl}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="refractMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="refractMap"
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
