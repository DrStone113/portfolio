import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, ScrollTrigger, useMotion } from '../lib/motion';
import { MacWindowFrame } from './MacWindowFrame';

export interface SelectedWorkProps {
  onSelectProject: (project: Project) => void;
}

function updateSpotlight(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}

// Progress stops centered inside each flagship plate's crisp settled window
const PLATE_STOPS = [0.06, 0.40, 0.68, 0.94];

export function SelectedWork({ onSelectProject }: SelectedWorkProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const railProgressRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const plateRefs = useRef<Array<HTMLElement | null>>([]);
  const loupeRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredArchive, setHoveredArchive] = useState<Project | null>(null);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  const { reducedMotion, paused, scrollTo, theme } = useMotion();
  const isPinnedMode = isDesktop && !reducedMotion && !paused;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const positionPortal = (clientX: number, clientY: number, immediate = false) => {
    const portal = portalRef.current;
    if (!portal) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pw = 320;
    const ph = 204;
    const targetX = clientX + 26 + pw > vw - 16 ? clientX - pw - 26 : clientX + 26;
    const targetY = Math.min(Math.max(16, clientY - ph / 2), vh - ph - 16);
    if (immediate) {
      gsap.set(portal, { x: targetX, y: targetY });
    } else if (portalQuickX.current && portalQuickY.current) {
      portalQuickX.current(targetX);
      portalQuickY.current(targetY);
    } else {
      gsap.set(portal, { x: targetX, y: targetY });
    }
  };

  const portalQuickX = useRef<gsap.QuickToFunc | null>(null);
  const portalQuickY = useRef<gsap.QuickToFunc | null>(null);

  // Fine-pointer 60fps floating 320x204px Borosilicate Glass Preview Portal for Archive rows
  useEffect(() => {
    const portal = portalRef.current;
    if (!portal || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    portalQuickX.current = gsap.quickTo(portal, 'x', { duration: 0.2, ease: 'power3.out' });
    portalQuickY.current = gsap.quickTo(portal, 'y', { duration: 0.2, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      positionPortal(e.clientX, e.clientY, false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      portalQuickX.current = null;
      portalQuickY.current = null;
    };
  }, []);

  // Desktop Pinned Spatial Z-Depth Optical Theatre (GPU yPercent, scale, opacity only)
  useEffect(() => {
    const pinEl = pinRef.current;
    if (!pinEl) return;

    if (!isPinnedMode) {
      stRef.current = null;
      setActiveIndex(0);
      return;
    }

    const plates = plateRefs.current.filter((el): el is HTMLElement => el !== null);
    const loupes = loupeRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (plates.length < 4) return;

    const ctx = gsap.context(() => {
      plates.forEach((plate, i) => {
        gsap.set(plate, {
          opacity: i === 0 ? 1 : 0,
          scale: i === 0 ? 1 : 0.94,
          yPercent: i === 0 ? 0 : 12
        });
      });
      loupes.forEach((loupe, i) => {
        gsap.set(loupe, { y: i === 0 ? 0 : 28 });
      });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: '+=280%',
          pin: true,
          anticipatePin: 1,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (railProgressRef.current) {
              railProgressRef.current.style.transform = `scaleY(${self.progress.toFixed(4)})`;
            }
            const p = self.progress;
            const next = p < 0.26 ? 0 : p < 0.54 ? 1 : p < 0.81 ? 2 : 3;
            setActiveIndex((prev) => (prev === next ? prev : next));
          }
        }
      });

      stRef.current = tl.scrollTrigger || null;

      // Plate 0 -> Plate 1
      tl.to(plates[0], { opacity: 0, scale: 0.92, yPercent: -10, duration: 0.09 }, 0.19);
      if (loupes[0]) tl.to(loupes[0], { y: -32, duration: 0.09 }, 0.19);
      tl.to(plates[1], { opacity: 1, scale: 1, yPercent: 0, duration: 0.09 }, 0.24);
      if (loupes[1]) tl.to(loupes[1], { y: 0, duration: 0.09 }, 0.24);

      // Plate 1 -> Plate 2
      tl.to(plates[1], { opacity: 0, scale: 0.92, yPercent: -10, duration: 0.09 }, 0.47);
      if (loupes[1]) tl.to(loupes[1], { y: -32, duration: 0.09 }, 0.47);
      tl.to(plates[2], { opacity: 1, scale: 1, yPercent: 0, duration: 0.09 }, 0.52);
      if (loupes[2]) tl.to(loupes[2], { y: 0, duration: 0.09 }, 0.52);

      // Plate 2 -> Plate 3
      tl.to(plates[2], { opacity: 0, scale: 0.92, yPercent: -10, duration: 0.09 }, 0.75);
      if (loupes[2]) tl.to(loupes[2], { y: -32, duration: 0.09 }, 0.75);
      tl.to(plates[3], { opacity: 1, scale: 1, yPercent: 0, duration: 0.09 }, 0.80);
      if (loupes[3]) tl.to(loupes[3], { y: 0, duration: 0.09 }, 0.80);

      // Pad timeline cleanly to 1.0
      if (tl.duration() < 1) {
        tl.to({}, { duration: 1 - tl.duration() }, tl.duration());
      }
    }, sectionRef);

    return () => {
      stRef.current = null;
      ctx.revert();
    };
  }, [isPinnedMode]);

  const jumpToPlate = (idx: number) => {
    const st = stRef.current;
    if (!st) {
      setActiveIndex(idx);
      const target = plateRefs.current[idx];
      if (target) scrollTo(target, { offset: -72 });
      return;
    }
    const clamped = Math.max(0, Math.min(PLATE_STOPS.length - 1, idx));
    const y = st.start + (st.end - st.start) * PLATE_STOPS[clamped];
    scrollTo(Math.round(y));
  };

  // Gentle scroll reveal on mobile / tablet non-pinned editorial plates
  useEffect(() => {
    if (isPinnedMode || reducedMotion || paused) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mobilePlates = section.querySelectorAll<HTMLElement>('[data-mobile-plate]');
      mobilePlates.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.25, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true
            }
          }
        );
      });
      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, [isPinnedMode, reducedMotion, paused]);

  const featured = portfolio.featuredProjects;
  const archive = portfolio.archiveProjects;

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative"
      aria-labelledby="work-heading"
    >
      {/* Floating 320x204px 4mm Borosilicate Glass Preview Portal (portaled to body so fixed positioning is never trapped) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={portalRef}
            aria-hidden="true"
            className={`hidden lg:block fixed top-0 left-0 z-[80] w-[320px] h-[204px] pointer-events-none transition-[opacity,transform] duration-200 ${
              hoveredArchive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="w-full h-full flex flex-col overflow-hidden rounded-[18px] liquid-glass p-2">
              {hoveredArchive && (
                <div className="relative z-[1] flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-white/[0.18] bg-[var(--surface-solid)]">
                  <div className="flex h-6 shrink-0 items-center justify-between px-2.5 border-b border-[var(--hairline)] bg-[var(--surface-solid)]">
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
                      <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
                      <span className="h-2 w-2 rounded-full bg-[#28C840]" />
                    </div>
                    <span className="text-[10px] font-medium text-[var(--muted)] truncate max-w-[190px]">
                      {hoveredArchive.windowLabel}
                    </span>
                    <span className="text-[10px] font-medium text-[var(--muted)] tabular-nums">
                      {hoveredArchive.index}
                    </span>
                  </div>
                  <div className="relative flex-1 overflow-hidden bg-[var(--well-bg)]">
                    <img
                      src={hoveredArchive.image}
                      alt=""
                      className={`h-full w-full ${
                        hoveredArchive.id === 'planex'
                          ? 'object-contain p-2 bg-white'
                          : 'object-cover object-top'
                      }`}
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(128deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 42%)'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Part A: Pinned Spatial Z-Depth Optical Theatre (Desktop) */}
      {isPinnedMode ? (
        <div
          ref={pinRef}
          className="relative h-svh w-full overflow-hidden flex items-center pt-14"
        >
          <div className="relative w-full max-w-[1440px] mx-auto px-6 lg:px-10 h-full max-h-[820px] flex items-center gap-6 lg:gap-10">
            {/* Left Optical Aperture Rail */}
            <div className="relative z-30 flex flex-col items-center gap-4 shrink-0 py-4">
              <span className="text-[10px] font-medium tracking-[0.16em] uppercase text-[var(--muted)] [writing-mode:vertical-rl] rotate-180 select-none mb-2">
                Optical Stage
              </span>

              <div className="relative flex flex-col items-center gap-3 py-1">
                {/* Vertical track + moving filament */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-[var(--hairline)]"
                />
                <div
                  ref={railProgressRef}
                  aria-hidden="true"
                  className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] -ml-[0.5px] bg-[var(--ink)] origin-top rounded-full"
                  style={{ transform: 'scaleY(0)' }}
                />

                {featured.map((proj, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => jumpToPlate(idx)}
                      aria-label={`Jump to ${proj.index} ${proj.title}`}
                      className={`relative z-10 w-10 h-10 rounded-full text-xs font-semibold tabular-nums flex items-center justify-center transition-all duration-250 cursor-pointer ${
                        isActive
                          ? 'liquid-cta scale-105'
                          : 'liquid-glass text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span className="relative z-[1]">{proj.index}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] font-medium text-[var(--muted)] tabular-nums mt-2">
                {String(activeIndex + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}
              </span>
            </div>

            {/* Center/Right Z-Depth Plate Stack */}
            <div className="relative flex-1 h-full flex items-center min-w-0">
              <h2 id="work-heading" className="sr-only">
                Selected Work
              </h2>

              {featured.map((project, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      plateRefs.current[idx] = el;
                    }}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 flex items-center ${
                      isActive ? 'z-20 pointer-events-auto' : 'z-10 pointer-events-none'
                    }`}
                  >
                    {/* Giant Glass-Etched Watermark Numeral */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none font-display font-bold leading-none tracking-[-0.06em] text-[var(--ink)]/[0.045] absolute -top-2 left-0 tabular-nums"
                      style={{ fontSize: 'clamp(7rem, 15vw, 13.5rem)' }}
                    >
                      {project.index}
                    </span>

                    <div className="relative z-10 w-full grid grid-cols-12 gap-8 lg:gap-10 items-center">
                      {/* Left 5 cols: Telemetry, Title, Precision Gauges, Actions */}
                      <div className="col-span-5 flex flex-col gap-5">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[var(--muted)] tabular-nums">
                          <span className="text-[var(--ink)] font-semibold">{project.index}</span>
                          <span aria-hidden="true">/</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.year}</span>
                        </div>

                        <div>
                          <h3 className="font-display text-[clamp(2rem,3.4vw,3.15rem)] font-semibold tracking-[-0.038em] leading-[1.04] text-[var(--ink)] mb-2">
                            {project.title}
                          </h3>
                          <p className="text-xs font-medium text-[var(--muted)]">
                            {project.role}
                          </p>
                        </div>

                        <p className="text-[15px] leading-relaxed text-[var(--secondary)] max-w-[46ch]">
                          {project.summary}
                        </p>

                        {/* Precision Instrument Metric Gauges (balanced 2x2 for 4 metrics) */}
                        <div className={`grid gap-2.5 ${project.metrics.length === 4 || project.metrics.length === 2 ? 'grid-cols-2' : 'grid-cols-2 xl:grid-cols-3'}`}>
                          {project.metrics.slice(0, 6).map((m) => (
                            <div
                              key={m.label}
                              className="inset-well rounded-[14px] px-3.5 py-2.5 border-t border-white/[0.14]"
                            >
                              <div className="text-[15px] font-semibold tabular-nums tracking-[-0.02em] text-[var(--ink)] leading-tight">
                                {m.value}
                              </div>
                              <div className="text-[10.5px] font-medium text-[var(--muted)] mt-0.5 leading-snug">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="liquid-cta inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium cursor-pointer"
                          >
                            <span>Inspect Architecture & Sandbox</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target={/^https?:/.test(project.liveUrl) ? '_blank' : undefined}
                              rel={/^https?:/.test(project.liveUrl) ? 'noopener noreferrer' : undefined}
                              className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-[var(--ink)]"
                            >
                              <span className="relative z-[1]">Open Live</span>
                              <ExternalLink className="relative z-[1] w-3.5 h-3.5" />
                            </a>
                          )}

                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                              aria-label={`${project.title} GitHub repository`}
                            >
                              <Github className="w-4 h-4" />
                              <span>Code</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Right 7 cols: Angled MacWindowFrame + Overlapping 4mm Architecture Loupe */}
                      <div className="col-span-7 relative pb-8">
                        <div className="relative group">
                          {project.liveUrl && (
                            <div className="absolute -top-3.5 right-6 z-20 pointer-events-none">
                              <div className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[var(--ink)]">
                                <span
                                  className="relative z-[1] w-1.5 h-1.5 rounded-full bg-emerald-400"
                                  aria-hidden="true"
                                />
                                <span className="relative z-[1]">Live Deployment</span>
                              </div>
                            </div>
                          )}

                          <div
                            onClick={() => onSelectProject(project)}
                            className="cursor-pointer transition-transform duration-500 ease-out lg:-rotate-[0.65deg] hover:rotate-0"
                          >
                            <MacWindowFrame
                              src={project.image}
                              alt={project.imageAlt}
                              title={project.windowLabel}
                              tone={project.backdropTone}
                              imgClassName="max-h-[430px] xl:max-h-[480px]"
                            />
                          </div>

                          {/* Overlapping Foreground 4mm Borosilicate Architecture Loupe tucked physically onto window corner */}
                          <div
                            ref={(el) => {
                              loupeRefs.current[idx] = el;
                            }}
                            className="relative -mt-16 ml-4 z-30 max-w-[356px]"
                          >
                            <div
                              onPointerMove={updateSpotlight}
                              className="liquid-glass bento-spotlight rounded-[20px] p-1"
                            >
                              <div
                                className="relative z-[1] flex flex-col gap-1.5 rounded-[16px] p-3 backdrop-blur-md"
                                style={{
                                  background:
                                    theme === 'light'
                                      ? 'rgba(255, 255, 255, 0.90)'
                                      : 'rgba(11, 14, 22, 0.88)'
                                }}
                              >
                                <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
                                  Architecture Note
                                </span>
                                <p className="text-xs leading-relaxed text-[var(--ink)]/92 line-clamp-2">
                                  {project.highlights[0]}
                                </p>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {project.tags.slice(0, 4).map((tag) => (
                                    <span
                                      key={tag}
                                      className="glass-chip rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Mobile / Tablet / Reduced Motion: Rich Asymmetric Editorial Plates */
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-20 md:py-24">
          <div className="flex items-end justify-between gap-4 mb-12">
            <h2
              id="work-heading"
              className="font-display text-[clamp(2rem,4.5vw,3.1rem)] font-semibold tracking-[-0.036em] leading-[1.04] text-[var(--ink)]"
            >
              Selected Work
            </h2>
            <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
              01 to 04
            </span>
          </div>

          <div className="flex flex-col gap-16 md:gap-20">
            {featured.map((project, idx) => (
              <article
                key={project.id}
                ref={(el) => {
                  plateRefs.current[idx] = el;
                }}
                data-mobile-plate
                className="relative flex flex-col gap-5"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--hairline)] pb-3">
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.05em] text-[var(--ink)]/20 tabular-nums leading-none">
                      {project.index}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] leading-tight">
                        {project.title}
                      </h3>
                      <p className="text-xs font-medium text-[var(--muted)] mt-0.5">
                        {project.category} · {project.year}
                      </p>
                    </div>
                  </div>
                  {project.liveUrl && (
                    <span className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[var(--ink)] shrink-0">
                      <span className="relative z-[1] w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                      <span className="relative z-[1]">Live</span>
                    </span>
                  )}
                </div>

                <div
                  onClick={() => onSelectProject(project)}
                  className="cursor-pointer"
                >
                  <MacWindowFrame
                    src={project.image}
                    alt={project.imageAlt}
                    title={project.windowLabel}
                    tone={project.backdropTone}
                  />
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--secondary)]">
                  {project.summary}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {project.metrics.slice(0, 6).map((m) => (
                    <div
                      key={m.label}
                      className="inset-well rounded-[14px] px-3.5 py-2.5"
                    >
                      <div className="text-sm sm:text-[15px] font-semibold tabular-nums text-[var(--ink)]">
                        {m.value}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--muted)] mt-0.5">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="glass-chip rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="liquid-cta inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target={/^https?:/.test(project.liveUrl) ? '_blank' : undefined}
                      rel={/^https?:/.test(project.liveUrl) ? 'noopener noreferrer' : undefined}
                      className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-[var(--ink)]"
                    >
                      <span className="relative z-[1]">Live Demo</span>
                      <ExternalLink className="relative z-[1] w-3.5 h-3.5" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      <Github className="w-4 h-4" />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Part B: Kinetic Optical Index (06 to 10) */}
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pb-20 lg:pb-28 pt-12 lg:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs font-medium text-[var(--muted)] mb-1.5 tabular-nums">
              Optical Index · 06 to 10
            </p>
            <h3 className="font-display text-2xl md:text-4xl font-semibold tracking-[-0.032em] text-[var(--ink)]">
              More Shipped Builds
            </h3>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Hover a build to preview inside the glass portal
          </p>
        </div>

        <div className="border-b border-[var(--hairline)]">
          {archive.map((project) => {
            const primaryMetric = project.metrics[0];
            return (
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
                onMouseEnter={(e) => {
                  positionPortal(e.clientX, e.clientY, true);
                  setHoveredArchive(project);
                }}
                onMouseLeave={() => setHoveredArchive((prev) => (prev?.id === project.id ? null : prev))}
                onPointerEnter={(e) => {
                  positionPortal(e.clientX, e.clientY, true);
                  setHoveredArchive(project);
                }}
                onPointerLeave={() => setHoveredArchive((prev) => (prev?.id === project.id ? null : prev))}
                className="group border-t border-[var(--hairline)] py-6 md:py-7 px-2 -mx-2 rounded-[16px] grid grid-cols-1 lg:grid-cols-12 gap-4 items-center cursor-pointer transition-colors duration-200 hover:bg-[var(--chip-bg)]"
                aria-label={`Inspect ${project.title} case study`}
              >
                {/* Oversized Typographic Title + Superscript Index */}
                <div className="lg:col-span-5 flex items-start gap-3 min-w-0">
                  <span className="text-xs font-medium tabular-nums text-[var(--muted)] group-hover:text-[var(--ink)] transition-colors pt-1.5 shrink-0">
                    {project.index}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="font-display font-semibold tracking-[-0.032em] text-[var(--ink)] transition-transform duration-200 group-hover:translate-x-1 leading-[1.08]"
                        style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2.25rem)' }}
                      >
                        {project.title}
                      </span>
                      <span className="glass-chip rounded-full px-2.5 py-0.5 text-[10.5px] font-medium shrink-0">
                        {project.category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Concise architecture line + primary metric */}
                <div className="lg:col-span-4 flex flex-col gap-1 min-w-0">
                  <p className="text-sm text-[var(--secondary)] line-clamp-1">
                    {project.summary}
                  </p>
                  <p className="text-xs font-medium text-[var(--muted)] tabular-nums">
                    {primaryMetric ? `${primaryMetric.label}: ${primaryMetric.value}` : project.year}
                    {' · '}
                    {project.year}
                  </p>
                </div>

                {/* Direct pills */}
                <div
                  className="lg:col-span-3 flex flex-wrap items-center lg:justify-end gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target={/^https?:/.test(project.liveUrl) ? '_blank' : undefined}
                      rel={/^https?:/.test(project.liveUrl) ? 'noopener noreferrer' : undefined}
                      className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink)]"
                      aria-label={`Open live demo for ${project.title}`}
                    >
                      <span className="relative z-[1]">Live</span>
                      <ExternalLink className="relative z-[1] w-3 h-3" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                      aria-label={`Open GitHub repository for ${project.title}`}
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="glass-chip inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SelectedWork;
