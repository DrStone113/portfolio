import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Pause, Play, Sun, X } from 'lucide-react';
import { portfolio } from '../data/portfolio';
import { useLocalClock, useMotion } from '../lib/motion';
import { LiquidLensBackdrop } from './LiquidGlassFilters';

const NAV_ITEMS = [
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'stack', label: 'Lab & Stack', href: '#stack' },
  { id: 'timeline', label: 'Education', href: '#timeline' },
  { id: 'contact', label: 'Contact', href: '#contact' }
];

export function Navbar() {
  const { theme, toggleTheme, paused, togglePaused, scrollTo } = useMotion();
  const clock = useLocalClock(portfolio.profile.timezone);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [capsule, setCapsule] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0
  });

  useEffect(() => {
    const updateActive = () => {
      const probeY = window.scrollY + window.innerHeight * 0.34;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const bottom = top + rect.height;
        if (probeY >= top && probeY <= bottom) {
          current = item.id;
          break;
        }
      }
      if (window.scrollY < 260) current = '';
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0 && window.scrollY >= maxScroll - 120) current = 'contact';
      setActiveId(current);
    };

    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    updateActive();
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  useEffect(() => {
    const navEl = navRef.current;
    const activeEl = activeId ? linkRefs.current[activeId] : null;
    if (!navEl || !activeEl) {
      setCapsule((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = activeEl.getBoundingClientRect();
    setCapsule({
      left: linkRect.left - navRect.left,
      width: linkRect.width,
      opacity: 1
    });
  }, [activeId]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string, id?: string) => {
    e.preventDefault();
    setMenuOpen(false);
    if (id) setActiveId(id);
    scrollTo(href, { offset: -80 });
  };

  const shortClock = clock.slice(0, 5);
  const isLight = theme === 'light';

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 flex justify-center px-3 sm:px-5">
        <div
          onPointerMove={handlePointerMove}
          className="liquid-glass liquid-glass-nav has-liquid-lens pointer-events-auto flex h-[50px] w-[min(100%,940px)] items-center justify-between gap-2 rounded-full px-2.5 sm:px-3.5"
        >
          <LiquidLensBackdrop radius={25} bezelPx={18} scale={30} preBlur={1.1} />
          <span className="liquid-sheen-layer" aria-hidden="true" />

          {/* Etched-glass monogram square + brand */}
          <a
            href="#hero"
            onClick={(e) => handleLink(e, '#hero', '')}
            className="group inline-flex shrink-0 items-center gap-2 rounded-full py-1 pl-0.5 pr-2.5 transition-colors hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
          >
            <span
              className={`flex h-[26px] w-[26px] items-center justify-center rounded-[8px] border text-[9px] font-semibold tracking-[-0.03em] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] ${
                isLight
                  ? 'border-black/[0.12] bg-white/80 text-[#0E1015]'
                  : 'border-white/[0.22] bg-white/[0.08] text-[#F4F5F8]'
              }`}
            >
              TNK
            </span>
            <span className="font-display text-[13.5px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Khang
            </span>
          </a>

          {/* Primary Links with tactile colorless sliding capsule */}
          <nav ref={navRef} aria-label="Primary" className="relative hidden items-center gap-0.5 lg:flex">
            <span
              aria-hidden="true"
              className="nav-active-capsule pointer-events-none absolute top-0 bottom-0 left-0 rounded-full"
              style={{
                width: `${capsule.width}px`,
                transform: `translate3d(${capsule.left}px, 0, 0)`,
                opacity: capsule.opacity
              }}
            />
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  ref={(el) => {
                    linkRefs.current[item.id] = el;
                  }}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href, item.id)}
                  className={`relative z-10 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[var(--ink)]'
                      : 'text-[var(--secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1">
            <span className="hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-[var(--secondary)] md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
              <span>
                {portfolio.profile.cityShort} &middot; {shortClock}
              </span>
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.12]"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Optical Quartz' : 'Obsidian Studio'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={togglePaused}
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.12]"
              aria-label={paused ? 'Play motion' : 'Pause motion'}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.12] lg:hidden"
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
        <div className="fixed inset-x-3 top-[70px] z-50 sm:inset-x-5 lg:hidden">
          <div className="liquid-glass liquid-glass-panel rounded-[26px] p-3">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href, item.id)}
                  className={`rounded-full px-4 py-3 text-[15px] font-medium transition-colors ${
                    activeId === item.id
                      ? 'bg-[var(--chip-bg)] text-[var(--ink)]'
                      : 'text-[var(--ink)] hover:bg-[var(--chip-bg)]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 flex items-center justify-between border-t border-[var(--hairline)] px-4 pt-3 pb-1 text-xs tabular-nums text-[var(--secondary)]">
              <span>
                {portfolio.profile.cityShort} &middot; {clock} {portfolio.profile.tzLabel}
              </span>
              <span className="text-[var(--ink)]">
                {theme === 'dark' ? 'Obsidian Studio' : 'Optical Quartz'}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
