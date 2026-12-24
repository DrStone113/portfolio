import { useEffect, useRef, type PointerEvent } from 'react';
import { portfolio } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';

function updateSpotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}

export function AboutManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLParagraphElement>(null);
  const { reducedMotion, paused } = useMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const manifestoEl = manifestoRef.current;
    if (!section || !manifestoEl) return;

    if (reducedMotion || paused) {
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
            { opacity: 0.2 },
            {
              opacity: 1,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: manifestoRef.current,
                start: 'top 84%',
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
              stagger: 0.09,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: capCards[0],
                start: 'top 88%',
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
    { label: 'Degree', value: 'B.Sc. Information Technology' },
    { label: 'Program', value: `${profile.program} · ${profile.university}` },
    { label: 'GPA', value: profile.gpa },
    { label: 'Graduation', value: profile.graduation },
    { label: 'Location', value: `${profile.location} · ${profile.tzLabel}` }
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-24 md:py-32 lg:py-36"
      aria-labelledby="about-heading"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Left Editorial Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-chip text-xs font-medium mb-6">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]"
                aria-hidden="true"
              />
              <h2 id="about-heading" className="text-[var(--secondary)]">
                About
              </h2>
            </div>

            <div
              onPointerMove={updateSpotlight}
              className="glass-surface bento-spotlight rounded-[28px] p-6"
            >
              <p className="text-sm leading-relaxed text-[var(--secondary)] mb-6">
                {profile.role}. Focused on systems where measurable guarantees outrank guesswork.
              </p>

              <dl className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
                {metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-3.5 flex flex-col gap-0.5"
                  >
                    <dt className="text-xs font-medium text-[var(--muted)]">
                      {row.label}
                    </dt>
                    <dd className="text-sm font-medium text-[var(--ink)] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Manifesto + 3 Liquid Glass Capability Cards */}
          <div className="lg:col-span-8">
            <p
              ref={manifestoRef}
              className="font-display text-[clamp(1.75rem,3.3vw,3rem)] font-medium leading-[1.18] tracking-[-0.03em] text-[var(--ink)]"
            >
              {manifesto}
            </p>

            <div className="mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-3 gap-5">
              {capabilities.map((cap) => (
                <article
                  key={cap.index}
                  data-capability-card
                  onPointerMove={updateSpotlight}
                  className="glass-surface bento-spotlight rounded-[24px] p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/25">
                      {cap.index}
                    </span>
                  </div>

                  <h3 className="font-display text-[1.125rem] font-semibold tracking-[-0.02em] leading-snug text-[var(--ink)]">
                    {cap.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[var(--secondary)]">
                    {cap.description}
                  </p>

                  <ul className="mt-auto pt-4 border-t border-[var(--hairline)] flex flex-wrap gap-1.5">
                    {cap.items.map((item) => (
                      <li
                        key={item}
                        className="glass-chip rounded-full px-2.5 py-1 text-[11px] font-medium leading-tight"
                      >
                        {item}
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

export default AboutManifesto;
