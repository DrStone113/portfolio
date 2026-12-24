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
        duration: 0.72,
        ease: 'power2.out',
        onUpdate: () => {
          setCount(Math.min(100, Math.round(proxy.val)));
        }
      });
      tl.to(
        rootRef.current,
        {
          yPercent: -100,
          duration: 0.52,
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
      className="fixed inset-0 z-[9995] flex flex-col justify-between bg-[#09090B] px-6 py-8 md:px-12 md:py-10"
    >
      <div className="flex items-center justify-between font-mono-tech text-xs tracking-[0.14em] text-[#71717A] uppercase">
        <span>Thach Nguyen Khang</span>
        <span>Portfolio &middot; 2026</span>
      </div>

      <div className="flex items-end justify-between border-t border-white/[0.08] pt-6">
        <span className="font-mono-tech text-xs tracking-[0.12em] text-[#71717A] uppercase">
          Initializing System
        </span>
        <span className="font-mono-tech text-5xl font-medium tracking-tight text-[#D9FF00] md:text-7xl">
          {String(count).padStart(2, '0')}%
        </span>
      </div>
    </div>
  );
}
