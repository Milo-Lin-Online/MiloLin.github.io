/* =============================================================================
   STICKY DRAG - lets visitors drag pieces around the whiteboard. Pieces stay
   inside the board, and their positions are remembered in the browser.
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */
var DRAG_START_PX = 4;   /* how far the mouse moves before a click becomes a drag */
/* --------------------------------------------------------------------------- */

class StickyDrag {
  static isSupported() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: fine)').matches;
  }

  constructor(container, { selector = '.pinned', threshold = DRAG_START_PX, storageKey = null } = {}) {
    this.container = container;
    this.selector = selector;
    this.threshold = threshold;
    // When set, positions survive a reload. Each draggable needs a stable
    // data-drag-id for this to work.
    this.storageKey = storageKey;

    this.active = null;
    this.topZ = 20;

    this._onDown = this._onDown.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onUp = this._onUp.bind(this);
    this._onClick = this._onClick.bind(this);
  }

  attach() {
    if (!this.container) return this;
    // Saved positions are restored even where dragging itself is disabled, so
    // a layout arranged on a desktop still looks right on a phone.
    this.restore();
    if (!StickyDrag.isSupported()) return this;
    this.container.addEventListener('pointerdown', this._onDown);
    // Capture phase, so a drag's click is swallowed before the button sees it.
    this.container.addEventListener('click', this._onClick, true);
    this.container.classList.add('is-draggable');
    return this;
  }

  detach() {
    if (!this.container) return;
    this.container.removeEventListener('pointerdown', this._onDown);
    this.container.removeEventListener('click', this._onClick, true);
    this.container.classList.remove('is-draggable');
    this._endDrag();
  }

  _onDown(event) {
    // Ignore right-clicks and anything that isn't a note.
    if (event.button !== 0) return;
    const note = event.target.closest(this.selector);
    if (!note || !this.container.contains(note)) return;

    const noteRect = note.getBoundingClientRect();
    const boundsRect = this.container.getBoundingClientRect();

    // Where the note already sits, from any previous drag.
    const baseX = Number(note.dataset.dx || 0);
    const baseY = Number(note.dataset.dy || 0);

    /* Clamp to the container's INNER area, inside its frame, so a piece can
       never be dropped sitting on the board's edge. */
    const cs = getComputedStyle(this.container);
    const inset = {
      l: parseFloat(cs.borderLeftWidth) || 0,
      r: parseFloat(cs.borderRightWidth) || 0,
      t: parseFloat(cs.borderTopWidth) || 0,
      b: parseFloat(cs.borderBottomWidth) || 0,
    };

    let minX = baseX + (boundsRect.left + inset.l - noteRect.left);
    let maxX = baseX + (boundsRect.right - inset.r - noteRect.right);
    let minY = baseY + (boundsRect.top + inset.t - noteRect.top);
    let maxY = baseY + (boundsRect.bottom - inset.b - noteRect.bottom);

    /* If a piece is bigger than the board on an axis there is no position
       that fits, and min would end up past max — which makes the clamp throw
       the piece to the wrong edge. Pin it to where it already is instead. */
    if (minX > maxX) minX = maxX = baseX;
    if (minY > maxY) minY = maxY = baseY;

    this.active = {
      note,
      startX: event.clientX,
      startY: event.clientY,
      baseX,
      baseY,
      moved: false,
      minX,
      maxX,
      minY,
      maxY,
    };

    window.addEventListener('pointermove', this._onMove, { passive: false });
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onUp);
  }

  _onMove(event) {
    const drag = this.active;
    if (!drag) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.moved) {
      if (Math.hypot(dx, dy) < this.threshold) return; // still a click
      drag.moved = true;
      drag.note.dataset.dragging = 'true';
      // Whatever you grabbed last sits on top of everything else.
      this.topZ += 1;
      drag.note.style.zIndex = String(this.topZ);
    }

    // Stop the browser turning this into a text selection or a scroll.
    event.preventDefault();

    const nextX = Math.min(Math.max(drag.baseX + dx, drag.minX), drag.maxX);
    const nextY = Math.min(Math.max(drag.baseY + dy, drag.minY), drag.maxY);

    drag.note.dataset.dx = String(nextX);
    drag.note.dataset.dy = String(nextY);
    drag.note.style.setProperty('--dx', `${nextX.toFixed(1)}px`);
    drag.note.style.setProperty('--dy', `${nextY.toFixed(1)}px`);
  }

  _onUp() {
    const drag = this.active;
    if (!drag) return;

    if (drag.moved) {
      delete drag.note.dataset.dragging;
      // Swallow exactly one click — the one this pointerup is about to fire.
      this.suppressClick = true;
      this.save();
    }

    this._endDrag();
  }

  _onClick(event) {
    if (!this.suppressClick) return;
    this.suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  _endDrag() {
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);
    this.active = null;
  }

  /**
   * Writes every moved item's offset to localStorage.
   *
   * Wrapped in try/catch because storage throws in private browsing and when
   * the quota is full — and a portfolio that can't remember where a note was
   * dragged should still work perfectly well.
   */
  save() {
    if (!this.storageKey) return;
    try {
      const positions = {};
      this.container.querySelectorAll('[data-drag-id]').forEach((el) => {
        const dx = Number(el.dataset.dx || 0);
        const dy = Number(el.dataset.dy || 0);
        positions[el.dataset.dragId] = [Math.round(dx), Math.round(dy)];
      });
      window.localStorage.setItem(this.storageKey, JSON.stringify(positions));
    } catch {
      /* no persistence available — not worth telling anyone about */
    }
  }

  /** Puts every item back where it was last left. */
  restore() {
    if (!this.storageKey) return;
    let positions = null;
    try {
      positions = JSON.parse(window.localStorage.getItem(this.storageKey) || 'null');
    } catch {
      return;
    }
    if (!positions) return;

    this.container.querySelectorAll('[data-drag-id]').forEach((el) => {
      const saved = positions[el.dataset.dragId];
      if (!Array.isArray(saved)) return;
      const [dx, dy] = saved;
      el.dataset.dx = String(dx);
      el.dataset.dy = String(dy);
      el.style.setProperty('--dx', `${dx}px`);
      el.style.setProperty('--dy', `${dy}px`);
    });
  }

  /** Puts every note back where it started and forgets the saved layout. */
  reset() {
    this.container?.querySelectorAll(this.selector).forEach((note) => {
      delete note.dataset.dx;
      delete note.dataset.dy;
      note.style.removeProperty('--dx');
      note.style.removeProperty('--dy');
      note.style.removeProperty('z-index');
    });
    this.topZ = 20;
    try {
      if (this.storageKey) window.localStorage.removeItem(this.storageKey);
    } catch {
      /* nothing to clear */
    }
  }
}

/**
 * CursorTip — shows a short label beside the pointer.
 *
 * Used for text that would otherwise have to expand a card to fit: a sticky
 * note stays exactly the size it is, and its blurb appears next to the cursor
 * instead. Any element with a `data-tip` attribute gets one.
 *
 * Deliberately independent of FishCursor, so the tip still works for anyone
 * who has reduced motion on and therefore has no fish.
 *
 * Efficiency, since this listens to pointer movement:
 *  - The pointermove listener is passive and only stores two numbers.
 *  - One rAF writes the position, and it only runs while a tip is actually
 *    showing — hovering nothing costs nothing.
 *  - Writes `transform` only, so there's no layout or paint work.
 *  - No React state, so moving the pointer never re-renders anything.
 */
