import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/motion';

export interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      finish();
      return;
    }

    const proxy = { val: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(proxy, {
        val: 100,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          setCount(Math.min(100, Math.round(proxy.val)));
        }
      });
      tl.to(
        rootRef.current,
        {
          yPercent: -100,
          opacity: 0.85,
          duration: 0.5,
          ease: 'power4.inOut'
        },
        '+=0.08'
      );
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [onComplete]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9995] flex flex-col justify-between bg-[var(--bg)]/95 px-6 py-8 backdrop-blur-2xl md:px-12 md:py-10"
    >
      <div className="flex items-center justify-between text-sm font-medium text-[var(--secondary)]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_16px_rgba(10,132,255,0.65)]" />
          <span>Thach Nguyen Khang</span>
        </span>
        <span className="tabular-nums text-[var(--muted)]">Portfolio 2026</span>
      </div>

      <div className="flex flex-col items-start gap-5 border-t border-[var(--hairline)] pt-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-[var(--secondary)]">Preparing workspace</span>
          <div className="h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] to-[#64D2FF] transition-all duration-100"
              style={{ width: `${count}%` }}
            />
          </div>
        </div>
        <span className="font-display tabular-nums text-5xl font-semibold tracking-tight text-[var(--ink)] md:text-7xl">
          {String(count).padStart(2, '0')}%
        </span>
      </div>
    </div>
  );
}
