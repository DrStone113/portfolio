import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FileText, RotateCcw } from 'lucide-react';
import { useMotion } from '../lib/motion';

export interface PixelMiniStageProps {
  onInspectCase?: () => void;
}

const CHARACTERS = ['Virtual Guy', 'Pink Man', 'Ninja Frog', 'Mask Dude'] as const;
type CharacterName = (typeof CHARACTERS)[number];

const FRUITS = [
  { name: 'Apple', src: './assets/images/Items/Fruits/Apple.png', x: 165, y: 122 },
  { name: 'Cherries', src: './assets/images/Items/Fruits/Cherries.png', x: 300, y: 92 },
  { name: 'Strawberry', src: './assets/images/Items/Fruits/Strawberry.png', x: 445, y: 126 }
] as const;

const CANVAS_W = 560;
const CANVAS_H = 224;
const GROUND_Y = 176;
const HERO_SIZE = 40;
const GRAVITY = 1150;
const JUMP_VELOCITY = -450;
const PATROL_MIN = 36;
const PATROL_MAX = CANVAS_W - HERO_SIZE - 36;
const PATROL_SPEED = 112;

interface CharacterSheets {
  idle: HTMLImageElement;
  run: HTMLImageElement;
  jump: HTMLImageElement;
  fall: HTMLImageElement;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = encodeURI(src);
  });
}

