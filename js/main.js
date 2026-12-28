/* =============================================================================
   MAIN - reads the master text, works out which page this is, draws it, and
   wires up every click, hover and effect. Loaded last.
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */
var NAV_HEIGHT   = 72;     /* px. The hero counts as "under the nav" until it passes this */
var ANCHOR_HOLD  = 2500;   /* ms. After a jump link, keep the target in place while pictures load */
var TITLE_MAX_LINES = 2;      /* page and case-study titles shrink until they fit in this many lines */
var UNLOCK_KEY   = 'milo-unlock';  /* remembers the password for this visit only, so other locked studies open too */
var STAR_SHAPES = [
  'M12 1.2 L14.8 8.2 L22.4 8.7 L16.4 13.5 L18.5 20.9 L12 16.6 L5.5 21.0 L7.6 13.4 L1.6 8.5 L9.2 8.3 Z',
  'M12.3 1.0 L15.1 8.5 L22.2 8.3 L16.1 13.8 L18.9 20.6 L11.8 16.4 L5.8 21.2 L7.3 13.1 L1.8 8.8 L9.4 8.0 Z',
  'M11.8 1.4 L14.6 7.9 L22.6 9.0 L16.7 13.2 L18.2 21.2 L12.2 16.8 L5.2 20.7 L7.9 13.7 L1.4 8.3 L9.0 8.6 Z',
];
/* --------------------------------------------------------------------------- */


/* ── Read the master text ─────────────────────────────────────────────────── */

const SITE = readMasterText(window.MASTER_TEXT || '');
const portfolio = new Portfolio(SITE);
const state = { view: 'home', open: null, menu: false, moreRoles: false };


/* ── Addresses ────────────────────────────────────────────────────────────────
   Every page, case study and role has an address: /cgi, /hop-or-croak,
   /wb-games. Pages that have a file (cgi.html) load directly; any other
   address lands on 404.html, which loads this same code, and the code shows
   the right thing. That is why a new case study works before it has a file. */

const ROUTES = (() => {
  const bySlug = new Map();
  const byView = new Map();
  const add = (slug, view) => {
    if (!slug || bySlug.has(slug) || byView.has(view)) return;
    bySlug.set(slug, view);
    byView.set(view, slug);
  };
  portfolio.lanes.forEach((l) => add(l.key, l.key));
  portfolio.caseStudies.forEach((c) => add(c.id, 'case:' + c.id));
  portfolio.groups.forEach((g) => g.items.forEach((e) => add(slugify(e.id), 'work:' + e.id)));
  return { bySlug, byView };
})();

const onWeb = location.protocol === 'http:' || location.protocol === 'https:';

