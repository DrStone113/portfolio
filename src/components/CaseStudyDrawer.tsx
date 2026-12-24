import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Play, Square, X } from 'lucide-react';
import type { Project } from '../data/portfolio';
import { gsap, useMotion } from '../lib/motion';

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
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        className="relative z-10 flex h-[100svh] w-full max-w-[780px] flex-col border-l border-white/[0.08] bg-[#09090B] text-[#F4F4F5]"
      >
        {/* Sticky Drawer Header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#09090B]/95 px-6 py-4 backdrop-blur-md md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-mono-tech shrink-0 border border-[#D9FF00]/40 bg-[#D9FF00]/10 px-2 py-0.5 text-[11px] font-medium text-[#D9FF00]">
              {project.index}
            </span>
            <span className="font-mono-tech truncate text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
              {project.category} · {project.year}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study drawer"
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/[0.12] bg-[#111113] px-3 font-mono-tech text-xs text-[#F4F4F5] transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00]"
          >
            <span>ESC</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div
          className="flex-1 overflow-y-auto px-6 py-8 md:px-8 md:py-10"
          style={{ overscrollBehavior: 'contain' }}
        >
          <div className="border-b border-white/[0.08] pb-8">
            <h2
              id="case-drawer-title"
              className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F4F5] md:text-5xl"
            >
              {project.title}
            </h2>
            <p className="mt-2 font-mono-tech text-xs uppercase tracking-[0.12em] text-[#A1A1AA]">
              {project.subtitle}
            </p>
            <p className="mt-1 text-sm text-[#71717A]">{project.role}</p>

            <p className="mt-6 max-w-[65ch] text-base leading-relaxed text-[#E4E4E7]">
              {project.summary}
            </p>

            {/* Primary Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#D9FF00] px-4 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#09090B] transition-transform hover:-translate-y-0.5"
                >
                  <span>{project.liveLabel ?? 'Live Demo'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              {project.embeddable && project.liveUrl && (
                <button
                  type="button"
                  onClick={() => setInlineDemoOpen((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-2 border border-white/[0.16] bg-[#111113] px-4 py-2.5 font-mono-tech text-xs font-medium uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00]"
                >
                  {inlineDemoOpen ? (
                    <>
                      <Square className="h-3 w-3" aria-hidden="true" />
                      <span>Close Inline Demo</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Run Inline Demo</span>
                    </>
                  )}
                </button>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-white/[0.12] bg-transparent px-4 py-2.5 font-mono-tech text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA] transition-colors hover:border-white/30 hover:text-[#F4F4F5]"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </div>

          {/* Optional Inline Iframe Demo (mounted ONLY on user click) */}
          {inlineDemoOpen && project.embeddable && project.liveUrl && (
            <section className="mt-8 border border-[#D9FF00]/35 bg-[#111113]">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#D9FF00]">
                  Interactive Sandbox · {project.title}
                </span>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5]"
                >
                  <span>Pop out</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
              <div className="relative aspect-[16/10] w-full bg-[#09090B]">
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

          {/* Verified Metrics Grid */}
          {project.metrics.length > 0 && (
            <section className="mt-8">
              <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#71717A]">
                Verified Metrics
              </h3>
              <dl
                className={`mt-3 grid grid-cols-2 gap-px border border-white/[0.08] bg-white/[0.08] ${
                  project.metrics.length === 4 || project.metrics.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-3'
                }`}
              >
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="bg-[#111113] p-4">
                    <dt className="font-mono-tech text-[11px] text-[#71717A]">
                      {metric.label}
                    </dt>
                    <dd className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Problem & Architecture */}
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <section className="border-t border-white/[0.08] pt-5">
              <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#D9FF00]">
                Problem Statement
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                {project.problem}
              </p>
            </section>

            <section className="border-t border-white/[0.08] pt-5">
              <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#D9FF00]">
                Architecture &amp; Approach
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                {project.architecture}
              </p>
            </section>
          </div>

          {/* Engineering Highlights */}
          {project.highlights.length > 0 && (
            <section className="mt-10 border-t border-white/[0.08] pt-6">
              <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#71717A]">
                Key Engineering Outcomes
              </h3>
              <ul className="mt-4 space-y-2.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#E4E4E7]"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#D9FF00]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Gallery Screenshots */}
          {project.gallery.length > 0 && (
            <section className="mt-10 border-t border-white/[0.08] pt-6">
              <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#71717A]">
                Real Captures &amp; Artifacts
              </h3>
              <div className="mt-4 grid gap-4">
                {project.gallery.map((item) => (
                  <figure
                    key={item.src}
                    className="overflow-hidden border border-white/[0.08] bg-[#111113]"
                  >
                    <div
                      className={
                        item.isPixelArt
                          ? 'flex items-center justify-center overflow-x-auto bg-[#09090B] p-6'
                          : 'bg-[#09090B]'
                      }
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading="lazy"
                        className={
                          item.isPixelArt
                            ? 'pixel-art h-16 w-auto max-w-none'
                            : 'h-auto w-full object-cover'
                        }
                      />
                    </div>
                    {item.caption && (
                      <figcaption className="border-t border-white/[0.08] px-4 py-2.5 font-mono-tech text-[11px] text-[#A1A1AA]">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Stack Tags */}
          <section className="mt-10 border-t border-white/[0.08] pt-6">
            <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#71717A]">
              Technologies
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="border border-white/[0.1] bg-[#111113] px-3 py-1 font-mono-tech text-xs text-[#D4D4D8]"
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
