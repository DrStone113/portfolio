import { useEffect, useRef } from 'react';
import { useMotion } from '../lib/motion';

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, paused } = useMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, active: false };
    const SPACING = 36;
    const RADIUS = 190;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStaticOrFrame(0);
    };

    const drawStaticOrFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      const isStatic = reducedMotion || paused;

      // Subtle atmospheric pointer glow
      if (!isStatic && pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, RADIUS * 1.15);
        glow.addColorStop(0, 'rgba(217, 255, 0, 0.09)');
        glow.addColorStop(0.5, 'rgba(217, 255, 0, 0.025)');
        glow.addColorStop(1, 'rgba(217, 255, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      const offsetX = (width - (cols - 1) * SPACING) / 2;
      const offsetY = (height - (rows - 1) * SPACING) / 2;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const baseX = offsetX + c * SPACING;
          const baseY = offsetY + r * SPACING;

          let drawX = baseX;
          let drawY = baseY;
          let size = 1.25;
          let alpha = 0.14;
          let limeMix = 0;

          if (!isStatic) {
            const wave = Math.sin(timeSec * 0.9 + c * 0.25 + r * 0.22) * 0.5 + 0.5;
            alpha = 0.10 + wave * 0.06;

            if (pointer.active) {
              const dx = baseX - pointer.x;
              const dy = baseY - pointer.y;
              const dist = Math.hypot(dx, dy);
              if (dist < RADIUS) {
                const t = 1 - dist / RADIUS;
                const eased = t * t;
                const push = eased * 7;
                if (dist > 0.01) {
                  drawX += (dx / dist) * push;
                  drawY += (dy / dist) * push;
                }
                size = 1.25 + eased * 1.9;
                alpha = Math.min(0.95, 0.16 + eased * 0.78);
                limeMix = eased;
              }
            }
          }

          if (limeMix > 0.08) {
            ctx.fillStyle = `rgba(217, 255, 0, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(244, 244, 245, ${alpha.toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.arc(drawX, drawY, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = (ts: number) => {
      if (!visible || reducedMotion || paused) {
        raf = 0;
        return;
      }
      drawStaticOrFrame(ts * 0.001);
      raf = window.requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !reducedMotion && !paused && !raf) {
          raf = window.requestAnimationFrame(loop);
        }
      },
      { threshold: 0.02 }
    );
    obs.observe(canvas);

    if (!reducedMotion && !paused) {
      raf = window.requestAnimationFrame(loop);
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [reducedMotion, paused]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
