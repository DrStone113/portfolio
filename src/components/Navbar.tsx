import { useState } from 'react';
import { Menu, Moon, Pause, Play, Sun, X } from 'lucide-react';
import { portfolio } from '../data/portfolio';
import { useLocalClock, useMotion } from '../lib/motion';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'Contact', href: '#contact' }
];

export function Navbar() {
  const { theme, toggleTheme, paused, togglePaused, scrollTo } = useMotion();
  const clock = useLocalClock(portfolio.profile.timezone);
  const [menuOpen, setMenuOpen] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(href, { offset: -84 });
  };

  const shortClock = clock.slice(0, 5);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 flex justify-center px-3 sm:px-5">
        <div
          onPointerMove={handlePointerMove}
          className="liquid-glass liquid-glass-refract liquid-sheen pointer-events-auto flex h-[54px] w-[min(100%,1120px)] items-center justify-between gap-2 rounded-full px-3 sm:px-4 md:px-5"
        >
          {/* Brand Pill */}
          <a
            href="#hero"
            onClick={(e) => handleLink(e, '#hero')}
            className="group inline-flex shrink-0 items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-white/[0.08]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#64D2FF] to-[#0A84FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_4px_12px_rgba(10,132,255,0.45)]">
              <span className="h-2 w-2 rounded-full bg-white" />
            </span>
            <span className="font-display text-sm font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Khang
            </span>
          </a>

          {/* Primary Links (Title Case) */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[var(--secondary)] transition-all duration-200 hover:bg-white/[0.12] hover:text-[var(--ink)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums text-[var(--secondary)] xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
              <span>
                {portfolio.profile.cityShort} &middot; {shortClock}
              </span>
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-white/[0.14]"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Tahoe Light' : 'Midnight Ocean'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={togglePaused}
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-white/[0.14]"
              aria-label={paused ? 'Play motion' : 'Pause motion'}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-white/[0.14] lg:hidden"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Rounded Frosted Mobile Dropdown */}
      {menuOpen && (
        <div className="fixed inset-x-3 top-[74px] z-50 sm:inset-x-5 lg:hidden">
          <div className="liquid-glass rounded-[28px] p-3">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className="rounded-full px-4 py-3 text-[15px] font-medium text-[var(--ink)] transition-colors hover:bg-white/[0.12]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 flex items-center justify-between border-t border-[var(--hairline)] px-4 pt-3 pb-1 text-xs tabular-nums text-[var(--secondary)]">
              <span>
                {portfolio.profile.cityShort} &middot; {clock} {portfolio.profile.tzLabel}
              </span>
              <span className="text-[var(--accent)]">
                {theme === 'dark' ? 'Midnight Ocean' : 'Tahoe Light'}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
