import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { MacWindowFrame } from './MacWindowFrame';

export interface SelectedWorkProps {
  onSelectProject: (project: Project) => void;
}

const PIXEL_HEROES = [
  { name: 'Virtual Guy', src: './assets/images/Main Characters/Virtual Guy/Idle (32x32).png' },
  { name: 'Pink Man', src: './assets/images/Main Characters/Pink Man/Idle (32x32).png' },
  { name: 'Ninja Frog', src: './assets/images/Main Characters/Ninja Frog/Idle (32x32).png' },
  { name: 'Mask Dude', src: './assets/images/Main Characters/Mask Dude/Idle (32x32).png' }
];

function updateSpotlight(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}

function PixelShowcaseFrame({ isPinnedMode }: { isPinnedMode: boolean }) {
  return (
    <div
      className="relative flex w-full items-center justify-center overflow-hidden rounded-[20px] border border-white/[0.12] p-3.5 sm:p-5"
      style={{
        background:
          'radial-gradient(90% 85% at 50% 10%, rgba(56, 189, 248, 0.28) 0%, rgba(30, 58, 138, 0.28) 50%, rgba(10, 14, 28, 0.78) 100%)'
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
      <div
        data-parallax-window={isPinnedMode ? 'true' : undefined}
        className="flex w-full flex-col overflow-hidden rounded-[14px] border border-white/[0.2] bg-[#0B1224] shadow-[0_18px_44px_-10px_rgba(0,0,0,0.46)] will-change-transform"
      >
        <div className="relative flex h-7 shrink-0 items-center bg-[#152038]/90 px-3 backdrop-blur-md border-b border-white/[0.08]">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 truncate max-w-[60%] text-[11px] font-medium text-slate-300">
            Pixel Adventure
          </span>
        </div>

        <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center px-6 py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
            style={{
              background:
                'linear-gradient(180deg, rgba(14, 165, 233, 0) 0%, rgba(14, 165, 233, 0.16) 100%)'
            }}
          />
          <div className="relative z-10 flex items-end justify-center gap-4 sm:gap-6">
            {PIXEL_HEROES.map((hero) => (
              <div key={hero.name} className="flex flex-col items-center gap-2">
                <div
                  className="w-14 h-14 sm:w-20 sm:h-20 pixel-art drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)]"
                  role="img"
                  aria-label={`${hero.name} pixel art sprite`}
                  style={{
                    backgroundImage: `url("${hero.src}")`,
                    backgroundSize: '1100% 100%',
                    backgroundPosition: '0% 0%',
                    backgroundRepeat: 'no-repeat'
                  }}
                />
                <span className="text-[11px] font-medium text-slate-300/90">
                  {hero.name.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
          <div
            className="relative z-10 mt-5 h-1.5 w-4/5 max-w-[340px] rounded-full bg-gradient-to-r from-[#0A84FF]/30 via-[#64D2FF]/65 to-[#0A84FF]/30"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

export function SelectedWork({ onSelectProject }: SelectedWorkProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [cursorActive, setCursorActive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  const { reducedMotion, paused } = useMotion();
  const isPinnedMode = isDesktop && !reducedMotion && !paused;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Fine-pointer 60fps floating Liquid Glass cursor pill ("View case ↗")
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX + 16);
      yTo(e.clientY - 14);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Horizontal pin on desktop + clip-path vertical reveals on mobile/tablet
  useEffect(() => {
    const section = sectionRef.current;
    const pinEl = pinRef.current;
    const trackEl = trackRef.current;
    if (!section || !pinEl || !trackEl) return;

    if (reducedMotion || paused) {
      setActiveIndex(0);
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getScrollDist = () => {
        if (!trackEl || !pinEl) return 0;
        return Math.max(0, trackEl.scrollWidth - pinEl.clientWidth + 48);
      };

      const count = portfolio.featuredProjects.length;
      const scrollTween = gsap.to(trackEl, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(400, getScrollDist())}`,
          pin: true,
          anticipatePin: 1,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
            const idx = Math.min(count - 1, Math.round(self.progress * (count - 1)));
            setActiveIndex(idx);
          }
        }
      });

      const parallaxWindows = trackEl.querySelectorAll<HTMLElement>('[data-parallax-window="true"]');
      parallaxWindows.forEach((win) => {
        gsap.fromTo(
          win,
          { xPercent: -1.8 },
          {
            xPercent: 1.8,
            ease: 'none',
            scrollTrigger: {
              trigger: win.closest('[data-work-card]') || win,
              containerAnimation: scrollTween,
              start: 'left right',
              end: 'right left',
              scrub: true
            }
          }
        );
      });

      return () => {
        scrollTween.kill();
      };
    });

    mm.add('(max-width: 1023px)', () => {
      const cards = trackEl.querySelectorAll<HTMLElement>('[data-work-card]');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { clipPath: 'inset(10% 0% 0% 0% round 28px)', opacity: 0.25 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true
            }
          }
        );
      });
    });

    return () => {
      mm.revert();
    };
  }, [reducedMotion, paused]);

  const featured = portfolio.featuredProjects;
  const archive = portfolio.archiveProjects;
  const displayActive = String(activeIndex + 1).padStart(2, '0');
  const displayTotal = String(featured.length).padStart(2, '0');

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative"
      aria-labelledby="work-heading"
    >
      {/* Floating Liquid Glass hover cursor pill */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`hidden lg:flex fixed top-0 left-0 z-50 pointer-events-none items-center gap-1.5 rounded-full liquid-glass px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-opacity duration-150 ${
          cursorActive ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        <span>View case</span>
        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2.2} />
      </div>

      {/* Pinned Horizontal Featured Showcase (Desktop) / Vertical Stack (Mobile & Tablet) */}
      <div
        ref={pinRef}
        className={`relative ${
          isPinnedMode ? 'h-svh flex flex-col justify-center overflow-hidden pt-20 pb-6' : 'py-20 md:py-28'
        }`}
      >
        <div className="max-w-[1400px] w-full mx-auto px-5 sm:px-8 lg:px-12 mb-6 lg:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-chip text-xs font-medium mb-3">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]"
                aria-hidden="true"
              />
              <span className="text-[var(--secondary)]">Selected Work</span>
            </div>
            <h2
              id="work-heading"
              className="font-display text-[clamp(2rem,3.9vw,3.35rem)] font-semibold tracking-[-0.036em] leading-[1.04] text-[var(--ink)]"
            >
              Flagship Systems
            </h2>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
              <span className="text-[var(--ink)] font-semibold">{isPinnedMode ? displayActive : '01'}</span>
              {' / '}
              {displayTotal}
            </span>
            {isPinnedMode && (
              <div
                className="w-28 h-1.5 rounded-full overflow-hidden bg-[var(--hairline)]"
                aria-hidden="true"
              >
                <div
                  ref={progressRef}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-soft)] origin-left"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
            )}
          </div>
        </div>

        <div
          ref={trackRef}
          className={
            isPinnedMode
              ? 'flex flex-nowrap items-stretch gap-7 lg:gap-8 px-5 sm:px-8 lg:px-12 w-max'
              : 'max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7'
          }
        >
          {featured.map((project) => (
            <article
              key={project.id}
              data-work-card
              role="button"
              tabIndex={0}
              onClick={() => onSelectProject(project)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              onPointerMove={updateSpotlight}
              onPointerEnter={() => setCursorActive(true)}
              onPointerLeave={() => setCursorActive(false)}
              className={`group glass-surface bento-spotlight rounded-[28px] p-4 sm:p-5 flex flex-col gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                isPinnedMode
                  ? 'w-[clamp(480px,48vw,680px)] max-h-[calc(100svh-196px)] shrink-0'
                  : ''
              }`}
              aria-label={`Open case study for ${project.title}`}
            >
              {/* Clean airy header row above media */}
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-semibold tabular-nums text-[var(--accent)] shrink-0">
                    {project.index}
                  </span>
                  <span className="text-xs font-medium text-[var(--muted)] truncate">
                    {project.category} · {project.year}
                  </span>
                </div>
                {project.liveUrl && (
                  <span className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[var(--ink)] shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#30D158] shadow-[0_0_8px_rgba(48,209,88,0.8)]" aria-hidden="true" />
                    Live
                  </span>
                )}
              </div>

              {/* Tone-matched MacWindowFrame (object-contain, 100% unclipped) or Pixel Console */}
              <div className="shrink-0 px-1 sm:px-2">
                {project.isPixelArt ? (
                  <PixelShowcaseFrame isPinnedMode={isPinnedMode} />
                ) : (
                  <MacWindowFrame
                    src={project.image}
                    alt={project.imageAlt}
                    title={project.windowLabel}
                    tone={project.backdropTone}
                    eager
                    isParallax={isPinnedMode}
                    imgClassName={isPinnedMode ? 'max-h-[250px] xl:max-h-[295px]' : 'max-h-[340px]'}
                  />
                )}
              </div>

              {/* Card details */}
              <div className="flex-1 flex flex-col justify-between gap-3 px-1 min-h-0">
                <div>
                  <div className="flex items-baseline justify-between gap-3 mb-1">
                    <h3 className="font-display text-xl sm:text-[1.4rem] font-semibold tracking-[-0.028em] text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {project.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--secondary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                      <span>Inspect</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--muted)] mb-2">
                    {project.role}
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--secondary)] line-clamp-2">
                    {project.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {project.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="glass-chip rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Archive Table (06 – 10) inside sleek Liquid Glass surface */}
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pb-20 lg:pb-28 pt-8 lg:pt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-medium text-[var(--muted)] mb-1.5 tabular-nums">
              Archive · 06 – 10
            </p>
            <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
              More Shipped Builds
            </h3>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Select any project to inspect architecture and live demos
          </p>
        </div>

        <div className="glass-surface rounded-[28px] overflow-hidden divide-y divide-[var(--hairline)]">
          {archive.map((project) => (
            <div
              key={project.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectProject(project)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              className="group px-5 sm:px-7 py-4 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center cursor-pointer transition-colors hover:bg-[var(--chip-bg)]"
              aria-label={`Inspect ${project.title} case study`}
            >
              <div className="md:col-span-4 flex items-center gap-4 min-w-0">
                <div className="hidden sm:block w-16 aspect-[16/10] rounded-[12px] overflow-hidden shrink-0 border border-[var(--hairline)] bg-white">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    loading="lazy"
                    className={`w-full h-full ${project.id === 'planex' ? 'object-contain p-1' : 'object-cover object-top'}`}
                  />
                </div>
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="text-xs font-semibold tabular-nums text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                    {project.index}
                  </span>
                  <span className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink)] group-hover:translate-x-0.5 transition-transform truncate">
                    {project.title}
                  </span>
                </div>
              </div>

              <div className="md:col-span-4 text-sm text-[var(--secondary)] line-clamp-1">
                {project.tags.slice(0, 4).join(' · ')}
              </div>

              <div className="md:col-span-1 text-xs font-medium text-[var(--muted)] tabular-nums">
                {project.year}
              </div>

              <div
                className="md:col-span-3 flex items-center md:justify-end gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target={/^https?:/.test(project.liveUrl) ? '_blank' : undefined}
                    rel={/^https?:/.test(project.liveUrl) ? 'noopener noreferrer' : undefined}
                    className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                    aria-label={`Open live demo for ${project.title}`}
                  >
                    <span>Live</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-[var(--ink)] transition-colors"
                    aria-label={`Open GitHub repository for ${project.title}`}
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span className="sr-only sm:not-sr-only">Code</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SelectedWork;
