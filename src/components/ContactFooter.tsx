import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Cpu, Github, Phone } from 'lucide-react';
import { portfolio } from '../data/portfolio';
import { useLocalClock, useMotion } from '../lib/motion';

export function ContactFooter() {
  const { reducedMotion, paused } = useMotion();
  const timeStr = useLocalClock(portfolio.profile.timezone);
  const [copied, setCopied] = useState(false);

  const isStatic = reducedMotion || paused;

  const handleCopyEmail = async () => {
    const email = portfolio.profile.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer
      id="contact"
      style={{ background: 'var(--footer-bg)' }}
      className={`relative overflow-hidden px-5 pt-24 pb-12 text-[var(--ink)] md:px-10 lg:pt-32 lg:pb-14 ${
        isStatic ? 'relative z-10' : 'lg:sticky lg:bottom-0 lg:z-0'
      }`}
    >
      {/* Subtle colorless studio light pool behind the sculpted optical monoliths */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/4 h-[360px] w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,246,232,0.14)_0%,rgba(220,235,255,0.06)_45%,transparent_72%)] blur-[54px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] bottom-6 h-[280px] w-[440px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.10)_0%,rgba(200,218,240,0.05)_48%,transparent_72%)] blur-[56px]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        {/* Top Live Coordinates Rail */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-6 text-xs font-medium tracking-[0.04em] text-[var(--secondary)]">
          <span className="tabular-nums">
            10.0452°N, 105.7469°E · CAN THO, VIETNAM · {timeStr} {portfolio.profile.tzLabel}
          </span>
          <span className="tabular-nums text-[var(--muted)]">
            GRADUATING {portfolio.profile.graduation.toUpperCase()} · GPA {portfolio.profile.gpa}
          </span>
        </div>

        {/* Monumental Curtain Headline */}
        <div className="pt-12 pb-10 lg:pt-16 lg:pb-12">
          <h2 className="font-display text-[clamp(2.85rem,7.2vw,6.1rem)] leading-[0.94] font-semibold tracking-[-0.042em] text-[var(--ink)]">
            Let&apos;s build
            <br />
            real systems.
          </h2>
          <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-[var(--secondary)] md:text-lg">
            {portfolio.profile.availability}.
          </p>
        </div>

        {/* 4-Column Sculpted Optical Action Monolith Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 pb-12">
          {/* 1. Primary Copy Email Monolith */}
          <button
            type="button"
            onClick={handleCopyEmail}
            className="liquid-glass group flex min-h-[148px] cursor-pointer flex-col justify-between rounded-[24px] p-6 text-left lg:col-span-5"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <div className="flex w-full items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--muted)]">
                Direct Email
              </span>
              {copied ? (
                <span className="liquid-cta inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied to clipboard
                </span>
              ) : (
                <Copy
                  className="h-4 w-4 text-[var(--muted)] transition-colors group-hover:text-[var(--ink)]"
                  aria-hidden="true"
                />
              )}
            </div>

            <div>
              <p className="font-display text-xl font-semibold tracking-[-0.025em] text-[var(--ink)] break-all sm:text-2xl">
                {portfolio.profile.email}
              </p>
              <p className="mt-1 text-xs text-[var(--secondary)]">
                Click to copy address
              </p>
            </div>
          </button>

          {/* 2. GitHub Portal Monolith */}
          <a
            href={portfolio.profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass group flex min-h-[148px] flex-col justify-between rounded-[24px] p-6 lg:col-span-3"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <div className="flex w-full items-center justify-between gap-2">
              <Github className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
              <ArrowUpRight
                className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]"
                aria-hidden="true"
              />
            </div>

            <div>
              <p className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {portfolio.profile.githubLabel}
              </p>
              <p className="tabular-nums mt-1 text-xs text-[var(--secondary)]">
                {portfolio.allProjects.length} Public Systems
              </p>
            </div>
          </a>

          {/* 3. Hugging Face Live Space Monolith */}
          <a
            href={portfolio.profile.hfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass group flex min-h-[148px] flex-col justify-between rounded-[24px] p-6 lg:col-span-2"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <div className="flex w-full items-center justify-between gap-2">
              <Cpu className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
              <ArrowUpRight
                className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]"
                aria-hidden="true"
              />
            </div>

            <div>
              <p className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
                MalPDF Workbench
              </p>
              <p className="mt-1 text-xs text-[var(--secondary)]">
                ONNX + CDR
              </p>
            </div>
          </a>

          {/* 4. Direct Phone Monolith */}
          <a
            href={portfolio.profile.phoneHref}
            className="liquid-glass group flex min-h-[148px] flex-col justify-between rounded-[24px] p-6 lg:col-span-2"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <div className="flex w-full items-center justify-between gap-2">
              <Phone className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
              <ArrowUpRight
                className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]"
                aria-hidden="true"
              />
            </div>

            <div>
              <p className="tabular-nums font-display text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {portfolio.profile.phone}
              </p>
              <p className="mt-1 text-xs text-[var(--secondary)]">
                Direct Line
              </p>
            </div>
          </a>
        </div>

        {/* Bottom Legal Line */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6 text-xs text-[var(--muted)]">
          <span>
            © 2026 {portfolio.profile.name} · {portfolio.profile.degree}
          </span>
          <span className="text-[var(--secondary)]">{portfolio.profile.university}</span>
        </div>
      </div>
    </footer>
  );
}
