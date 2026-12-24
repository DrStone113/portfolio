(() => {
  'use strict';

  const docEl = document.documentElement;
  const motionToggle = document.getElementById('motionToggle');
  let motionPaused = false;

  motionToggle?.addEventListener('click', () => {
    motionPaused = !motionPaused;
    if (motionPaused) docEl.dataset.motionPaused = 'true';
    else delete docEl.dataset.motionPaused;
    motionToggle.textContent = motionPaused ? 'Play motion' : 'Pause motion';
    window.dispatchEvent(new CustomEvent('portfolio:motionpause', { detail: { paused: motionPaused } }));
  });
})();
