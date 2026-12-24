import { useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { portfolio } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';
import { HeroCanvas } from './HeroCanvas';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, paused, isPreloaderDone, scrollTo } = useMotion();

  useEffect(() => {
    if (!isPreloaderDone || !headingRef.current || !sectionRef.current) return;

    if (reducedMotion || paused) {
      gsap.set([headingRef.current, metaRef.current, hookRef.current, actionsRef.current, cueRef.current], {
        clearProps: 'all',
        opacity: 1
      });
      return;
    }

    let split: SplitText | null = null;
    let ctx: gsap.Context | null = null;
    let cancelled = false;

    const run = async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      if (cancelled || !headingRef.current || !sectionRef.current) return;

      ctx = gsap.context(() => {
        split = new SplitText(headingRef.current!, {
          type: 'lines',
          mask: 'lines'
        });

        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        tl.from(split.lines, {
          yPercent: 110,
          duration: 0.92,
          stagger: 0.1
        })
          .from(
            metaRef.current,
            { opacity: 0, y: 14, duration: 0.6 },
            '-=0.55'
          )
          .from(
            hookRef.current,
            { opacity: 0, y: 18, duration: 0.68 },
            '-=0.45'
          )
          .from(
            actionsRef.current,
            { opacity: 0, y: 16, duration: 0.62 },
            '-=0.42'
          )
          .from(
            cueRef.current,
            { opacity: 0, y: 10, duration: 0.5 },
            '-=0.3'
          );
      }, sectionRef);
    };

    run();

    return () => {
      cancelled = true;
      split?.revert();
      ctx?.revert();
    };
  }, [isPreloaderDone, reducedMotion, paused]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-white/[0.08] bg-[#09090B] pt-28 pb-10 md:pt-36 md:pb-12"
    >
      <HeroCanvas />

      {/* Top metadata rail */}
      <div
        ref={metaRef}
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 font-mono-tech text-[11px] tracking-[0.12em] text-[#A1A1AA] uppercase md:px-10"
      >
        <span>{portfolio.profile.role}</span>
        <span>
          {portfolio.profile.university} &middot; GPA {portfolio.profile.gpa}
        </span>
      </div>

      {/* Main oversized Swiss headline */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
        <h1
          ref={headingRef}
          className="font-display text-[clamp(2.85rem,10.2vw,9.2rem)] font-bold leading-[0.88] tracking-[-0.045em] text-[#F4F4F5] uppercase"
        >
          <span className="block">{portfolio.profile.firstLine}</span>
          <span className="block text-[#D9FF00]">{portfolio.profile.secondLine}</span>
        </h1>

        <div className="mt-10 grid grid-cols-1 items-end gap-8 border-t border-white/[0.08] pt-8 lg:grid-cols-12">
          <p ref={hookRef} className="max-w-2xl text-base leading-relaxed text-[#A1A1AA] md:text-lg lg:col-span-7">
            {portfolio.profile.heroHook}
          </p>

          <div ref={actionsRef} className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#work', { offset: -64 });
              }}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#D9FF00] px-6 font-mono-tech text-xs font-semibold tracking-[0.08em] text-[#09090B] uppercase transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>View Selected Work</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#contact', { offset: -64 });
              }}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/[0.16] bg-[#111113]/80 px-6 font-mono-tech text-xs font-medium tracking-[0.08em] text-[#F4F4F5] uppercase transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00]"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom cue rail */}
      <div
        ref={cueRef}
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 font-mono-tech text-[11px] tracking-[0.12em] text-[#71717A] uppercase md:px-10"
      >
        <span>
          {portfolio.profile.location} &middot; {portfolio.profile.tzLabel}
        </span>
        <span className="inline-flex items-center gap-2 text-[#A1A1AA]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D9FF00]" />
          <span>Scroll to explore</span>
        </span>
      </div>
    </section>
  );
}
