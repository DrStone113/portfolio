import { useEffect, useRef } from 'react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { AskKhangWidget } from './AskKhangWidget';
import { PixelMiniStage } from './PixelMiniStage';

export interface StackBentoProps {
  onSelectProject?: (project: Project) => void;
}

function handleSpotlightMove(event: React.PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
}

export function StackBento({ onSelectProject }: StackBentoProps) {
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
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.07,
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
      className="px-5 py-24 md:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Live Sandboxes &amp; Tools
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.036em] text-[var(--ink)] md:text-5xl">
              Interactive Lab &amp; Stack
            </h2>
          </div>
          <p className="max-w-[40ch] text-sm leading-relaxed text-[var(--secondary)] md:text-base">
            Playable demos first, followed by the languages and frameworks used across shipped builds.
          </p>
        </div>

        {/* Top Row: Real Interactive Sandboxes (7 + 5) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article
            data-bento-card
            onPointerMove={handleSpotlightMove}
            className="glass-surface bento-spotlight rounded-[28px] p-6 md:p-7 lg:col-span-7"
          >
            <PixelMiniStage
              onInspectCase={
                onSelectProject
                  ? () => onSelectProject(portfolio.pixelAdventureProject)
                  : undefined
              }
            />
          </article>

          <article
            data-bento-card
            onPointerMove={handleSpotlightMove}
            className="glass-surface bento-spotlight rounded-[28px] p-6 md:p-7 lg:col-span-5"
          >
            <AskKhangWidget />
          </article>

          {/* Bottom Row: 3 Equal-Width Technical Stack Tiles (4 + 4 + 4) */}
          {portfolio.stackGroups.map((group) => (
            <article
              key={group.id}
              data-bento-card
              onPointerMove={handleSpotlightMove}
              className="glass-surface bento-spotlight flex flex-col justify-between rounded-[28px] p-6 md:p-7 lg:col-span-4"
            >
              <div>
                <span className="tabular-nums text-xs font-semibold text-[var(--accent)]">
                  {group.index}
                </span>

                <h3 className="mt-3 font-display text-[1.24rem] font-semibold tracking-[-0.025em] text-[var(--ink)] xl:text-[1.35rem]">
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
        </div>
      </div>
    </section>
  );
}
