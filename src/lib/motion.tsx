import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export type ThemeMode = 'dark' | 'light';

export interface ThemeToggleOrigin {
  clientX?: number;
  clientY?: number;
}

export interface MotionContextValue {
  lenis: Lenis | null;
  theme: ThemeMode;
  toggleTheme: (e?: ThemeToggleOrigin) => void;
  reducedMotion: boolean;
  paused: boolean;
  togglePaused: () => void;
  scrollTo: (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => void;
  lockScroll: (locked: boolean) => void;
  isPreloaderDone: boolean;
}

const MotionContext = createContext<MotionContextValue>({
  lenis: null,
  theme: 'dark',
  toggleTheme: () => {},
  reducedMotion: false,
  paused: false,
  togglePaused: () => {},
  scrollTo: () => {},
  lockScroll: () => {},
  isPreloaderDone: true
});

export interface MotionProviderProps {
  children: React.ReactNode;
  isPreloaderDone?: boolean;
}

const THEME_KEY = 'tnk-theme';

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore restricted storage errors.
  }
  return 'dark';
}

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export function MotionProvider({ children, isPreloaderDone = true }: MotionProviderProps) {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [paused, setPaused] = useState(false);
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#08090C' : '#F3F4F7');
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore restricted storage errors.
    }
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motionPaused = paused ? 'true' : 'false';
  }, [paused]);

  useEffect(() => {
    const isMotionOff = reducedMotion || paused;
    if (isMotionOff) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
        setLenisInstance(null);
      }
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    if (lockCountRef.current > 0) {
      lenis.stop();
    }

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, [reducedMotion, paused]);

  const toggleTheme = useCallback(
    (e?: ThemeToggleOrigin) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const doc = document as DocWithVT;
      const canVT =
        typeof doc.startViewTransition === 'function' && !reducedMotion && !paused;

      if (!canVT) {
        setTheme(nextTheme);
        return;
      }

      const vx = typeof e?.clientX === 'number' ? `${Math.round(e.clientX)}px` : '50%';
      const vy = typeof e?.clientY === 'number' ? `${Math.round(e.clientY)}px` : '28px';
      document.documentElement.style.setProperty('--vt-x', vx);
      document.documentElement.style.setProperty('--vt-y', vy);

      const transition = doc.startViewTransition!(() => {
        flushSync(() => {
          document.documentElement.dataset.theme = nextTheme;
          setTheme(nextTheme);
        });
      });

      transition.finished
        .catch(() => {
          // Ignore aborted transitions
        })
        .finally(() => {
          window.requestAnimationFrame(() => ScrollTrigger.refresh());
        });
    },
    [theme, reducedMotion, paused]
  );

  const togglePaused = useCallback(() => {
    setPaused((prev) => !prev);
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => {
      const offset = options?.offset ?? 0;
      const immediate = Boolean(options?.immediate || reducedMotion || paused);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset, immediate });
        return;
      }
      if (typeof target === 'number') {
        window.scrollTo({ top: target + offset, behavior: immediate ? 'auto' : 'smooth' });
        return;
      }
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el instanceof HTMLElement) {
        const y = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion, paused]
  );

  const lockScroll = useCallback((locked: boolean) => {
    if (locked) {
      lockCountRef.current += 1;
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      lockCountRef.current = Math.max(0, lockCountRef.current - 1);
      if (lockCountRef.current === 0) {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        lenisRef.current?.start();
      }
    }
  }, []);

  const value = useMemo<MotionContextValue>(
    () => ({
      lenis: lenisInstance,
      theme,
      toggleTheme,
      reducedMotion,
      paused,
      togglePaused,
      scrollTo,
      lockScroll,
      isPreloaderDone
    }),
    [lenisInstance, theme, toggleTheme, reducedMotion, paused, togglePaused, scrollTo, lockScroll, isPreloaderDone]
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion(): MotionContextValue {
  return useContext(MotionContext);
}

export function useLocalClock(timeZone = 'Asia/Ho_Chi_Minh'): string {
  const formatNow = useCallback(() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
    } catch {
      return '--:--:--';
    }
  }, [timeZone]);

  const [timeStr, setTimeStr] = useState<string>(() => formatNow());

  useEffect(() => {
    const id = window.setInterval(() => setTimeStr(formatNow()), 1000);
    return () => window.clearInterval(id);
  }, [formatNow]);

  return timeStr;
}