/** Which view the current address is asking for. */
function readLocation() {
  const here = location.href.split(/[?#]/)[0];
  const rel = here.indexOf(SITE_ROOT) === 0 ? here.slice(SITE_ROOT.length) : location.pathname;
  const parts = rel.replace(/index\.html$|404\.html$/, '').replace(/\.html$/, '').split('/').filter(Boolean);
  const last = parts[parts.length - 1];
  return last && ROUTES.bySlug.has(last) ? ROUTES.bySlug.get(last) : 'home';
}

function applyView(view) {
  state.open = null;
  state.menu = false;
  if (view.indexOf('work:') === 0) {
    state.view = 'home';
    state.open = view.slice(5);
    /* A link straight to a hidden role opens the full list. */
    const all = portfolio.groups.flatMap((g) => g.items);
    if (all.findIndex((e) => e.id === state.open) >= SITE.home.rolesShown) state.moreRoles = true;
  }
  else state.view = view;
}

const currentRouteView = () => (state.open ? 'work:' + state.open : state.view);

function pushRoute(replace) {
  if (!onWeb) return;
  const slug = ROUTES.byView.get(currentRouteView());
  const url = SITE_ROOT + (slug || '') + location.search;
  try { history[replace ? 'replaceState' : 'pushState']({}, '', url); } catch (e) { /* sandboxed */ }
}

/* The tab title and link-preview text for the page being shown. */
function applyMeta() {
  const S = SITE.site;
  const lane = portfolio.lane(state.view);
  const study = state.view.indexOf('case:') === 0
    ? portfolio.caseStudies.find((c) => c.id === state.view.slice(5)) : null;
  let title = S.pageTitle || S.name;
  let desc = S.pageDescription;
  if (state.open) {
    const job = portfolio.groups.flatMap((g) => g.items).find((e) => e.id === state.open);
    if (job) { title = job.role + ' at ' + (job.orgShort || job.org) + ' \u2014 ' + S.name; desc = job.summary || desc; }
  } else if (study) {
    title = study.title + ' \u2014 ' + S.name; desc = study.summary || desc;
  } else if (lane) {
    title = lane.label + ' \u2014 ' + S.name; desc = lane.intro[0] || desc;
  }
  document.title = title;
  const set = (sel, val) => { const el = document.head.querySelector(sel); if (el && val) el.setAttribute('content', val); };
  set('meta[name="description"]', desc);
  set('meta[property="og:title"]', title);
  set('meta[property="og:description"]', desc);
}

window.addEventListener('popstate', () => { applyView(readLocation()); render(); window.scrollTo(0, 0); });


/* ── Draw the page ────────────────────────────────────────────────────────── */

function render() {
  applyMeta();
  const lane = portfolio.lane(state.view);
  const study = state.view.indexOf('case:') === 0
    ? portfolio.caseStudies.find((c) => c.id === state.view.slice(5)) : null;

  document.getElementById('root').innerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <canvas class="splash-layer" id="splash"></canvas>
    <div class="starfield" id="starfield" aria-hidden="true"></div>
    <div class="cursor-tip" id="cursorTip" aria-hidden="true"></div>
    ${fishCursorLayer()}
    ${navBar()}
    ${study ? casePage(study) : lane ? lanePage(lane) : homePage()}
    ${footerBar()}`;

  mountFish();
  mountSplash();
  mountScroll();
  mountDrag();
  mountTip();
  renderStars();
  mountParallax();
  mountHeroNav();
  fitTitles();
  placeAngelfish();
  /* Arriving with #part in the address (e.g. from the home page wall): go to it. */
  if (location.hash.length > 1) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 120);
  }
  autoUnlock();
}

/* The angelfish swims in front of your name, the line under it and the
   section below, so it lives outside the banner (which trims the rest of
   the fish). It's placed exactly where it sits in the drawing. */
/* Where the angelfish sits, as shares of your photo's size: it sweeps in
   under the photo's lower left, then down over the section below. */
var ANGELFISH_SPOT = { left: -0.42, top: 0.62, width: 1.25 };
function placeAngelfish() {
  const photo = document.querySelector('.hero-blob');
  const fish = document.querySelector('.hero-angelfish');
  if (!photo || !fish) return;
  const main = fish.offsetParent || document.body;
  const r = photo.getBoundingClientRect();
  const m = main.getBoundingClientRect();
  if (!r.width) return;
  fish.style.left = (r.left - m.left + r.width * ANGELFISH_SPOT.left).toFixed(1) + 'px';
  fish.style.top = (r.top - m.top + r.height * ANGELFISH_SPOT.top).toFixed(1) + 'px';
  fish.style.width = (r.width * ANGELFISH_SPOT.width).toFixed(1) + 'px';
}
let angelTimer = null;
window.addEventListener('resize', () => { clearTimeout(angelTimer); angelTimer = setTimeout(placeAngelfish, 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeAngelfish);

/* Big titles shrink, a step at a time, until they fit in TITLE_MAX_LINES. */
function fitTitles() {
  document.querySelectorAll('.fit-title').forEach((h) => {
    h.style.fontSize = '';
    let size = parseFloat(getComputedStyle(h).fontSize);
    const start = size;
    const max = Number(h.dataset.lines) || TITLE_MAX_LINES;
    const lines = () => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight || size));
    let guard = 40;
    /* One-line titles shrink at most to 60%; past that they wrap instead. */
    const tooWide = () => h.scrollWidth > h.clientWidth + 1;   /* for titles that never wrap */
    while ((lines() > max || tooWide()) && guard-- > 0 && (max > 1 || size > start * 0.6)) {
      size *= 0.94;
      h.style.fontSize = size.toFixed(1) + 'px';
    }
  });
}
let fitTimer = null;
window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitTitles, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitles);

function go(view) {
  applyView(view);
  pushRoute();
  render();
  window.scrollTo(0, 0);
}


/* ── Clicks ───────────────────────────────────────────────────────────────── */

document.addEventListener('click', (ev) => {
  /* Cmd/Ctrl/middle-click on a link still opens it in a new tab. */
  const nav = ev.target.closest('[data-nav]');
  if (nav) {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
    ev.preventDefault();
    go(nav.dataset.nav);
    return;
  }

  const play = ev.target.closest('[data-play]');
  if (play) {
    play.closest('.reel').innerHTML = `<iframe src="${play.dataset.play}?autoplay=1" title="Video"
      allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
    return;
  }

  const step = ev.target.closest('[data-gallery-step]');
  if (step) { moveGallery(step.closest('[data-gallery]'), Number(step.dataset.galleryStep)); return; }

  const slideBtn = ev.target.closest('[data-slide]');
  if (slideBtn) { moveSlide(slideBtn.closest('.slideshow'), Number(slideBtn.dataset.slide)); return; }
  const full = ev.target.closest('[data-fullscreen]');
  if (full) {
    const show = full.closest('.slideshow');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (show.requestFullscreen) show.requestFullscreen();
    return;
  }

  if (ev.target.closest('#jellyMore')) { showMoreRoles(); return; }
  if (ev.target.closest('#lessRoles')) { showFewerRoles(); return; }

  if (ev.target.closest('#navToggle')) { state.menu = !state.menu; render(); return; }

  if (ev.target.closest('#starToggle')) {
    starsOn = !starsOn;
    try { localStorage.setItem(STARS_KEY, starsOn ? 'on' : 'off'); } catch (e) { /* private mode */ }
    renderStars();
    return;
  }


  if (ev.target.closest('#toTop')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

  const fish = ev.target.closest('.board-fish');
  if (fish) { fish.classList.add('is-swimming'); return; }

  const acc = ev.target.closest('[data-acc]');
  if (acc) {
    state.open = state.open === acc.dataset.acc ? null : acc.dataset.acc;
    pushRoute(); render();
    return;
  }

  /* Jump links on the case-study list. Pictures above the target load while
     the page scrolls and push it down, so for a moment afterwards every
     picture that finishes loading re-aims the scroll at the target. */
  const a = ev.target.closest('[data-anchor]');
  if (a) {
    const target = document.getElementById(a.dataset.anchor);
    if (!target) return;
    ev.preventDefault();
    /* Reveal it now, so it isn't still sliding into place when the scroll lands. */
    target.classList.add('is-visible');
    target.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    holdAnchor(target);
    setTimeout(() => {
      const want = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const off = target.getBoundingClientRect().top - want;
      if (Math.abs(off) > 2 && Math.abs(off) < 200) window.scrollBy(0, off);
    }, 1100);
  }
});

/* The jellyfish swims up and off the screen while the rest of the roles
   rise into place. The button at the bottom folds them away again. */
function showMoreRoles() {
  const roles = document.getElementById('roles');
  const btn = document.getElementById('jellyMore');
  if (!roles || !btn) return;
  state.moreRoles = true;
  btn.setAttribute('aria-expanded', 'true');
  if (reducedMotion()) { roles.classList.add('is-more'); return; }
  btn.classList.add('is-swimming');
  const blur = document.getElementById('jellyBlurAnim');
  if (blur && blur.beginElement) blur.beginElement();
  setTimeout(() => roles.classList.add('is-more'), JELLY_SWIM_MS * 0.18);
}

function showFewerRoles() {
  const roles = document.getElementById('roles');
  const btn = document.getElementById('jellyMore');
  if (!roles || !btn) return;
  state.moreRoles = false;
  if (state.open && !roles.querySelector(`.acc-item.is-open:not(.acc-more .acc-item)`)) state.open = null;
  btn.classList.remove('is-swimming');
  btn.setAttribute('aria-expanded', 'false');
  const blur = document.getElementById('jellyBlurAmount');
  if (blur) blur.setAttribute('stdDeviation', '0 0');
  roles.classList.remove('is-more');
  btn.classList.add('is-arriving');
  setTimeout(() => btn.classList.remove('is-arriving'), 900);
  document.getElementById('experience').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

/* ── Locked case studies ──────────────────────────────────────────────────
   AES-GCM with a key made from the password (PBKDF2, SHA-256). The same
   format is written by tools/lock.html. */

const b64ToBytes = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error('Could not load ' + src));
    document.head.appendChild(el);
  });
}

