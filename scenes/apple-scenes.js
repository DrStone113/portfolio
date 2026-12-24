// Apple Pro scroll scenes and quiet-chapter motion helpers.
// Registers:
//   window.Scenes['malpdf-xray']  - 3-beat stereo hardware dissection showcase (#flagship)
//   window.Scenes['apps-deck']    - 4-card vertical deck showcase with synced tabs/stories (#applications)
// Initializes:
//   [data-fill]                   - ink-fill word spans (CSS view-timeline)
//   [data-roll]                   - odometer digit columns (IntersectionObserver, once)
//   .build-index                  - right-anchored row-level hover/focus preview frame
//   #gameNav[data-nav-theme]      - chapter-aware header theme observer
//   Stage.smooth({ lerp: 0.115 }); Stage.init();
(() => {
  const html = document.documentElement;
  const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPaused = () => html.dataset.motionPaused === 'true';

  const setActiveClass = (items, activeIdx) => {
    items.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === activeIdx);
    });
  };

  // ===================================================================
  // Scene 1: MalPDF DeepDetection X-Ray stereo dissection (#flagship)
  // ===================================================================
  window.Scenes['malpdf-xray'] = (root, opts = {}) => {
    const main = root.querySelector('.xray-layer--main');
    const scan = root.querySelector('.xray-layer--scan');
    const cdr = root.querySelector('.xray-layer--cdr');
    const beats = [...root.querySelectorAll('[data-xray-beat]')];
    const stepEl = root.querySelector('[data-xray-step]');
    const actions = root.querySelector('.xray-actions');

    let lastStep = -1;
    const syncBeat = (idx) => {
      if (idx === lastStep) return;
      lastStep = idx;
      if (stepEl) stepEl.textContent = `${idx + 1} of 3`;
      setActiveClass(beats, idx);
    };

    const showRest = () => {
      if (stepEl) stepEl.textContent = '3 plates';
      beats.forEach((b) => {
        b.classList.add('is-active');
        b.style.removeProperty('opacity');
        b.style.removeProperty('visibility');
        b.style.removeProperty('transform');
      });
      [main, scan, cdr].forEach((el) => {
        if (!el) return;
        el.style.removeProperty('opacity');
        el.style.removeProperty('visibility');
        el.style.removeProperty('transform');
        el.style.removeProperty('clip-path');
      });
      if (actions) actions.style.removeProperty('opacity');
    };

    const buildDesktop = (tl) => {
      lastStep = -1;
      syncBeat(0);

      // Clean initial states for deterministic scrubbing
      if (main) {
        gsap.set(main, { xPercent: 0, yPercent: 0, scale: 1.07, autoAlpha: 1, clipPath: 'inset(10% 12% 10% 12%)' });
      }
      if (scan) {
        gsap.set(scan, { xPercent: 58, yPercent: 8, scale: 0.92, autoAlpha: 0 });
      }
      if (cdr) {
        gsap.set(cdr, { xPercent: 60, yPercent: 10, scale: 0.92, autoAlpha: 0 });
      }
      beats.forEach((b, i) => {
        gsap.set(b, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 12 });
      });

      // Beat 0 (0.00 -> 0.33): Main workbench opens cleanly from inset frame
      if (main) {
        tl.to(main, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 0.24,
          ease: 'power2.out',
        }, 0);
      }

      // Beat 1 (0.33 -> 0.66): Stereo dissection - crisp caption handoff, zero washout
      if (beats[0]) {
        tl.to(beats[0], { autoAlpha: 0, y: -8, duration: 0.03 }, 0.30);
      }
      if (beats[1]) {
        tl.to(beats[1], { autoAlpha: 1, y: 0, duration: 0.035 }, 0.335);
      }
      if (main) {
        tl.to(main, {
          xPercent: -40,
          yPercent: 0,
          scale: 0.62,
          autoAlpha: 0.86,
          duration: 0.15,
          ease: 'power2.inOut',
        }, 0.31);
      }
      if (scan) {
        tl.to(scan, {
          xPercent: 46,
          yPercent: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.15,
          ease: 'power2.out',
        }, 0.33);
      }

      // Beat 2 (0.66 -> 1.00): CDR glides into crisp side-by-side stereo lockup beside scan verdict
      if (beats[1]) {
        tl.to(beats[1], { autoAlpha: 0, y: -8, duration: 0.03 }, 0.63);
      }
      if (beats[2]) {
        tl.to(beats[2], { autoAlpha: 1, y: 0, duration: 0.03 }, 0.665);
      }
      if (main) {
        tl.to(main, {
          xPercent: -66,
          scale: 0.50,
          autoAlpha: 0,
          duration: 0.12,
          ease: 'power2.inOut',
        }, 0.63);
      }
      if (scan) {
        tl.to(scan, {
          xPercent: -60,
          yPercent: 0,
          scale: 0.94,
          autoAlpha: 1,
          duration: 0.14,
          ease: 'power2.inOut',
        }, 0.64);
      }
      if (cdr) {
        tl.to(cdr, {
          xPercent: 48,
          yPercent: 0,
          scale: 0.94,
          autoAlpha: 1,
          duration: 0.14,
          ease: 'power2.out',
        }, 0.66);
      }

      // Sync step readout smoothly across reverse and forward scrubbing
      tl.eventCallback('onUpdate', () => {
        const p = tl.progress();
        const idx = p < 0.332 ? 0 : p < 0.662 ? 1 : 2;
        syncBeat(idx);
      });
    };

    const buildPhone = (tl) => {
      lastStep = -1;
      syncBeat(0);

      if (main) {
        gsap.set(main, { xPercent: 0, yPercent: 0, scale: 1.05, autoAlpha: 1, clipPath: 'inset(8% 6% 8% 6%)' });
      }
      if (scan) {
        gsap.set(scan, { xPercent: 0, yPercent: 12, scale: 0.94, autoAlpha: 0 });
      }
      if (cdr) {
        gsap.set(cdr, { xPercent: 0, yPercent: 12, scale: 0.94, autoAlpha: 0 });
      }
      beats.forEach((b, i) => {
        gsap.set(b, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 10 });
      });

      // Beat 0: main opens cleanly full-width
      if (main) {
        tl.to(main, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.24, ease: 'power2.out' }, 0);
      }

      // Beat 1: main exits upward, scan enters cleanly centered (strictly non-overlapping caption)
      if (beats[0]) tl.to(beats[0], { autoAlpha: 0, y: -8, duration: 0.03 }, 0.30);
      if (beats[1]) tl.to(beats[1], { autoAlpha: 1, y: 0, duration: 0.035 }, 0.335);
      if (main) tl.to(main, { yPercent: -8, scale: 0.95, autoAlpha: 0, duration: 0.10 }, 0.30);
      if (scan) tl.to(scan, { yPercent: 0, scale: 1, autoAlpha: 1, duration: 0.12, ease: 'power2.out' }, 0.34);

      // Beat 2: scan exits upward, cdr enters cleanly centered (strictly non-overlapping caption)
      if (beats[1]) tl.to(beats[1], { autoAlpha: 0, y: -8, duration: 0.03 }, 0.63);
      if (beats[2]) tl.to(beats[2], { autoAlpha: 1, y: 0, duration: 0.03 }, 0.665);
      if (scan) tl.to(scan, { yPercent: -8, scale: 0.95, autoAlpha: 0, duration: 0.10 }, 0.63);
      if (cdr) tl.to(cdr, { yPercent: 0, scale: 1, autoAlpha: 1, duration: 0.12, ease: 'power2.out' }, 0.67);

      tl.eventCallback('onUpdate', () => {
        const p = tl.progress();
        const idx = p < 0.332 ? 0 : p < 0.662 ? 1 : 2;
        syncBeat(idx);
      });
    };

    return Stage.scene(root, {
      hold: opts.hold ?? 2.2,
      scrub: opts.scrub ?? 0.35,
      beats: 3,
      build: buildDesktop,
      phone: { hold: 1.8, build: buildPhone },
      rest: showRest,
    });
  };

  // ===================================================================
  // Scene 2: Live Applications Deck (#applications)
  // ===================================================================
  window.Scenes['apps-deck'] = (root, opts = {}) => {
    const cards = [...root.querySelectorAll('[data-deck-card]')];
    const stories = [...root.querySelectorAll('[data-deck-story]')];
    const tabs = [...root.querySelectorAll('[data-deck-jump]')];
    const stepEl = root.querySelector('[data-deck-step]');
    const count = Math.max(cards.length, stories.length, 4);
    const jumpStops = [0.02, 0.36, 0.61, 0.90];

    let lastIdx = -1;
    const syncDeck = (idx) => {
      if (idx === lastIdx) return;
      lastIdx = idx;
      if (stepEl) stepEl.textContent = `${idx + 1} of ${count}`;
      setActiveClass(stories, idx);
      setActiveClass(tabs, idx);
    };

    // Bind tab jump clicks once per scene root
    if (!root.dataset.deckBound) {
      root.dataset.deckBound = '1';
      tabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number.parseInt(btn.dataset.deckJump || '0', 10);
          if (Number.isNaN(idx)) return;
          const stop = jumpStops[Math.min(jumpStops.length - 1, Math.max(0, idx))];
          const scrollSpan = Math.max(0, root.offsetHeight - window.innerHeight);
          const rootTop = root.getBoundingClientRect().top + window.scrollY;
          const targetY = Math.round(rootTop + scrollSpan * stop);
          if (Stage.lenis) {
            Stage.lenis.scrollTo(targetY, { duration: isPaused() ? 0 : 0.72, immediate: isPaused() });
          } else {
            window.scrollTo({ top: targetY, behavior: isPaused() ? 'auto' : 'smooth' });
          }
        });
      });
    }

    const showRest = () => {
      cards.forEach((el) => {
        el.style.removeProperty('opacity');
        el.style.removeProperty('visibility');
        el.style.removeProperty('transform');
      });
      stories.forEach((el) => {
        el.classList.add('is-active');
        el.style.removeProperty('opacity');
        el.style.removeProperty('visibility');
        el.style.removeProperty('transform');
      });
      if (stepEl) stepEl.textContent = `1 of ${count}`;
    };

    const buildDeck = (tl) => {
      lastIdx = -1;
      syncDeck(0);

      // Card 0 readable at progress 0; cards 1..3 wait below stage
      cards.forEach((card, i) => {
        gsap.set(card, i === 0
          ? { yPercent: 0, scale: 1, autoAlpha: 1 }
          : { yPercent: 24, scale: 0.93, autoAlpha: 0 });
      });
      stories.forEach((story, i) => {
        gsap.set(story, i === 0
          ? { y: 0, autoAlpha: 1 }
          : { y: 14, autoAlpha: 0 });
      });

      // Strictly sequential non-overlapping handoffs: outgoing finishes autoAlpha: 0 before incoming starts
      const windows = [
        { enter: 0.00, inDur: 0.00, out: 0.16, outDur: 0.055 },
        { enter: 0.225, inDur: 0.065, out: 0.42, outDur: 0.055 },
        { enter: 0.485, inDur: 0.065, out: 0.67, outDur: 0.055 },
        { enter: 0.735, inDur: 0.065, out: 1.01, outDur: 0.00 },
      ];

      for (let i = 0; i < Math.min(cards.length, windows.length); i++) {
        const w = windows[i];
        const card = cards[i];
        const story = stories[i];

        if (i > 0) {
          tl.to(card, {
            yPercent: 0,
            scale: 1,
            autoAlpha: 1,
            duration: w.inDur,
            ease: 'power2.out',
          }, w.enter);
          if (story) {
            tl.to(story, {
              y: 0,
              autoAlpha: 1,
              duration: 0.05,
              ease: 'power2.out',
            }, w.enter);
          }
        }

        if (i < cards.length - 1) {
          tl.to(card, {
            yPercent: -12,
            scale: 0.96,
            autoAlpha: 0,
            duration: w.outDur,
            ease: 'power2.inOut',
          }, w.out);
          if (story) {
            tl.to(story, {
              y: -8,
              autoAlpha: 0,
              duration: 0.045,
            }, w.out);
          }
        }
      }

      tl.eventCallback('onUpdate', () => {
        const p = tl.progress();
        const idx = p < 0.22 ? 0 : p < 0.48 ? 1 : p < 0.73 ? 2 : 3;
        syncDeck(Math.min(count - 1, idx));
      });
    };

    return Stage.scene(root, {
      hold: opts.hold ?? 2.4,
      scrub: opts.scrub ?? 0.35,
      beats: 4,
      build: buildDeck,
      phone: { hold: 2.0, build: buildDeck },
      rest: showRest,
    });
  };

  // ===================================================================
  // Quiet-chapter helper 1: [data-fill] ink-fill word spans
  // ===================================================================
  const initInkFill = () => {
    const els = [...document.querySelectorAll('[data-fill]')];
    if (!els.length) return;
    if (isReduced() || !window.CSS || !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) return;
    els.forEach((el) => {
      if (el.classList.contains('is-filling')) return;
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      if (!text) return;
      const words = text.split(' ');
      el.textContent = '';
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.textContent = word;
        el.append(span, i < words.length - 1 ? ' ' : '');
      });
      el.classList.add('is-filling');
    });
  };

  // ===================================================================
  // Quiet-chapter helper 2: [data-roll] odometer digit columns
  // ===================================================================
  const initRollingFigures = () => {
    const els = [...document.querySelectorAll('[data-roll]')];
    if (!els.length) return;
    const rollEls = [];
    els.forEach((el) => {
      if (el.classList.contains('roll')) {
        rollEls.push(el);
        return;
      }
      const value = el.textContent.trim();
      const said = document.createElement('span');
      said.className = 'sr-only';
      said.textContent = value;

      const shown = document.createElement('span');
      shown.className = 'roll__digits';
      shown.setAttribute('aria-hidden', 'true');

      let colIdx = 0;
      for (const ch of value) {
        if (!/\d/.test(ch)) {
          shown.append(document.createTextNode(ch));
          continue;
        }
        const col = document.createElement('span');
        col.className = 'roll__col';
        const strip = document.createElement('span');
        strip.className = 'roll__strip';
        strip.style.setProperty('--d', ch);
        strip.style.setProperty('--i', String(colIdx++));
        for (let n = 0; n < 10; n++) {
          const digit = document.createElement('span');
          digit.textContent = String(n);
          strip.append(digit);
        }
        col.append(strip);
        shown.append(col);
      }
      el.classList.add('roll');
      el.replaceChildren(said, shown);
      rollEls.push(el);
    });

    const settleVisibleOrPast = () => {
      const limit = window.innerHeight * 1.15;
      rollEls.forEach((el) => {
        if (el.classList.contains('is-in')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= limit) {
          el.classList.add('is-in');
          if (io) io.unobserve(el);
        }
      });
    };

    if (isReduced() || isPaused() || !('IntersectionObserver' in window)) {
      rollEls.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting || e.boundingClientRect.top <= window.innerHeight * 1.15) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });

    rollEls.forEach((el) => io.observe(el));

    // Settle immediately if already visible or scrolled past quickly
    let scrollRaf = 0;
    const onScrollSettle = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = 0;
          settleVisibleOrPast();
        });
      }
    };
    window.addEventListener('scroll', onScrollSettle, { passive: true });
    window.addEventListener('load', settleVisibleOrPast);
    settleVisibleOrPast();

    window.addEventListener('portfolio:motionpause', () => {
      if (isPaused()) {
        rollEls.forEach((el) => el.classList.add('is-in'));
      }
    });
  };

  // ===================================================================
  // Quiet-chapter helper 3: .build-index hover/focus preview frame
  // ===================================================================
  const initBuildIndex = () => {
    const roots = [...document.querySelectorAll('.build-index')];
    if (!roots.length) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

    roots.forEach((root) => {
      const frame = root.querySelector('.build-index__frame');
      const picture = frame ? frame.querySelector('img') : null;
      const rows = [...root.querySelectorAll('.build-index__row')];
      if (!frame || !picture || !rows.length) return;

      let warmed = false;
      const show = (row) => {
        if (!fine.matches) return;
        const src = row.dataset.preview;
        if (!src) return;
        if (!warmed) {
          warmed = true;
          rows.forEach((r) => {
            if (r.dataset.preview) {
              const preload = new Image();
              preload.src = r.dataset.preview;
            }
          });
        }
        if (picture.getAttribute('src') !== src) {
          picture.setAttribute('src', src);
        }
        const rootRect = root.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        const y = rowRect.top - rootRect.top + rowRect.height / 2 - frame.offsetHeight / 2;
        const max = Math.max(0, root.offsetHeight - frame.offsetHeight);
        const clamped = Math.min(max, Math.max(0, y));
        const opening = !frame.classList.contains('is-open');
        if (opening) {
          frame.style.transitionProperty = 'clip-path';
        }
        frame.style.transform = `translateY(${Math.round(clamped)}px)`;
        if (opening) {
          void frame.offsetHeight;
          frame.style.transitionProperty = '';
        }
        frame.classList.add('is-open');
      };

      const hide = () => frame.classList.remove('is-open');

      rows.forEach((row) => {
        row.addEventListener('pointerenter', () => show(row));
        row.addEventListener('focusin', () => show(row));
      });
      root.addEventListener('pointerleave', hide);
      root.addEventListener('focusout', (e) => {
        if (!root.contains(e.relatedTarget)) hide();
      });
    });
  };

  // ===================================================================
  // Quiet-chapter helper 4: Chapter-aware header theme observer
  // ===================================================================
  const initChapterHeader = () => {
    const nav = document.getElementById('gameNav');
    if (!nav) return;
    const chapters = [...document.querySelectorAll('[data-chapter]')];
    if (!chapters.length) return;

    let rafId = 0;
    const applyTheme = () => {
      rafId = 0;
      const probeY = 36;
      let activeTheme = null;
      // Check non-footer chapters first so sticky curtain footer only takes over once curtain scrolls past probeY
      const curtain = document.querySelector('.page-curtain');
      const curtainBottom = curtain ? curtain.getBoundingClientRect().bottom : Infinity;

      for (const el of chapters) {
        if (el.matches('footer.curtain-footer') && curtainBottom > probeY) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          activeTheme = el.dataset.chapter;
        }
      }
      if (!activeTheme) {
        const footer = document.querySelector('footer[data-chapter]');
        if (footer && curtainBottom <= probeY) {
          activeTheme = footer.dataset.chapter;
        } else {
          activeTheme = chapters[0].dataset.chapter || 'light';
        }
      }
      if (activeTheme === 'dark' || activeTheme === 'light') {
        if (nav.dataset.navTheme !== activeTheme) {
          nav.dataset.navTheme = activeTheme;
        }
      }
    };

    const queue = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyTheme);
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    window.addEventListener('load', queue);
    if (window.Stage && Stage.lenis && typeof Stage.lenis.on === 'function') {
      Stage.lenis.on('scroll', queue);
    }
    applyTheme();
  };

  // ===================================================================
  // Boot sequence
  // ===================================================================
  const boot = () => {
    initInkFill();
    initRollingFigures();
    initBuildIndex();
    Stage.smooth({ lerp: 0.115 });
    Stage.init();
    initChapterHeader();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
