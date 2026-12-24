import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Crosshair, RotateCcw } from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { AskKhangWidget } from './AskKhangWidget';
import { PixelMiniStage } from './PixelMiniStage';

export interface StackBentoProps {
  onSelectProject?: (project: Project) => void;
}

type DomainId = 'all' | 'ml-python' | 'web-gis-realtime' | 'mobile-games-csharp';

interface TechNode {
  id: string;
  label: string;
  domain: Exclude<DomainId, 'all'>;
  projectIds: string[];
  proof: string;
}

const DOMAIN_TABS: { id: DomainId; label: string; short: string }[] = [
  { id: 'all', label: 'All Domains', short: 'All' },
  { id: 'ml-python', label: '01 ML & Backend Python', short: '01 ML & Python' },
  { id: 'web-gis-realtime', label: '02 Web, GIS & Realtime', short: '02 Web & GIS' },
  { id: 'mobile-games-csharp', label: '03 Mobile, Games & Native C#', short: '03 Mobile & C#' }
];

const TECH_NODES: TechNode[] = [
  {
    id: 'onnx',
    label: 'ONNX Runtime',
    domain: 'ml-python',
    projectIds: ['malpdf'],
    proof: '3.60 MiB branchless ONNX export executing CPU forward inference in 1.662 ms per file.'
  },
  {
    id: 'graphormer',
    label: 'Graphormer',
    domain: 'ml-python',
    projectIds: ['malpdf'],
    proof: '4-modality PDF-TransGraph v4.2 model reaching 99.93% F1-macro across 41,724 PDFs.'
  },
  {
    id: 'conformal',
    label: 'Conformal Prediction',
    domain: 'ml-python',
    projectIds: ['malpdf'],
    proof: 'Mondrian calibration at alpha = 0.01 holding 0.22% external FPR on 3,127 clean publisher PDFs.'
  },
  {
    id: 'pikepdf',
    label: 'pikepdf CDR',
    domain: 'ml-python',
    projectIds: ['malpdf'],
    proof: 'Fail-closed binary Content Disarm and Reconstruction removing active triggers at SSIM 1.00.'
  },
  {
    id: 'pytorch',
    label: 'PyTorch',
    domain: 'ml-python',
    projectIds: ['malpdf'],
    proof: 'Training and evaluation pipeline for the four-modality structural PDF malware detector.'
  },
  {
    id: 'fastapi',
    label: 'FastAPI',
    domain: 'ml-python',
    projectIds: ['malpdf', 'healthapp'],
    proof: 'Serves live MalPDF scanning APIs on Hugging Face Spaces and deterministic HealthApp backend math.'
  },
  {
    id: 'pgvector',
    label: 'pgvector + bge-m3',
    domain: 'ml-python',
    projectIds: ['healthapp'],
    proof: 'Hybrid RAG retrieval hitting 54/55 Hit@1 (0.9909 MRR@10) with Plan V2 draft isolation.'
  },
  {
    id: 'react19',
    label: 'React 19',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle', 'helm', 'heretoslay'],
    proof: 'Drives EcoCycle GIS dispatch, Helm multi-workspace SaaS, and Here to Slay card table state.'
  },
  {
    id: 'vue3',
    label: 'Vue 3',
    domain: 'web-gis-realtime',
    projectIds: ['fashivo'],
    proof: 'Powers Fashivo storefront with Pinia state stores and TanStack Query catalog caching.'
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle'],
    proof: 'End-to-end typed monorepo contracts linking React + OpenLayers to NestJS telemetry APIs.'
  },
  {
    id: 'nestjs',
    label: 'NestJS',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle'],
    proof: 'Ingests high-frequency fleet GPS telemetry through Redis pub/sub into TimescaleDB hypertables.'
  },
  {
    id: 'timescaledb',
    label: 'TimescaleDB',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle'],
    proof: 'Time-series storage retaining route telemetry and supporting shift replay inspection.'
  },
  {
    id: 'redis',
    label: 'Redis',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle'],
    proof: 'Low-latency pub/sub and hot state caching between vehicle GPS ingest and operator broadcasts.'
  },
  {
    id: 'socketio',
    label: 'Socket.IO',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle', 'heretoslay'],
    proof: 'Realtime transport for EcoCycle vehicle streams and Here to Slay multiplayer room turns.'
  },
  {
    id: 'openlayers',
    label: 'OpenLayers + GraphHopper',
    domain: 'web-gis-realtime',
    projectIds: ['ecocycle'],
    proof: 'Interactive Ninh Kieu fleet map with road-snapped route matching and live depot simulation.'
  },
  {
    id: 'flutter',
    label: 'Flutter',
    domain: 'mobile-games-csharp',
    projectIds: ['healthapp', 'pixeladventure'],
    proof: 'Cross-platform UI codebase powering HealthApp (Android/Web, 2,085 tests) and Pixel Adventure.'
  },
  {
    id: 'flame',
    label: 'Flame 1.33',
    domain: 'mobile-games-csharp',
    projectIds: ['pixeladventure'],
    proof: '60fps 2D game loop, Tiled level physics, hazard collisions, and 32x32 sprite FSM states.'
  },
  {
    id: 'csharp-wpf',
    label: 'C# / WPF / ETW',
    domain: 'mobile-games-csharp',
    projectIds: ['pinggate'],
    proof: 'Native Windows Event Tracing UDP endpoint discovery without packet-sniffing kernel drivers.'
  },
  {
    id: 'openvpn',
    label: 'OpenVPN /32',
    domain: 'mobile-games-csharp',
    projectIds: ['pinggate'],
    proof: 'Scoped host routes tested in 60s trials with automatic rollback (168/168 Release tests passed).'
  },
  {
    id: 'aspnet',
    label: 'ASP.NET + SQL Server',
    domain: 'mobile-games-csharp',
    projectIds: ['snackshop'],
    proof: 'Atomic cart-to-order checkout transactions safeguarding inventory in SnackShop storefront.'
  },
  {
    id: 'php-mysql',
    label: 'PHP 8 + MySQL + FCM',
    domain: 'mobile-games-csharp',
    projectIds: ['planex'],
    proof: 'Calendar scheduling, free-slot interval finder, and Firebase Cloud Messaging reminders.'
  }
];

