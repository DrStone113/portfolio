import { useEffect, useRef } from 'react';
import { portfolio } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';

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
            start: 'top 72%',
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
          { opacity: 0.36, x: 14 },
          {
            opacity: 1,
            x: 0,
            duration: 0.55,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 76%',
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
      className="relative bg-[#09090B] py-24 md:py-32 lg:py-40 border-t border-white/[0.08]"
      aria-labelledby="timeline-heading"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Header column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-block w-2 h-2 bg-[#D9FF00]" aria-hidden="true" />
              <p className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A1A1AA]">
                04 / EXPERIENCE & RESEARCH
              </p>
            </div>
            <h2
              id="timeline-heading"
              className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-semibold tracking-[-0.03em] leading-[1.04] text-[#F4F4F5] mb-5"
            >
              Track Record
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[36ch]">
              Progression across undergraduate computer science, multi-stack web shipping, scientific research, native Windows tooling, and graduation thesis defense.
            </p>
          </div>

          {/* Scroll-Drawn Vertical Timeline */}
          <div ref={trackWrapRef} className="lg:col-span-8 relative pl-8 sm:pl-12">
            {/* Background hairline track */}
            <div
              className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px bg-white/[0.10]"
              aria-hidden="true"
            />
            {/* Animated Acid Lime fill line */}
            <div
              ref={lineFillRef}
              className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-[2px] -ml-[0.5px] bg-[#D9FF00] origin-top"
              style={{ transform: reducedMotion || paused ? 'scaleY(1)' : 'scaleY(0)' }}
              aria-hidden="true"
            />

            <ol className="flex flex-col gap-12 sm:gap-14">
              {timeline.map((entry) => (
                <li
                  key={entry.id}
                  data-timeline-item
                  className="relative"
                >
                  {/* Milestone node sitting on rail */}
                  <span
                    data-timeline-dot
                    data-active={reducedMotion || paused ? 'true' : 'false'}
                    aria-hidden="true"
                    className="absolute -left-8 sm:-left-12 top-1.5 w-[15px] h-[15px] sm:w-[23px] sm:h-[23px] flex items-center justify-center bg-[#09090B] border border-white/25 transition-colors duration-300 data-[active=true]:border-[#D9FF00]"
                  >
                    <span className="w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] bg-white/30 transition-colors duration-300 [[data-active=true]_&]:bg-[#D9FF00]" />
                  </span>

                  <div className="bg-[#111113] border border-white/[0.08] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="font-mono-tech text-xs tracking-[0.14em] text-[#D9FF00]">
                        {entry.period}
                      </span>
                      <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase px-2.5 py-1 border border-white/[0.10] text-[#A1A1AA]">
                        {entry.type}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] mb-1">
                      {entry.title}
                    </h3>

                    <p className="font-mono-tech text-xs text-[#71717A] mb-4">
                      {entry.organization}
                    </p>

                    <p className="text-sm leading-relaxed text-[#A1A1AA] mb-5 max-w-[65ch]">
                      {entry.description}
                    </p>

                    <ul className="pt-4 border-t border-white/[0.08] flex flex-col gap-2">
                      {entry.highlights.map((item) => (
                        <li
                          key={item}
                          className="font-mono-tech text-xs text-[#F4F4F5]/90 flex items-start gap-2.5"
                        >
                          <span className="mt-1.5 w-1.5 h-1.5 bg-[#D9FF00] shrink-0" aria-hidden="true" />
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
