import { useEffect, useRef } from 'react';
import { portfolio } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { AskKhangWidget } from './AskKhangWidget';
import { PixelMiniStage } from './PixelMiniStage';

function handleSpotlightMove(event: React.PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
}

export function StackBento() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion, paused } = useMotion();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-bento-card]');
      if (reducedMotion || paused) {
        gsap.set(cards, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        cards,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 78%',
            once: true
          }
        }
      );
    }, root);

    return () => ctx.revert();
  }, [reducedMotion, paused]);

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="px-5 py-24 md:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Stack &amp; Focus
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.036em] text-[var(--ink)] md:text-5xl">
              Systems, Interfaces &amp; Sandboxes
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--secondary)] md:text-base">
            Production tooling across ML security, full-stack web architecture, cross-platform Flutter apps, and native Windows diagnostics.
          </p>
        </div>

        {/* Balanced 12-Col Bento Grid: Equal 4 + 4 + 4 top row, 7 + 5 interactive row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {portfolio.stackGroups.map((group) => (
            <article
              key={group.id}
              data-bento-card
              onPointerMove={handleSpotlightMove}
              className="glass-surface bento-spotlight flex flex-col justify-between rounded-[28px] p-6 md:p-7 lg:col-span-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="tabular-nums text-xs font-semibold text-[var(--accent)]">
                    {group.index}
                  </span>
                  <span className="glass-chip tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--secondary)]">
                    {group.skills.length} tools
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[1.28rem] font-semibold tracking-[-0.025em] text-[var(--ink)] xl:text-[1.4rem]">
                  {group.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--secondary)]">
                  {group.summary}
                </p>
              </div>

              <ul className="mt-6 flex flex-wrap gap-1.5">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="glass-chip rounded-full px-3 py-1 text-xs font-medium"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          ))}

          {/* Interactive Playable Pixel Adventure Tile */}
          <article
            data-bento-card
            onPointerMove={handleSpotlightMove}
            className="glass-surface bento-spotlight rounded-[28px] p-6 md:p-7 lg:col-span-7"
          >
            <PixelMiniStage />
          </article>

          {/* AI Portfolio Assistant Tile */}
          <article
            data-bento-card
            onPointerMove={handleSpotlightMove}
            className="glass-surface bento-spotlight rounded-[28px] p-6 md:p-7 lg:col-span-5"
          >
            <AskKhangWidget />
          </article>
        </div>
      </div>
    </section>
  );
}
