(() => {
  'use strict';

  const charApi = window.PortfolioCharacter;
  const llmApi = window.MalPDF9Router;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isMotionReduced = () => reducedMotionQuery.matches || document.documentElement.dataset.motionPaused === 'true';

  // ------------------------------------------------------------------
  // 1. Scroll progress fallback (native scroll-timeline preferred)
  // ------------------------------------------------------------------
  const navProgress = document.getElementById('navProgress');
  const supportsScrollTimeline = CSS.supports && CSS.supports('animation-timeline', 'scroll(root)');
  function syncScrollProgress() {
    if (!navProgress || supportsScrollTimeline) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    navProgress.style.transform = `scaleX(${Math.max(0, Math.min(1, window.scrollY / max)).toFixed(4)})`;
  }
  window.addEventListener('scroll', syncScrollProgress, { passive: true });
  syncScrollProgress();

  // ------------------------------------------------------------------
  // 2. Staggered reveal observer
  // ------------------------------------------------------------------
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || reducedMotionQuery.matches) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 2600px 0px' });
    revealEls.forEach((el) => revealObs.observe(el));
  }

  // ------------------------------------------------------------------
  // 3. Stage mode switcher (manual click + gentle desktop scroll sync)
  // ------------------------------------------------------------------
  const stageModeBtns = Array.from(document.querySelectorAll('[data-stage-mode]'));
  const stagePanels = Array.from(document.querySelectorAll('[data-stage-panel]'));
  let manualModeLock = false;

  function unmountPanelIframe(panel) {
    if (!panel) return;
    const preview = panel.querySelector('.stage-preview');
    const iframe = preview?.querySelector('iframe.stage-iframe');
    const img = preview?.querySelector('img');
    const btn = panel.querySelector('[data-inline-launch]');
    if (iframe) iframe.remove();
    if (preview) preview.classList.remove('is-live-iframe');
    if (img) img.hidden = false;
    if (btn) {
      btn.textContent = 'Run inline';
      btn.classList.remove('is-open');
    }
  }

  function setStageMode(mode, { isManual = false } = {}) {
    if (isManual) manualModeLock = true;
    stageModeBtns.forEach((btn) => {
      const active = btn.getAttribute('data-stage-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    stagePanels.forEach((panel) => {
      const active = panel.getAttribute('data-stage-panel') === mode;
      if (!active) unmountPanelIframe(panel);
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
  }

  document.querySelectorAll('[data-inline-launch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.closest('.stage-panel');
      const preview = panel?.querySelector('.stage-preview');
      if (!panel || !preview) return;
      const existing = preview.querySelector('iframe.stage-iframe');
      if (existing) {
        unmountPanelIframe(panel);
        return;
      }
      const src = btn.getAttribute('data-inline-launch');
      const title = btn.getAttribute('data-inline-title') || 'Interactive app preview';
      const img = preview.querySelector('img');
      if (img) img.hidden = true;
      const iframe = document.createElement('iframe');
      iframe.className = 'stage-iframe';
      iframe.src = src;
      iframe.title = title;
      iframe.loading = 'lazy';
      iframe.allow = 'clipboard-write';
      preview.classList.add('is-live-iframe');
      preview.appendChild(iframe);
      btn.textContent = 'Close inline';
      btn.classList.add('is-open');
    });
  });

  stageModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setStageMode(btn.getAttribute('data-stage-mode'), { isManual: true });
    });
  });

  if ('IntersectionObserver' in window && window.innerWidth > 960) {
    const syncEls = document.querySelectorAll('article[data-sync-stage]');
    const syncObs = new IntersectionObserver((entries) => {
      if (manualModeLock) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setStageMode(entry.target.getAttribute('data-sync-stage'));
        }
      });
    }, { threshold: 0.45 });
    syncEls.forEach((el) => syncObs.observe(el));

    const heroEl = document.getElementById('hero');
    if (heroEl) {
      new IntersectionObserver((entries) => {
        if (manualModeLock) return;
        if (entries[0]?.isIntersecting) setStageMode('pixel');
      }, { threshold: 0.4 }).observe(heroEl);
    }
  }

  // ------------------------------------------------------------------
  // 4. Shared Pixel character selection
  // ------------------------------------------------------------------
  const charTabs = Array.from(document.querySelectorAll('[data-char-select]'));
  function syncCharUI(name) {
    charTabs.forEach((btn) => {
      const selected = btn.getAttribute('data-char-select') === name;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
    const campLabel = document.getElementById('campfireLabel');
    if (campLabel) campLabel.textContent = `${name} — Pixel Adventure (Flutter & Flame)`;
  }
  charTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-char-select');
      if (chosen && charApi) charApi.setActiveCharacter(chosen);
    });
  });
  if (charApi) {
    syncCharUI(charApi.getActiveCharacter());
    window.addEventListener('portfolio:characterchange', (e) => syncCharUI(e.detail.character));
  }

  // ------------------------------------------------------------------
  // 5. Project Q&A
  // ------------------------------------------------------------------
  const askForm = document.getElementById('portfolioAskForm');
  const askInput = document.getElementById('portfolioAskInput');
  const askBtn = document.getElementById('portfolioAskBtn');
  const askAnswer = document.getElementById('portfolioAskAnswer');
  const askText = document.getElementById('portfolioAskText');
  const askMeta = document.getElementById('portfolioAskMeta');

  async function runPortfolioAsk(question) {
    if (!question || !llmApi || !askAnswer) return;
    askAnswer.hidden = false;
    askText.textContent = 'Thinking…';
    askMeta.textContent = '';
    if (askBtn) askBtn.disabled = true;

    const res = await llmApi.ask({
      app: 'portfolio',
      message: question,
      context: {
        owner: 'Thach Nguyen Khang (Can Tho University, GPA 3.57/4.00)',
        projects: [
          'MalPDF DeepDetection (Graduation thesis: PDF-TransGraph v4.2, 3.60 MiB ONNX, 1.66 ms CPU forward, 99.93% F1-macro, 0.22% external FPR, fail-closed pikepdf CDR)',
          'HealthApp (University research: Flutter + FastAPI, deterministic RMR/TDEE/MET math, pgvector pending plans isolated from Firestore daily logs, 54/55 RAG Hit@1, 2,085 tests passed)',
          'EcoCycle (React, TypeScript, NestJS, TimescaleDB, Redis, Socket.IO, OpenLayers, GraphHopper)',
          'PingGate (Windows C# / WPF OpenVPN /32 host-route optimizer, 168/168 Release tests)',
          'Helm (React 19, Redux Toolkit, Node.js, MongoDB)',
          'Fashivo (Vue 3, Pinia, Express, PostgreSQL)',
          'SnackShop (ASP.NET Web Forms, C#, SQL Server)',
          'Pixel Adventure (Flutter, Flame, SQLite, PocketBase)',
          'Here to Slay Online (React 18, Zustand, Tailwind, Socket.IO)',
          'Planex (PHP 8, MySQL, Firebase FCM)'
        ]
      },
      lang: 'en',
      fallbackFn: (q) => {
        if (/malpdf/i.test(q)) return 'MalPDF DeepDetection (PDF-TransGraph v4.2) combines a 4-modality Graphormer detector (3.60 MiB branchless ONNX, 1.66 ms CPU forward, 99.93% F1-macro, 0.22% external FPR) with Mondrian Conformal calibration and fail-closed pikepdf binary CDR.';
        if (/health/i.test(q)) return 'HealthApp keeps RMR, TDEE, and MET calculations deterministic and separates AI-proposed plans in PostgreSQL/pgvector from confirmed daily logs in Cloud Firestore (54/55 RAG Hit@1, 140/140 safety suite, 2,085 automated tests passed).';
        return 'Full-stack web projects include EcoCycle (React + NestJS + TimescaleDB), Helm (React 19 + Node.js + MongoDB), Fashivo (Vue 3 + Express + PostgreSQL), SnackShop (ASP.NET Web Forms + SQL Server), and Planex (PHP 8 + MySQL).';
      }
    });
    askText.textContent = res.answer;
    askMeta.textContent = res.live ? 'AI summary' : 'Offline summary';
    if (askBtn) askBtn.disabled = false;
  }

  askForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = askInput?.value.trim();
    if (!q) return;
    runPortfolioAsk(q);
  });

  document.querySelectorAll('[data-ask]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-ask');
      if (askInput && q) askInput.value = q;
      runPortfolioAsk(q);
    });
  });

  // Copy email
  const copyBtn = document.getElementById('copyEmailBtn');
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-email') || 'khangstone294@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = 'Copied';
      window.setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
    } catch {
      copyBtn.textContent = email;
    }
  });

  // ------------------------------------------------------------------
  // 7. Interactive Hero Pixel Adventure Stage Canvas
  // ------------------------------------------------------------------
  function initHeroDiorama() {
    const canvas = document.getElementById('heroDioramaCanvas');
    if (!canvas || !charApi) return;
    const ctx = canvas.getContext('2d');
    const wrap = canvas.closest('.stage-canvas-wrap');
    const scoreEl = document.getElementById('dioramaScore');
    const jumpBtn = document.getElementById('dioramaJump');

    const W = canvas.width;
    const H = canvas.height;
    const GROUND_Y = 442;
    const GRAVITY = 1580;
    const JUMP_VEL = -620;
    const PLAYER_SIZE = 84;
    const PLATFORMS = [
      { x: 100, y: 332, w: 144, h: 16 },
      { x: 376, y: 274, w: 160, h: 16 }
    ];

    let fruits = [
      { name: 'Apple', x: 172, y: 290, collected: false },
      { name: 'Cherries', x: 456, y: 232, collected: false },
      { name: 'Strawberry', x: 318, y: 396, collected: false }
    ];
    let score = 0;

    const player = { x: 96, y: GROUND_Y - PLAYER_SIZE, vx: 98, vy: 0, facing: 1, onGround: true, squash: 1, frame: 0, frameTimer: 0 };
    const particles = [];
    const popups = [];
    const stars = Array.from({ length: 30 }, (_, i) => ({ x: (i * 71 + 19) % W, y: (i * 43 + 17) % 240, s: i % 5 === 0 ? 3 : 2, phase: i * 0.8 }));
    const clouds = [{ x: 80, y: 92, w: 96, s: 8 }, { x: 390, y: 138, w: 120, s: 6 }];

    let terrainImg = null;
    const fruitImgs = {};
    let sheets = null;
    let visible = true;
    let raf = 0;
    let lastTs = performance.now();

    function spawnBurst(x, y, color) {
      for (let i = 0; i < 10; i += 1) {
        const a = (Math.PI * 2 * i) / 10;
        const spd = 50 + Math.random() * 80;
        particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20, life: 0.55, maxLife: 0.55, color, size: 4 });
      }
    }

    function triggerJump() {
      if (player.onGround) {
        player.vy = JUMP_VEL;
        player.onGround = false;
        player.squash = 1.16;
      } else if (player.vy > -180 && player.y > 160) {
        player.vy = JUMP_VEL * 0.72;
        player.squash = 1.1;
      }
    }

    wrap?.addEventListener('pointerdown', triggerJump);
    wrap?.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); triggerJump(); }
    });
    jumpBtn?.addEventListener('click', triggerJump);

    function drawScene(targetCtx, width, height, nowSec, includePlayer = true) {
      targetCtx.imageSmoothingEnabled = false;
      targetCtx.fillStyle = '#111622';
      targetCtx.fillRect(0, 0, width, height);

      // Stars
      stars.forEach((st) => {
        const a = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(nowSec * 1.4 + st.phase));
        targetCtx.fillStyle = `rgba(235,242,255,${a.toFixed(2)})`;
        targetCtx.fillRect(Math.round((st.x / W) * width), Math.round((st.y / H) * height), st.s, st.s);
      });

      // Horizon bands (flat layered silhouettes, zero CSS gradient)
      const gy = Math.round((GROUND_Y / H) * height);
      targetCtx.fillStyle = '#161e2e';
      targetCtx.fillRect(0, Math.round(gy - 110 * (height / H)), width, Math.round(110 * (height / H)));
      targetCtx.fillStyle = '#1b2638';
      targetCtx.fillRect(0, Math.round(gy - 64 * (height / H)), Math.round(width * 0.36), Math.round(64 * (height / H)));
      targetCtx.fillRect(Math.round(width * 0.52), Math.round(gy - 84 * (height / H)), Math.round(width * 0.48), Math.round(84 * (height / H)));

      // Ground
      if (terrainImg) {
        const tile = Math.round(32 * (width / W));
        for (let tx = 0; tx < width; tx += tile) {
          targetCtx.drawImage(terrainImg, 7 * 16, 0, 16, 16, tx, gy, tile, tile);
          for (let ty = gy + tile; ty < height; ty += tile) {
            targetCtx.drawImage(terrainImg, 7 * 16, 16, 16, 16, tx, ty, tile, tile);
          }
        }
        targetCtx.fillStyle = 'rgba(14, 20, 32, 0.25)';
        targetCtx.fillRect(0, gy, width, height - gy);
      }

      if (!includePlayer) return;

      // Clouds
      targetCtx.fillStyle = 'rgba(180, 198, 224, 0.14)';
      clouds.forEach((c) => {
        targetCtx.fillRect(Math.round(c.x), c.y, c.w, 10);
        targetCtx.fillRect(Math.round(c.x + 14), c.y - 8, c.w - 28, 8);
      });

      // Platforms
      if (terrainImg) {
        PLATFORMS.forEach((p) => {
          targetCtx.drawImage(terrainImg, 17 * 16, 16, 16, 16, p.x, p.y, 16, 16);
          for (let px = p.x + 16; px < p.x + p.w - 16; px += 16) {
            targetCtx.drawImage(terrainImg, 18 * 16, 16, 16, 16, px, p.y, 16, 16);
          }
          targetCtx.drawImage(terrainImg, 19 * 16, 16, 16, 16, p.x + p.w - 16, p.y, 16, 16);
        });
      }

      // Fruits
      fruits.forEach((f) => {
        if (f.collected) return;
        const img = fruitImgs[f.name];
        const bobY = f.y + Math.sin(nowSec * 3.2 + f.x * 0.04) * 5;
        if (img) {
          const frame = Math.floor(nowSec * 14) % 17;
          targetCtx.drawImage(img, frame * 32, 0, 32, 32, Math.round(f.x - 24), Math.round(bobY - 24), 48, 48);
        }
      });

      // Character
      if (sheets) {
        let img = sheets.run;
        let frame = player.frame % 12;
        if (!player.onGround) { img = player.vy < 0 ? sheets.jump : sheets.fall; frame = 0; }
        else if (isMotionReduced()) { img = sheets.idle; frame = 0; }
        if (img) {
          const drawW = PLAYER_SIZE * (1 / Math.sqrt(player.squash));
          const drawH = PLAYER_SIZE * player.squash;
          targetCtx.save();
          targetCtx.translate(Math.round(player.x + PLAYER_SIZE / 2), Math.round(player.y + PLAYER_SIZE));
          targetCtx.scale(player.facing, 1);
          targetCtx.drawImage(img, frame * 32, 0, 32, 32, -drawW / 2, -drawH, drawW, drawH);
          targetCtx.restore();
        }
      }

      particles.forEach((pt) => {
        targetCtx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        targetCtx.fillStyle = pt.color;
        targetCtx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      });
      targetCtx.globalAlpha = 1;

      targetCtx.font = 'bold 14px Switzer, sans-serif';
      targetCtx.textAlign = 'center';
      popups.forEach((pp) => {
        targetCtx.globalAlpha = Math.max(0, pp.life / 0.75);
        targetCtx.fillStyle = '#8ee0a0';
        targetCtx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
      });
      targetCtx.globalAlpha = 1;
    }

    function drawArcadeThumb() {
      const thumb = document.getElementById('arcadePixelThumb');
      if (!thumb || !terrainImg || !sheets?.idle) return;
      const tCtx = thumb.getContext('2d');
      drawScene(tCtx, thumb.width, thumb.height, 1.5, false);
      tCtx.drawImage(sheets.idle, 0, 0, 32, 32, 180, 148, 96, 96);
      if (fruitImgs.Apple) tCtx.drawImage(fruitImgs.Apple, 0, 0, 32, 32, 310, 165, 56, 56);
    }

    function step(dt, nowSec) {
      clouds.forEach((c) => { c.x += c.s * dt; if (c.x - c.w > W) c.x = -c.w; });
      player.x += player.vx * dt;
      if (player.x < 28) { player.x = 28; player.vx = Math.abs(player.vx); player.facing = 1; }
      else if (player.x + PLAYER_SIZE > W - 28) { player.x = W - 28 - PLAYER_SIZE; player.vx = -Math.abs(player.vx); player.facing = -1; }

      const prevBottom = player.y + PLAYER_SIZE;
      player.vy += GRAVITY * dt;
      player.y += player.vy * dt;
      const feet = player.x + PLAYER_SIZE / 2;
      let landed = false;

      if (player.vy >= 0) {
        for (const p of PLATFORMS) {
          if (feet > p.x + 8 && feet < p.x + p.w - 8 && prevBottom <= p.y + 10 && player.y + PLAYER_SIZE >= p.y) {
            player.y = p.y - PLAYER_SIZE; player.vy = 0; player.squash = 0.85; landed = true; break;
          }
        }
      }
      if (player.y + PLAYER_SIZE >= GROUND_Y) {
        player.y = GROUND_Y - PLAYER_SIZE;
        if (!player.onGround && player.vy > 180) player.squash = 0.84;
        player.vy = 0;
        landed = true;
      }
      player.onGround = landed;
      player.squash += (1 - player.squash) * Math.min(1, dt * 14);
      player.frameTimer += dt;
      if (player.frameTimer >= 0.055) { player.frameTimer = 0; player.frame += 1; }

      const pCx = player.x + PLAYER_SIZE / 2;
      const pCy = player.y + PLAYER_SIZE * 0.55;
      fruits.forEach((f) => {
        if (f.collected) return;
        const bobY = f.y + Math.sin(nowSec * 3.2 + f.x * 0.04) * 5;
        if (Math.hypot(pCx - f.x, pCy - bobY) < 42) {
          f.collected = true;
          score += 1;
          if (scoreEl) scoreEl.textContent = `${score} / ${fruits.length}`;
          spawnBurst(f.x, bobY, '#8ee0a0');
          popups.push({ x: f.x, y: bobY - 14, text: '+1', life: 0.75 });
          if (score >= fruits.length) {
            window.setTimeout(() => {
              fruits.forEach((item) => { item.collected = false; });
              score = 0;
              if (scoreEl) scoreEl.textContent = `0 / ${fruits.length}`;
            }, 1300);
          }
        }
      });

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i -= 1) {
        popups[i].y -= 34 * dt; popups[i].life -= dt;
        if (popups[i].life <= 0) popups.splice(i, 1);
      }
    }

    function loop(ts) {
      if (!visible) { raf = 0; return; }
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isMotionReduced()) step(dt, ts / 1000);
      drawScene(ctx, W, H, ts / 1000, true);
      raf = window.requestAnimationFrame(loop);
    }

    Promise.all([
      charApi.loadImage('assets/images/Terrain/Terrain (16x16).png'),
      charApi.loadImage('assets/images/Items/Fruits/Apple.png'),
      charApi.loadImage('assets/images/Items/Fruits/Cherries.png'),
      charApi.loadImage('assets/images/Items/Fruits/Strawberry.png'),
      charApi.loadCharacterSheets(charApi.getActiveCharacter())
    ]).then(([terrain, apple, cherries, strawberry, loadedSheets]) => {
      terrainImg = terrain;
      fruitImgs.Apple = apple; fruitImgs.Cherries = cherries; fruitImgs.Strawberry = strawberry;
      sheets = loadedSheets;
      drawScene(ctx, W, H, performance.now() / 1000, true);
      drawArcadeThumb();
      raf = window.requestAnimationFrame(loop);
    });

    window.addEventListener('portfolio:characterchange', (e) => {
      charApi.loadCharacterSheets(e.detail.character).then((loaded) => {
        sheets = loaded;
        drawScene(ctx, W, H, performance.now() / 1000, true);
        drawArcadeThumb();
      });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !raf) { lastTs = performance.now(); raf = window.requestAnimationFrame(loop); }
      }, { threshold: 0.02 }).observe(canvas);
    }
  }

  // ------------------------------------------------------------------
  // 8. Evening Pixel Campfire Canvas
  // ------------------------------------------------------------------
  function initCampfire() {
    const canvas = document.getElementById('contactCampfireCanvas');
    if (!canvas || !charApi) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const GROUND = 236;
    let terrainImg = null;
    let sheets = null;
    let visible = false;
    let raf = 0;

    function draw(ts) {
      const t = ts / 1000;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#0e1320';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(235,242,255,0.5)';
      for (let i = 0; i < 20; i += 1) {
        ctx.fillRect((i * 61 + 17) % W, (i * 37 + 15) % 150, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
      }

      if (terrainImg) {
        for (let tx = 0; tx < W; tx += 32) {
          ctx.drawImage(terrainImg, 7 * 16, 0, 16, 16, tx, GROUND, 32, 32);
          ctx.drawImage(terrainImg, 7 * 16, 16, 16, 16, tx, GROUND + 32, 32, 32);
        }
        ctx.fillStyle = 'rgba(10,14,24,0.28)';
        ctx.fillRect(0, GROUND, W, H - GROUND);
      }

      const fireX = 290;
      const flicker = isMotionReduced() ? 0 : Math.sin(t * 7.5) * 4;
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(fireX - 24, GROUND - 9, 48, 9);
      ctx.fillStyle = '#ea6a38';
      ctx.fillRect(fireX - 14, GROUND - 28 - Math.round(flicker), 28, 22 + Math.round(flicker));
      ctx.fillStyle = '#f5b342';
      ctx.fillRect(fireX - 8, GROUND - 20, 16, 14);
      ctx.fillStyle = '#fff0b3';
      ctx.fillRect(fireX - 4, GROUND - 15, 8, 6);

      if (sheets?.idle) {
        const frame = isMotionReduced() ? 0 : Math.floor(t * 10) % 11;
        ctx.drawImage(sheets.idle, frame * 32, 0, 32, 32, 136, GROUND - 90, 90, 90);
      }
    }

    function loop(ts) {
      if (!visible) { raf = 0; return; }
      draw(ts);
      raf = window.requestAnimationFrame(loop);
    }

    Promise.all([
      charApi.loadImage('assets/images/Terrain/Terrain (16x16).png'),
      charApi.loadCharacterSheets(charApi.getActiveCharacter())
    ]).then(([terrain, loaded]) => {
      terrainImg = terrain;
      sheets = loaded;
      draw(performance.now());
    });

    window.addEventListener('portfolio:characterchange', (e) => {
      charApi.loadCharacterSheets(e.detail.character).then((loaded) => { sheets = loaded; draw(performance.now()); });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible && !raf) raf = window.requestAnimationFrame(loop);
      }, { threshold: 0.05 }).observe(canvas);
    }
  }

  initHeroDiorama();
  initCampfire();
})();
