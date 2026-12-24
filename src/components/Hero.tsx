import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';
import { LiquidLensBackdrop } from './LiquidGlassFilters';
import { MacWindowFrame } from './MacWindowFrame';
import { OpticalGlassScene } from './OpticalGlassScene';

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
  const metaRef = useRef<HTMLParagraphElement>(null);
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
      shortLabel: 'Pixel',
      keyMetricValue: '4 Heroes',
      keyMetricLabel: 'Flutter 3.9 & Flame 1.33 platformer'
    }
  ];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = workbenchEntries[selectedIdx];
  const isLight = theme === 'light';

  useEffect(() => {
    if (!isPreloaderDone || !headingRef.current || !sectionRef.current) return;

    if (reducedMotion || paused) {
      gsap.set([metaRef.current, headingRef.current, hookRef.current, actionsRef.current, dockRef.current], {
        clearProps: 'all',
        opacity: 1
      });
      return;
    }

    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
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

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from(metaRef.current, { opacity: 0, y: 8, duration: 0.28 })
        .from(split.lines, { yPercent: 105, duration: 0.44, stagger: 0.05 }, '-=0.20')
        .from(hookRef.current, { opacity: 0, y: 10, duration: 0.34 }, '-=0.28')
        .from(actionsRef.current, { opacity: 0, y: 8, duration: 0.30 }, '-=0.26')
        .from(dockRef.current, { opacity: 0, y: 12, scale: 0.99, duration: 0.38 }, '-=0.30');
    }, sectionRef);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, [isPreloaderDone, reducedMotion, paused]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.profile.email);
    } catch {
      // Ignore if clipboard API blocked
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handlePointerSheen = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-x-clip px-5 pt-28 pb-16 md:px-10 md:pt-32 md:pb-20"
    >
      {/* Zero-dependency WebGL2 ray-traced borosilicate glass sculpture */}
      <OpticalGlassScene />

      <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Editorial Intro */}
        <div className="flex flex-col items-start lg:col-span-6">
          <p
            ref={metaRef}
            className="text-[13px] font-medium tracking-[0.01em] text-[var(--secondary)]"
          >
            Can Tho University &middot; Final-Year IT &middot; GPA 3.57 / 4.00
          </p>

          <h1
            ref={headingRef}
            className="font-display mt-5 text-[clamp(2.9rem,6.4vw,5.5rem)] font-semibold leading-[1.06] tracking-[-0.042em] text-[var(--ink)]"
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

          <div ref={actionsRef} className="mt-8 flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-3.5">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#work', { offset: -80 });
              }}
              className="liquid-cta inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13.5px] font-medium sm:h-11 sm:gap-2 sm:px-6 sm:text-[14.5px]"
            >
              <span>Selected Work</span>
              <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              onPointerMove={handlePointerSheen}
              className="liquid-glass has-liquid-lens inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium text-[var(--ink)] hover:scale-[1.02] sm:h-11 sm:gap-2 sm:px-5 sm:text-[14.5px]"
            >
              <LiquidLensBackdrop radius={22} bezelPx={10} scale={14} preBlur={1.1} />
              <span className="liquid-sheen-layer" aria-hidden="true" />
              {copied ? (
                <Check className="relative z-[1] h-3.5 w-3.5 text-[#30D158] sm:h-4 sm:w-4" />
              ) : (
                <Copy className="relative z-[1] h-3.5 w-3.5 text-[var(--secondary)] sm:h-4 sm:w-4" />
              )}
              <span className="relative z-[1]">{copied ? 'Copied' : 'Copy Email'}</span>
            </button>

            <a
              href={portfolio.profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap px-1.5 text-[13.5px] font-medium text-[var(--secondary)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:underline sm:h-11 sm:px-2 sm:text-[14.5px]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </a>
          </div>
        </div>

        {/* Right Colorless 4mm Double-Bevel Live Builds Showcase */}
        <div className="lg:col-span-6">
          <div
            ref={dockRef}
            onPointerMove={handlePointerSheen}
            className="liquid-glass liquid-glass-panel has-liquid-lens rounded-[28px] p-3.5 sm:p-4"
          >
            <LiquidLensBackdrop radius={28} bezelPx={24} scale={32} preBlur={1.4} />
            <span className="liquid-sheen-layer" aria-hidden="true" />

            {/* Subtle smoked inner tint keeps typography >= 7:1 while preserving the optical 4mm bevel */}
            <div
              className={`relative z-[1] flex flex-col gap-4 rounded-[20px] p-3 sm:p-3.5 ${
                isLight ? 'bg-white/46' : 'bg-[#0A0C11]/46'
              }`}
            >
              {/* Neutral Segmented Switcher */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[13px] font-medium text-[var(--secondary)]">Live Builds</span>
                <div
                  role="tablist"
                  aria-label="Featured live builds"
                  className={`grid grid-cols-4 gap-0.5 rounded-full border p-0.5 sm:inline-flex sm:items-center ${
                    isLight
                      ? 'border-black/[0.08] bg-black/[0.04]'
                      : 'border-white/[0.10] bg-white/[0.05]'
                  }`}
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
                        className={`flex items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11.5px] font-medium transition-all duration-200 sm:px-3.5 sm:text-[12.5px] ${
                          isSelected
                            ? isLight
                              ? 'bg-[#0E1015] text-white shadow-[0_2px_8px_rgba(14,16,21,0.22)]'
                              : 'bg-[#F4F5F8] text-[#090A0E] shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
                            : 'text-[var(--secondary)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {entry.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Adaptive MacWindowFrame Preview */}
              {active.project.isPixelArt ? (
                <div
                  className={`flex h-[250px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[16px] border p-6 sm:h-[280px] ${
                    isLight
                      ? 'border-black/[0.08] bg-gradient-to-b from-[#E9EDF4] to-[#DFE5EE]'
                      : 'border-white/[0.10] bg-gradient-to-b from-[#13161E] to-[#0B0D12]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-4 sm:gap-6">
                    {active.project.gallery.map((hero) => (
                      <div
                        key={hero.src}
                        className={`flex h-16 w-16 items-center justify-center rounded-[14px] border sm:h-20 sm:w-20 ${
                          isLight
                            ? 'border-black/[0.08] bg-white/80'
                            : 'border-white/[0.12] bg-white/[0.05]'
                        }`}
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
                  <p className="text-center text-xs font-medium text-[var(--secondary)]">
                    Virtual Guy &middot; Pink Man &middot; Ninja Frog &middot; Mask Dude
                  </p>
                </div>
              ) : (
                <MacWindowFrame
                  src={active.project.image}
                  alt={active.project.imageAlt}
                  title={active.project.windowLabel}
                  tone={active.project.backdropTone}
                  eager={true}
                  fetchPriority="high"
                  width={1440}
                  height={900}
                  imgClassName="aspect-[16/10] object-cover object-top"
                />
              )}

              {/* Active Build Summary + Actions */}
              <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display tabular-nums text-2xl font-semibold tracking-tight text-[var(--ink)]">
                      {active.keyMetricValue}
                    </span>
                    <span className="text-xs font-medium text-[var(--muted)]">
                      {active.project.category}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[13px] text-[var(--secondary)]">{active.keyMetricLabel}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectProject(active.project)}
                    className="glass-chip inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition-colors hover:border-[var(--ink)]"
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
