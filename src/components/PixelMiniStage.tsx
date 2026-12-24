import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useMotion } from '../lib/motion';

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

export function PixelMiniStage() {
  const { theme, reducedMotion, paused } = useMotion();
  const isStatic = reducedMotion || paused;

  const [selectedChar, setSelectedChar] = useState<CharacterName>('Virtual Guy');
  const [score, setScore] = useState(0);
  const [ready, setReady] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inViewRef = useRef(true);
  const charRef = useRef<CharacterName>('Virtual Guy');
  const themeRef = useRef(theme);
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

    // Soft Tahoe sky / midnight ocean backdrop gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (isLight) {
      sky.addColorStop(0, '#CBE2FA');
      sky.addColorStop(0.65, '#E4F0FC');
      sky.addColorStop(1, '#F2F7FD');
    } else {
      sky.addColorStop(0, '#091326');
      sky.addColorStop(0.65, '#10213D');
      sky.addColorStop(1, '#183254');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Soft distant ambient sun/moon orb
    const orbGrad = ctx.createRadialGradient(455, 52, 6, 455, 52, 64);
    if (isLight) {
      orbGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      orbGrad.addColorStop(0.5, 'rgba(100, 210, 255, 0.25)');
      orbGrad.addColorStop(1, 'rgba(100, 210, 255, 0)');
    } else {
      orbGrad.addColorStop(0, 'rgba(100, 210, 255, 0.40)');
      orbGrad.addColorStop(0.5, 'rgba(10, 132, 255, 0.14)');
      orbGrad.addColorStop(1, 'rgba(10, 132, 255, 0)');
    }
    ctx.fillStyle = orbGrad;
    ctx.fillRect(380, 0, 150, 124);

    // Subtle soft horizon silhouette hills
    ctx.fillStyle = isLight ? 'rgba(148, 184, 224, 0.35)' : 'rgba(10, 26, 52, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(110, 134, 230, GROUND_Y - 12);
    ctx.quadraticCurveTo(380, 120, CANVAS_W, GROUND_Y - 8);
    ctx.lineTo(CANVAS_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Horizon line glow
    ctx.fillStyle = isLight ? 'rgba(0, 113, 227, 0.22)' : 'rgba(100, 210, 255, 0.26)';
    ctx.fillRect(0, GROUND_Y - 1, CANVAS_W, 1);

    // Terrain tiles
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

    // Fruits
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

    // Character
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

  // Load sprites once
  useEffect(() => {
    let active = true;
    async function loadAll() {
      const terrainPromise = loadImage('./assets/images/Terrain/Terrain (16x16).png');
      const fruitPromises = FRUITS.map((f) => loadImage(f.src));
      const charEntries = await Promise.all(
        CHARACTERS.map(async (name) => {
          const base = `./assets/images/Main Characters/${name}`;
          const [idle, run, jump, fall] = await Promise.all([
            loadImage(`${base}/Idle (32x32).png`),
            loadImage(`${base}/Run (32x32).png`),
            loadImage(`${base}/Jump (32x32).png`),
            loadImage(`${base}/Fall (32x32).png`)
          ]);
          return [name, idle && run && jump && fall ? { idle, run, jump, fall } : null] as const;
        })
      );
      const [terrain, ...fruits] = await Promise.all([terrainPromise, ...fruitPromises]);
      if (!active) return;

      spritesRef.current.terrain = terrain;
      spritesRef.current.fruits = fruits;
      for (const [name, sheets] of charEntries) {
        if (sheets) spritesRef.current.chars[name] = sheets;
      }
      setReady(true);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawScene(ctx, performance.now());
    }
    loadAll();
    return () => {
      active = false;
    };
  }, [drawScene]);

  // Observe visibility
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

  // Re-draw when theme switches in static mode
  useEffect(() => {
    if (isStatic && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) drawScene(ctx, 0);
    }
  }, [theme, isStatic, drawScene]);

  // Animation loop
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-[var(--accent)]">
            Interactive Demo · Flame 1.33 Assets
          </span>
          <h3 className="mt-0.5 font-display text-xl font-semibold tracking-[-0.025em] text-[var(--ink)]">
            Pixel Adventure Mini-Stage
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="glass-chip tabular-nums rounded-full px-3 py-1 text-xs font-medium text-[var(--ink)]">
            Fruits <strong className="text-[var(--accent)]">{score}</strong> / {FRUITS.length}
          </span>
          <a
            href="https://drstone113.github.io/PixelAdventure/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--secondary)] transition-colors hover:text-[var(--accent)]"
          >
            <span>Full Game</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Rounded Tahoe Console Well */}
      <div className="inset-well relative overflow-hidden rounded-[20px]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={triggerJump}
          className="pixel-art block h-auto w-full cursor-pointer select-none"
        />
        <span className="pointer-events-none absolute top-3 left-3.5 rounded-full bg-slate-950/35 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-md">
          {isStatic ? 'Motion paused' : 'Click or Space to jump'}
        </span>
      </div>

      {/* Frosted Pill Controls */}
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
                    : 'glass-chip hover:border-[var(--accent)] hover:text-[var(--ink)]'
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
              className="liquid-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--accent)]"
            >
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
            Jump
          </button>
        </div>
      </div>
    </div>
  );
}
