/* =============================================================================
   SCROLL EFFECTS - sections fading in as they arrive (ScrollReveal), and the
   decorative shapes drifting at their own speed (Parallax).
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */
var REVEAL_MARGIN    = '0px 0px -12% 0px'; /* how far into the screen before it appears */
var REVEAL_THRESHOLD = 0.05;               /* share of the element that must be visible */
/* --------------------------------------------------------------------------- */

class ScrollReveal {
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
        rootMargin: REVEAL_MARGIN,
        threshold: REVEAL_THRESHOLD,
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
class Parallax {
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

/**
 * StickyDrag — makes the sticky notes draggable while staying clickable.
 *
 * The hard part isn't the dragging, it's that each note is also a button. So
 * every press starts out ambiguous: a press that moves less than a few pixels
 * is a click and should navigate; anything more is a drag and must NOT
 * navigate when you let go. That's what `threshold` and the one-shot click
 * suppression below are for.
 *
 * How it stays cheap:
 *  - One delegated `pointerdown` on the container, not one per note.
 *  - Move and up listeners only exist while a note is actually being dragged.
 *  - Bounds are measured once, on press, so dragging never reads layout.
 *  - It writes two CSS custom properties (`--dx`, `--dy`) and lets the
 *    stylesheet own the actual transform, so hover, tilt and drag compose
 *    without fighting each other.
 *
 * Dragging is enabled only for a real pointer. On touch, a note covers a lot
 * of the screen and hijacking vertical drag would trap the page scroll.
 */