/* Passwords ignore capitals and spaces at either end, so a phone keyboard
   that capitalises the first letter doesn't lock anyone out. */
const cleanPassword = (pw) => String(pw || '').trim().toLowerCase();

async function unlockStudy(id, password, quiet) {
  password = cleanPassword(password);
  const c = portfolio.caseStudies.find((x) => x.id === id);
  if (!c || LOCKED_OPEN[id] || LOCKED_STATE[id] === 'busy') return;
  LOCKED_STATE[id] = 'busy';
  if (!quiet) render();
  try {
    window.LOCKED_STUDIES = window.LOCKED_STUDIES || {};
    if (!window.LOCKED_STUDIES[id]) {
      try { await loadScript(c.lockedSrc); } catch (e) { e.notLoaded = true; throw e; }
    }
    const data = window.LOCKED_STUDIES[id];
    if (!data) { const e = new Error('missing'); e.notLoaded = true; throw e; }
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64ToBytes(data.salt), iterations: data.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const open = (part) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(part.iv) }, key, b64ToBytes(part.ct));
    const text = new TextDecoder().decode(await open(data.text));   /* throws on a wrong password */
    const slides = await Promise.all(data.slides.map(async (s) =>
      URL.createObjectURL(new Blob([await open(s)], { type: s.type || 'image/webp' }))));
    LOCKED_OPEN[id] = { sections: readLockedText(text), slides };
    delete LOCKED_STATE[id];
    try { sessionStorage.setItem(UNLOCK_KEY, password); } catch (e) { /* private mode */ }
    /* One password opens every locked study on the page. */
    portfolio.caseStudies.filter((x) => x.locked && !LOCKED_OPEN[x.id]).forEach((x) => unlockStudy(x.id, password, true));
  } catch (err) {
    if (quiet) {
      /* A remembered password that no longer works is forgotten, so it isn't retried forever. */
      delete LOCKED_STATE[id];
      try { sessionStorage.removeItem(UNLOCK_KEY); } catch (e) { /* no storage */ }
    } else {
      /* Tell a wrong password apart from a file that didn't arrive. */
      LOCKED_STATE[id] = err && err.notLoaded ? 'missing' : 'error';
    }
  }
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
  if (LOCKED_STATE[id] === 'error') {
    const input = document.getElementById('pw-' + id);
    if (input) input.focus();
  }
}

