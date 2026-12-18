/* =============================================================================
   FISH CURSOR - the little fish that follows the mouse.
   Turned off automatically on touch screens and for reduced motion.
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */
var FISH_REST_ANGLE = 30;     /* resting angle in degrees. 30 = mouth at 10 o'clock */
var FISH_FOLLOW     = 0.16;   /* how quickly it catches the mouse (0-1, higher = faster) */
var FISH_TURN       = 0.22;   /* how quickly it turns to face where it's going */
var FISH_SETTLE     = 0.3;    /* how quickly it swings back to the resting angle */
var FISH_PAUSE_MS   = 120;    /* how long it holds its heading after you stop */
/* --------------------------------------------------------------------------- */

class FishCursor {
  /** Pointer must be a real mouse, and the visitor must not have asked for less motion. */
  static isSupported() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return (
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /* The artwork points LEFT at rotation 0 (eye on the left, tail on the
     right). Screen angles run clockwise because y grows downward, so
     +30deg from "left" is up-and-left — 10 o'clock, mouth leading. */
  static get REST_ANGLE() { return FISH_REST_ANGLE; }

  constructor(element, { ease = FISH_FOLLOW, turnEase = FISH_TURN, settleEase = FISH_SETTLE } = {}) {
    this.el = element;
    this.ease = ease;
    this.turnEase = turnEase;

    this.pos = { x: -200, y: -200 };
    this.target = { x: -200, y: -200 };
    this.angle = FishCursor.REST_ANGLE;
    this.flip = 1;
    this.settleEase = settleEase;
    this.stillSince = 0;

    this.frame = null;
    this.running = false;
    this.hasSeenPointer = false;

    this._onMove = this._onMove.bind(this);
    this._onLeave = this._onLeave.bind(this);
    this._onEnter = this._onEnter.bind(this);
    this._tick = this._tick.bind(this);
  }

  attach() {
    if (!this.el) return this;
    window.addEventListener('pointermove', this._onMove, { passive: true });
    document.addEventListener('pointerleave', this._onLeave);
    document.addEventListener('pointerenter', this._onEnter);
    document.body.classList.add('fish-cursor-on');
    return this;
  }

  detach() {
    window.removeEventListener('pointermove', this._onMove);
    document.removeEventListener('pointerleave', this._onLeave);
    document.removeEventListener('pointerenter', this._onEnter);
    document.body.classList.remove('fish-cursor-on');
    this._stop();
    if (this.el) this.el.style.opacity = '0';
    this.hasSeenPointer = false;
  }

  _onMove(event) {
    this.target.x = event.clientX;
    this.target.y = event.clientY;

    // First sighting: drop the fish straight onto the pointer instead of
    // letting it swim in from the corner.
    if (!this.hasSeenPointer) {
      this.hasSeenPointer = true;
      this.pos.x = event.clientX;
      this.pos.y = event.clientY;
      this.el.style.opacity = '1';
    }

    this._start();
  }

  _onLeave() {
    if (this.el) this.el.style.opacity = '0';
  }

  _onEnter() {
    if (this.el && this.hasSeenPointer) this.el.style.opacity = '1';
  }

  _start() {
    if (this.running) return;
    this.running = true;
    this.frame = requestAnimationFrame(this._tick);
  }

  _stop() {
    this.running = false;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  _tick() {
    const dx = this.target.x - this.pos.x;
    const dy = this.target.y - this.pos.y;

    this.pos.x += dx * this.ease;
    this.pos.y += dy * this.ease;

    const speed = Math.hypot(dx, dy);
    const now = performance.now();

    let desired;
    let ease;

    if (speed > 1.5) {
      // Moving: point the way the pointer is travelling.
      this.stillSince = 0;
      const dir = (Math.atan2(dy, dx) * 180) / Math.PI;   // -180..180, clockwise

      /* The art points left, so heading right means mirroring it rather than
         rotating past vertical, which would swim it upside down.
           flip  1  -> art points left,  rotation = dir - 180
           flip -1  -> art points right, rotation = dir
         The mirror is on X, so the fish keeps its back up either way. */
      const rightish = Math.abs(dir) < 90;
      this.flip = rightish ? -1 : 1;
      desired = rightish ? dir : dir - 180;
      ease = this.turnEase;
    } else {
      /* Stopped. Hold briefly so a pause mid-stroke doesn't twitch, then
         snap back to 10 o'clock. */
      if (!this.stillSince) this.stillSince = now;
      if (now - this.stillSince < FISH_PAUSE_MS) {
        desired = this.angle;
        ease = 0;
      } else {
        this.flip = 1;
        desired = FishCursor.REST_ANGLE;
        ease = this.settleEase;
      }
    }

    let delta = desired - this.angle;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    this.angle += delta * ease;

    this.el.style.transform = `translate3d(${this.pos.x}px, ${this.pos.y}px, 0)`;
    this.el.style.setProperty('--fish-angle', `${this.angle.toFixed(2)}deg`);
    this.el.style.setProperty('--fish-flip', String(this.flip));

    /* Keep running until the fish has both caught up AND finished turning
       back — stopping on position alone would freeze it mid-turn. */
    const atRest = speed < 0.25
      && this.flip === 1
      && Math.abs(delta) < 0.4;

    if (atRest) {
      this.angle = FishCursor.REST_ANGLE;
      this.el.style.setProperty('--fish-angle', `${this.angle}deg`);
      this._stop();
      return;
    }

    this.frame = requestAnimationFrame(this._tick);
  }
}

/**
 * SplashEffect — a small water splash wherever the page is clicked or tapped.
 *
 * Deliberately drawn as thin expanding rings plus a few droplets, not a glow:
 * strokes only, no shadowBlur, no radial gradients. It reads as water without
 * fighting the flat black-and-hairline look of the rest of the site.
 *
 * Efficiency, since this fires on every interaction:
 *  - One <canvas> and one requestAnimationFrame loop for the whole page.
 *  - The loop stops itself the moment the last particle dies, so an idle page
 *    runs zero frames.
 *  - `pointerdown` is passive and never calls preventDefault, so taps, scrolls
 *    and buttons behave exactly as they would without it.
 *  - Nothing touches React state, so clicking never triggers a re-render.
 *  - Canvas is sized to devicePixelRatio and resized only on window resize.
 */
