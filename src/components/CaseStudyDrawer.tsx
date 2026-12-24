import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Images, Play, X } from 'lucide-react';
import type { Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { MacWindowFrame } from './MacWindowFrame';

export interface CaseStudyDrawerProps {
  project: Project | null;
  onClose: () => void;
  initialMode?: 'screenshots' | 'sandbox';
}

type MediaMode = 'screenshots' | 'sandbox';

export function CaseStudyDrawer({ project, onClose, initialMode = 'screenshots' }: CaseStudyDrawerProps) {
  const { lockScroll, reducedMotion, paused } = useMotion();
  const [mediaMode, setMediaMode] = useState<MediaMode>(initialMode);
  const [activeSlide, setActiveSlide] = useState(0);
  const [sandboxLoaded, setSandboxLoaded] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canSandbox = Boolean(project?.embeddable && project?.liveUrl);
    setMediaMode(initialMode === 'sandbox' && canSandbox ? 'sandbox' : 'screenshots');
    setActiveSlide(0);
    setSandboxLoaded(false);
  }, [project?.id, project?.embeddable, project?.liveUrl, initialMode]);

  useEffect(() => {
    if (mediaMode !== 'sandbox') {
      setSandboxLoaded(false);
    }
  }, [mediaMode]);

  useEffect(() => {
    if (!project) return;

    lockScroll(true);
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const ctx = gsap.context(() => {
      if (reducedMotion || paused) {
        if (backdropRef.current) gsap.set(backdropRef.current, { opacity: 1 });
        if (panelRef.current) gsap.set(panelRef.current, { xPercent: 0, opacity: 1 });
        return;
      }
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { xPercent: 100, opacity: 0.96 },
          { xPercent: 0, opacity: 1, duration: 0.44, ease: 'power4.out' }
        );
      }
    });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
      lockScroll(false);
    };
  }, [project, lockScroll, onClose, reducedMotion, paused]);

  if (!project) return null;

  const gallery = project.gallery;
  const selectedItem = gallery[activeSlide] ?? gallery[0];
  const hasSandbox = Boolean(project.embeddable && project.liveUrl);

  return (
    <div
      className="fixed inset-0 z-[9000] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-drawer-title"
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/52 backdrop-blur-md"
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        style={{ background: 'var(--drawer-bg)' }}
        className="relative z-10 flex h-[100svh] w-full max-w-[820px] flex-col overflow-hidden rounded-l-[28px] border-l border-[var(--surface-border)] text-[var(--ink)] shadow-[-28px_0_90px_rgba(0,0,0,0.44)] backdrop-blur-2xl"
      >
        {/* Top Header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--hairline)] px-6 py-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="glass-chip tabular-nums shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--ink)]">
              {project.index}
            </span>
            <span className="truncate text-xs font-medium text-[var(--secondary)]">
              {project.category} · <span className="tabular-nums">{project.year}</span>
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study drawer"
            className="liquid-glass inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[var(--ink)]"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <span>Close</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div
          className="flex-1 overflow-y-auto px-6 py-8 md:px-8 md:py-10"
          style={{ overscrollBehavior: 'contain' }}
        >
          <div className="border-b border-[var(--hairline)] pb-8">
            <h2
              id="case-drawer-title"
              className="font-display text-3xl font-semibold tracking-[-0.036em] text-[var(--ink)] md:text-5xl"
            >
              {project.title}
            </h2>
            <p className="mt-2 text-sm font-medium text-[var(--secondary)]">
              {project.subtitle}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">{project.role}</p>

            <p className="mt-6 max-w-[64ch] text-base leading-relaxed text-[var(--secondary)]">
              {project.summary}
            </p>

            {/* Primary Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-cta inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
                >
                  <span>{project.liveLabel ?? 'Open Live Demo'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
                >
                  <span className="liquid-sheen-layer" aria-hidden="true" />
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>

          {/* Segmented Media Switcher: Screenshots / Live Sandbox */}
          {(gallery.length > 0 || hasSandbox) && (
            <section className="mt-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                {hasSandbox ? (
                  <div
                    className="liquid-glass inline-flex items-center gap-1 rounded-full p-1"
                    role="tablist"
                    aria-label="Case study preview mode"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mediaMode === 'screenshots'}
                      onClick={() => setMediaMode('screenshots')}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                        mediaMode === 'screenshots'
                          ? 'liquid-cta'
                          : 'text-[var(--secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Images className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Screenshots</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mediaMode === 'sandbox'}
                      onClick={() => setMediaMode('sandbox')}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                        mediaMode === 'sandbox'
                          ? 'liquid-cta'
                          : 'text-[var(--secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Live Sandbox</span>
                    </button>
                  </div>
                ) : (
                  <h3 className="text-xs font-semibold text-[var(--muted)]">
                    Screenshots &amp; Artifacts
                  </h3>
                )}

                {mediaMode === 'screenshots' && gallery.length > 1 && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select screenshot">
                    {gallery.map((item, idx) => {
                      const active = idx === activeSlide;
                      return (
                        <button
                          key={item.src}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                            active
                              ? 'liquid-cta'
                              : 'liquid-glass text-[var(--secondary)] hover:text-[var(--ink)]'
                          }`}
                        >
                          <span>{item.windowLabel ?? `View ${idx + 1}`}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {mediaMode === 'sandbox' && hasSandbox && project.liveUrl ? (
                <div className="overflow-hidden rounded-[20px] border border-[var(--surface-border)] bg-[var(--well-bg)]">
                  <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-2.5">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" aria-hidden="true" />
                      {project.title}
                    </span>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--secondary)] hover:text-[var(--ink)]"
                    >
                      <span>Open tab</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="relative h-[68svh] min-h-[460px] max-h-[640px] w-full bg-[var(--well-bg)] sm:h-auto sm:min-h-[460px] sm:aspect-[16/10]">
                    {!sandboxLoaded && (
                      <div
                        aria-live="polite"
                        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--well-bg)] text-sm font-medium text-[var(--secondary)]"
                      >
                        <span
                          className="h-6 w-6 rounded-full border-2 border-[var(--hairline)] border-t-[var(--ink)] animate-spin"
                          aria-hidden="true"
                        />
                        <span>Loading live sandbox...</span>
                      </div>
                    )}
                    <iframe
                      src={project.liveUrl}
                      title={`${project.title} live interactive demo`}
                      allow="clipboard-write"
                      onLoad={() => setSandboxLoaded(true)}
                      style={{ width: '1px', minWidth: '100%' }}
                      className={`h-full w-px min-w-full border-0 transition-opacity duration-300 ${
                        sandboxLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              ) : selectedItem ? (
                <figure className="space-y-2.5">
                  {selectedItem.isPixelArt ? (
                    <div className="inset-well flex items-center justify-center overflow-x-auto rounded-[20px] p-8">
                      <img
                        src={selectedItem.src}
                        alt={selectedItem.alt}
                        className="pixel-art h-20 w-auto max-w-none"
                      />
                    </div>
                  ) : (
                    <MacWindowFrame
                      src={selectedItem.src}
                      alt={selectedItem.alt}
                      title={selectedItem.windowLabel ?? project.windowLabel}
                      tone={project.backdropTone}
                      eager
                    />
                  )}
                  {selectedItem.caption && (
                    <figcaption className="px-1 text-xs text-[var(--muted)]">
                      {selectedItem.caption}
                    </figcaption>
                  )}
                </figure>
              ) : null}
            </section>
          )}

          {/* Balanced Metrics Grid */}
          {project.metrics.length > 0 && (
            <section className="mt-8">
              <h3 className="text-xs font-semibold text-[var(--muted)]">
                Key Metrics
              </h3>
              <dl
                className={`mt-3 grid grid-cols-2 gap-3 ${
                  project.metrics.length === 4 || project.metrics.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-3'
                }`}
              >
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="inset-well relative overflow-hidden rounded-[20px] p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    />
                    <dt className="text-xs font-medium text-[var(--muted)]">
                      {metric.label}
                    </dt>
                    <dd className="mt-1.5 font-display tabular-nums text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Problem & Architecture */}
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <section className="inset-well rounded-[20px] p-5">
              <h3 className="text-xs font-semibold text-[var(--ink)]">
                Problem
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--secondary)]">
                {project.problem}
              </p>
            </section>

            <section className="inset-well rounded-[20px] p-5">
              <h3 className="text-xs font-semibold text-[var(--ink)]">
                Architecture
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--secondary)]">
                {project.architecture}
              </p>
            </section>
          </div>

          {/* Engineering Outcomes */}
          {project.highlights.length > 0 && (
            <section className="mt-8 border-t border-[var(--hairline)] pt-6">
              <h3 className="text-xs font-semibold text-[var(--muted)]">
                Outcomes
              </h3>
              <ul className="mt-4 space-y-2.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[var(--secondary)]"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--secondary)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Technology Pills */}
          <section className="mt-8 border-t border-[var(--hairline)] pt-6">
            <h3 className="text-xs font-semibold text-[var(--muted)]">
              Technologies
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="glass-chip rounded-full px-3.5 py-1 text-xs font-medium"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </aside>
    </div>
  );
}
