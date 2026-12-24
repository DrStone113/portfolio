(() => {
  'use strict';

  const CHARACTERS = Object.freeze([
    'Virtual Guy',
    'Pink Man',
    'Ninja Frog',
    'Mask Dude'
  ]);

  const STORAGE_KEY = 'tk_portfolio_character';

  const MOTION = Object.freeze({
    runDuration: 640,
    walkDuration: 920,
    jumpDuration: 580,
    landingDuration: 260,
    dialogueTypingSpeed: 20,
    sectionTransitionDuration: 560
  });

  const SPRITES = Object.freeze({
    idle: { file: 'Idle (32x32).png', frames: 11, duration: 1100 },
    run: { file: 'Run (32x32).png', frames: 12, duration: 620 },
    walk: { file: 'Run (32x32).png', frames: 12, duration: 920 },
    jump: { file: 'Jump (32x32).png', frames: 1, duration: 1 },
    fall: { file: 'Fall (32x32).png', frames: 1, duration: 1 },
    land: { file: 'Idle (32x32).png', frames: 11, duration: 1100 },
    talk: { file: 'Idle (32x32).png', frames: 11, duration: 1250 },
    sit: { file: 'Idle (32x32).png', frames: 11, duration: 1500 },
    look_left: { file: 'Idle (32x32).png', frames: 11, duration: 1250 },
    look_right: { file: 'Idle (32x32).png', frames: 11, duration: 1250 }
  });

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const imageCache = new Map();

  function loadImage(src) {
    if (imageCache.has(src)) return imageCache.get(src);
    const promise = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    imageCache.set(src, promise);
    return promise;
  }

  function getCharacterRoot(name = getActiveCharacter()) {
    const safe = CHARACTERS.includes(name) ? name : CHARACTERS[0];
    return `assets/images/Main Characters/${safe}/`;
  }

  let activeCharacter = (() => {
    try {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      if (stored && CHARACTERS.includes(stored)) return stored;
    } catch {
      // Ignore storage access errors in restricted modes.
    }
    return CHARACTERS[0];
  })();

  function getActiveCharacter() {
    return activeCharacter;
  }

  function setActiveCharacter(name) {
    if (!CHARACTERS.includes(name) || name === activeCharacter) return activeCharacter;
    activeCharacter = name;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, name);
    } catch {
      // Ignore storage access errors.
    }
    window.dispatchEvent(new CustomEvent('portfolio:characterchange', {
      detail: { character: name, root: getCharacterRoot(name) }
    }));
    return activeCharacter;
  }

  function cycleCharacter() {
    const idx = CHARACTERS.indexOf(activeCharacter);
    const next = CHARACTERS[(idx + 1) % CHARACTERS.length];
    return setActiveCharacter(next);
  }

  function loadCharacterSheets(name = activeCharacter) {
    const root = getCharacterRoot(name);
    return Promise.all([
      loadImage(`${root}Idle (32x32).png`),
      loadImage(`${root}Run (32x32).png`),
      loadImage(`${root}Jump (32x32).png`),
      loadImage(`${root}Fall (32x32).png`)
    ]).then(([idle, run, jump, fall]) => ({ idle, run, jump, fall, name }));
  }

  class CharacterController {
    constructor(element, options = {}) {
      if (!element) throw new Error('CharacterController requires a character element.');
      this.element = element;
      this.sprite = element.querySelector('.pixel-guide__sprite') || element;
      this.dust = element.querySelector('.pixel-guide__dust');
      this.assetRoot = options.assetRoot || getCharacterRoot();
      this.position = { x: 0, y: 0 };
      this.state = 'idle';
      this.facing = 'right';
      this.motion = null;
      this.motionToken = 0;
      this.followRaf = 0;
      this.followTarget = null;
      this.landingTimer = null;
      this.landingResolve = null;
      this.reducedMotion = Boolean(options.reducedMotion);
      this.setState('idle');
      this.face('right');
    }

    isMotionDisabled() {
      return this.reducedMotion || document.documentElement.dataset.motionPaused === 'true';
    }

    setAssetRoot(root) {
      this.assetRoot = root;
      const sprite = SPRITES[this.state];
      if (sprite) {
        this.sprite.style.setProperty('--sprite-image', `url("${this.assetRoot}${sprite.file}")`);
      }
      return this;
    }

    setState(nextState) {
      const normalized = String(nextState || 'idle').toLowerCase();
      const sprite = SPRITES[normalized];
      if (!sprite) return this;
      if (this.state === normalized && this.element.dataset.state === normalized) return this;
      this.state = normalized;
      this.element.dataset.state = normalized;
      this.sprite.style.setProperty('--sprite-image', `url("${this.assetRoot}${sprite.file}")`);
      this.sprite.style.setProperty('--sprite-frames', sprite.frames);
      this.sprite.style.setProperty('--sprite-end', `${sprite.frames * -32}px`);
      this.sprite.style.setProperty('--sprite-duration', `${sprite.duration}ms`);
      if (normalized === 'look_left') this.face('left');
      if (normalized === 'look_right') this.face('right');
      return this;
    }

    face(direction) {
      this.facing = direction === 'left' ? 'left' : 'right';
      this.element.dataset.facing = this.facing;
      return this;
    }

    placeAt(x, y, options = {}) {
      this.position = { x: Math.round(x), y: Math.round(y) };
      this.element.style.transform = this.transformFor(this.position.x, this.position.y);
      if (options.state) this.setState(options.state);
      if (options.face) this.face(options.face);
      return this;
    }

    transformFor(x, y) {
      const safeX = clamp(Math.round(x), -200, window.innerWidth + 200);
      const safeY = clamp(Math.round(y), -200, window.innerHeight + 200);
      return `translate3d(${safeX}px, ${safeY}px, 0)`;
    }
  }

  window.PortfolioCharacter = Object.freeze({
    CHARACTERS,
    MOTION,
    SPRITES,
    CharacterController,
    getActiveCharacter,
    setActiveCharacter,
    cycleCharacter,
    getCharacterRoot,
    loadImage,
    loadCharacterSheets
  });
})();