/** The locked text uses the same == sections as the master text. */
function readLockedText(text) {
  return readLines(text.split(/\r?\n/), [], []).groups.map((g) => ({
    heading: g.heading, body: g.paragraphs, images: [], video: null,
  }));
}

/* Earlier this visit someone typed the password: open locked studies quietly. */
function autoUnlock() {
  let pw = null;
  try { pw = sessionStorage.getItem(UNLOCK_KEY); } catch (e) { /* no storage */ }
  if (!pw) return;
  document.querySelectorAll('[data-unlock]').forEach((f) => unlockStudy(f.dataset.unlock, pw, true));
}

document.addEventListener('submit', (ev) => {
  const form = ev.target.closest('[data-unlock]');
  if (!form) return;
  ev.preventDefault();
  const pw = form.querySelector('input').value;
  if (pw) unlockStudy(form.dataset.unlock, pw);
});

/* Slideshow: buttons, arrow keys, swipe, full screen. */
function moveSlide(show, step) {
  const open = LOCKED_OPEN[show.dataset.slideshow];
  if (!open) return;
  const n = open.slides.length;
  const i = (Number(show.dataset.i) + step + n) % n;
  show.dataset.i = String(i);
  const img = show.querySelector('.slideshow-img');
  img.src = open.slides[i];
  img.alt = `Slide ${i + 1} of ${n}`;
  show.querySelector('.slideshow-count').textContent = `${i + 1} / ${n}`;
}

