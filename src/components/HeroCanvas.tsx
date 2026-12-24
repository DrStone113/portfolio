import { useEffect, useRef } from 'react';
import { useMotion } from '../lib/motion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  tint: 'ice' | 'pearl';
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, paused, theme } = useMotion();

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
    let particles: Particle[] = [];

    const seedParticles = () => {
      const count = Math.max(26, Math.min(54, Math.floor((width * height) / 26000)));
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.06 - Math.random() * 0.16,
        r: i % 5 === 0 ? 3.2 + Math.random() * 2.2 : 1.1 + Math.random() * 1.4,
        alpha: i % 5 === 0 ? 0.16 + Math.random() * 0.14 : 0.18 + Math.random() * 0.26,
        tint: i % 2 === 0 ? 'ice' : 'pearl'
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
      drawFrame();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = theme === 'light';
      const isStatic = reducedMotion || paused;

      // Soft optical halo around cursor
      if (!isStatic && pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240);
        if (isLight) {
          halo.addColorStop(0, 'rgba(0, 113, 227, 0.12)');
          halo.addColorStop(0.5, 'rgba(100, 210, 255, 0.06)');
          halo.addColorStop(1, 'rgba(0, 113, 227, 0)');
        } else {
          halo.addColorStop(0, 'rgba(100, 210, 255, 0.14)');
          halo.addColorStop(0.5, 'rgba(10, 132, 255, 0.06)');
          halo.addColorStop(1, 'rgba(10, 132, 255, 0)');
        }
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      for (const p of particles) {
        if (!isStatic) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              const force = (1 - dist / 160) * 0.45;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }
        }

        const rgb = isLight
          ? p.tint === 'ice'
            ? '0, 113, 227'
            : '100, 116, 139'
          : p.tint === 'ice'
            ? '100, 210, 255'
            : '245, 247, 250';

        const alpha = isLight ? p.alpha * 0.65 : p.alpha;
        if (p.r > 2.6) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.8);
          g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = () => {
      if (!visible || reducedMotion || paused) {
        raf = 0;
        return;
      }
      drawFrame();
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
  }, [reducedMotion, paused, theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
