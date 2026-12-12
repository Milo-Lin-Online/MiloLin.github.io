/**
 * ═══════════════════════════════════════════════════════════════════════════
 * SCROLL EFFECTS — reveal on entry, and background layers that get overtaken
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Two classes, both built the same way as FishCursor and SplashEffect: plain
 * JS, no React, and they stop doing work when there's nothing to do.
 */

/**
 * ScrollReveal — fades elements in as they enter the viewport.
 *
 * Uses IntersectionObserver rather than listening to scroll, which means the
 * browser decides when to tell us, there are no layout reads, and nothing runs
 * at all while you're scrolling through already-revealed content.
 *
 * Mark anything with `data-reveal`. Add `data-delay="1"` through `"4"` to
 * stagger a row of cards.
 */
export class ScrollReveal {
  static isSupported() {
    return (
      typeof window !== 'undefined' &&
      'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  constructor(root = document) {
    this.root = root;
    this.observer = null;
  }

  attach() {
    if (!ScrollReveal.isSupported()) {
      // Without support, show everything immediately rather than leaving the
      // page blank — the reveal is decoration, not a requirement.
      this.revealAll();
      return this;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          // One-way: once revealed, stop watching it entirely.
          this.observer.unobserve(entry.target);
        }
      },
      {
        // Fire slightly before the element reaches the bottom edge, so it's
        // finished animating by the time it's properly in view.
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.05,
      }
    );

    this.observe();
    return this;
  }

  /** Call again after rendering new content. Already-revealed nodes are skipped. */
  observe() {
    if (!this.observer) return;
    this.root.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => {
      this.observer.observe(el);
    });
  }

  revealAll() {
    this.root.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('is-visible');
    });
  }

  detach() {
    if (this.observer) this.observer.disconnect();
    this.observer = null;
  }
}

/**
 * Parallax — moves background layers slower than the page.
 *
 * This is what makes foreground content appear to overtake and scroll over the
 * imagery behind it. Each `[data-parallax]` element takes a speed, where 0.3
 * means "move at 30% of scroll speed".
 *
 * Efficiency:
 *  - One passive scroll listener that only sets a flag.
 *  - A single rAF does all the writing, so many layers cost one frame between
 *    them rather than one frame each.
 *  - Element positions are measured once on attach and on resize, never
 *    during a scroll, so scrolling never forces the browser to recalculate
 *    layout.
 *  - Layers outside the viewport are skipped.
 */
export class Parallax {
  static isSupported() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 721px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  constructor(root = document) {
    this.root = root;
    this.layers = [];
    this.ticking = false;
    this.frame = null;

    this._onScroll = this._onScroll.bind(this);
    this._onResize = this._onResize.bind(this);
    this._update = this._update.bind(this);
  }

  attach() {
    if (!Parallax.isSupported()) return this;
    this.measure();
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
    this._update();
    return this;
  }

  /** Reads geometry once, up front, so the scroll handler never has to. */
  measure() {
    const scrollY = window.scrollY;
    this.layers = [...this.root.querySelectorAll('[data-parallax]')].map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        el,
        speed: Number(el.dataset.parallax) || 0.25,
        // Document-space centre of the element.
        center: rect.top + scrollY + rect.height / 2,
        height: rect.height,
      };
    });
  }

  _onScroll() {
    if (this.ticking) return;
    this.ticking = true;
    this.frame = requestAnimationFrame(this._update);
  }

  _onResize() {
    this.measure();
    this._update();
  }

  _update() {
    this.ticking = false;
    const viewportCenter = window.scrollY + window.innerHeight / 2;
    const limit = window.innerHeight * 1.5;

    for (const layer of this.layers) {
      const distance = viewportCenter - layer.center;
      // Skip anything well off screen; it isn't visible, so don't pay for it.
      if (Math.abs(distance) > limit + layer.height) continue;
      const offset = distance * layer.speed;
      layer.el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  }

  detach() {
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onResize);
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    for (const layer of this.layers) layer.el.style.transform = '';
    this.layers = [];
  }
}
