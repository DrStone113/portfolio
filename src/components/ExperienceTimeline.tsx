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
  const { reducedMotion, paused } = useMotion();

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
            start: 'top 74%',
            end: 'bottom 60%',
            scrub: 0.8
          }
        }
      );

      const items = section.querySelectorAll<HTMLElement>('[data-timeline-item]');
      items.forEach((item) => {
        const dot = item.querySelector<HTMLElement>('[data-timeline-dot]');
        gsap.fromTo(
          item,
          { opacity: 0.42, x: 14 },
          {
            opacity: 1,
            x: 0,
            duration: 0.58,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 78%',
              end: 'top 42%',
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

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative pt-24 md:pt-32 lg:pt-36 pb-32 md:pb-44 lg:pb-48"
      aria-labelledby="timeline-heading"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky left header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-chip text-xs font-medium mb-5">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]"
                aria-hidden="true"
              />
              <span className="text-[var(--secondary)]">Experience & Research</span>
            </div>
            <h2
              id="timeline-heading"
              className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold tracking-[-0.036em] leading-[1.06] text-[var(--ink)] mb-4"
            >
              Track Record
            </h2>
            <p className="text-sm leading-relaxed text-[var(--secondary)] max-w-[36ch]">
              Progression across undergraduate computer science, multi-stack web shipping, scientific research, native Windows tooling, and graduation thesis defense.
            </p>
          </div>

          {/* Scroll-Drawn Blue -> Cyan Vertical Timeline */}
          <div ref={trackWrapRef} className="lg:col-span-8 relative pl-9 sm:pl-12">
            {/* Soft background rail */}
            <div
              className="absolute left-[9px] sm:left-[11px] top-3 bottom-3 w-[2px] rounded-full bg-[var(--hairline)]"
              aria-hidden="true"
            />
            {/* Animated Apple Blue -> Ice Cyan beam */}
            <div
              ref={lineFillRef}
              className="absolute left-[9px] sm:left-[11px] top-3 bottom-3 w-[2px] rounded-full origin-top shadow-[0_0_12px_rgba(10,132,255,0.45)]"
              style={{
                background: 'linear-gradient(180deg, var(--accent) 0%, var(--accent-soft) 100%)',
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
                  {/* Circular frosted glass node on rail */}
                  <span
                    data-timeline-dot
                    data-active={reducedMotion || paused ? 'true' : 'false'}
                    aria-hidden="true"
                    className="liquid-glass absolute -left-9 sm:-left-12 top-7 w-[20px] h-[20px] sm:w-[24px] sm:h-[24px] rounded-full flex items-center justify-center transition-all duration-300 data-[active=true]:border-[var(--accent)] data-[active=true]:shadow-[0_0_16px_rgba(10,132,255,0.55)]"
                  >
                    <span className="w-[7px] h-[7px] sm:w-[8px] sm:h-[8px] rounded-full bg-[var(--muted)]/50 transition-colors duration-300 [[data-active=true]_&]:bg-[var(--accent)]" />
                  </span>

                  <div
                    onPointerMove={updateSpotlight}
                    className="glass-surface bento-spotlight rounded-[28px] p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold tabular-nums text-[var(--accent)]">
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
                            className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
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
