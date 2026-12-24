import { useEffect, useState } from 'react';
import { Menu, Pause, Play, X } from 'lucide-react';
import { portfolio } from '../data/portfolio';
import { useLocalClock, useMotion } from '../lib/motion';

const NAV_ITEMS = [
  { index: '01', label: 'About', href: '#about' },
  { index: '02', label: 'Work', href: '#work' },
  { index: '03', label: 'Stack', href: '#stack' },
  { index: '04', label: 'Timeline', href: '#timeline' },
  { index: '', label: 'Contact', href: '#contact' }
];

export function Navbar() {
  const { paused, togglePaused, scrollTo } = useMotion();
  const clock = useLocalClock(portfolio.profile.timezone);
  const [condensed, setCondensed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCondensed(y > 48);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.max(0, Math.min(1, y / max)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(href, { offset: -64 });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        condensed
          ? 'bg-[#09090B]/92 py-2.5 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-[#09090B]/60 py-4 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 md:px-10">
        <a
          href="#hero"
          onClick={(e) => handleLink(e, '#hero')}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap"
        >
          <span className="inline-block h-2 w-2 bg-[#D9FF00] transition-transform duration-200 group-hover:scale-125" />
          <span className="font-display text-sm font-semibold tracking-tight text-[#F4F4F5] md:text-[15px]">
            TNK<span className="text-[#71717A]">.dev</span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLink(e, item.href)}
              className="group inline-flex items-baseline gap-1.5 whitespace-nowrap font-mono-tech text-[12px] tracking-[0.06em] text-[#A1A1AA] uppercase transition-colors hover:text-[#D9FF00]"
            >
              {item.index && <span className="text-[#71717A] group-hover:text-[#D9FF00]/70">{item.index}</span>}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-[#111113]/80 px-3 py-1 font-mono-tech text-[11px] tracking-[0.08em] text-[#A1A1AA] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9FF00]" />
            <span>
              {portfolio.profile.cityShort} &middot; {clock} {portfolio.profile.tzLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={togglePaused}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#111113] px-3 font-mono-tech text-[11px] tracking-[0.06em] text-[#F4F4F5] uppercase transition-colors hover:border-[#D9FF00] hover:text-[#D9FF00]"
            aria-label={paused ? 'Play motion' : 'Pause motion'}
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#111113] text-[#F4F4F5] lg:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="border-t border-white/[0.08] bg-[#09090B]/98 px-5 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className="flex items-center justify-between border-b border-white/[0.06] py-3 font-mono-tech text-xs tracking-[0.08em] text-[#F4F4F5] uppercase last:border-b-0 hover:text-[#D9FF00]"
              >
                <span>{item.label}</span>
                <span className="text-[#71717A]">{item.index || '→'}</span>
              </a>
            ))}
          </nav>
          <p className="mt-3 font-mono-tech text-[11px] tracking-[0.08em] text-[#71717A]">
            {portfolio.profile.cityShort} &middot; {clock} {portfolio.profile.tzLabel}
          </p>
        </div>
      )}

      {/* #D9FF00 Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-left bg-[#D9FF00]"
        style={{ transform: `scaleX(${progress.toFixed(4)})` }}
      />
    </header>
  );
}