document.addEventListener('keydown', (ev) => {
  const show = ev.target.closest && ev.target.closest('.slideshow');
  if (!show) return;
  if (ev.key === 'ArrowRight') { ev.preventDefault(); moveSlide(show, 1); }
  if (ev.key === 'ArrowLeft') { ev.preventDefault(); moveSlide(show, -1); }
});

let swipeX = null;
document.addEventListener('pointerdown', (ev) => {
  if (ev.pointerType !== 'mouse' && ev.target.closest('.slideshow-stage')) swipeX = ev.clientX;
});
document.addEventListener('pointerup', (ev) => {
  if (swipeX === null) return;
  const show = ev.target.closest('.slideshow');
  const dx = ev.clientX - swipeX;
  swipeX = null;
  if (show && Math.abs(dx) > 40) moveSlide(show, dx < 0 ? 1 : -1);
});

/* ── Click to enlarge ─────────────────────────────────────────────────────
   Pictures in case studies and projects open large over a darkened page.
   Click anywhere off the picture, press Esc or the × to close; the arrow
   keys (or the side buttons) step through the other pictures nearby. */

var ZOOMABLE = '.studio-shot img, .studio-hero-img img, .case-triptych img, .content-shot img, .case-art figure img, .art-wall-piece img, .content-key img';

const lightbox = (() => {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Enlarged picture');
  box.hidden = true;
  box.innerHTML = `<figure class="lightbox-figure"><img class="lightbox-img" alt=""></figure>
    <button type="button" class="lightbox-btn lightbox-close" aria-label="Close">${icon('x', 22)}</button>
    <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous picture">${icon('arrowLeft', 22)}</button>
    <button type="button" class="lightbox-btn lightbox-next" aria-label="Next picture">${icon('arrowRight', 22)}</button>
    <p class="lightbox-count" aria-live="polite"></p>`;
  document.body.appendChild(box);
  return { box, img: box.querySelector('.lightbox-img'), list: [], i: 0, back: null };
})();

function showLightbox(i) {
  const L = lightbox;
  L.i = (i + L.list.length) % L.list.length;
  const pic = L.list[L.i];
  L.img.src = pic.currentSrc || pic.src;
  L.img.alt = pic.alt || '';
  const many = L.list.length > 1;
  L.box.querySelector('.lightbox-prev').hidden = !many;
  L.box.querySelector('.lightbox-next').hidden = !many;
  L.box.querySelector('.lightbox-count').textContent = many ? `${L.i + 1} / ${L.list.length}` : '';
}

function openLightbox(pic) {
  const L = lightbox;
  const group = pic.closest('.studio-study, .content-block, .case-section, main') || document;
  L.list = [...group.querySelectorAll(ZOOMABLE)];
  L.back = document.activeElement;
  showLightbox(Math.max(0, L.list.indexOf(pic)));
  L.box.hidden = false;
  requestAnimationFrame(() => L.box.classList.add('is-open'));
  document.documentElement.classList.add('lightbox-on');
  L.box.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
  const L = lightbox;
  if (L.box.hidden) return;
  L.box.classList.remove('is-open');
  document.documentElement.classList.remove('lightbox-on');
  setTimeout(() => { L.box.hidden = true; L.img.removeAttribute('src'); }, reducedMotion() ? 0 : 250);
  if (L.back && L.back.focus) L.back.focus();
}