export function PixelMiniStage({ onInspectCase }: PixelMiniStageProps) {
  const { theme, reducedMotion, paused } = useMotion();
  const isStatic = reducedMotion || paused;

  const [selectedChar, setSelectedChar] = useState<CharacterName>('Virtual Guy');
  const [score, setScore] = useState(0);
  const [ready, setReady] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inViewRef = useRef(true);
  const charRef = useRef<CharacterName>('Virtual Guy');
  const themeRef = useRef(theme);
  const loadedCharsRef = useRef<Set<CharacterName>>(new Set());
  const loadingCharsRef = useRef<Set<CharacterName>>(new Set());
  const baseLoadedRef = useRef(false);
  const mountedRef = useRef(true);
  const spritesRef = useRef<{
    chars: Partial<Record<CharacterName, CharacterSheets>>;
    terrain: HTMLImageElement | null;
    fruits: (HTMLImageElement | null)[];
  }>({ chars: {}, terrain: null, fruits: [] });

  const simRef = useRef({
    x: 64,
    y: GROUND_Y - HERO_SIZE,
    vx: PATROL_SPEED,
    vy: 0,
    onGround: true,
    facing: 1,
    animTime: 0,
    collected: [false, false, false]
  });

  useEffect(() => {
    charRef.current = selectedChar;
  }, [selectedChar]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const drawScene = useCallback((ctx: CanvasRenderingContext2D, ts: number) => {
    const isLight = themeRef.current === 'light';
    ctx.imageSmoothingEnabled = false;

    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (isLight) {
      sky.addColorStop(0, '#C7E0FA');
      sky.addColorStop(0.65, '#E3EFFC');
      sky.addColorStop(1, '#F3F8FE');
    } else {
      sky.addColorStop(0, '#081226');
      sky.addColorStop(0.65, '#0F2240');
      sky.addColorStop(1, '#1A355B');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const orbGrad = ctx.createRadialGradient(455, 52, 6, 455, 52, 64);
    if (isLight) {
      orbGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
      orbGrad.addColorStop(0.5, 'rgba(90, 200, 250, 0.28)');
      orbGrad.addColorStop(1, 'rgba(90, 200, 250, 0)');
    } else {
      orbGrad.addColorStop(0, 'rgba(90, 200, 250, 0.44)');
      orbGrad.addColorStop(0.5, 'rgba(10, 132, 255, 0.16)');
      orbGrad.addColorStop(1, 'rgba(10, 132, 255, 0)');
    }
    ctx.fillStyle = orbGrad;
    ctx.fillRect(380, 0, 150, 124);

    ctx.fillStyle = isLight ? 'rgba(148, 184, 224, 0.36)' : 'rgba(9, 24, 50, 0.56)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(110, 134, 230, GROUND_Y - 12);
    ctx.quadraticCurveTo(380, 120, CANVAS_W, GROUND_Y - 8);
    ctx.lineTo(CANVAS_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isLight ? 'rgba(0, 113, 227, 0.22)' : 'rgba(90, 200, 250, 0.28)';
    ctx.fillRect(0, GROUND_Y - 1, CANVAS_W, 1);

    const { terrain, fruits, chars } = spritesRef.current;
    const tileDraw = 32;
    if (terrain) {
      for (let tx = 0; tx < CANVAS_W; tx += tileDraw) {
        ctx.drawImage(terrain, 96, 0, 16, 16, tx, GROUND_Y, tileDraw, tileDraw);
        ctx.drawImage(terrain, 96, 16, 16, 16, tx, GROUND_Y + tileDraw, tileDraw, tileDraw);
      }
    } else {
      ctx.fillStyle = isLight ? '#94A3B8' : '#1E293B';
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
    }

    const fruitFrame = Math.floor(ts / 65) % 17;
    FRUITS.forEach((fruit, index) => {
      if (simRef.current.collected[index]) return;
      const bob = isStatic ? 0 : Math.sin(ts / 260 + index * 1.4) * 4;
      const img = fruits[index];
      if (img) {
        const frames = Math.max(1, Math.floor(img.naturalWidth / 32));
        const sx = (fruitFrame % frames) * 32;
        ctx.drawImage(img, sx, 0, 32, 32, fruit.x - 16, fruit.y - 16 + bob, 32, 32);
      } else {
        ctx.fillStyle = '#0A84FF';
        ctx.beginPath();
        ctx.arc(fruit.x, fruit.y + bob, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const s = simRef.current;
    const sheet = chars[charRef.current];
    if (sheet) {
      let img = sheet.idle;
      let frameCount = 11;
      if (!s.onGround) {
        img = s.vy < 0 ? sheet.jump : sheet.fall;
        frameCount = 1;
      } else if (Math.abs(s.vx) > 8 && !isStatic) {
        img = sheet.run;
        frameCount = 12;
      }
      const frames = Math.max(1, Math.min(frameCount, Math.floor(img.naturalWidth / 32)));
      const frame = isStatic ? 0 : Math.floor(s.animTime * 16) % frames;
      ctx.save();
      if (s.facing < 0) {
        ctx.translate(Math.round(s.x + HERO_SIZE), Math.round(s.y));
        ctx.scale(-1, 1);
        ctx.drawImage(img, frame * 32, 0, 32, 32, 0, 0, HERO_SIZE, HERO_SIZE);
      } else {
        ctx.drawImage(
          img,
          frame * 32,
          0,
          32,
          32,
          Math.round(s.x),
          Math.round(s.y),
          HERO_SIZE,
          HERO_SIZE
        );
      }
      ctx.restore();
    }
  }, [isStatic]);

  const ensureCharacterLoaded = useCallback(
    async (name: CharacterName) => {
      if (loadedCharsRef.current.has(name) || loadingCharsRef.current.has(name)) return;
      loadingCharsRef.current.add(name);
      const base = `./assets/images/Main Characters/${name}`;
      const [idle, run, jump, fall] = await Promise.all([
        loadImage(`${base}/Idle (32x32).png`),
        loadImage(`${base}/Run (32x32).png`),
        loadImage(`${base}/Jump (32x32).png`),
        loadImage(`${base}/Fall (32x32).png`)
      ]);
      loadingCharsRef.current.delete(name);
      if (!mountedRef.current) return;
      if (idle && run && jump && fall) {
        spritesRef.current.chars[name] = { idle, run, jump, fall };
        loadedCharsRef.current.add(name);
        if (charRef.current === name) {
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) drawScene(ctx, performance.now());
        }
      }
    },
    [drawScene]
  );

  // Track mount lifecycle
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Defer sprite fetching until approaching viewport (500px margin)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: '500px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Load only terrain + 3 fruits + initial selected hero first, then prefetch others when idle
  useEffect(() => {
    if (!nearViewport || baseLoadedRef.current) return;
    baseLoadedRef.current = true;
    let cancelled = false;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    async function loadInitial() {
      const initialHero = charRef.current;
      const [terrain, fruits] = await Promise.all([
        loadImage('./assets/images/Terrain/Terrain (16x16).png'),
        Promise.all(FRUITS.map((f) => loadImage(f.src))),
        ensureCharacterLoaded(initialHero)
      ]);
      if (cancelled || !mountedRef.current) return;

      spritesRef.current.terrain = terrain;
      spritesRef.current.fruits = fruits;
      setReady(true);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawScene(ctx, performance.now());

      const prefetchRest = () => {
        if (cancelled || !mountedRef.current) return;
        for (const name of CHARACTERS) {
          if (name !== initialHero) {
            void ensureCharacterLoaded(name);
          }
        }
      };

      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(prefetchRest, { timeout: 2500 });
      } else {
        timeoutHandle = window.setTimeout(prefetchRest, 1200);
      }
    }

    void loadInitial();

    return () => {
      cancelled = true;
      const win = window as Window & {
        cancelIdleCallback?: (id: number) => void;
      };
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, [nearViewport, drawScene, ensureCharacterLoaded]);

  // Ensure selected hero is loaded if chosen before idle prefetch completes
  useEffect(() => {
    if (nearViewport) {
      void ensureCharacterLoaded(selectedChar);
    }
  }, [selectedChar, nearViewport, ensureCharacterLoaded]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (isStatic && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) drawScene(ctx, 0);
    }
  }, [theme, isStatic, drawScene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    if (isStatic) {
      drawScene(ctx, 0);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (inViewRef.current && ready) {
        const s = simRef.current;
        s.animTime += dt;
        s.x += s.vx * dt;
        if (s.x <= PATROL_MIN) {
          s.x = PATROL_MIN;
          s.vx = PATROL_SPEED;
          s.facing = 1;
        } else if (s.x >= PATROL_MAX) {
          s.x = PATROL_MAX;
          s.vx = -PATROL_SPEED;
          s.facing = -1;
        }

        s.vy += GRAVITY * dt;
        s.y += s.vy * dt;
        if (s.y >= GROUND_Y - HERO_SIZE) {
          s.y = GROUND_Y - HERO_SIZE;
          s.vy = 0;
          s.onGround = true;
        }

        const hcx = s.x + HERO_SIZE / 2;
        const hcy = s.y + HERO_SIZE / 2;
        let changed = false;
        FRUITS.forEach((f, idx) => {
          if (!s.collected[idx]) {
            const dx = hcx - f.x;
            const dy = hcy - f.y;
            if (dx * dx + dy * dy <= 28 * 28) {
              s.collected[idx] = true;
              changed = true;
            }
          }
        });
        if (changed) {
          setScore(s.collected.filter(Boolean).length);
        }

        drawScene(ctx, ts);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [drawScene, isStatic, ready]);

  const triggerJump = useCallback(() => {
    const s = simRef.current;
    if (isStatic) return;
    if (s.onGround) {
      s.vy = JUMP_VELOCITY;
      s.onGround = false;
    }
  }, [isStatic]);

  const resetFruits = useCallback(() => {
    simRef.current.collected = [false, false, false];
    setScore(0);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawScene(ctx, performance.now());
  }, [drawScene]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.code === 'Space' || event.key === ' ') {
      event.preventDefault();
      triggerJump();
    }
  };

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Playable Pixel Adventure mini-stage. Press Space or click canvas to jump."
      className="flex h-full flex-col justify-between gap-4 outline-none"
    >
      {/* Tactile Glass Arcade Header + Precision HUD Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="tabular-nums text-[11px] font-medium text-[var(--muted)]">
            Flame 1.33 · 32x32 Sprite FSM · 60fps
          </span>
          <h3 className="mt-0.5 font-display text-xl font-semibold tracking-[-0.025em] text-[var(--ink)]">
            05 · Pixel Adventure
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-chip tabular-nums inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[var(--ink)]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                score === FRUITS.length
                  ? 'bg-[#30D158] shadow-[0_0_8px_rgba(48,209,88,0.85)]'
                  : 'bg-[var(--secondary)]'
              }`}
              aria-hidden="true"
            />
            Fruits <strong className="font-semibold">{score}</strong> / {FRUITS.length}
          </span>

          {onInspectCase && (
            <button
              type="button"
              onClick={onInspectCase}
              className="liquid-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink)]"
            >
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <FileText className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
              <span>Case Study</span>
            </button>
          )}

          <a
            href="https://drstone113.github.io/PixelAdventure/"
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink)]"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <span>Full Game</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Rounded Console Well with optical screen glass glaze & precision corner ticks */}
      <div className="inset-well relative overflow-hidden rounded-[16px]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={triggerJump}
          className="pixel-art block h-auto w-full cursor-pointer select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[16px] bg-[linear-gradient(128deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0.03)_28%,transparent_52%)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]"
        />
        <span className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 border-t border-l border-white/35" aria-hidden="true" />
        <span className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 border-t border-r border-white/35" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-b border-l border-white/35" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r border-white/35" aria-hidden="true" />
        <span className="pointer-events-none absolute top-3 left-6 rounded-full bg-slate-950/45 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-md">
          {isStatic ? 'Motion paused' : 'Click or Space to jump'}
        </span>
      </div>

      {/* Hero Selector & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select character sprite">
          {CHARACTERS.map((name) => {
            const active = selectedChar === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedChar(name)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'liquid-cta'
                    : 'glass-chip hover:border-[var(--hairline-strong,rgba(255,255,255,0.28))] hover:text-[var(--ink)]'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {score === FRUITS.length && (
            <button
              type="button"
              onClick={resetFruits}
              className="liquid-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink)]"
            >
              <span className="liquid-sheen-layer" aria-hidden="true" />
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>
          )}
          <button
            type="button"
            onClick={triggerJump}
            disabled={isStatic}
            className="liquid-glass cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="liquid-sheen-layer" aria-hidden="true" />
            <span>Jump</span>
          </button>
        </div>
      </div>
    </div>
  );
}
