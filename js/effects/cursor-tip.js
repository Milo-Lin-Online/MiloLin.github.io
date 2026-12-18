/* =============================================================================
   CURSOR TIP - the small label that follows the mouse over anything with a
   data-tip attribute. The words come from master-text.js.
   ============================================================================= */

class CursorTip {
  /** Pointless without a real pointer: touch devices have no hover. */
  static isSupported() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: fine)').matches;
  }

  constructor(element) {
    this.el = element;
    this.x = 0;
    this.y = 0;
    this.visible = false;
    this.frame = null;

    this._onMove = this._onMove.bind(this);
    this._onOver = this._onOver.bind(this);
    this._onOut = this._onOut.bind(this);
    this._tick = this._tick.bind(this);
  }

  attach() {
    if (!this.el || !CursorTip.isSupported()) return this;
    window.addEventListener('pointermove', this._onMove, { passive: true });
    // Delegated, so tips work on anything added later without re-binding.
    document.addEventListener('pointerover', this._onOver);
    document.addEventListener('pointerout', this._onOut);
    return this;
  }

  detach() {
    window.removeEventListener('pointermove', this._onMove);
    document.removeEventListener('pointerover', this._onOver);
    document.removeEventListener('pointerout', this._onOut);
    this._stop();
    this.hide();
  }

  _onOver(event) {
    const host = event.target.closest?.('[data-tip]');
    if (!host) return;
    const text = host.getAttribute('data-tip');
    if (!text) return;
    this.el.textContent = text;
    this.show();
  }

  _onOut(event) {
    const host = event.target.closest?.('[data-tip]');
    if (!host) return;
    // Ignore moves between a host's own children.
    if (event.relatedTarget && host.contains(event.relatedTarget)) return;
    this.hide();
  }

  _onMove(event) {
    this.x = event.clientX;
    this.y = event.clientY;
    if (this.visible) this._start();
  }

  show() {
    this.visible = true;
    this.el.classList.add('is-on');
    this._start();
  }

  hide() {
    this.visible = false;
    this.el?.classList.remove('is-on');
    this._stop();
  }

  _start() {
    if (this.frame !== null) return;
    this.frame = requestAnimationFrame(this._tick);
  }

  _stop() {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  _tick() {
    this.frame = null;
    if (!this.visible) return;

    // Keep the tip on screen: flip it to the other side of the pointer when
    // it would otherwise run off the right or bottom edge.
    const width = this.el.offsetWidth;
    const height = this.el.offsetHeight;
    const flipX = this.x + width + 34 > window.innerWidth;
    const flipY = this.y + height + 34 > window.innerHeight;

    const left = flipX ? this.x - width - 22 : this.x + 26;
    const top = flipY ? this.y - height - 14 : this.y + 18;

    this.el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THIS IS THE ONLY FILE YOU NEED TO EDIT TO CHANGE THE SITE'S CONTENT.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * FORMATTING
 *   Wrap anything in **double asterisks** to render it as a highlighted stat.
 *   Use it on real numbers: "**450+** video ads", "**top 7%** of 700 teams".
 *
 * LANES
 *   'art'     → 3D Art
 *   'techart' → Tech Art
 *   'product' → Product + Marketing
 *   A role or project can sit in more than one lane.
 *
 * PROGRESSION
 *   For roles you were promoted within, list every title oldest-first:
 *     progression: [{ role: 'Ambassador' }, { role: 'Vice President' }]
 *   The accordion header shows your current title; the panel shows the climb.
 *
 * DATES
 *   Leave `start` empty and the date line hides itself rather than showing a
 *   guess. Roles marked "⚠ NEEDS DATES" below are waiting on you.
 *
 * EXPERIENCE TYPES  coop | internship | research | studio | client | leadership | volunteer
 * PROJECT TYPES     art | techart | product
 */
