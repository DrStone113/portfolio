(() => {
  'use strict';

  let supportsDisplayTransition;

  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      supportsDisplayTransition = false;
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    window.getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = window.getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  const closeTokens = new WeakMap();

  function showElement(element) {
    if (!element) return;
    closeTokens.set(element, (closeTokens.get(element) || 0) + 1);
    element.removeAttribute('data-closing');
    element.hidden = false;
  }

  async function hideElement(element, fallbackMs = 280) {
    if (!element || element.hidden) return;
    const token = (closeTokens.get(element) || 0) + 1;
    closeTokens.set(element, token);

    if (canTransitionDisplay()) {
      element.hidden = true;
      return;
    }

    element.setAttribute('data-closing', '');
    const animations = typeof element.getAnimations === 'function'
      ? element.getAnimations()
      : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((anim) => anim.finished)),
        new Promise((resolve) => window.setTimeout(resolve, fallbackMs))
      ]);
    } else {
      await new Promise((resolve) => window.setTimeout(resolve, fallbackMs));
    }

    if (closeTokens.get(element) === token && element.hasAttribute('data-closing')) {
      element.removeAttribute('data-closing');
      element.hidden = true;
    }
  }

  class DialogueController {
    constructor(element) {
      this.element = element;
    }

    showElement() {
      showElement(this.element);
    }

    hideElement() {
      return hideElement(this.element);
    }
  }

  window.PortfolioDialogue = Object.freeze({
    DialogueController,
    canTransitionDisplay,
    showElement,
    hideElement
  });
})();