function handleSpotlightMove(event: React.PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
}

export function StackBento({ onSelectProject }: StackBentoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion, paused } = useMotion();
  const [domain, setDomain] = useState<DomainId>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const visibleNodes = useMemo(
    () => (domain === 'all' ? TECH_NODES : TECH_NODES.filter((n) => n.domain === domain)),
    [domain]
  );

  const activeNode = useMemo(() => {
    const id = hoveredNodeId ?? selectedNodeId;
    return id ? TECH_NODES.find((n) => n.id === id) ?? null : null;
  }, [hoveredNodeId, selectedNodeId]);

  const highlightedProjectIds = useMemo(() => {
    if (activeNode) {
      return new Set(activeNode.projectIds);
    }
    if (domain === 'all') {
      return new Set(portfolio.allProjects.map((p) => p.id));
    }
    const ids = new Set<string>();
    TECH_NODES.filter((n) => n.domain === domain).forEach((n) =>
      n.projectIds.forEach((pid) => ids.add(pid))
    );
    return ids;
  }, [activeNode, domain]);

  const matchedProjects = useMemo(
    () => portfolio.allProjects.filter((p) => highlightedProjectIds.has(p.id)),
    [highlightedProjectIds]
  );

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('[data-matrix-block]');
      if (reducedMotion || paused) {
        gsap.set(blocks, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        blocks,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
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

  const handleDomainChange = (next: DomainId) => {
    setDomain(next);
    setHoveredNodeId(null);
    if (selectedNodeId && next !== 'all') {
      const node = TECH_NODES.find((n) => n.id === selectedNodeId);
      if (node && node.domain !== next) setSelectedNodeId(null);
    }
  };

  return (
    <section id="stack" ref={sectionRef} className="px-5 py-24 md:px-10 lg:py-28">
      <div className="mx-auto max-w-[1380px]">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.036em] text-[var(--ink)] md:text-5xl">
            System Matrix &amp; Lab
          </h2>
          <p className="tabular-nums text-sm text-[var(--secondary)]">
            {portfolio.allProjects.length} shipped systems · {TECH_NODES.length} verified technologies
          </p>
        </div>

        {/* Part 1: Interactive Stack-to-Shipped-Proof Optical Circuit Board */}
        <div
          data-matrix-block
          onPointerMove={handleSpotlightMove}
          className="glass-surface bento-spotlight rounded-[24px] p-5 sm:p-6 md:p-8"
        >
          {/* Domain Switcher Rail + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-5">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Filter technologies by engineering domain"
            >
              {DOMAIN_TABS.map((tab) => {
                const isActive = domain === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleDomainChange(tab.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      isActive
                        ? 'liquid-cta'
                        : 'glass-chip hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.short}</span>
                  </button>
                );
              })}
            </div>

            {(selectedNodeId || domain !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setDomain('all');
                  setSelectedNodeId(null);
                  setHoveredNodeId(null);
                }}
                className="liquid-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                <span className="liquid-sheen-layer" aria-hidden="true" />
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset filter</span>
              </button>
            )}
          </div>

          {/* Interactive Technology Node Rail */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Select or hover a technology node to trace shipped systems</span>
              </span>
              <span className="tabular-nums text-[var(--secondary)]">
                {matchedProjects.length} / {portfolio.allProjects.length} active
              </span>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Technology nodes">
              {visibleNodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                const isHovered = hoveredNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onFocus={() => setHoveredNodeId(node.id)}
                    onBlur={() => setHoveredNodeId(null)}
                    onClick={() =>
                      setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
                    }
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? 'liquid-cta'
                        : isHovered
                          ? 'liquid-glass text-[var(--ink)]'
                          : 'glass-chip hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>{node.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Production Proof Readout Strip */}
          <div
            className="inset-well mt-6 flex flex-col justify-between gap-3 rounded-[16px] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5"
            aria-live="polite"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--muted)]">
                {activeNode
                  ? `Active Trace · ${activeNode.label}`
                  : domain === 'all'
                    ? 'Circuit Overview · All 10 Shipped Systems'
                    : `Domain Filter · ${DOMAIN_TABS.find((t) => t.id === domain)?.label ?? ''}`}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink)]">
                {activeNode
                  ? activeNode.proof
                  : 'Every node maps directly to deployed thesis code, scientific research, GIS telemetry, native desktop tools, or web builds below.'}
              </p>
            </div>

            {activeNode && (
              <span className="glass-chip tabular-nums shrink-0 rounded-full px-3 py-1 text-xs font-medium text-[var(--ink)]">
                {activeNode.projectIds.length}{' '}
                {activeNode.projectIds.length === 1 ? 'system' : 'systems'}
              </span>
            )}
          </div>

          {/* Connected 10-System Live Optical Circuit Board */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {portfolio.allProjects.map((project) => {
              const isLit = highlightedProjectIds.has(project.id);
              const primaryMetric = project.metrics[0];
              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject?.(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject?.(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open case study for ${project.title}`}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-[16px] border p-4 transition-all duration-300 ${
                    isLit
                      ? 'border-[var(--surface-border)] bg-[var(--well-bg)] opacity-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                      : 'border-[var(--hairline)] bg-[var(--well-bg)]/35 opacity-55 hover:opacity-85 scale-[0.99]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="tabular-nums text-[11px] font-medium text-[var(--muted)]">
                        {project.index}
                      </span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-all ${
                          isLit && (activeNode || domain !== 'all')
                            ? 'bg-[#30D158] shadow-[0_0_8px_rgba(48,209,88,0.85)]'
                            : isLit
                              ? 'bg-[var(--secondary)]/65'
                              : 'bg-[var(--muted)]/30'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="mt-2 font-display text-[15px] font-semibold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                      {project.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                      {project.category} · {project.year}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--hairline-soft)] pt-2.5">
                    <span className="tabular-nums truncate text-[11px] font-medium text-[var(--secondary)]">
                      {primaryMetric ? primaryMetric.value : project.year}
                    </span>

                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target={/^https?:/.test(project.liveUrl) ? '_blank' : undefined}
                        rel={/^https?:/.test(project.liveUrl) ? 'noopener noreferrer' : undefined}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Open live demo for ${project.title}`}
                        className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 2: Dual Live Playgrounds (7 + 5) */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article
            data-matrix-block
            onPointerMove={handleSpotlightMove}
            className="glass-surface bento-spotlight rounded-[24px] p-6 md:p-7 lg:col-span-7"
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
            data-matrix-block
            onPointerMove={handleSpotlightMove}
            className="glass-surface bento-spotlight rounded-[24px] p-6 md:p-7 lg:col-span-5"
          >
            <AskKhangWidget />
          </article>
        </div>
      </div>
    </section>
  );
}
