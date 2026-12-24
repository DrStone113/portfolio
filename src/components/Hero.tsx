import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';
import { LiquidLensBackdrop } from './LiquidGlassFilters';

export interface HeroProps {
  onSelectProject: (project: Project) => void;
}

interface WorkbenchEntry {
  project: Project;
  shortLabel: string;
  mobileLabel?: string;
  keyMetricValue: string;
  keyMetricLabel: string;
}

export function Hero({ onSelectProject }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hookRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, paused, isPreloaderDone, scrollTo, theme } = useMotion();
  const [copied, setCopied] = useState(false);

  const workbenchEntries: WorkbenchEntry[] = [
    {
      project: portfolio.featuredProjects[0],
      shortLabel: 'MalPDF',
      keyMetricValue: '1.662 ms',
      keyMetricLabel: 'CPU ONNX forward · 99.93% F1-macro'
    },
    {
      project: portfolio.featuredProjects[1],
      shortLabel: 'HealthApp',
      keyMetricValue: '2,085',
      keyMetricLabel: 'Automated tests · 54/55 RAG Hit@1'
    },
    {
      project: portfolio.featuredProjects[2],
      shortLabel: 'EcoCycle',
      keyMetricValue: 'Live GIS',
      keyMetricLabel: 'Socket.IO + TimescaleDB + GraphHopper'
    },
    {
      project: portfolio.pixelAdventureProject,
      shortLabel: 'Pixel Adventure',
      mobileLabel: 'Pixel',
      keyMetricValue: '4 Heroes',
      keyMetricLabel: 'Flutter 3.9 & Flame 1.33 platformer'
    }
  ];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = workbenchEntries[selectedIdx];

  useEffect(() => {
    if (!isPreloaderDone || !headingRef.current || !sectionRef.current) return;

    if (reducedMotion || paused) {
      gsap.set([pillRef.current, headingRef.current, hookRef.current, actionsRef.current, dockRef.current], {
        clearProps: 'all',
        opacity: 1
      });
      return;
    }

    let split: SplitText | null = null;
    let ctx: gsap.Context | null = null;
    let cancelled = false;

    const run = async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      if (cancelled || !headingRef.current || !sectionRef.current) return;

      ctx = gsap.context(() => {
        split = new SplitText(headingRef.current!, {
          type: 'lines',
          mask: 'lines'
        });

        // Generous descender clearance for lowercase "g" and "y"
        split.lines.forEach((line) => {
          const maskEl = line.parentElement;
          if (maskEl && maskEl !== headingRef.current) {
            maskEl.style.paddingBottom = '0.18em';
            maskEl.style.marginBottom = '-0.18em';
          }
        });

        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        tl.from(pillRef.current, { opacity: 0, y: 10, duration: 0.48 })
          .from(split.lines, { yPercent: 108, duration: 0.85, stagger: 0.08 }, '-=0.28')
          .from(hookRef.current, { opacity: 0, y: 14, duration: 0.58 }, '-=0.42')
          .from(actionsRef.current, { opacity: 0, y: 12, duration: 0.52 }, '-=0.38')
          .from(dockRef.current, { opacity: 0, y: 18, scale: 0.985, duration: 0.65 }, '-=0.44');
      }, sectionRef);
    };

    run();

    return () => {
      cancelled = true;
      split?.revert();
      ctx?.revert();
    };
  }, [isPreloaderDone, reducedMotion, paused]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.profile.email);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handlePointerSheen = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const isLight = theme === 'light';

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-x-clip px-5 pt-28 pb-16 md:px-10 md:pt-32 md:pb-20"
    >
      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Intro */}
        <div className="flex flex-col items-start lg:col-span-6">
          <div
            ref={pillRef}
            className="liquid-glass inline-flex flex-wrap items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium text-[var(--ink)]"
          >
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_12px_rgba(10,132,255,0.8)]" />
            <span>Can Tho University &middot; Final-Year IT &middot; GPA 3.57</span>
          </div>

          <h1
            ref={headingRef}
            className="font-display mt-6 text-[clamp(2.85rem,6.2vw,5.4rem)] font-semibold leading-[1.06] tracking-[-0.042em]"
          >
            <span className="hero-metallic block pb-[0.14em] -mb-[0.14em]">{portfolio.profile.firstLine}</span>
            <span className="hero-metallic block pb-[0.14em] -mb-[0.14em]">{portfolio.profile.secondLine}</span>
          </h1>

          <p
            ref={hookRef}
            className="mt-6 max-w-xl text-[16.5px] leading-[1.6] font-normal text-[var(--secondary)] md:text-[18px]"
          >
            {portfolio.profile.heroHook}
          </p>

          <div ref={actionsRef} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#work', { offset: -84 });
              }}
              className="liquid-cta inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14.5px] font-medium"
            >
              <span>Explore Selected Work</span>
              <ArrowDown className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              onPointerMove={handlePointerSheen}
              className="liquid-glass has-liquid-lens inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium text-[var(--ink)] hover:scale-[1.02]"
            >
              <LiquidLensBackdrop radius={24} bezelPx={10} scale={12} preBlur={1.4} />
              <span className="liquid-sheen-layer" aria-hidden="true" />
              {copied ? <Check className="relative z-[1] h-4 w-4 text-[#30D158]" /> : <Copy className="relative z-[1] h-4 w-4 text-[var(--accent-soft)]" />}
              <span className="relative z-[1]">{copied ? 'Copied' : 'Copy Email'}</span>
            </button>

            <a
              href={portfolio.profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={handlePointerSheen}
              className="liquid-glass has-liquid-lens inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-medium text-[var(--ink)] hover:scale-[1.02]"
            >
              <LiquidLensBackdrop radius={24} bezelPx={10} scale={12} preBlur={1.4} />
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <span className="relative z-[1]">GitHub</span>
              <ArrowUpRight className="relative z-[1] h-4 w-4 text-[var(--secondary)]" />
            </a>
          </div>
        </div>

        {/* Right Interactive Live Workbench Dock (positioned over bright caustic aurora ribbon) */}
        <div className="lg:col-span-6">
          <div
            ref={dockRef}
            onPointerMove={handlePointerSheen}
            className="liquid-glass liquid-glass-panel has-liquid-lens rounded-[28px] p-4 sm:p-5"
          >
            <LiquidLensBackdrop radius={28} bezelPx={22} scale={24} preBlur={2.0} />
            <span className="liquid-sheen-layer" aria-hidden="true" />

            <div className="flex flex-col gap-4">
              {/* Quick-launch Tab Bar */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[13px] font-medium text-[var(--secondary)]">Live Workbench</span>
                <div
                  role="tablist"
                  aria-label="Featured live builds"
                  className="grid grid-cols-4 gap-1 sm:inline-flex sm:items-center"
                >
                  {workbenchEntries.map((entry, idx) => {
                    const isSelected = idx === selectedIdx;
                    return (
                      <button
                        key={entry.project.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedIdx(idx)}
                        className={`flex items-center justify-center whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-medium transition-all duration-200 sm:px-3 sm:text-[12.5px] ${
                          isSelected
                            ? 'bg-[var(--accent)] text-white shadow-[0_6px_16px_-4px_rgba(10,132,255,0.6),inset_0_1px_0_rgba(255,255,255,0.38)]'
                            : 'glass-chip hover:border-[var(--accent-soft)]'
                        }`}
                      >
                        {entry.mobileLabel ? (
                          <>
                            <span className="sm:hidden">{entry.mobileLabel}</span>
                            <span className="hidden sm:inline">{entry.shortLabel}</span>
                          </>
                        ) : (
                          entry.shortLabel
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preview Window */}
              <div
                className={`relative overflow-hidden rounded-[20px] border p-2.5 sm:p-3 ${
                  isLight ? 'border-white/90 bg-white/45' : 'border-white/[0.12] bg-[#060A14]/55'
                }`}
              >
                <div className="flex h-[220px] w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#0B1222]/90 sm:h-[260px]">
                  {active.project.isPixelArt ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#0A1428] via-[#10203E] to-[#0B162C] p-6">
                      <div className="flex items-center justify-center gap-5 sm:gap-7">
                        {active.project.gallery.map((hero) => (
                          <div
                            key={hero.src}
                            className="flex h-16 w-16 items-center justify-center rounded-[16px] border border-white/15 bg-white/[0.06] sm:h-20 sm:w-20"
                          >
                            <span
                              role="img"
                              aria-label={hero.alt}
                              className="pixel-art block h-12 w-12 bg-no-repeat sm:h-14 sm:w-14"
                              style={{
                                backgroundImage: `url("${hero.src}")`,
                                backgroundSize: '1100% 100%',
                                backgroundPosition: '0 0'
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      <p className="text-center text-xs font-medium text-sky-200/90">
                        Virtual Guy &middot; Pink Man &middot; Ninja Frog &middot; Mask Dude
                      </p>
                    </div>
                  ) : (
                    <img
                      src={active.project.image}
                      alt={active.project.imageAlt}
                      loading="eager"
                      decoding="async"
                      className="block h-full w-full bg-white object-contain"
                    />
                  )}
                </div>
              </div>

              {/* Active Build Summary + Actions */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display tabular-nums text-2xl font-semibold tracking-tight text-[var(--ink)]">
                      {active.keyMetricValue}
                    </span>
                    <span className="text-xs font-medium text-[var(--secondary)]">
                      {active.project.category}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[13px] text-[var(--secondary)]">{active.keyMetricLabel}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectProject(active.project)}
                    className="glass-chip inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition-colors hover:border-[var(--accent)]"
                  >
                    Case Study
                  </button>
                  {active.project.liveUrl && (
                    <a
                      href={active.project.liveUrl}
                      target={active.project.liveUrl.startsWith('http') ? '_blank' : undefined}
                      rel={active.project.liveUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="liquid-cta inline-flex h-9 items-center gap-1 rounded-full px-4 text-[13px] font-medium"
                    >
                      <span>Open Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
