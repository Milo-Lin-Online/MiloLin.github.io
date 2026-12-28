/* =============================================================================
   SETTINGS - the variables for the site's code, all in one place.
   Words do NOT live here - they live in content/master-text.js.
   Colours, fonts and sizes live in css/variables.css.
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */

/* Folders, relative to the top of the site. */
var IMAGE_FOLDER = 'img/';
var LOGO_FOLDER  = 'img/logos/';

/* The video playing behind your name. Leave '' for no video. */
var HERO_VIDEO = 'video/hero.mp4';

/* Your headshot: in the top bar, and in the circle beside your name. */
var AVATAR    = 'img/site/avatar.webp';
var AVATAR_2X = 'img/site/avatar@2x.webp';

/* Your name in the banner, as lettering. Leave '' to use plain text instead. */
var WORDMARK = 'img/site/wordmark-white.webp';

/* Start-up state of the switches in the footer. Visitors can flip them. */
var FISH_CURSOR_ON = true;   /* the fish follows the mouse (never on touch screens) */
var STARS_ON       = false;  /* the floating stars start off; visitors can turn them on in the footer */

/* How far the painted backdrop drifts as you scroll. */
var PARALLAX_RATE  = 0.09;
var PARALLAX_RANGE = 900;

/* Browser memory keys. Change one to reset everyone's saved setting. */
var BOARD_LAYOUT_KEY = 'milo-board-layout-v1';
var STARS_KEY        = 'milo-stars-v2';

/* The floating paper stars. left/top are % of the screen; size in px;
   tone is a colour name from css/variables.css. */
var STARS = [
  { left: '2%',   top: '9%',  size: 30, tone: 'mango',    shape: 0, spin: -18, delay: 0,   drift: 11 },
  { left: '1.5%', top: '58%', size: 24, tone: 'ocean',    shape: 1, spin: 24,  delay: 1.7, drift: 13 },
  { left: '95%',  top: '12%', size: 26, tone: 'sunshine', shape: 0, spin: 33,  delay: 0.9, drift: 14 },
  { left: '96%',  top: '56%', size: 28, tone: 'coral',    shape: 0, spin: -21, delay: 1.2, drift: 10 },
  { left: '20%',  top: '13%', size: 18, tone: 'ocean',    shape: 1, spin: -29, delay: 2.5, drift: 10 },
  { left: '71%',  top: '94%', size: 22, tone: 'mango',    shape: 0, spin: 27,  delay: 3.0, drift: 9 },
];
var STAR_DOTS = [
  { left: '3%',  top: '46%', size: 6, tone: 'lagoon',   delay: 2.8, drift: 12 },
  { left: '88%', top: '45%', size: 5, tone: 'mango',    delay: 1.5, drift: 13 },
  { left: '57%', top: '96%', size: 6, tone: 'sunshine', delay: 3.4, drift: 11 },
];

/* Whiteboard: the tilt of each sticky note, in degrees. */
var NOTE_TILTS = [-5, 4.5, -2.5, 4, -5];

/* Whiteboard: where each skill fish starts. */
var FISH_SPOTS = [
  { top: '10px',    left: '3%',  r: -14 },
  { top: '18px',    left: '22%', r: 8 },
  { top: '8px',     left: '42%', r: 18 },
  { top: '20px',    left: '61%', r: -6 },
  { top: '14px',    left: '81%', r: 11 },
  { bottom: '18px', left: '4%',  r: 12 },
  { bottom: '24px', left: '23%', r: 16 },
  { bottom: '14px', left: '43%', r: -10 },
  { bottom: '22px', left: '62%', r: -20 },
  { bottom: '16px', left: '82%', r: 7 },
];

/* Colour order for the magnet letters and the buttons on the board. */
var MAGNET_TONES        = ['coral', 'ocean', 'mango', 'lagoon', 'sunshine', 'seafoam'];
var MAGNET_TONES_BOTTOM = ['coral', 'ocean', 'mango', 'lagoon', 'seafoam'];

/* --------------------------------------------------------------------------- */


/* Where the top of the site is, worked out from this file's own address.
   This is what lets the same files work at milolinonline.com, at
   username.github.io/MiloLin.github.io/, and double-clicked on your computer. */
var SITE_ROOT = (function () {
  var s = document.currentScript;
  if (s && s.src) return s.src.replace(/js\/settings\.js(\?.*)?$/, '');
  return './';
})();
