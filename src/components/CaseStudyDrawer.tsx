import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Play, Square, X } from 'lucide-react';
import type { Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';
import { MacWindowFrame } from './MacWindowFrame';

export interface CaseStudyDrawerProps {
  project: Project | null;
  onClose: () => void;
}

export function CaseStudyDrawer({ project, onClose }: CaseStudyDrawerProps) {
  const { lockScroll, reducedMotion, paused } = useMotion();
  const [inlineDemoOpen, setInlineDemoOpen] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setInlineDemoOpen(false);
  }, [project?.id]);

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
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-md"
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        style={{ background: 'var(--drawer-bg)' }}
        className="relative z-10 flex h-[100svh] w-full max-w-[800px] flex-col overflow-hidden rounded-l-[32px] border-l border-[var(--surface-border)] text-[var(--ink)] shadow-[-28px_0_90px_rgba(0,0,0,0.42)] backdrop-blur-2xl"
      >
        {/* Top Frosted Sheet Header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--hairline)] px-6 py-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="glass-chip tabular-nums shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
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
            <span>Close</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Sheet Body */}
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

            {/* Pill Actions */}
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

              {project.embeddable && project.liveUrl && (
                <button
                  type="button"
                  onClick={() => setInlineDemoOpen((prev) => !prev)}
                  className="liquid-glass inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
                >
                  {inlineDemoOpen ? (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Close Inline Demo</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Try Inline</span>
                    </>
                  )}
                </button>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>

          {/* Optional Lazy Inline Iframe Sandbox */}
          {inlineDemoOpen && project.embeddable && project.liveUrl && (
            <section className="mt-8 overflow-hidden rounded-[24px] border border-[var(--surface-border)] bg-[var(--well-bg)]">
              <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                  Interactive Sandbox · {project.title}
                </span>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  <span>Open tab</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="relative aspect-[16/10] w-full bg-white">
                <iframe
                  src={project.liveUrl}
                  title={`${project.title} live interactive demo`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </section>
          )}

          {/* Balanced Metrics Grid */}
          {project.metrics.length > 0 && (
            <section className="mt-8">
              <h3 className="text-xs font-semibold tracking-[-0.01em] text-[var(--muted)]">
                Verified Metrics
              </h3>
              <dl
                className={`mt-3 grid grid-cols-2 gap-3 ${
                  project.metrics.length === 4 || project.metrics.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-3'
                }`}
              >
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="inset-well rounded-[20px] p-4">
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
              <h3 className="text-xs font-semibold text-[var(--accent)]">
                Problem Statement
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--secondary)]">
                {project.problem}
              </p>
            </section>

            <section className="inset-well rounded-[20px] p-5">
              <h3 className="text-xs font-semibold text-[var(--accent)]">
                Architecture &amp; Approach
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--secondary)]">
                {project.architecture}
              </p>
            </section>
          </div>

          {/* Engineering Highlights */}
          {project.highlights.length > 0 && (
            <section className="mt-8 border-t border-[var(--hairline)] pt-6">
              <h3 className="text-xs font-semibold text-[var(--muted)]">
                Key Outcomes
              </h3>
              <ul className="mt-4 space-y-2.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[var(--secondary)]"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Real Captures & Artifacts */}
          {project.gallery.length > 0 && (
            <section className="mt-8 border-t border-[var(--hairline)] pt-6">
              <h3 className="text-xs font-semibold text-[var(--muted)]">
                Real Captures &amp; Artifacts
              </h3>
              <div className="mt-4 grid gap-5">
                {project.gallery.map((item) => (
                  <figure key={item.src} className="space-y-2">
                    {item.isPixelArt ? (
                      <div className="inset-well flex items-center justify-center overflow-x-auto rounded-[20px] p-6">
                        <img
                          src={item.src}
                          alt={item.alt}
                          loading="lazy"
                          className="pixel-art h-16 w-auto max-w-none"
                        />
                      </div>
                    ) : (
                      <MacWindowFrame
                        src={item.src}
                        alt={item.alt}
                        title={item.windowLabel ?? project.windowLabel}
                        tone={project.backdropTone}
                      />
                    )}
                    {item.caption && (
                      <figcaption className="px-1 text-xs text-[var(--muted)]">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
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
