import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { portfolio } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { LiquidLensBackdrop } from './LiquidGlassFilters';

const VERNIER_LABELS = ['2022', '2023', '2024', '2025', '2026', 'APR 2027'];
const EPOCH_POSITIONS = [0.14, 0.62, 0.88];
const EPOCH_NUMERALS = ['22/27', '25/26', '2026'];
const TOTAL_TICKS = 40;

function updateSpotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}

export function ExperienceTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const rulerTrackRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, paused } = useMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  const timeline = portfolio.timeline.slice(0, 3);

  // Scroll-scrubbed horizontal glide for the 4mm Refractive Glass Vernier Cursor Lens
  useEffect(() => {
    const section = sectionRef.current;
    const track = rulerTrackRef.current;
    const lens = lensRef.current;
    if (!section || !track || !lens) return;

    const getCenterX = (pct: number) => Math.max(0, track.clientWidth * pct - lens.offsetWidth / 2);

    if (reducedMotion || paused) {
      gsap.set(lens, { x: getCenterX(EPOCH_POSITIONS[activeIdx]) });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lens,
        { x: () => getCenterX(EPOCH_POSITIONS[0]) },
        {
          x: () => getCenterX(EPOCH_POSITIONS[2]),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 74%',
            end: 'bottom 58%',
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const next = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
              setActiveIdx((prev) => (prev === next ? prev : next));
            }
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, paused]);

  const handleFocusEpoch = (idx: number) => {
    setActiveIdx(idx);
    const track = rulerTrackRef.current;
    const lens = lensRef.current;
    if (track && lens && (reducedMotion || paused)) {
      const targetX = Math.max(0, track.clientWidth * EPOCH_POSITIONS[idx] - lens.offsetWidth / 2);
      gsap.to(lens, { x: targetX, duration: 0.35, ease: 'power2.out' });
    }
  };

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative pt-24 md:pt-32 lg:pt-36 pb-28 md:pb-36 lg:pb-44"
      aria-labelledby="timeline-heading"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Heading row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 lg:mb-12">
          <div>
            <p className="text-xs font-medium text-[var(--muted)] mb-2 tabular-nums">
              Chronograph · 2022 to April 2027
            </p>
            <h2
              id="timeline-heading"
              className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold tracking-[-0.036em] leading-[1.06] text-[var(--ink)]"
            >
              Academic Background
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--secondary)] max-w-[38ch]">
            Undergraduate studies, scientific research, and thesis work at Can Tho University.
          </p>
        </div>

        {/* Top Scroll-Scrubbed Optical Vernier Ruler (Desktop & Tablet) */}
        <div className="hidden md:block relative glass-surface rounded-[20px] px-6 py-5 mb-8">
          {/* Scale labels */}
          <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-[var(--muted)] mb-3">
            {VERNIER_LABELS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>

          {/* Graduation ruler track + gliding 4mm Refractive Glass Vernier Cursor Lens */}
          <div
            ref={rulerTrackRef}
            className="relative h-12 flex items-center select-none"
          >
            {/* Horizontal optical baseline */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-[var(--hairline)]"
            />

            {/* Fine vernier graduation ticks */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-between"
            >
              {Array.from({ length: TOTAL_TICKS + 1 }).map((_, idx) => {
                const isMajor = idx % 8 === 0;
                const isMid = idx % 4 === 0 && !isMajor;
                return (
                  <span
                    key={idx}
                    className={`w-px ${
                      isMajor
                        ? 'h-6 bg-[var(--ink)]/45'
                        : isMid
                          ? 'h-4 bg-[var(--ink)]/24'
                          : 'h-2.5 bg-[var(--ink)]/14'
                    }`}
                  />
                );
              })}
            </div>

            {/* Interactive Milestone Marker Dots */}
            {timeline.map((entry, idx) => {
              const isActive = idx === activeIdx;
              const pct = EPOCH_POSITIONS[idx] * 100;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleFocusEpoch(idx)}
                  style={{ left: `${pct}%` }}
                  aria-label={`Focus ${entry.title} (${entry.period})`}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 p-2 cursor-pointer group"
                >
                  <span
                    className={`block w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'bg-[var(--ink)] scale-125 shadow-[0_0_12px_rgba(255,255,255,0.45)]'
                        : 'bg-[var(--muted)]/55 group-hover:bg-[var(--ink)]/80'
                    }`}
                  />
                </button>
              );
            })}

            {/* 4mm Refractive Glass Vernier Cursor Lens (outer wrapper keeps absolute position free from unlayered .liquid-glass) */}
            <div
              ref={lensRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 z-20 w-16 h-11"
            >
              <div className="liquid-glass has-liquid-lens w-full h-full rounded-[14px] flex items-center justify-center">
                <LiquidLensBackdrop radius={14} bezelPx={10} scale={22} preBlur={0.9} />
                <span className="relative z-[1] w-px h-7 bg-[var(--ink)]/85" />
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric Staggered Triptych (Desktop) / Left-Rail Stack (Mobile) */}
        <div className="relative md:pl-0 pl-7">
          {/* Mobile-only left optical rail */}
          <div
            aria-hidden="true"
            className="md:hidden absolute left-2 top-3 bottom-3 w-px bg-[var(--hairline)]"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
            {timeline.map((entry, idx) => {
              const isActive = idx === activeIdx;
              const stepOffset =
                idx === 0 ? 'lg:mt-0' : idx === 1 ? 'lg:mt-12' : 'lg:mt-24';
              const connectorClass =
                idx === 0 ? '-top-8 h-8' : idx === 1 ? '-top-20 h-20' : '-top-32 h-32';
              const epochLabel = EPOCH_NUMERALS[idx] || entry.period;

              return (
                <article
                  key={entry.id}
                  onPointerEnter={() => setActiveIdx(idx)}
                  onPointerMove={updateSpotlight}
                  onClick={() => handleFocusEpoch(idx)}
                  className={`relative lg:col-span-4 ${stepOffset} transition-opacity duration-300 cursor-pointer ${
                    isActive ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Vertical optical connector hairline rising to vernier rail on desktop */}
                  <div
                    aria-hidden="true"
                    className={`hidden lg:block absolute ${connectorClass} left-1/2 -translate-x-1/2 w-px pointer-events-none transition-colors duration-300 ${
                      isActive ? 'bg-[var(--ink)]/45' : 'bg-[var(--hairline)]'
                    }`}
                  />

                  {/* Mobile left node dot */}
                  <span
                    aria-hidden="true"
                    className={`md:hidden absolute -left-[25px] top-7 w-2.5 h-2.5 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--ink)]' : 'bg-[var(--muted)]/60'
                    }`}
                  />

                  <div
                    className={`glass-surface bento-spotlight rounded-[24px] p-6 sm:p-7 flex flex-col gap-4 transition-all duration-300 ${
                      isActive ? 'border-[var(--ink)]/25' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className="font-display font-bold tabular-nums tracking-[-0.05em] leading-none text-[var(--ink)]/18"
                        style={{ fontSize: 'clamp(2.4rem, 3.6vw, 3.4rem)' }}
                      >
                        {epochLabel}
                      </span>
                      <span className="glass-chip rounded-full px-3 py-1 text-[11px] font-medium shrink-0">
                        {entry.type}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-medium tabular-nums text-[var(--muted)] mb-1.5">
                        {entry.period}
                      </p>
                      <h3 className="font-display text-xl font-semibold tracking-[-0.026em] text-[var(--ink)] leading-snug mb-1">
                        {entry.title}
                      </h3>
                      <p className="text-xs font-medium text-[var(--muted)]">
                        {entry.organization}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-[var(--secondary)]">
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
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ExperienceTimeline;
