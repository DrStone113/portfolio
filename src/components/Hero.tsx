import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, Layers, ScanEye } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, SplitText, useMotion } from '../lib/motion';
import { LiquidLensBackdrop } from './LiquidGlassFilters';
import { MacWindowFrame } from './MacWindowFrame';
import { OpticalGlassScene } from './OpticalGlassScene';

export interface HeroProps {
  onSelectProject: (project: Project) => void;
}

interface BlueprintNode {
  stage: string;
  label: string;
  detail: string;
}

interface WorkbenchEntry {
  project: Project;
  shortLabel: string;
  keyMetricValue: string;
  keyMetricLabel: string;
  blueprintSpec: string;
  nodes: BlueprintNode[];
}

export function Hero({ onSelectProject }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const stageShellRef = useRef<HTMLDivElement>(null);
  const loupeTargetRef = useRef<HTMLDivElement>(null);
  const blueprintLayerRef = useRef<HTMLDivElement>(null);
  const loupeRingRef = useRef<HTMLDivElement>(null);
  const pointerRafRef = useRef<number>(0);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 66, y: 50 });

  const { reducedMotion, paused, isPreloaderDone, scrollTo, theme } = useMotion();
  const [copied, setCopied] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [fullXray, setFullXray] = useState(false);
  const [loupeVisible, setLoupeVisible] = useState(false);

  const workbenchEntries: WorkbenchEntry[] = [
    {
      project: portfolio.featuredProjects[0],
      shortLabel: 'MalPDF',
      keyMetricValue: '1.662 ms',
      keyMetricLabel: 'CPU ONNX forward · 99.93% F1-macro',
      blueprintSpec: 'PDF-TransGraph v4.2 · 41,724 PDFs · SSIM 1.00',
      nodes: [
        { stage: 'S1', label: '4-Modality Input', detail: 'Bytes, tokens, object graph, metadata' },
        { stage: 'S2', label: 'Graphormer 3.60 MiB ONNX', detail: '1.662 ms CPU forward inference' },
        { stage: 'S3', label: 'Conformal α=0.01', detail: '0.22% external FPR (3,127 PDFs)' },
        { stage: 'S4', label: 'pikepdf Fail-Closed CDR', detail: '93/93 active-trigger recall' }
      ]
    },
    {
      project: portfolio.featuredProjects[1],
      shortLabel: 'HealthApp',
      keyMetricValue: '2,085',
      keyMetricLabel: 'Automated tests · 54/55 RAG Hit@1',
      blueprintSpec: 'NCKH 2026 · 0.9909 MRR@10 · 140/140 Safety Suite',
      nodes: [
        { stage: 'S1', label: 'Deterministic RMR/TDEE/MET', detail: 'Backend formulas outside LLM prompts' },
        { stage: 'S2', label: 'bge-m3 + pgvector', detail: 'Hybrid RAG · 54/55 Hit@1' },
        { stage: 'S3', label: 'Plan V2 Draft Isolation', detail: 'Approval gate before log mutation' },
        { stage: 'S4', label: 'Firestore Daily Logs', detail: '2,085 automated tests passed' }
      ]
    },
    {
      project: portfolio.featuredProjects[2],
      shortLabel: 'EcoCycle',
      keyMetricValue: 'Live GIS',
      keyMetricLabel: 'Socket.IO · TimescaleDB · GraphHopper',
      blueprintSpec: 'Urban Dispatch Monorepo · Ninh Kieu District',
      nodes: [
        { stage: 'S1', label: 'Fleet GPS Stream', detail: 'Noisy urban telemetry ingestion' },
        { stage: 'S2', label: 'Redis Pub/Sub', detail: 'Socket.IO live state fanout' },
        { stage: 'S3', label: 'TimescaleDB Hypertables', detail: 'Replayable route audit history' },
        { stage: 'S4', label: 'GraphHopper Ninh Kieu Map Match', detail: 'OpenLayers road geometry snap' }
      ]
    },
    {
      project: portfolio.featuredProjects[3],
      shortLabel: 'PingGate',
      keyMetricValue: '168/168',
      keyMetricLabel: 'Release tests · 60 s trial rollback',
      blueprintSpec: 'Native C# / WPF · Zero Packet-Sniffing Drivers',
      nodes: [
        { stage: 'S1', label: 'Windows ETW UDP', detail: 'Process-scoped game endpoint lookup' },
        { stage: 'S2', label: 'Scoped /32 OpenVPN Route', detail: 'Other OS traffic stays default' },
        { stage: 'S3', label: '60s RTT/Loss Trial', detail: 'Live jitter and loss probing' },
        { stage: 'S4', label: 'Auto-Rollback', detail: '168/168 Release tests passed' }
      ]
    },
    {
      project: portfolio.pixelAdventureProject,
      shortLabel: 'Pixel',
      keyMetricValue: '4 Heroes',
      keyMetricLabel: 'Flutter 3.9 · Flame 1.33 platformer',
      blueprintSpec: 'Cross-Platform 60fps Loop · Tiled Level Layouts',
      nodes: [
        { stage: 'S1', label: 'Flame 1.33 Loop', detail: 'Single Dart codebase web + mobile' },
        { stage: 'S2', label: '32x32 Sprite FSM', detail: 'Idle, Run, Jump, Fall sheets' },
        { stage: 'S3', label: 'AABB Hazard Physics', detail: 'Moving traps and fruit pickups' },
        { stage: 'S4', label: 'SQLite + PocketBase Sync', detail: 'Offline saves + leaderboards' }
      ]
    }
  ];

  const active = workbenchEntries[selectedIdx];
  const isLight = theme === 'light';

  useEffect(() => {
    if (!isPreloaderDone || !headingRef.current || !sectionRef.current) return;

    if (reducedMotion || paused) {
      gsap.set([railRef.current, headingRef.current, asideRef.current, stageShellRef.current], {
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
      tl.from(railRef.current, { opacity: 0, y: 8, duration: 0.28 })
        .from(split.lines, { yPercent: 105, duration: 0.46, stagger: 0.05 }, '-=0.18')
        .from(asideRef.current, { opacity: 0, y: 12, duration: 0.36 }, '-=0.28')
        .from(stageShellRef.current, { opacity: 0, y: 16, scale: 0.99, duration: 0.42 }, '-=0.26');
    }, sectionRef);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, [isPreloaderDone, reducedMotion, paused]);

  useEffect(() => {
    return () => {
      if (pointerRafRef.current) window.cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const applyLoupeVars = () => {
    pointerRafRef.current = 0;
    const el = loupeTargetRef.current;
    if (!el) return;
    const { x, y } = pointerPosRef.current;
    el.style.setProperty('--lx', `${x}%`);
    el.style.setProperty('--ly', `${y}%`);
  };

  const queueLoupeUpdate = (clientX: number, clientY: number) => {
    const el = loupeTargetRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    pointerPosRef.current = { x: px, y: py };
    if (!pointerRafRef.current) {
      pointerRafRef.current = window.requestAnimationFrame(applyLoupeVars);
    }
  };

  const handleStagePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fullXray) return;
    setLoupeVisible(true);
    blueprintLayerRef.current?.classList.add('is-tracking');
    queueLoupeUpdate(e.clientX, e.clientY);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fullXray) return;
    if (e.pointerType !== 'mouse' && e.buttons === 0) return;
    if (!loupeVisible) setLoupeVisible(true);
    blueprintLayerRef.current?.classList.add('is-tracking');
    queueLoupeUpdate(e.clientX, e.clientY);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fullXray) return;
    setLoupeVisible(true);
    blueprintLayerRef.current?.classList.add('is-tracking');
    queueLoupeUpdate(e.clientX, e.clientY);
  };

  const handleStagePointerLeave = () => {
    blueprintLayerRef.current?.classList.remove('is-tracking');
    setLoupeVisible(false);
  };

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
      className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip px-4 pt-20 pb-10 sm:px-6 md:px-10 md:pt-[84px] md:pb-12"
    >
      {/* Zero-dependency WebGL2 ray-traced borosilicate glass sculpture */}
      <OpticalGlassScene focalIndex={selectedIdx} />

      <div className="relative z-10 mx-auto w-full max-w-[1380px]">
        {/* Top Architectural Telemetry Rail */}
        <div
          ref={railRef}
          className="font-mono-tech flex flex-col gap-1 border-b border-[var(--hairline)] pb-2.5 text-[10.5px] uppercase tracking-[0.06em] text-[var(--secondary)] sm:flex-row sm:items-center sm:justify-between sm:text-[11px]"
        >
          <p className="flex items-start gap-2 sm:items-center">
            <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#30D158] sm:mt-0" />
            <span>10.0452°N, 105.7469°E · CAN THO UNIVERSITY · IT HIGH-QUALITY PROGRAM (GPA 3.57 / 4.00)</span>
          </p>
          <p className="shrink-0 pl-3.5 tabular-nums text-[var(--muted)] sm:pl-0">
            GRADUATING APRIL 2027 · 10 SHIPPED SYSTEMS
          </p>
        </div>

        {/* Asymmetric Monumental Poster Header */}
        <div className="mt-4 grid grid-cols-1 items-end gap-5 lg:mt-5 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <h1
              ref={headingRef}
              className="font-display text-[clamp(2.7rem,6.2vw,5.4rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-[var(--ink)]"
            >
              <span className="hero-metallic block pb-[0.14em] -mb-[0.14em]">
                {portfolio.profile.firstLine}
              </span>
              <span className="hero-metallic block pb-[0.14em] -mb-[0.14em]">
                {portfolio.profile.secondLine}
              </span>
            </h1>
          </div>

          <div ref={asideRef} className="flex flex-col items-start lg:col-span-5 lg:pb-1">
            <p className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.08em] text-[var(--muted)] sm:text-[11px]">
              {portfolio.profile.role}
            </p>
            <p className="mt-2 max-w-lg text-[14.5px] leading-[1.54] text-[var(--secondary)] md:text-[15.5px]">
              {portfolio.profile.heroHook}
            </p>

            <div className="mt-4 flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-2.5">
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('#work', { offset: -80 });
                }}
                className="liquid-cta inline-flex h-9.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-medium sm:h-10 sm:gap-2 sm:px-5 sm:text-[13.5px]"
              >
                <span className="sm:hidden">Work</span>
                <span className="hidden sm:inline">Explore Theatre</span>
                <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                onPointerMove={handlePointerSheen}
                className="liquid-glass has-liquid-lens inline-flex h-9.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12.5px] font-medium text-[var(--ink)] hover:scale-[1.02] sm:h-10 sm:gap-2 sm:px-4.5 sm:text-[13.5px]"
              >
                <LiquidLensBackdrop radius={20} bezelPx={10} scale={14} preBlur={1.1} />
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
                className="inline-flex h-9.5 shrink-0 items-center gap-1 whitespace-nowrap px-1 text-[12.5px] font-medium text-[var(--secondary)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:underline sm:h-10 sm:px-1.5 sm:text-[13.5px]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Centerpiece: Interactive X-Ray Optical Stage */}
        <div ref={stageShellRef} className="relative mt-5 lg:mt-6">
          <div className="glass-surface overflow-hidden rounded-[24px] p-2 sm:rounded-[28px] sm:p-2.5">
            {/* Optical Stage Aperture */}
            <div
              ref={loupeTargetRef}
              onPointerEnter={handleStagePointerEnter}
              onPointerMove={handleStagePointerMove}
              onPointerDown={handleStagePointerDown}
              onPointerLeave={handleStagePointerLeave}
              className="group relative h-[250px] overflow-hidden rounded-[18px] select-none sm:h-[360px] sm:rounded-[22px] lg:h-[395px] cursor-crosshair"
              aria-label={`Interactive X-Ray stage for ${active.project.title}. Move pointer across the plate or toggle Blueprint X-Ray to inspect the architecture pipeline.`}
            >
              {/* Base Layer: Live Production Screenshot or 4-Hero Pixel Showcase */}
              {active.project.isPixelArt ? (
                <div
                  className={`flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden border p-5 sm:gap-5 sm:p-6 ${
                    isLight
                      ? 'border-black/[0.08] bg-gradient-to-b from-[#E8EDF4] to-[#DCE3EE]'
                      : 'border-white/[0.10] bg-gradient-to-b from-[#131722] to-[#090B10]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-3 sm:gap-8">
                    {active.project.gallery.map((hero) => (
                      <div
                        key={hero.src}
                        className={`flex h-14 w-14 items-center justify-center rounded-[14px] border sm:h-24 sm:w-24 sm:rounded-[16px] ${
                          isLight
                            ? 'border-black/[0.08] bg-white/85'
                            : 'border-white/[0.12] bg-white/[0.05]'
                        }`}
                      >
                        <span
                          role="img"
                          aria-label={hero.alt}
                          className="pixel-art block h-10 w-10 bg-no-repeat sm:h-16 sm:w-16"
                          style={{
                            backgroundImage: `url("${hero.src}")`,
                            backgroundSize: '1100% 100%',
                            backgroundPosition: '0 0'
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="font-mono-tech text-center text-[10.5px] uppercase tracking-[0.06em] text-[var(--secondary)] sm:text-[11px]">
                    Virtual Guy · Pink Man · Ninja Frog · Mask Dude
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
                  className="h-full"
                  imgClassName="h-[202px] w-full object-cover object-top sm:h-[304px] lg:h-[336px]"
                />
              )}

              {/* Subtle X-Ray Inspection Cue Badge (bottom-right on mobile so titlebar stays clean) */}
              {!fullXray && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#07090F]/82 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:top-3 sm:right-3 sm:bottom-auto sm:px-3 sm:text-[10.5px]"
                >
                  <ScanEye className="h-3 w-3 text-[#7CC4FA] sm:h-3.5 sm:w-3.5" />
                  <span className="font-mono-tech uppercase tracking-[0.06em]">
                    <span className="sm:hidden">{loupeVisible ? 'X-Ray On' : 'Tap X-Ray'}</span>
                    <span className="hidden sm:inline">{loupeVisible ? 'X-Ray Active' : 'Hover to X-Ray'}</span>
                  </span>
                </div>
              )}

              {/* Interactive X-Ray Blueprint Layer */}
              <div
                ref={blueprintLayerRef}
                aria-hidden={!fullXray && !loupeVisible}
                className={`xray-blueprint-layer pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 text-[#F4F5F8] sm:p-6 md:p-7 ${
                  fullXray ? 'is-full opacity-100' : loupeVisible ? 'opacity-100' : 'opacity-0 sm:opacity-100'
                }`}
              >
                {/* Blueprint Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.14] pb-2">
                  <div className="font-mono-tech flex items-center gap-2 text-[10px] uppercase tracking-[0.09em] text-[#7CC4FA] sm:text-[11px]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7CC4FA]" />
                    <span>
                      Architecture X-Ray · {active.project.index} {active.project.title}
                    </span>
                  </div>
                  <span className="font-mono-tech rounded-full border border-white/[0.16] bg-white/[0.06] px-2.5 py-0.5 text-[9.5px] text-[#DCEBFF] sm:text-[10.5px]">
                    {active.blueprintSpec}
                  </span>
                </div>

                {/* Vertically Centered 4-Node Engineering Pipeline */}
                <div className="relative my-auto py-2 sm:py-3">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-1/2 hidden h-px bg-gradient-to-r from-[#7CC4FA]/15 via-[#DCEBFF]/45 to-[#7CC4FA]/15 lg:block"
                  />
                  <div className="relative grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4 lg:gap-4">
                    {active.nodes.map((node) => (
                      <div
                        key={node.stage}
                        className="relative flex min-h-[78px] flex-col justify-between rounded-[12px] border border-white/[0.20] bg-[#0B0F19]/95 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:min-h-[118px] sm:rounded-[14px] sm:p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[9.5px] font-semibold tracking-[0.1em] text-[#7CC4FA] sm:text-[10.5px]">
                            {node.stage}
                          </span>
                          <span className="h-1.5 w-1.5 rounded-full bg-[#DCEBFF]/70" />
                        </div>
                        <p className="font-display mt-1.5 text-[11.5px] leading-tight font-semibold text-white sm:mt-2 sm:text-[15px] sm:leading-snug">
                          {node.label}
                        </p>
                        <p className="font-mono-tech mt-1 text-[9.5px] leading-snug text-[#B0B6C3] sm:text-[11px] sm:leading-relaxed">
                          {node.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Blueprint Bottom Telemetry Line */}
                <div className="font-mono-tech flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.14] pt-2 text-[9.5px] uppercase tracking-[0.08em] text-[#9BA6BC] sm:text-[10.5px]">
                  <span>{active.project.category} · {active.project.role}</span>
                  <span className="text-[#DCEBFF]">{active.keyMetricValue} · {active.keyMetricLabel}</span>
                </div>
              </div>

              {/* Circular 4mm Borosilicate Loupe Ring with Leica-style optical bezel ticks */}
              {!fullXray && (
                <div
                  ref={loupeRingRef}
                  aria-hidden="true"
                  className={`xray-loupe-ring z-20 transition-opacity duration-200 ${
                    loupeVisible ? 'opacity-100' : 'opacity-0 sm:opacity-95'
                  }`}
                >
                  <span className="absolute inset-2 rounded-full border border-white/15" />
                  <span className="absolute top-1 left-1/2 h-2.5 w-px -translate-x-1/2 bg-white/65" />
                  <span className="absolute bottom-1 left-1/2 h-2.5 w-px -translate-x-1/2 bg-white/65" />
                  <span className="absolute top-1/2 left-1 h-px w-2.5 -translate-y-1/2 bg-white/65" />
                  <span className="absolute top-1/2 right-1 h-px w-2.5 -translate-y-1/2 bg-white/65" />
                </div>
              )}
            </div>

            {/* Overlapping Bottom Floating Glass Dock */}
            <div className="mt-2.5 flex flex-col gap-2.5 rounded-[16px] border border-[var(--hairline)] bg-[var(--well-bg)] p-2.5 backdrop-blur-xl sm:rounded-[18px] sm:p-3 lg:flex-row lg:items-center lg:justify-between">
              {/* 5 Switchable Systems */}
              <div
                role="tablist"
                aria-label="Inspectable optical systems"
                className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0"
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
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors duration-200 sm:px-3.5 ${
                        isSelected
                          ? isLight
                            ? 'bg-[#0E1015] text-white'
                            : 'bg-[#F4F5F8] text-[#090A0E]'
                          : 'text-[var(--secondary)] hover:bg-black/[0.06] hover:text-[var(--ink)] dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      <span className="font-mono-tech text-[10px] opacity-70">{entry.project.index}</span>
                      <span>{entry.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* Focal Metric + Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end lg:gap-3">
                <div className="min-w-0">
                  <span className="font-display tabular-nums text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                    {active.keyMetricValue}
                  </span>
                  <span className="ml-2 text-[12px] text-[var(--secondary)]">{active.keyMetricLabel}</span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setFullXray((v) => !v)}
                    aria-pressed={fullXray}
                    className={`inline-flex h-8.5 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors ${
                      fullXray
                        ? isLight
                          ? 'border-[#0066CC] bg-[#0066CC]/10 text-[#0066CC]'
                          : 'border-[#7CC4FA] bg-[#7CC4FA]/15 text-[#7CC4FA]'
                        : 'glass-chip hover:border-[var(--ink)]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Blueprint X-Ray</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectProject(active.project)}
                    className="glass-chip inline-flex h-8.5 items-center rounded-full px-3.5 text-[12px] font-medium transition-colors hover:border-[var(--ink)]"
                  >
                    Case Study
                  </button>

                  {active.project.liveUrl && (
                    <a
                      href={active.project.liveUrl}
                      target={active.project.liveUrl.startsWith('http') ? '_blank' : undefined}
                      rel={active.project.liveUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="liquid-cta inline-flex h-8.5 items-center gap-1 rounded-full px-3.5 text-[12px] font-medium"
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
