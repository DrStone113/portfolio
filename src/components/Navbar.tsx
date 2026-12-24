import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  Menu,
  Moon,
  Pause,
  Play,
  Search,
  Sun,
  X
} from 'lucide-react';
import { portfolio, type Project } from '../data/portfolio';
import { useLocalClock, useMotion } from '../lib/motion';
import { LiquidLensBackdrop } from './LiquidGlassFilters';

export interface NavbarProps {
  onSelectProject?: (project: Project) => void;
}

const NAV_ITEMS = [
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'stack', label: 'System Matrix', href: '#stack' },
  { id: 'timeline', label: 'Chronograph', href: '#timeline' },
  { id: 'contact', label: 'Contact', href: '#contact' }
];

export function Navbar({ onSelectProject }: NavbarProps) {
  const { theme, toggleTheme, paused, togglePaused, scrollTo, lockScroll } = useMotion();
  const clock = useLocalClock(portfolio.profile.timezone);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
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
    const measureCapsule = () => {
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
    };

    measureCapsule();
    window.addEventListener('resize', measureCapsule);
    return () => window.removeEventListener('resize', measureCapsule);
  }, [activeId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen(false);
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape' && paletteOpen) {
        e.preventDefault();
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen]);

  useEffect(() => {
    if (!paletteOpen) return;
    lockScroll(true);
    setQuery('');
    setHighlightIdx(0);
    const id = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(id);
      lockScroll(false);
    };
  }, [paletteOpen, lockScroll]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return portfolio.allProjects;
    return portfolio.allProjects.filter((p) => {
      const haystack = [
        p.index,
        p.title,
        p.subtitle,
        p.category,
        p.tags.join(' '),
        p.metrics.map((m) => `${m.label} ${m.value}`).join(' ')
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [query]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.profile.email);
    } catch {
      // Ignore if clipboard API blocked
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSelectProject = (project: Project) => {
    setPaletteOpen(false);
    onSelectProject?.(project);
  };

  const handlePaletteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const total = filteredProjects.length + 1; // +1 for Copy Email row
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((i) => (i + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) => (i - 1 + total) % total);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightIdx < filteredProjects.length) {
        const target = filteredProjects[highlightIdx];
        if (target) handleSelectProject(target);
      } else {
        handleCopyEmail();
      }
    }
  };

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
          className="liquid-glass liquid-glass-nav has-liquid-lens pointer-events-auto flex h-[52px] w-[min(100%,1120px)] items-center justify-between gap-2 rounded-full px-2.5 sm:px-3.5"
        >
          <LiquidLensBackdrop radius={26} bezelPx={18} scale={30} preBlur={1.1} />
          <span className="liquid-sheen-layer" aria-hidden="true" />

          {/* Etched-glass monogram square + brand */}
          <a
            href="#hero"
            onClick={(e) => handleLink(e, '#hero', '')}
            className="group inline-flex shrink-0 items-center gap-2 rounded-full py-1 pl-0.5 pr-2 transition-colors hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
          >
            <span
              className={`flex h-[28px] w-[28px] items-center justify-center rounded-[9px] border text-[9px] font-semibold tracking-[-0.03em] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] ${
                isLight
                  ? 'border-black/[0.12] bg-white/85 text-[#0E1015]'
                  : 'border-white/[0.24] bg-white/[0.08] text-[#F4F5F8]'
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
                  className={`relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-200 ${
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

          {/* Right Optical Control Cluster */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <span className="font-mono-tech hidden items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium tabular-nums text-[var(--secondary)] md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
              <span>
                {portfolio.profile.cityShort} · {shortClock}
              </span>
            </span>

            {/* Command Palette Lens Trigger */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setPaletteOpen(true);
              }}
              aria-label="Open 10 Builds command palette"
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition-colors sm:px-3 ${
                isLight
                  ? 'border-black/[0.10] bg-black/[0.04] text-[#0E1015] hover:bg-black/[0.08]'
                  : 'border-white/[0.14] bg-white/[0.06] text-[#F4F5F8] hover:bg-white/[0.12]'
              }`}
            >
              <Search className="h-3.5 w-3.5 text-[var(--secondary)]" />
              <span className="tabular-nums">10 Builds</span>
              <span
                className={`font-mono-tech hidden items-center gap-0.5 rounded px-1 py-0.5 text-[10px] leading-none sm:inline-flex ${
                  isLight ? 'bg-black/[0.06] text-[#454B57]' : 'bg-white/[0.10] text-[#B0B6C3]'
                }`}
              >
                <Command className="h-2.5 w-2.5" />K
              </span>
            </button>

            {/* Circular Optical Iris Theme Toggle */}
            <button
              type="button"
              onClick={(e) => toggleTheme({ clientX: e.clientX, clientY: e.clientY })}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.12]"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Optical Quartz' : 'Obsidian Studio'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Motion Toggle */}
            <button
              type="button"
              onClick={togglePaused}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.12] sm:px-2.5"
              aria-label={paused ? 'Play motion' : 'Pause motion'}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.12] lg:hidden"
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
        <div className="fixed inset-x-3 top-[72px] z-50 sm:inset-x-5 lg:hidden">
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
            <div className="font-mono-tech mt-2 flex items-center justify-between border-t border-[var(--hairline)] px-4 pt-3 pb-1 text-[11px] tabular-nums text-[var(--secondary)]">
              <span>
                {portfolio.profile.cityShort} · {clock} {portfolio.profile.tzLabel}
              </span>
              <span className="text-[var(--ink)]">
                {theme === 'dark' ? 'Obsidian Studio' : 'Optical Quartz'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Command-K Optical Command Palette */}
      {paletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Optical Build Command Palette"
          className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[10vh] sm:px-5 sm:pt-[12vh]"
        >
          <div
            onClick={() => setPaletteOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            aria-hidden="true"
          />

          <div
            className={`relative z-10 flex max-h-[78svh] w-full max-w-[680px] flex-col overflow-hidden rounded-[24px] border shadow-[0_36px_96px_-20px_rgba(0,0,0,0.72)] backdrop-blur-2xl ${
              isLight
                ? 'border-black/[0.12] bg-white/[0.94] text-[#0E1015]'
                : 'border-white/[0.16] bg-[#0B0D14]/[0.94] text-[#F4F5F8]'
            }`}
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3.5 sm:px-5">
              <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handlePaletteKeyDown}
                placeholder="Search 10 shipped systems, metrics, or stack..."
                className="w-full bg-transparent text-[14.5px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
                aria-label="Search shipped systems"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                aria-label="Close command palette"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] text-[var(--secondary)] transition-colors hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results List */}
            <div className="flex-1 overflow-y-auto p-2 sm:p-2.5">
              <div className="font-mono-tech flex items-center justify-between px-3 py-1.5 text-[10.5px] uppercase tracking-[0.08em] text-[var(--muted)]">
                <span>Shipped Systems ({filteredProjects.length} / {portfolio.allProjects.length})</span>
                <span className="hidden sm:inline">Arrow keys + Enter</span>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="px-4 py-10 text-center text-[13.5px] text-[var(--secondary)]">
                  No systems match "{query}". Try ONNX, Flutter, TimescaleDB, or ETW.
                </div>
              ) : (
                <ul className="space-y-1">
                  {filteredProjects.map((project, idx) => {
                    const isActive = idx === highlightIdx;
                    const primaryMetric = project.metrics[0];
                    return (
                      <li key={project.id}>
                        <div
                          onMouseEnter={() => setHighlightIdx(idx)}
                          className={`flex flex-col gap-2 rounded-[14px] px-3 py-2.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                            isActive
                              ? isLight
                                ? 'bg-black/[0.06]'
                                : 'bg-white/[0.09]'
                              : isLight
                                ? 'hover:bg-black/[0.04]'
                                : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectProject(project)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <span className="font-mono-tech shrink-0 text-[11px] font-medium text-[var(--muted)]">
                              {project.index}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display truncate text-[14px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                                  {project.title}
                                </span>
                                <span className="glass-chip rounded-full px-2 py-0.5 text-[10.5px] font-medium">
                                  {project.category}
                                </span>
                              </div>
                              {primaryMetric && (
                                <p className="font-mono-tech mt-0.5 truncate text-[11px] text-[var(--secondary)]">
                                  {primaryMetric.value} · {primaryMetric.label}
                                </p>
                              )}
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-1.5 pl-7 sm:pl-0">
                            <button
                              type="button"
                              onClick={() => handleSelectProject(project)}
                              className={`inline-flex h-7 items-center rounded-full border px-2.5 text-[11.5px] font-medium transition-colors ${
                                isLight
                                  ? 'border-black/[0.12] bg-white text-[#0E1015] hover:bg-black/[0.04]'
                                  : 'border-white/[0.16] bg-white/[0.06] text-[#F4F5F8] hover:bg-white/[0.12]'
                              }`}
                            >
                              Case Study
                            </button>
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target={project.liveUrl.startsWith('http') ? '_blank' : undefined}
                                rel={project.liveUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                                onClick={() => setPaletteOpen(false)}
                                className="liquid-cta inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium"
                              >
                                <span>Live</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Quick Actions */}
              <div className="mt-2 border-t border-[var(--hairline)] pt-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  onMouseEnter={() => setHighlightIdx(filteredProjects.length)}
                  className={`flex w-full items-center justify-between rounded-[14px] px-3 py-2.5 text-left transition-colors ${
                    highlightIdx === filteredProjects.length
                      ? isLight
                        ? 'bg-black/[0.06]'
                        : 'bg-white/[0.09]'
                      : isLight
                        ? 'hover:bg-black/[0.04]'
                        : 'hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-[#30D158]" />
                    ) : (
                      <Copy className="h-4 w-4 text-[var(--secondary)]" />
                    )}
                    <div>
                      <p className="text-[13.5px] font-medium text-[var(--ink)]">
                        {copiedEmail ? 'Email copied to clipboard' : 'Copy Email'}
                      </p>
                      <p className="font-mono-tech text-[11px] text-[var(--muted)]">
                        {portfolio.profile.email}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[var(--muted)]">Action</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
