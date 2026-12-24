import { useEffect, useRef } from 'react';
import { portfolio } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';

export function AboutManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLParagraphElement>(null);
  const { reducedMotion, paused } = useMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const manifestoEl = manifestoRef.current;
    if (!section || !manifestoEl) return;

    const disableMotion = reducedMotion || paused;
    if (disableMotion) {
      return;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    let splitInstance: ReturnType<typeof SplitText.create> | null = null;

    const setup = () => {
      if (cancelled || !sectionRef.current || !manifestoRef.current) return;

      ctx = gsap.context(() => {
        splitInstance = SplitText.create(manifestoRef.current!, {
          type: 'words'
        });

        const words = splitInstance.words;
        if (words.length > 0) {
          gsap.fromTo(
            words,
            { opacity: 0.15 },
            {
              opacity: 1,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: manifestoRef.current,
                start: 'top 82%',
                end: 'bottom 44%',
                scrub: 1
              }
            }
          );
        }

        const capCards = sectionRef.current!.querySelectorAll<HTMLElement>('[data-capability-card]');
        if (capCards.length > 0) {
          gsap.fromTo(
            capCards,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: capCards[0],
                start: 'top 86%',
                once: true
              }
            }
          );
        }
      }, sectionRef);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(setup);
    } else {
      setup();
    }

    return () => {
      cancelled = true;
      if (splitInstance) {
        splitInstance.revert();
        splitInstance = null;
      }
      if (ctx) {
        ctx.revert();
        ctx = null;
      }
    };
  }, [reducedMotion, paused]);

  const { profile, manifesto, capabilities } = portfolio;

  const metaRows = [
    { label: 'DEGREE', value: 'B.Sc. Information Technology' },
    { label: 'PROGRAM', value: `${profile.program} · ${profile.university}` },
    { label: 'GPA', value: profile.gpa },
    { label: 'GRADUATION', value: profile.graduation },
    { label: 'LOCATION', value: `${profile.location} (${profile.tzLabel})` }
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#09090B] py-24 md:py-32 lg:py-40 border-t border-white/[0.08]"
      aria-labelledby="about-heading"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-block w-2 h-2 bg-[#D9FF00]" aria-hidden="true" />
              <h2
                id="about-heading"
                className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A1A1AA]"
              >
                01 / ABOUT
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[36ch] mb-8">
              {profile.role}. Focused on systems where measurable guarantees outrank guesswork.
            </p>

            <dl className="border-t border-white/[0.08]">
              {metaRows.map((row) => (
                <div
                  key={row.label}
                  className="py-3.5 border-b border-white/[0.08] flex flex-col gap-1"
                >
                  <dt className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[#71717A]">
                    {row.label}
                  </dt>
                  <dd className="text-sm text-[#F4F4F5] font-medium">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Manifesto + 3 Hairline Capability Columns */}
          <div className="lg:col-span-8">
            <p
              ref={manifestoRef}
              className="font-display text-[clamp(1.75rem,3.35vw,3.1rem)] font-medium leading-[1.18] tracking-[-0.025em] text-[#F4F4F5]"
            >
              {manifesto}
            </p>

            <div className="mt-16 lg:mt-24 pt-10 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
              {capabilities.map((cap) => (
                <article
                  key={cap.index}
                  data-capability-card
                  className="flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs tracking-[0.14em] text-[#D9FF00]">
                      {cap.index}
                    </span>
                    <span className="h-px flex-1 ml-3 bg-white/[0.08]" aria-hidden="true" />
                  </div>

                  <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#F4F4F5]">
                    {cap.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    {cap.description}
                  </p>

                  <ul className="mt-auto pt-3 border-t border-white/[0.08] flex flex-col gap-2">
                    {cap.items.map((item) => (
                      <li
                        key={item}
                        className="font-mono-tech text-xs text-[#A1A1AA] flex items-center gap-2"
                      >
                        <span className="w-1 h-1 bg-[#D9FF00]/80 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
