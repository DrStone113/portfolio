import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Phone } from 'lucide-react';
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
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer
      id="contact"
      style={{ background: 'var(--footer-bg)' }}
      className={`relative overflow-hidden px-5 pt-24 pb-12 text-[var(--ink)] md:px-10 lg:pt-32 lg:pb-14 ${
        isStatic ? 'relative z-10' : 'lg:sticky lg:bottom-0 lg:z-0'
      }`}
    >
      {/* Luminous atmospheric glow behind the footer glass capsules */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-[340px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(10,132,255,0.34)_0%,rgba(90,200,250,0.16)_42%,transparent_72%)] blur-[44px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] bottom-6 h-[260px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.24)_0%,rgba(56,189,248,0.14)_46%,transparent_72%)] blur-[48px]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-6 text-sm text-[var(--secondary)]">
          <span className="inline-flex items-center gap-2 font-medium text-[var(--accent)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            Contact
          </span>
          <span className="tabular-nums">
            {portfolio.profile.university} · GPA {portfolio.profile.gpa} · Graduating{' '}
            {portfolio.profile.graduation}
          </span>
        </div>

        <div className="py-12 lg:py-16">
          <h2 className="font-display text-[clamp(2.6rem,6.2vw,5.4rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-[var(--ink)]">
            Get in touch.
          </h2>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[var(--secondary)] md:text-lg">
            {portfolio.profile.availability}.
          </p>

          {/* Wet-Crystal Liquid Glass Action Pills */}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="liquid-glass group inline-flex cursor-pointer items-center gap-3 rounded-full px-5 py-3 text-sm font-medium text-[var(--ink)] md:text-[15px]"
            >
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <span>{portfolio.profile.email}</span>
              {copied ? (
                <span className="liquid-cta inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Copied
                </span>
              ) : (
                <Copy
                  className="h-4 w-4 text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
            </button>

            <a
              href={portfolio.profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[var(--ink)]"
            >
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
            </a>

            <a
              href={portfolio.profile.hfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[var(--ink)]"
            >
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <span>Hugging Face</span>
              <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
            </a>

            <a
              href={portfolio.profile.phoneHref}
              className="liquid-glass inline-flex items-center gap-2 rounded-full px-5 py-3 tabular-nums text-sm font-medium text-[var(--secondary)] hover:text-[var(--ink)]"
            >
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{portfolio.profile.phone}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6 text-xs text-[var(--muted)]">
          <span>
            © 2026 {portfolio.profile.name} · {portfolio.profile.degree}
          </span>
          <span className="tabular-nums text-[var(--secondary)]">
            {portfolio.profile.location} · {timeStr} {portfolio.profile.tzLabel}
          </span>
        </div>
      </div>
    </footer>
  );
}
