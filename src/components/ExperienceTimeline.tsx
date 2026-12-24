import { useEffect, useRef, type PointerEvent } from 'react';
import { portfolio } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';

function updateSpotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}

export function ExperienceTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, paused, theme } = useMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const trackWrap = trackWrapRef.current;
    const lineFill = lineFillRef.current;
    if (!section || !trackWrap || !lineFill) return;

    if (reducedMotion || paused) {
      gsap.set(lineFill, { scaleY: 1 });
      const items = section.querySelectorAll<HTMLElement>('[data-timeline-item]');
      const dots = section.querySelectorAll<HTMLElement>('[data-timeline-dot]');
      items.forEach((el) => gsap.set(el, { opacity: 1, x: 0 }));
      dots.forEach((el) => {
        el.dataset.active = 'true';
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: trackWrap,
            start: 'top 76%',
            end: 'bottom 62%',
            scrub: 0.8
          }
        }
      );

      const items = section.querySelectorAll<HTMLElement>('[data-timeline-item]');
      items.forEach((item) => {
        const dot = item.querySelector<HTMLElement>('[data-timeline-dot]');
        gsap.fromTo(
          item,
          { opacity: 0.44, x: 14 },
          {
            opacity: 1,
            x: 0,
            duration: 0.56,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 80%',
              end: 'top 44%',
              toggleActions: 'play none none reverse',
              onEnter: () => {
                if (dot) dot.dataset.active = 'true';
              },
              onLeaveBack: () => {
                if (dot) dot.dataset.active = 'false';
              }
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, paused]);

  const timeline = portfolio.timeline;
  const filamentGradient =
    theme === 'light'
      ? 'linear-gradient(180deg, #0E1015 0%, rgba(14, 16, 21, 0.28) 100%)'
      : 'linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(220, 235, 255, 0.38) 100%)';

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative pt-24 md:pt-32 lg:pt-36 pb-28 md:pb-36 lg:pb-40"
      aria-labelledby="timeline-heading"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky left header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <h2
              id="timeline-heading"
              className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold tracking-[-0.036em] leading-[1.06] text-[var(--ink)] mb-4"
            >
              Academic Background
            </h2>
            <p className="text-sm leading-relaxed text-[var(--secondary)] max-w-[36ch]">
              Undergraduate studies, scientific research, and thesis work at Can Tho University.
            </p>
          </div>

          {/* Scroll-Drawn Silver-White Optical Glass Filament */}
          <div ref={trackWrapRef} className="lg:col-span-8 relative pl-9 sm:pl-12">
            {/* Subtle background rail */}
            <div
              className="absolute left-[9px] sm:left-[11px] top-3 bottom-3 w-[1.5px] rounded-full bg-[var(--hairline)]"
              aria-hidden="true"
            />
            {/* Animated precision optical filament */}
            <div
              ref={lineFillRef}
              className="absolute left-[9px] sm:left-[11px] top-3 bottom-3 w-[2px] rounded-full origin-top"
              style={{
                background: filamentGradient,
                boxShadow: theme === 'light' ? 'none' : '0 0 12px rgba(255, 255, 255, 0.24)',
                transform: reducedMotion || paused ? 'scaleY(1)' : 'scaleY(0)'
              }}
              aria-hidden="true"
            />

            <ol className="flex flex-col gap-6 sm:gap-8">
              {timeline.map((entry) => (
                <li
                  key={entry.id}
                  data-timeline-item
                  className="relative"
                >
                  {/* Circular 4mm double-bevel colorless Liquid Glass node */}
                  <span
                    data-timeline-dot
                    data-active={reducedMotion || paused ? 'true' : 'false'}
                    aria-hidden="true"
                    className={`liquid-glass absolute -left-9 sm:-left-12 top-7 w-[20px] h-[20px] sm:w-[24px] sm:h-[24px] rounded-full flex items-center justify-center transition-all duration-300 ${
                      theme === 'light'
                        ? 'data-[active=true]:shadow-[0_4px_14px_rgba(14,16,21,0.18)]'
                        : 'data-[active=true]:shadow-[0_0_16px_rgba(255,255,255,0.32)]'
                    }`}
                  >
                    <span className="relative z-[1] w-[6px] h-[6px] sm:w-[7px] sm:h-[7px] rounded-full bg-[var(--muted)]/45 transition-colors duration-300 [[data-active=true]_&]:bg-[var(--ink)]" />
                  </span>

                  <div
                    onPointerMove={updateSpotlight}
                    className="glass-surface bento-spotlight rounded-[24px] p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-medium tabular-nums text-[var(--muted)]">
                        {entry.period}
                      </span>
                      <span className="glass-chip rounded-full px-3 py-1 text-[11px] font-medium">
                        {entry.type}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.026em] text-[var(--ink)] mb-1">
                      {entry.title}
                    </h3>

                    <p className="text-xs font-medium text-[var(--muted)] mb-4">
                      {entry.organization}
                    </p>

                    <p className="text-sm leading-relaxed text-[var(--secondary)] mb-5 max-w-[65ch]">
                      {entry.description}
                    </p>

                    <ul className="pt-4 border-t border-[var(--hairline)] flex flex-col gap-2">
                      {entry.highlights.map((item) => (
                        <li
                          key={item}
                          className="text-xs sm:text-[13px] font-medium text-[var(--ink)]/90 flex items-start gap-2.5"
                        >
                          <span
                            className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--secondary)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ExperienceTimeline;
