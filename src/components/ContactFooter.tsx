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
      className={`border-t border-white/[0.08] bg-[#111113] px-5 pt-20 pb-10 text-[#F4F4F5] md:px-10 lg:pt-28 lg:pb-12 ${
        isStatic ? 'relative z-10' : 'lg:sticky lg:bottom-0 lg:z-0'
      }`}
    >
      <div className="mx-auto max-w-[1380px]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6 font-mono-tech text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
          <span className="text-[#D9FF00]">05 / CONTACT</span>
          <span>
            {portfolio.profile.university} · GPA {portfolio.profile.gpa} · Graduating{' '}
            {portfolio.profile.graduation}
          </span>
        </div>

        {/* Oversized Editorial CTA Headline */}
        <div className="py-12 lg:py-16">
          <h2 className="font-display text-[clamp(2.5rem,7.2vw,6.4rem)] leading-[0.94] font-bold tracking-[-0.04em] text-[#F4F4F5]">
            LET&apos;S BUILD
            <br />
            <span className="text-[#D9FF00]">SOMETHING</span>
          </h2>

          <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-[#A1A1AA]">
            {portfolio.profile.availability}.
          </p>

          {/* One-Click Email Copy + Primary Links */}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group relative inline-flex cursor-pointer items-center gap-3 border border-white/[0.16] bg-[#09090B] px-5 py-3.5 font-mono-tech text-sm text-[#F4F4F5] transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00] md:text-base"
            >
              <span>{portfolio.profile.email}</span>
              {copied ? (
                <span className="inline-flex items-center gap-1 bg-[#D9FF00] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#09090B]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  COPIED
                </span>
              ) : (
                <Copy
                  className="h-4 w-4 text-[#71717A] transition-colors group-hover:text-[#D9FF00]"
                  aria-hidden="true"
                />
              )}
            </button>

            <a
              href={portfolio.profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/[0.12] bg-[#09090B] px-4 py-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={portfolio.profile.hfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/[0.12] bg-[#09090B] px-4 py-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00]"
            >
              <span>Hugging Face</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={portfolio.profile.phoneHref}
              className="inline-flex items-center gap-2 border border-white/[0.12] bg-[#09090B] px-4 py-3.5 font-mono-tech text-xs tracking-[0.04em] text-[#A1A1AA] transition-colors hover:border-white/30 hover:text-[#F4F4F5]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{portfolio.profile.phone}</span>
            </a>
          </div>
        </div>

        {/* Bottom Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 font-mono-tech text-xs text-[#71717A]">
          <span>
            © 2026 {portfolio.profile.name} · {portfolio.profile.degree}
          </span>
          <span className="text-[#A1A1AA]">
            {portfolio.profile.location} · {timeStr} {portfolio.profile.tzLabel}
          </span>
        </div>
      </div>
    </footer>
  );
}
