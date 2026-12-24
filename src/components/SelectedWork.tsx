import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';

export interface SelectedWorkProps {
  onSelectProject: (project: Project) => void;
}

const PIXEL_HEROES = [
  { name: 'Virtual Guy', src: './assets/images/Main Characters/Virtual Guy/Idle (32x32).png' },
  { name: 'Pink Man', src: './assets/images/Main Characters/Pink Man/Idle (32x32).png' },
  { name: 'Ninja Frog', src: './assets/images/Main Characters/Ninja Frog/Idle (32x32).png' },
  { name: 'Mask Dude', src: './assets/images/Main Characters/Mask Dude/Idle (32x32).png' }
];

function ProjectMedia({ project, isDesktopPinned }: { project: Project; isDesktopPinned: boolean }) {
  if (project.isPixelArt) {
    return (
      <div className="relative w-full h-full bg-[#0C0C10] flex flex-col items-center justify-center overflow-hidden p-6">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '32px 32px'
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-end justify-center gap-4 sm:gap-6">
          {PIXEL_HEROES.map((hero) => (
            <div key={hero.name} className="flex flex-col items-center gap-2">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 pixel-art"
                role="img"
                aria-label={`${hero.name} pixel art sprite`}
                style={{
                  backgroundImage: `url("${hero.src}")`,
                  backgroundSize: '1100% 100%',
                  backgroundPosition: '0% 0%',
                  backgroundRepeat: 'no-repeat'
                }}
              />
              <span className="font-mono-tech text-[10px] tracking-[0.12em] uppercase text-[#71717A]">
                {hero.name.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
        <div className="relative z-10 mt-6 h-px w-full max-w-[320px] bg-[#D9FF00]/45" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0D0D10]">
      <img
        src={project.image}
        alt={project.imageAlt}
        loading="eager"
        data-parallax-img={isDesktopPinned ? 'true' : undefined}
        className={`h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
          isDesktopPinned ? 'w-[116%] max-w-none -ml-[8%]' : 'w-full'
        }`}
      />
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

  // Fine-pointer 60fps floating "VIEW CASE ↗" cursor pill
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

    const disableMotion = reducedMotion || paused;
    if (disableMotion) {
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

      const parallaxImgs = trackEl.querySelectorAll<HTMLImageElement>('[data-parallax-img="true"]');
      parallaxImgs.forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('[data-work-card]') || img,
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
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.2 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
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
      className="relative bg-[#09090B] border-t border-white/[0.08]"
      aria-labelledby="work-heading"
    >
      {/* Floating custom hover cursor pill (fine-pointer desktop only) */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`hidden lg:flex fixed top-0 left-0 z-50 pointer-events-none items-center gap-1.5 rounded-full bg-[#D9FF00] text-[#09090B] font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase px-3.5 py-2 transition-opacity duration-150 ${
          cursorActive ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        <span>VIEW CASE</span>
        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.4} />
      </div>

      {/* Pinned Horizontal Featured Showcase (Desktop) / Vertical Stack (Mobile & Tablet) */}
      <div
        ref={pinRef}
        className={`relative ${
          isPinnedMode ? 'h-svh flex flex-col justify-center overflow-hidden pt-20 pb-8' : 'py-20 md:py-28'
        }`}
      >
        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-10 lg:px-12 mb-8 lg:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="inline-block w-2 h-2 bg-[#D9FF00]" aria-hidden="true" />
              <p className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A1A1AA]">
                02 / SELECTED WORK
              </p>
            </div>
            <h2
              id="work-heading"
              className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold tracking-[-0.03em] leading-[1.02] text-[#F4F4F5]"
            >
              Flagship Systems
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono-tech text-xs tracking-[0.16em] text-[#A1A1AA]">
              <span className="text-[#D9FF00]">{isPinnedMode ? displayActive : '01'}</span>
              {' — '}
              {displayTotal}
            </span>
            {isPinnedMode && (
              <div className="w-28 h-px bg-white/[0.12] overflow-hidden" aria-hidden="true">
                <div
                  ref={progressRef}
                  className="h-full w-full bg-[#D9FF00] origin-left"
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
              ? 'flex flex-nowrap items-stretch gap-8 lg:gap-10 px-6 md:px-10 lg:px-12 w-max'
              : 'max-w-[1440px] mx-auto px-6 md:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8'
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
              onPointerEnter={() => setCursorActive(true)}
              onPointerLeave={() => setCursorActive(false)}
              className={`group relative bg-[#111113] border border-white/[0.08] hover:border-[#D9FF00]/50 transition-colors duration-300 flex flex-col overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D9FF00] ${
                isPinnedMode
                  ? 'w-[clamp(480px,50vw,740px)] h-[min(64svh,540px)] shrink-0'
                  : 'min-h-[420px]'
              }`}
              aria-label={`Open case study for ${project.title}`}
            >
              {/* Card Meta Bar (keeps real screenshots 100% unobstructed) */}
              <div className="px-4 py-2.5 bg-[#0C0C10] border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-tech text-[11px] font-medium tracking-[0.14em] text-[#D9FF00] shrink-0">
                    {project.index}
                  </span>
                  <span className="h-3 w-px bg-white/[0.14] shrink-0" aria-hidden="true" />
                  <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#A1A1AA] truncate">
                    {project.category}
                  </span>
                </div>
                {project.liveUrl && (
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 bg-[#D9FF00] text-[#09090B] font-semibold shrink-0">
                    <span className="w-1.5 h-1.5 bg-[#09090B]" aria-hidden="true" />
                    LIVE
                  </span>
                )}
              </div>

              {/* Media Frame */}
              <div className={`relative w-full overflow-hidden border-b border-white/[0.08] ${isPinnedMode ? 'h-[53%]' : 'aspect-[16/10]'}`}>
                <ProjectMedia project={project} isDesktopPinned={isPinnedMode} />
              </div>

              {/* Card Body */}
              <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#F4F4F5] group-hover:text-[#D9FF00] transition-colors">
                      {project.title}
                    </h3>
                    <span className="font-mono-tech text-xs text-[#71717A] shrink-0">
                      {project.year}
                    </span>
                  </div>
                  <p className="font-mono-tech text-[11px] tracking-[0.06em] text-[#71717A] mb-3">
                    {project.role}
                  </p>
                  <p className="text-sm leading-relaxed text-[#A1A1AA] line-clamp-2">
                    {project.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5 min-w-0">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-tech text-[10px] tracking-[0.06em] px-2 py-0.5 border border-white/[0.08] text-[#A1A1AA] whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#F4F4F5] group-hover:text-[#D9FF00] shrink-0 transition-colors">
                    <span>Case</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Archive Table (06 — 10) */}
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-12 pb-24 lg:pb-32 pt-12 lg:pt-20 border-t border-white/[0.08]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.18em] uppercase text-[#71717A] mb-2">
              ARCHIVE INDEX · 06 — 10
            </p>
            <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-[#F4F4F5]">
              More Shipped Builds
            </h3>
          </div>
          <p className="font-mono-tech text-xs text-[#71717A]">
            Select any row to inspect architecture & live links
          </p>
        </div>

        <div className="border-t border-white/[0.08]">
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
              className="group border-b border-white/[0.08] py-5 px-2 -mx-2 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center cursor-pointer transition-colors hover:bg-[#111113]"
              aria-label={`Inspect ${project.title} case study`}
            >
              <div className="md:col-span-4 flex items-baseline gap-4 min-w-0">
                <span className="font-mono-tech text-xs text-[#71717A] group-hover:text-[#D9FF00] transition-colors shrink-0">
                  {project.index}
                </span>
                <span className="font-display text-lg md:text-xl font-medium text-[#F4F4F5] group-hover:translate-x-1 transition-transform truncate">
                  {project.title}
                </span>
              </div>

              <div className="md:col-span-5 text-sm text-[#A1A1AA] line-clamp-1">
                {project.tags.slice(0, 4).join(' · ')}
              </div>

              <div className="md:col-span-1 font-mono-tech text-xs text-[#71717A]">
                {project.year}
              </div>

              <div
                className="md:col-span-2 flex items-center md:justify-end gap-3"
                onClick={(e) => e.stopPropagation()}
              >
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target={/^https?:/.test(project.liveUrl) ? '_blank' : undefined}
                    rel={/^https?:/.test(project.liveUrl) ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#D9FF00] hover:underline"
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
                    className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA] hover:text-[#F4F4F5]"
                    aria-label={`Open GitHub repository for ${project.title}`}
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span className="sr-only">GitHub</span>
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