lightbox.box.addEventListener('click', (ev) => {
  ev.stopPropagation();
  if (ev.target.closest('.lightbox-prev')) return showLightbox(lightbox.i - 1);
  if (ev.target.closest('.lightbox-next')) return showLightbox(lightbox.i + 1);
  if (ev.target === lightbox.img) return;
  closeLightbox();
});

document.addEventListener('keydown', (ev) => {
  if (lightbox.box.hidden) return;
  if (ev.key === 'Escape') { ev.preventDefault(); closeLightbox(); }
  if (ev.key === 'ArrowRight') { ev.preventDefault(); showLightbox(lightbox.i + 1); }
  if (ev.key === 'ArrowLeft') { ev.preventDefault(); showLightbox(lightbox.i - 1); }
  if (ev.key === 'Tab') {   /* keep focus inside while it's open */
    const btns = [...lightbox.box.querySelectorAll('button:not([hidden])')];
    const at = btns.indexOf(document.activeElement);
    ev.preventDefault();
    btns[(at + (ev.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
  }
});

document.addEventListener('click', (ev) => {
  const pic = ev.target.closest && ev.target.closest(ZOOMABLE);
  if (!pic || pic.closest('a')) return;
  ev.preventDefault();
  openLightbox(pic);
}, true);

/* Section galleries: arrows move one picture at a time, the count follows
   the scroll (so swiping works too), and at the ends it wraps round. */
function galleryIndex(track) {
  const slides = [...track.children];
  const left = track.getBoundingClientRect().left;
  let best = 0;
  slides.forEach((sl, i) => {
    if (Math.abs(sl.getBoundingClientRect().left - left) < Math.abs(slides[best].getBoundingClientRect().left - left)) best = i;
  });
  return best;
}

/* Which picture is in focus: it grows to full size, the rest shrink back
   and fade, and the dots and count follow. */
function markGallery(track) {
  const i = galleryIndex(track);
  [...track.children].forEach((sl, k) => sl.classList.toggle('is-active', k === i));
  const g = track.parentElement;
  g.querySelectorAll('.gallery-dot').forEach((d, k) => d.classList.toggle('is-active', k === i));
  const count = g.querySelector('.gallery-count');
  if (count) count.textContent = `${i + 1} / ${track.children.length}`;
  /* The bar shows how far along the strip you've scrolled. */
  const bar = g.querySelector('.gallery-progress-bar');
  if (bar) {
    const room = track.scrollWidth - track.clientWidth;
    const seen = room > 0 ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
    bar.style.width = (seen * 100).toFixed(1) + '%';
  }
}

/* With a mouse, the strip can be dragged sideways too. A drag doesn't count
   as a click, so it won't open the picture large. */
let dragStrip = null;
document.addEventListener('pointerdown', (ev) => {
  const track = ev.target.closest && ev.target.closest('.gallery-track');
  if (!track || ev.pointerType !== 'mouse' || ev.button !== 0) return;
  dragStrip = { track, x: ev.clientX, left: track.scrollLeft, moved: false };
});
document.addEventListener('pointermove', (ev) => {
  if (!dragStrip) return;
  const dx = ev.clientX - dragStrip.x;
  if (Math.abs(dx) > 5) {
    dragStrip.moved = true;
    dragStrip.track.classList.add('is-dragging');
    dragStrip.track.scrollLeft = dragStrip.left - dx;
  }
});
document.addEventListener('pointerup', () => {
  if (!dragStrip) return;
  const d = dragStrip;
  dragStrip = null;
  d.track.classList.remove('is-dragging');
  if (d.moved) {
    const stop = (e) => { e.stopPropagation(); e.preventDefault(); };
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', stop, true), 50);
  }
});

function moveGallery(g, step) {
  if (!g) return;
  const track = g.querySelector('.gallery-track');
  const slides = [...track.children];
  const next = (galleryIndex(track) + step + slides.length) % slides.length;
  track.scrollTo({ left: slides[next].offsetLeft - slides[0].offsetLeft, behavior: reducedMotion() ? 'auto' : 'smooth' });
}

document.addEventListener('scroll', (ev) => {
  const track = ev.target.classList && ev.target.classList.contains('gallery-track') ? ev.target : null;
  if (!track) return;
  markGallery(track);
}, true);

document.addEventListener('keydown', (ev) => {
  const track = ev.target.classList && ev.target.classList.contains('gallery-track') ? ev.target : null;
  if (!track) return;
  if (ev.key === 'ArrowRight') { ev.preventDefault(); moveGallery(track.parentElement, 1); }
  if (ev.key === 'ArrowLeft') { ev.preventDefault(); moveGallery(track.parentElement, -1); }
});

let anchorTimer = null;
function holdAnchor(target) {
  const reaim = (e) => {
    if (e.target.tagName === 'IMG' && e.target.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) {
      target.scrollIntoView({ block: 'start' });
    }
  };
  document.addEventListener('load', reaim, true);
  clearTimeout(anchorTimer);
  anchorTimer = setTimeout(() => document.removeEventListener('load', reaim, true), ANCHOR_HOLD);
}

/* Hovering a board fish shows its next skill; clicking sends it for a swim. */
document.addEventListener('mouseover', (ev) => {
  const fish = ev.target.closest && ev.target.closest('.board-fish');
  if (!fish) return;
  let list; try { list = JSON.parse(fish.dataset.skills); } catch (e) { return; }
  if (!list || !list.length) return;
  const next = (Number(fish.dataset.idx || 0) + 1) % list.length;
  fish.dataset.idx = String(next);
  fish.querySelector('.board-fish-label').textContent = list[next];
});

document.addEventListener('animationend', (ev) => {
  const fish = ev.target.closest && ev.target.closest('.board-fish');
  if (fish) fish.classList.remove('is-swimming');
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && state.menu) { state.menu = false; render(); }
});

/* Chart tooltips. */
document.addEventListener('pointerover', (ev) => {
  const pt = ev.target.closest && ev.target.closest('.chart-pt');
  if (!pt) return;
  const fig = pt.closest('.chart');
  const tip = fig && fig.querySelector('.chart-tip');
  if (!tip) return;
  tip.innerHTML = `<strong>${pt.dataset.views}</strong> views<br>${pt.dataset.title}`
    + `<span class="chart-tip-when">${pt.dataset.when}</span>`;
  tip.hidden = false;
  const box = fig.getBoundingClientRect();
  const dot = pt.querySelector('.chart-dot').getBoundingClientRect();
  tip.style.left = Math.round(dot.left - box.left + dot.width / 2) + 'px';
  tip.style.top = Math.round(dot.top - box.top) + 'px';
  pt.classList.add('is-on');
});

document.addEventListener('pointerout', (ev) => {
  const pt = ev.target.closest && ev.target.closest('.chart-pt');
  if (!pt) return;
  pt.classList.remove('is-on');
  const tip = pt.closest('.chart') && pt.closest('.chart').querySelector('.chart-tip');
  if (tip) tip.hidden = true;
});


/* ── Effects ──────────────────────────────────────────────────────────────── */

/* The site always animates, whatever the computer's reduced-motion setting is. */
const reducedMotion = () => false;

let starsOn = (() => {
  try {
    const f = new URLSearchParams(location.search).get('stars');
    if (f === 'on' || f === 'off') return f === 'on';
  } catch (e) { /* no URL */ }
  try { const v = localStorage.getItem(STARS_KEY); if (v !== null) return v === 'on'; } catch (e) { /* no storage */ }
  return STARS_ON;
})();

function renderStars() {
  const host = document.getElementById('starfield');
  const btn = document.getElementById('starToggle');
  if (btn) btn.textContent = 'Stars: ' + (starsOn ? 'on' : 'off');
  if (!host) return;
  if (!starsOn) { host.innerHTML = ''; return; }
  const defs = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'
    + '<linearGradient id="paperShade" x1="0" y1="0" x2="0.35" y2="1">'
    + '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>'
    + '<stop offset="55%" stop-color="#ffffff" stop-opacity="0"/>'
    + '<stop offset="100%" stop-color="#000000" stop-opacity="0.45"/>'
    + '</linearGradient></defs></svg>';
  const stars = STARS.map((s) => `<span class="star" style="left:${s.left};top:${s.top};--star-size:${s.size}px;--star-spin:${s.spin}deg;--star-delay:${s.delay}s;--star-drift:${s.drift}s"><svg viewBox="0 0 24 24" aria-hidden="true">`
    + `<path d="${STAR_SHAPES[s.shape]}" fill="var(--${s.tone})" stroke="var(--${s.tone})" stroke-width="1.1" stroke-linejoin="round"/>`
    + `<path d="${STAR_SHAPES[s.shape]}" fill="url(#paperShade)" opacity="0.3"/></svg></span>`).join('');
  const dots = STAR_DOTS.map((d) => `<span class="star star-dot" style="left:${d.left};top:${d.top};--star-size:${d.size}px;--star-spin:0deg;--star-delay:${d.delay}s;--star-drift:${d.drift}s;background:var(--${d.tone})"></span>`).join('');
  host.innerHTML = defs + stars + dots;
}

/* The painted backdrop drifts with scroll position. */
let parallaxBound = false;
let parallaxFrame = null;
function parallaxWrite() {
  parallaxFrame = null;
  const inner = document.getElementById('backdropInner');
  if (!inner) return;
  const offset = Math.min(window.scrollY * PARALLAX_RATE, PARALLAX_RANGE);
  inner.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
}
function mountParallax() {
  if (reducedMotion()) return;
  parallaxWrite();
  if (parallaxBound) return;
  parallaxBound = true;
  window.addEventListener('scroll', () => {
    if (parallaxFrame === null) parallaxFrame = requestAnimationFrame(parallaxWrite);
  }, { passive: true });
}

/* The nav is see-through over the hero video, solid everywhere else. */
let heroObserver = null;
function mountHeroNav() {
  const hero = document.querySelector('.hero.is-lit');
  if (heroObserver) { heroObserver.disconnect(); heroObserver = null; }
  document.body.classList.remove('hero-at-top');
  if (!hero) return;
  document.body.classList.add('hero-at-top');
  heroObserver = new IntersectionObserver((entries) => {
    document.body.classList.toggle('hero-at-top', entries[0].isIntersecting);
  }, { rootMargin: `-${NAV_HEIGHT}px 0px 0px 0px`, threshold: 0 });
  heroObserver.observe(hero);
}

let tipInstance = null;
function mountTip() {
  if (tipInstance) tipInstance.detach();
  const el = document.getElementById('cursorTip');
  tipInstance = el ? new CursorTip(el).attach() : null;
}

let dragInstance = null;
function mountDrag() {
  if (dragInstance) dragInstance.detach();
  const field = document.querySelector('.board');
  dragInstance = field ? new StickyDrag(field, { selector: '.pinned', storageKey: BOARD_LAYOUT_KEY }).attach() : null;
}

let revealInstance = null;
let parallaxInstance = null;
function mountScroll() {
  if (revealInstance) revealInstance.detach();
  if (parallaxInstance) parallaxInstance.detach();
  revealInstance = new ScrollReveal().attach();
  parallaxInstance = new Parallax().attach();
}

let splashInstance = null;
function mountSplash() {
  if (splashInstance) splashInstance.detach();
  const el = document.getElementById('splash');
  splashInstance = el && SplashEffect.isSupported() ? new SplashEffect(el).attach() : null;
}

let fishInstance = null;
let fishOn = FISH_CURSOR_ON && FishCursor.isSupported();   /* always on where there's a mouse */
function mountFish() {
  if (fishInstance) fishInstance.detach();
  fishInstance = null;
  const el = document.getElementById('fish');
  if (fishOn && el && FishCursor.isSupported()) fishInstance = new FishCursor(el).attach();
  const btn = document.getElementById('fishToggle');
  if (btn) btn.textContent = 'Fish cursor: ' + (fishOn ? 'on' : 'off');
}


/* ── Start ────────────────────────────────────────────────────────────────── */

applyView(readLocation());
pushRoute(true);
render();
