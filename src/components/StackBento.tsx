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
        { y: 28, opacity: 0 },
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
      className="border-t border-white/[0.08] bg-[#09090B] px-5 py-24 md:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#D9FF00]">
              03 / STACK &amp; FOCUS
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F4F5] md:text-5xl">
              Systems, Interfaces &amp; Sandboxes
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-[#A1A1AA]">
            Production tools across ML security, full-stack web architecture, cross-platform Flutter apps, and native Windows diagnostics.
          </p>
        </div>

        {/* Asymmetric 12-Col Swiss Bento Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {portfolio.stackGroups.map((group, idx) => {
            const spanClass =
              idx === 0
                ? 'lg:col-span-5'
                : idx === 1
                  ? 'lg:col-span-4'
                  : 'lg:col-span-3';

            return (
              <article
                key={group.id}
                data-bento-card
                onPointerMove={handleSpotlightMove}
                className={`bento-spotlight group rounded-none border border-white/[0.08] bg-[#111113] p-6 transition-colors hover:bg-[#16161A] md:p-7 ${spanClass}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tech text-xs text-[#D9FF00]">
                    {group.index}
                  </span>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                    {group.skills.length} tools
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F5]">
                  {group.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                  {group.summary}
                </p>

                <ul className="mt-6 flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <li
                      key={skill}
                      className="border border-white/[0.08] bg-[#09090B] px-2.5 py-1 font-mono-tech text-[11px] text-[#D4D4D8]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}

          {/* Interactive Playable Pixel Adventure Tile */}
          <article
            data-bento-card
            onPointerMove={handleSpotlightMove}
            className="bento-spotlight rounded-none border border-white/[0.08] bg-[#111113] p-6 md:p-7 lg:col-span-7"
          >
            <PixelMiniStage />
          </article>

          {/* AI Portfolio Concierge Terminal Tile */}
          <article
            data-bento-card
            onPointerMove={handleSpotlightMove}
            className="bento-spotlight rounded-none border border-white/[0.08] bg-[#111113] p-6 md:p-7 lg:col-span-5"
          >
            <AskKhangWidget />
          </article>
        </div>
      </div>
    </section>
  );
}
