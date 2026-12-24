import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import { portfolio } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';
import { HeroCanvas } from './HeroCanvas';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hookRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, paused, isPreloaderDone, scrollTo } = useMotion();

  useEffect(() => {
    if (!isPreloaderDone || !headingRef.current || !sectionRef.current) return;

    if (reducedMotion || paused) {
      gsap.set([pillRef.current, headingRef.current, hookRef.current, actionsRef.current, footerRef.current], {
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

        // Give masked line wrappers generous descender clearance for "g" and "y"
        split.lines.forEach((line) => {
          const maskEl = line.parentElement;
          if (maskEl && maskEl !== headingRef.current) {
            maskEl.style.paddingBottom = '0.18em';
            maskEl.style.marginBottom = '-0.18em';
          }
        });

        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        tl.from(pillRef.current, { opacity: 0, y: 12, duration: 0.55 })
          .from(split.lines, { yPercent: 108, duration: 0.9, stagger: 0.09 }, '-=0.32')
          .from(hookRef.current, { opacity: 0, y: 16, duration: 0.65 }, '-=0.45')
          .from(actionsRef.current, { opacity: 0, y: 14, duration: 0.58 }, '-=0.42')
          .from(footerRef.current, { opacity: 0, y: 10, duration: 0.5 }, '-=0.28');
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
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-32 pb-12 md:pt-40 md:pb-14"
    >
      <HeroCanvas />

      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1200px] flex-col items-center px-5 text-center md:px-10">
        {/* Floating Glass Status Pill */}
        <div
          ref={pillRef}
          className="liquid-glass inline-flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium text-[var(--ink)]"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_12px_rgba(10,132,255,0.8)]" />
          <span>{portfolio.profile.role}</span>
          <span className="hidden text-[var(--muted)] sm:inline">&middot;</span>
          <span className="hidden tabular-nums text-[var(--secondary)] sm:inline">
            GPA {portfolio.profile.gpa}
          </span>
        </div>

        {/* Monumental Title Case Apple Heading */}
        <h1
          ref={headingRef}
          className="font-display mt-8 text-[clamp(3rem,8.4vw,7.4rem)] font-semibold leading-[1.08] tracking-[-0.042em]"
        >
          <span className="hero-metallic block pb-[0.14em] -mb-[0.14em]">{portfolio.profile.firstLine}</span>
          <span className="hero-metallic block pb-[0.14em] -mb-[0.14em]">{portfolio.profile.secondLine}</span>
        </h1>

        <p
          ref={hookRef}
          className="mt-7 max-w-2xl text-[17px] leading-[1.6] font-normal text-[var(--secondary)] md:text-[19px]"
        >
          {portfolio.profile.heroHook}
        </p>

        <div ref={actionsRef} className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#work', { offset: -84 });
            }}
            className="liquid-cta inline-flex h-12 items-center gap-2 rounded-full px-7 text-[15px] font-medium"
          >
            <span>View Selected Work</span>
            <ArrowDown className="h-4 w-4" />
          </a>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#contact', { offset: -84 });
            }}
            className="liquid-glass inline-flex h-12 items-center gap-2 rounded-full px-7 text-[15px] font-medium text-[var(--ink)] hover:scale-[1.02]"
          >
            <span>Get in Touch</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Bottom Floating Metadata Rail */}
      <div
        ref={footerRef}
        className="relative z-10 mx-auto mt-10 flex w-full max-w-[1200px] flex-wrap items-center justify-center gap-3 px-5 md:justify-between md:px-10"
      >
        <div className="liquid-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium text-[var(--secondary)]">
          <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>
            {portfolio.profile.university} &middot; {portfolio.profile.location}
          </span>
        </div>

        <button
          type="button"
          onClick={() => scrollTo('#about', { offset: -84 })}
          className="liquid-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-soft)]" />
        </button>
      </div>
    </section>
  );
}
