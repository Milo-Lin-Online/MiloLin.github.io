/* =============================================================================
   COMPONENTS - builds the HTML for every piece of the site: the nav, hero,
   whiteboard, experience list, skills, case studies, projects and footer.
   Words come from content/master-text.js; this file only arranges them.
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */
var VIEWS_CHART_WIDTH  = 980;   /* drawing size of the views chart; it scales to fit */
var VIEWS_CHART_HEIGHT = 360;
var VIEWS_BAND_LABEL   = 'during my internship';   /* the words under the shaded stretch */
var VIEWS_CHART_NOTE   = 'Lifetime views per Short, in the order they were posted. Yellow points are mine; the shaded stretch runs from my first post to my last.';
var CASE_ART_WIDTH     = 1000;  /* fallback size for pictures before they load */
var CASE_ART_HEIGHT    = 600;
var JELLY_SWIM_MS      = 1400;  /* how long the jellyfish takes to swim off the screen */
var VIDEO_THUMB_SIZE   = 'hqdefault';  /* YouTube cover size: mqdefault, hqdefault, sddefault, maxresdefault */
/* --------------------------------------------------------------------------- */


const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** **bold** in the master text becomes a highlighted figure. */
const rich = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong class="stat">$1</strong>');

const toParagraphs = (t) => Array.isArray(t) ? t.filter(Boolean)
  : !t ? [] : String(t).split(/\n\s*\n/).map((b) => b.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);

/** Long titles may break after a slash ("Product/ System Design"). */
const breakable = (s) => esc(s).replace(/\//g, '/<wbr>');

/** A link to another page of this site. Every page is a file at the top of
    the site (product.html); online the .html is left off (/product), which
    GitHub Pages understands. On your computer the .html is needed. */
const pageHref = (key) => {
  const local = location.protocol === 'file:';
  if (!key || key === 'home') return SITE_ROOT + (local ? 'index.html' : '');
  return SITE_ROOT + key + (local ? '.html' : '');
};

const ICONS = {
  chevron: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  linkedin: '<path fill="currentColor" stroke="none" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"/>',
  linktree: '<path fill="currentColor" stroke="none" d="M13.74 2v5.3l3.72-3.9 2.2 2.3-3.9 3.78h5.3v3.17h-5.32l3.92 3.9-2.2 2.17-5.3-5.42-5.3 5.42-2.2-2.18 3.92-3.9H3.04V9.48h5.3L4.44 5.7l2.2-2.3 3.72 3.9V2h3.38zm-3.4 15.1h3.4V24h-3.4v-6.9z"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h6"/><path d="M9 13h6"/><path d="M9 17h4"/>',
  youtube: '<path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49 49 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49 49 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  expand: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  boat: '<path d="M12 3v9" stroke-width="1.4"/><path d="M12.9 4.2 18 10.2a.5.5 0 0 1-.4.8h-4.7V4.5c0-.5.6-.7.9-.3Z" fill="currentColor" stroke="none"/><path d="M3.4 14h17.2l-2.2 4.7a2 2 0 0 1-1.8 1.1H7.4a2 2 0 0 1-1.8-1.1L3.4 14Z" stroke-width="1.4"/>',
};
const icon = (name, size = 18, cls = '') =>
  `<svg class="${cls}" width="${size}" height="${size}" style="--icon:${size}" data-icon viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;


function parseVideoLink(raw) {
  if (!raw) return null;

  // A REEL.txt might have a trailing newline, or a stray comment line.
  const value = String(raw)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith('#'));

  if (!value) return null;

  const youtube =
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(
      value
    );
  if (youtube) {
    return {
      provider: 'youtube',
      id: youtube[1],
      // -nocookie means YouTube sets no tracking cookie until playback starts.
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtube[1]}`,
      // The video's own cover picture, straight from YouTube.
      thumb: `https://i.ytimg.com/vi/${youtube[1]}/${VIDEO_THUMB_SIZE}.jpg`,
      short: /shorts\//.test(value),
    };
  }

  const vimeo = /vimeo\.com\/(?:video\/)?(?:channels\/[^/]+\/)?(\d{6,})/.exec(value);
  if (vimeo) {
    return {
      provider: 'vimeo',
      id: vimeo[1],
      embedUrl: `https://player.vimeo.com/video/${vimeo[1]}`,
    };
  }

  // A bare 11-character YouTube ID pasted on its own.
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) {
    return {
      provider: 'youtube',
      id: value,
      embedUrl: `https://www.youtube-nocookie.com/embed/${value}`,
    };
  }

  return null;
}

function viewsChart(rows, id) {
  if (!rows.length) return '';
  const W = VIEWS_CHART_WIDTH;
  const H = VIEWS_CHART_HEIGHT;
  const PAD = { t: 28, r: 24, b: 54, l: 62 };
  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;

  const max = Math.max(...rows.map((r) => r.views));
  /* Round the top of the scale up to something a person would choose. */
  const step = Math.pow(10, Math.floor(Math.log10(max))) / 2;
  const top = Math.ceil(max / step) * step;

  const x = (i) => PAD.l + (rows.length === 1 ? plotW / 2 : (i * plotW) / (rows.length - 1));
  const y = (v) => PAD.t + plotH - (v / top) * plotH;

  const ticks = [];
  for (let v = 0; v <= top; v += top / 4) ticks.push(v);

  const line = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r.views).toFixed(1)}`).join(' ');
  const area = `${line} L${x(rows.length - 1).toFixed(1)},${(PAD.t + plotH).toFixed(1)} L${x(0).toFixed(1)},${(PAD.t + plotH).toFixed(1)} Z`;

  /* The band runs from my first post to my last. Posts are in the order they
     went up, so everything inside it went up while I was there. Other people's
     posts inside it stay unhighlighted: the band marks time, not authorship. */
  const mineIdx = rows.map((r, i) => (r.mine ? i : -1)).filter((i) => i >= 0);
  const band = mineIdx.length > 1
    ? { from: x(Math.min(...mineIdx)) - 18, to: x(Math.max(...mineIdx)) + 18 }
    : null;

  const fmt = (v) => (v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'K' : String(v));

  return `<figure class="chart" data-chart="${esc(id)}">
    <svg viewBox="0 0 ${W} ${H}" role="img" preserveAspectRatio="xMidYMid meet"
      aria-label="Views per video, oldest to newest. ${rows.length} videos.">
      ${band ? `<rect class="chart-band" x="${band.from.toFixed(1)}" y="${PAD.t}"
        width="${(band.to - band.from).toFixed(1)}" height="${plotH}" rx="10"></rect>` : ''}
      ${ticks.map((v) => `<g class="chart-grid">
        <line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"></line>
        <text x="${PAD.l - 12}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${fmt(v)}</text>
      </g>`).join('')}
      <path class="chart-area" d="${area}"></path>
      <path class="chart-line" d="${line}"></path>
      ${rows.map((r, i) => `${r.link ? `<a href="${esc(r.link)}" target="_blank" rel="noreferrer noopener" aria-label="Open ${esc(r.title)} on YouTube">` : ''}<g class="chart-pt${r.mine ? ' is-mine' : ''}${r.link ? ' has-link' : ''}"
        data-i="${i}" data-title="${esc(r.title)}" data-views="${fmt(r.views)}"
        data-when="${esc([r.date, r.likes ? r.likes.toLocaleString('en-US') + ' likes' : ''].filter(Boolean).join(' \u00b7 ') || 'date not set')}${r.link ? ' \u00b7 click to open' : ''}">
        <circle class="chart-dot" cx="${x(i).toFixed(1)}" cy="${y(r.views).toFixed(1)}" r="5"></circle>
        <circle class="chart-hit" cx="${x(i).toFixed(1)}" cy="${y(r.views).toFixed(1)}" r="22"></circle>
      </g>${r.link ? '</a>' : ''}`).join('')}
      <text class="chart-axis" x="${PAD.l}" y="${H - 16}">oldest</text>
      <text class="chart-axis" x="${W - PAD.r}" y="${H - 16}" text-anchor="end">newest</text>
      ${band ? `<text class="chart-axis is-mine" x="${((band.from + band.to) / 2).toFixed(1)}"
        y="${H - 16}" text-anchor="middle">${esc(VIEWS_BAND_LABEL)}</text>` : ''}
    </svg>
    <div class="chart-tip" hidden></div>
    <figcaption class="chart-note"><span class="chart-key"></span>${esc(VIEWS_CHART_NOTE)}</figcaption>
  </figure>`;
}


/* ── Small pieces ─────────────────────────────────────────────────────────── */

const tagRow = (items) => !items || !items.length ? '' :
  `<div class="tag-row">${items.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;

const bullets = (items) => !items || !items.length ? '' :
  `<ul class="bullets">${items.map((b) => `<li><span>${rich(b)}</span></li>`).join('')}</ul>`;

/** Logo when the file exists, initials when it doesn't. */
const avatar = (e) => e.logo
  ? `<div class="avatar"><img src="${esc(e.logo)}" alt="" loading="lazy"
       onerror="this.parentNode.textContent='${esc(e.initials)}'"></div>`
  : `<div class="avatar">${esc(e.initials)}</div>`;

/* Project text: "### " lines become small headings, "- " lines become
   bullet lists, everything else a paragraph. */
const textBlock = (t, cls) => {
  const paras = toParagraphs(t);
  if (!paras.length) return '';
  let html = '';
  let list = [];
  const flush = () => { if (list.length) { html += `<ul class="content-bullets">${list.map((x) => `<li>${boldText(x)}</li>`).join('')}</ul>`; list = []; } };
  paras.forEach((x) => {
    if (/^-\s/.test(x)) { list.push(x.replace(/^-\s+/, '')); return; }
    flush();
    if (/^###\s/.test(x)) html += `<h4 class="content-subhead">${boldText(x.replace(/^###\s+/, ''))}</h4>`;
    else html += `<p>${boldText(x)}</p>`;   /* **words** come out bold */
  });
  flush();
  return `<div class="content-text ${cls || ''}">${html}</div>`;
};

const videoReel = (src) => `<div class="video-reel"><video controls preload="metadata" playsinline>
  <source src="${esc(src)}"></video></div>`;

/* Click-to-play: nothing loads from YouTube until someone presses play. */
const embedReel = (v, label) => `<div class="reel${v.short ? ' is-short' : ''}${v.thumb ? ' has-thumb' : ''}" data-embed="${esc(v.embedUrl)}">
  ${v.thumb ? `<img class="reel-thumb" src="${esc(v.thumb)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
  <button type="button" class="reel-play" data-play="${esc(v.embedUrl)}" aria-label="Play: ${esc(label || 'video')}">
    <span class="ring">${icon('play', 18)}</span>${v.thumb ? '' : esc(label || 'Play reel')}</button></div>`;

/** A video file (.mp4) plays in place; a YouTube or Vimeo link embeds. */
const reelBlock = (url, label) => {
  if (!url) return '';
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) return videoReel(url);
  const v = parseVideoLink(url);
  return v ? embedReel(v, label) : '';
};


/* ── Experience list ──────────────────────────────────────────────────────── */

function accordionRow(e, i) {
  const L = SITE.labels;
  const open = state.open === e.id;
  const right = i % 2 === 1 ? ' is-right' : '';
  return `
  <div class="acc-item${open ? ' is-open' : ''}${right}" data-reveal>
    <div class="acc-head">
    <button type="button" class="acc-trigger" data-tip="${esc(e.role)} at ${esc(e.orgShort || e.org)} — open for what I did there" data-acc="${esc(e.id)}" aria-expanded="${open}">
      ${avatar(e)}
      <span class="acc-head-text">
        <span class="acc-role">${esc(e.role)}</span>
        <span class="acc-org">${esc(e.org)}</span>
        ${e.period ? `<span class="acc-period">${esc(e.period)}${e.isCurrent ? ' \u00B7 ' + NOW_WORD : ''}</span>` : ''}
        ${e.contextLine ? `<span class="acc-context">${esc(e.contextLine)}</span>` : ''}
      </span>
      <span class="acc-badge">${esc(e.kindLabel)}</span>
      ${icon('chevron', 18, 'acc-chevron')}
    </button>
    </div>
    <div class="acc-panel"><div class="acc-clip"><div class="acc-body">
      <div>
        ${e.summary ? `<p class="acc-summary">${rich(e.summary)}</p>` : ''}
        ${bullets(e.bullets)}
      </div>
      <aside class="acc-aside">
        ${e.hasProgression ? `<div class="aside-block">
            <p class="aside-label">${esc(L.progression)}</p>
            <ol class="progression">${e.progression.map((s, k) => `
              <li class="${k === e.progression.length - 1 ? 'is-current' : ''}">
                <span class="progression-role">${esc(s.role)}</span>
                ${s.note ? `<span class="progression-note">${esc(s.note)}</span>` : ''}
              </li>`).join('')}</ol></div>` : ''}
        ${e.tools.length ? `<div class="aside-block">
            <p class="aside-label">${esc(L.tools)}</p>${tagRow(e.tools)}</div>` : ''}
        ${e.lanes.length ? `<div class="aside-block">
            <p class="aside-label">${esc(L.relatedWork)}</p>
            <div class="tag-row">${e.lanes.map((k) => {
              const lane = portfolio.lane(k);
              return lane ? `<a class="lane-chip" href="${pageHref(k)}" data-nav="${esc(k)}">${esc(lane.label)}</a>` : '';
            }).join('')}</div></div>` : ''}
      </aside>
    </div></div></div>
  </div>`;
}

const accordion = (groups) => groups.map((g) => `
  <section class="acc-group">
    <header class="acc-group-head" data-reveal>
      <p class="label">${esc(g.label)}</p>
      ${g.note ? `<p class="t-reg faint">${esc(g.note)}</p>` : ''}</header>
    <div class="acc-list">${g.items.map((e, i) => accordionRow(e, i)).join('')}</div>
  </section>`).join('');


/* ── The jellyfish that reveals the rest of the roles ─────────────────────── */

/* Line-art jellyfish. The bell pulses while it swims; the tentacles sway. */
const jellyfish = () => `<svg class="jelly-svg" viewBox="0 0 200 270" aria-hidden="true" focusable="false">
  <defs>
    <filter id="jellyBlur" x="-30%" y="-60%" width="160%" height="220%">
      <feGaussianBlur id="jellyBlurAmount" in="SourceGraphic" stdDeviation="0 0">
        <animate id="jellyBlurAnim" attributeName="stdDeviation" begin="indefinite" dur="${JELLY_SWIM_MS}ms"
          values="0 0; 0 0; 0 3; 0 2; 0 10; 0 18" keyTimes="0; .12; .3; .45; .7; 1"/>
      </feGaussianBlur>
    </filter>
  </defs>
  <g filter="url(#jellyBlur)" fill="none" stroke="var(--jelly-line)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <g class="jelly-tentacles">
      <path class="jelly-shade" d="M74 126 C66 150 82 166 72 188 C64 206 78 222 70 244"/>
      <path class="jelly-shade" d="M128 126 C138 152 124 172 136 196 C146 214 132 234 140 256"/>
      <path d="M58 124 C46 140 56 152 46 166 C36 180 48 192 40 206 C34 216 42 226 50 222"/>
      <path d="M78 126 C70 150 86 166 76 188 C68 206 82 222 74 244 C70 254 78 262 86 258"/>
      <path d="M100 128 C108 154 92 176 104 200 C112 218 98 236 104 254"/>
      <path d="M124 126 C134 152 120 172 132 196 C142 214 128 234 136 256 C140 264 132 268 126 262"/>
      <path d="M144 122 C158 138 146 152 158 166 C170 180 156 192 164 206 C170 216 162 226 154 222"/>
      <path d="M84 132 C80 140 90 146 86 154 M116 132 C122 140 112 146 118 156" stroke-width="2.2"/>
    </g>
    <g class="jelly-bell">
      <path fill="var(--jelly-body)" d="M28 112 C24 54 66 20 108 22 C154 24 186 58 180 110
        C182 120 172 124 164 119 C157 127 146 128 138 121 C128 129 116 129 106 122
        C96 129 84 129 75 121 C65 128 53 127 46 120 C38 125 28 121 28 112 Z"/>
      <path fill="var(--jelly-fill)" stroke="none" d="M50 104 C46 66 74 40 108 40 C144 40 166 66 162 100
        C150 110 128 106 112 110 C92 114 66 112 50 104 Z"/>
      <path d="M56 70 C62 52 80 40 98 36" stroke-width="2.6"/>
      <path d="M68 100 C96 112 132 108 152 96" stroke-width="2.6"/>
    </g>
  </g>
</svg>`;

/** The home page's roles: the first few, then the jellyfish, then the rest. */
function rolesWithJelly(groups) {
  const H = SITE.home;
  const limit = Math.max(0, isNaN(H.rolesShown) ? 4 : H.rolesShown);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  if (total <= limit) return accordion(groups);

  const head = (g) => `<header class="acc-group-head" data-reveal>
      <p class="label">${esc(g.label)}</p>
      ${g.note ? `<p class="t-reg faint">${esc(g.note)}</p>` : ''}</header>`;
  let seen = 0;
  let hiddenCount = 0;
  let shown = '';
  let hidden = '';
  groups.forEach((g) => {
    const vis = [];
    const rest = [];
    g.items.forEach((e, i) => {
      if (seen < limit) vis.push(accordionRow(e, i));
      else rest.push(accordionRow(e, i).replace('<div class="acc-item', `<div style="--i:${hiddenCount++}" class="acc-item`).replace(' data-reveal>', '>'));
      seen += 1;
    });
    if (vis.length) shown += `<section class="acc-group">${head(g)}<div class="acc-list">${vis.join('')}</div></section>`;
    if (rest.length) {
      hidden += vis.length
        ? `<div class="acc-list acc-list-more">${rest.join('')}</div>`
        : `<section class="acc-group">${head(g).replace(' data-reveal', '')}<div class="acc-list">${rest.join('')}</div></section>`;
    }
  });

  return `<div class="roles${state.moreRoles ? ' is-more' : ''}" id="roles">
    ${shown}
    <div class="jelly-wrap">
      <button type="button" class="jelly-btn" id="jellyMore" aria-expanded="${state.moreRoles}" aria-controls="moreRoles"
        data-tip="${esc(H.moreRoles.replace('{n}', hiddenCount))}">
        <span class="jelly-art">${jellyfish()}</span>
        <span class="jelly-label">${esc(H.moreRoles.replace('{n}', hiddenCount))}</span>
      </button>
    </div>
    <div class="acc-more" id="moreRoles"><div class="acc-more-inner">
      ${hidden}
      <div class="acc-less-row">
        <button type="button" class="to-top" id="lessRoles">${icon('arrowUp', 18)} ${esc(H.fewerRoles)}</button>
      </div>
    </div></div>
  </div>`;
}


/* ── Projects on a page ───────────────────────────────────────────────────── */

/* Pictures and videos for a project or one part of it. */
const blockMedia = (videos, images, name) => `
    ${videos.length ? `<div class="content-videos">
      ${videos.map((v) => {
        const player = reelBlock(v.url, v.title || name);
        const short = /shorts\//.test(v.url);
        return player ? `<figure class="content-video${short ? ' is-short' : ''}">${player}
          ${v.title ? `<figcaption>${esc(v.title)}</figcaption>` : ''}</figure>` : '';
      }).join('')}
    </div>` : ''}
    ${images.length > 1 ? `<div class="content-gallery-strip">${gallery(images)}</div>`
      : images.length ? `<div class="content-gallery" data-count="1">
      ${images.map((im) => `<figure class="content-shot"><img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('')}
    </div>` : ''}`;

/* Home page, under Experience: a wall of work from across the site. Click
   a piece to see it large; its name underneath goes to the project. */
/* "page#part" in the master text -> a working link to that page and part. */
const workHref = (link) => {
  if (/^https?:/.test(link)) return link;
  const [page, part] = link.split('#');
  return pageHref(page || 'home') + (part ? '#' + part : '');
};

const workWall = () => {
  const H = SITE.home;
  if (!H.work || !H.work.length) return '';
  const head = H.workLabel || H.workHeading ? `<div class="section-head">
      ${H.workLabel ? `<p class="label">${esc(H.workLabel)}</p>` : ''}
      ${H.workHeading ? `<h2 class="t-med">${esc(H.workHeading)}</h2>` : ''}
    </div>` : '';
  return `<section class="section wrap is-wide work-wall" id="work">
    <div class="work-wall-fish" aria-hidden="true">
      ${art('fish-small-pair', 'ww-fish ww-top-left')}
      ${art('fish-small-c-coral', 'ww-fish ww-top-right')}
      ${art('fish-small-a-teal', 'ww-fish ww-bottom-left')}
      ${art('fish-small-b', 'ww-fish ww-bottom-right')}
    </div>
    ${head}
    <div class="art-wall">${H.work.map((w) => {
      const href = w.link ? workHref(w.link) : '';
      const away = /^https?:/.test(w.link || '') ? ' target="_blank" rel="noreferrer noopener"' : '';
      const pic = `<img src="${esc(w.src)}" alt="${esc(w.title)}" loading="lazy">`;
      return `<figure class="art-wall-piece">
      ${href ? `<a class="art-wall-link" href="${esc(href)}"${away} data-tip="Go to ${esc(w.title)}">${pic}</a>` : pic}
      <figcaption>${href ? `<a href="${esc(href)}"${away}>${esc(w.title)} ${icon('arrowRight', 14)}</a>` : esc(w.title)}</figcaption>
    </figure>`;
    }).join('')}</div>
  </section>`;
};

/* The one piece that leads a project: its first video, otherwise its first
   picture (from the project or, failing that, its first part). */
function keyPiece(b) {
  if (b.videos.length) return { kind: 'video', item: b.videos[0], from: 'main' };
  if (b.images.length) return { kind: 'image', item: b.images[0], from: 'main' };
  for (const pt of (b.parts || [])) {
    if (pt.videos.length) return { kind: 'video', item: pt.videos[0], from: pt };
    if (pt.images.length) return { kind: 'image', item: pt.images[0], from: pt };
  }
  return null;
}

/* A picture to stand for a project on its button at the top of the page. */
function keyPicture(b) {
  const imgs = b.images.concat(...(b.parts || []).map((pt) => pt.images));
  if (imgs.length) return imgs[0].src;
  const vids = b.videos.concat(...(b.parts || []).map((pt) => pt.videos));
  const v = vids.map((x) => parseVideoLink(x.url)).find((x) => x && x.thumb);
  return v ? v.thumb : '';
}

const keyBlock = (k, name) => {
  if (!k) return '';
  if (k.kind === 'video') {
    const player = reelBlock(k.item.url, k.item.title || name);
    const short = /shorts\//.test(k.item.url);
    return player ? `<figure class="content-key is-video${short ? ' is-short' : ''}">${player}
      ${k.item.title ? `<figcaption>${esc(k.item.title)}</figcaption>` : ''}</figure>` : '';
  }
  return `<figure class="content-key"><img src="${esc(k.item.src)}" alt="${esc(k.item.alt)}"></figure>`;
};

/* Pictures in a wall: every piece whole, in columns, click one to see it large. */
const wall = (images) => `<div class="art-wall">${images.map((im) =>
  `<figure class="art-wall-piece"><img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('')}</div>`;

const projectButtons = (b) => b.links.length ? `<p class="content-links">${b.links.map((l) =>
  `<a class="case-visit" href="${esc(l.url)}" target="_blank" rel="noreferrer noopener" data-tip="Opens in a new tab">${esc(l.label)} ${icon('arrowRight', 16)}</a>`).join('')}</p>` : '';

/* itch.io games: the game's own itch panel, with its Play or Download button. */
const itchPanels = (b) => b.itch.length ? `<div class="itch-games">${b.itch.map((g) =>
  `<iframe class="itch-embed" src="https://itch.io/embed/${esc(g.id)}?linkback=true&amp;bg_color=ffffff&amp;fg_color=0f3e46&amp;link_color=0a8aa8&amp;border_color=d7e4e6"
     width="552" height="167" frameborder="0" loading="lazy" title="Game on itch.io"></iframe>`).join('')}</div>` : '';

const contentBlock = (b) => {
  const k = b.layout === 'wall' ? null : keyPiece(b);   /* a wall shows every piece alike */
  const without = (list, item) => list.filter((x) => x !== item);
  const mainVideos = k && k.from === 'main' && k.kind === 'video' ? without(b.videos, k.item) : b.videos;
  const mainImages = k && k.from === 'main' && k.kind === 'image' ? without(b.images, k.item) : b.images;
  const asWall = b.layout === 'wall';
  return `
  <section class="content-block" id="project-${esc(b.slug)}" data-reveal>
    <h3 class="content-block-title">${esc(b.name)}</h3>
    ${keyBlock(k, b.name)}
    ${textBlock(b.description)}
    ${projectButtons(b)}
    ${itchPanels(b)}
    ${b.views.length ? viewsChart(b.views, b.slug) : ''}
    ${b.stats.length ? `<div class="stat-row">
      ${b.stats.map((st) => `<div class="stat-tile">
        <p class="stat-value">${esc(st.value)}</p>
        <p class="stat-label">${esc(st.label)}</p>
        ${st.note ? `<p class="stat-note">${esc(st.note)}</p>` : ''}
      </div>`).join('')}
    </div>` : ''}
    ${asWall ? wall(mainImages) + blockMedia(mainVideos, [], b.name) : blockMedia(mainVideos, mainImages, b.name)}
    ${(b.parts || []).map((pt) => {
      const vids = k && k.from === pt && k.kind === 'video' ? without(pt.videos, k.item) : pt.videos;
      const imgs = k && k.from === pt && k.kind === 'image' ? without(pt.images, k.item) : pt.images;
      return `<div class="content-part">
      <h4 class="content-subhead">${esc(pt.heading)}</h4>
      ${textBlock(pt.description)}
      ${asWall ? wall(imgs) + blockMedia(vids, [], pt.heading) : blockMedia(vids, imgs, pt.heading)}
    </div>`;
    }).join('')}
  </section>`;
};

/* Square jump buttons at the top of a page. Each shows the project's first
   picture or video cover, with its name in bold capitals on top. */
const jumpTiles = (lane) => {
  if (!lane.projects.length) return '';
  /* Short names for the buttons: the "jump to:" list where given, otherwise
     each project's name up to its first " - " or ":". */
  const label = (p) => {
    const named = (lane.jumpTo || []).find((n) => p.name.toLowerCase().indexOf(n.toLowerCase()) === 0);
    if (named) return named;
    const first = p.name.split(/\s+-\s+/)[0];
    const head = first.split(/:\s/)[0];
    return head.length > 4 ? head : first;   /* "REC: Ride Engineering Competition" keeps its words */
  };
  const tiles = lane.projects.map((p) => {
    const art = keyPicture(p);
    return `<a class="jump-tile" href="#project-${esc(p.slug)}" data-anchor="project-${esc(p.slug)}"
      data-tip="Jump to ${esc(p.name)}">
      ${art ? `<img class="jump-art" src="${esc(art)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
      <span class="jump-label">${esc(label(p))}</span></a>`;
  }).join('');
  return `<nav class="jump-tiles" aria-label="Pick a project">${tiles}</nav>`;
};


/* ── Whiteboard ───────────────────────────────────────────────────────────── */

const fishShape = (color, opts = {}) => `<svg class="fish-shape${opts.flip ? ' is-flipped' : ''}${opts.still ? ' is-still' : ''}" ${opts.size ? `style="width:calc(${opts.size} * var(--u))"` : ''} viewBox="0 0 54 30" fill="none" aria-hidden="true">
  <path class="fish-shape-tail" d="M37,15 C41,10 46,6 51,4 C52,3.6 53,4.5 52.6,5.6 C50.8,10.8 50.8,19.2 52.6,24.4 C53,25.5 52,26.4 51,26 C46,24 41,20 37,15 Z" fill="${color}" opacity="0.82"/>
  <path d="M39,15 C39,21.6 30.4,26.4 20.6,26.4 C10.8,26.4 1.6,21.6 1.6,15 C1.6,8.4 10.8,3.6 20.6,3.6 C30.4,3.6 39,8.4 39,15 Z" fill="${color}"/>
  <circle cx="11" cy="12.4" r="2.4" fill="var(--cream)"/>
  <circle cx="11" cy="12.4" r="1.1" fill="var(--driftwood)"/>
</svg>`;

/* Each word set as loose fridge-magnet letters, one tile per character. */
function letterMagnets(text, seed) {
  let n = seed * 7;
  const words = String(text).split(/\s+/).filter(Boolean).map((word) => {
    const tiles = word.split('').map((ch) => {
      n += 1;
      const tone = MAGNET_TONES[n % MAGNET_TONES.length];
      const tilt = ((n * 37) % 9) - 4;
      const lift = ((n * 23) % 5) - 2;
      return `<span class="mag mag-${tone}" style="--mt:${tilt}deg;--ml:${lift}px">${esc(ch)}</span>`;
    }).join('');
    return `<span class="mag-word">${tiles}</span>`;
  }).join('');
  return `<span class="mag-line" aria-hidden="true">${words}</span><span class="sr-only">${esc(text)}</span>`;
}

/* A marker line that draws itself round a piece on hover. */
const drawOutline = () => `<svg class="draw-outline" viewBox="0 0 100 100"
  preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <path pathLength="100" d="M2,4 C28,1 70,2 97,3 C99,30 98,70 97,96
    C70,99 28,98 3,97 C1,70 2,30 2,4" /></svg>`;

/* The rope the board hangs from, with a fish for the hook. */
const hanger = () => `<div class="hanger-wrap" aria-hidden="true">
  <svg class="hanger" viewBox="0 0 1000 60" preserveAspectRatio="none">
    <path class="hanger-rope" d="M74,60 C206,55 334,45 496,18 C658,45 786,55 926,60"
      stroke="currentColor" fill="none" stroke-linecap="round"/>
  </svg>
  <span class="hanger-fish"><img class="hanger-fish-art" src="${SITE_ROOT + ART_FOLDER}fish-small-c.webp" alt=""></span>
</div>`;

const boardButtons = (buttons) => `<div class="chip-row">
  ${buttons.map((c, i) => {
    const outside = /^https?:/.test(c.href);
    return `<a class="chip chip-${MAGNET_TONES_BOTTOM[i % MAGNET_TONES_BOTTOM.length]}"
    href="${esc(c.href)}" style="--ct:${((i * 31) % 7) - 3}deg"
    data-tip="${esc(c.tip || ('Open ' + c.label))}"
    ${outside ? 'target="_blank" rel="noreferrer noopener"' : ''}>
    ${icon(c.icon, 16)}<span>${esc(c.label)}</span></a>`; }).join('')}
</div>`;

const board = () => {
  const B = SITE.board;
  const imgs = portfolio.allImages;
  const pick = imgs.length ? imgs[Math.floor(Math.random() * imgs.length)] : null;

  return `<div class="board" id="board">
    <div class="board-notes">
      ${B.notes.map((n, i) => `<a class="sticky" href="${pageHref(n.go)}" data-nav="${esc(n.go)}"
          data-tip="${esc(n.blurb)}"
          style="--tilt:${NOTE_TILTS[i % NOTE_TILTS.length]}deg;--dx:0px;--dy:0px;z-index:${1 + (i % 3)}">
          ${drawOutline()}
          <span class="sticky-title">${letterMagnets(n.title, i)}</span>
          <span class="sticky-blurb">${esc(n.blurb)}</span>
        </a>`).join('')}
    </div>

    <div class="board-feature">
      <div class="feature pinned" data-drag-id="feature" data-dx="0" data-dy="0"
        data-tip="${esc(B.photoTip)}" style="--tilt:2deg;--dx:0px;--dy:0px">
        <span class="feature-pin" aria-hidden="true"></span>
        ${drawOutline()}
        <div class="feature-frame">
          ${pick ? `<img src="${esc(pick.src)}" alt="${esc(pick.alt || 'Featured work')}" loading="lazy">` : ''}
        </div>
        <p class="feature-caption">${esc(B.photoCaption)}</p>
      </div>
    </div>

    <div class="board-paper">
      <div class="scrap pinned" data-drag-id="scrap" data-dx="0" data-dy="0"
        data-tip="${esc(B.currentTip)}" style="--tilt:2.4deg;--dx:0px;--dy:0px">
        ${drawOutline()}
        <p class="scrap-head">${esc(B.currently)}
          <svg class="scrap-underline" viewBox="0 0 190 10" aria-hidden="true" focusable="false">
            <path d="M3,6 C44,2 96,3 142,5 C160,6 174,7 186,5" /></svg></p>
        <ul class="scrap-list">${B.currentRoles.map((r) => `<li>
          <svg class="scrap-box" viewBox="0 0 240 92" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M5,8 C70,3 158,5 234,7 C237,32 236,62 235,86 C160,90 72,88 7,85 C3,60 4,32 5,8" /></svg>
          <span class="scrap-role">${esc(r.role)}</span>
          <span class="scrap-org">${esc(r.org)}</span>
          <span class="scrap-when">${esc(r.when)}</span></li>`).join('')}</ul>
        <p class="scrap-credits">${esc(B.credits)}</p>
      </div>
    </div>

    ${boardButtons(B.buttons)}

    <div class="board-shoal">
      ${SITE.skills.map((g, i) => {
        const sp = FISH_SPOTS[i % FISH_SPOTS.length];
        const list = g.items;
        return `<button type="button" class="board-fish pinned" data-drag-id="fish-${i}"
          data-dx="0" data-dy="0" data-skills='${esc(JSON.stringify(list))}' data-idx="0"
          style="${sp.top ? `top:${sp.top};` : ''}${sp.bottom ? `bottom:${sp.bottom};` : ''}left:${sp.left};--tilt:${sp.r}deg;--dx:0px;--dy:0px"
          title="${esc(g.name)}: ${esc(list[0])}"
          data-tip="${esc(g.name)} — ${esc(B.fishTip)}">
          ${fishShape(`var(--${g.color})`)}
          <span class="board-fish-label">${esc(list[0])}</span>
        </button>`; }).join('')}
    </div>
  </div>`;
};

const skillFolders = () => `<div class="skill-bin">
  ${SITE.skills.map((g, i) => `
    <section class="skill-group" style="--cat:var(--${g.color})"
      data-tip="${g.items.length} things I use for ${esc(g.name.toLowerCase())} work" data-reveal data-delay="${Math.min(i, 4)}">
      <h3 class="skill-group-name">${fishShape(`var(--${g.color})`, { still: true })}${esc(g.name)}</h3>
      <ul class="skill-apps">${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </section>`).join('')}
</div>`;


/* ── Case studies ─────────────────────────────────────────────────────────── */

const caseIndex = () => {
  const H = SITE.home;
  const list = portfolio.caseStudies;
  return !list.length ? '' : `
  <section class="section wrap is-wide" id="case-studies">
    ${river('river-red', 'cases')}
    <div class="section-head" data-reveal>
      <p class="label">${esc(H.casesLabel)}</p>
      <h2 class="t-med">${esc(H.casesHeading)}</h2>
    </div>
    <ul class="case-list">
      ${list.map((c, i) => `<li data-reveal data-delay="${Math.min(i, 4)}">
        <a class="case-link" href="${pageHref(c.id)}" data-nav="case:${esc(c.id)}"
          data-tip="${esc(c.summary || ('Open the ' + c.title + ' case study'))}">
          ${c.cover ? `<span class="case-thumb"><img src="${esc(c.cover.src)}" alt=""></span>` : ''}
          <span class="case-link-text">
            <span class="case-link-title">${esc(c.title)} ${lockMark(c)}</span>
            ${c.client ? `<span class="case-link-client">${esc(c.client)}</span>` : ''}
          </span>
          <span class="case-link-year">${esc(c.year)}</span>
        </a></li>`).join('')}
    </ul>
  </section>`;
};

/* Triptych panels sit flush, as one picture; the rest stack with a gap. */
const artColumn = (sec) => {
  const panels = sec.images.filter((im) => im.triptych);
  const rest = sec.images.filter((im) => !im.triptych);
  return (panels.length
    ? `<figure class="case-triptych" data-panels="${panels.length}">
        ${panels.map((im) => `<img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy">`).join('')}
      </figure>`
    : '')
    + rest.map((im) => `<figure><img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('');
};

/** One case study's sections. `level` is h2 on its own page, h3 when stacked. */
/* ── Password-protected case studies ──────────────────────────────────────
   The public part (title, client, summary) comes from the master text. The
   text and slides are encrypted in locked-study.js, so the repo never holds
   them readable. They are decrypted in the visitor's browser once the right
   password is typed. */

/** Studies opened this visit: id -> { sections, slides: [picture URLs] } */
const LOCKED_OPEN = {};
/** Studies whose last unlock attempt failed or is running: id -> 'error' | 'busy' */
const LOCKED_STATE = {};

const lockPanel = (c) => {
  const L = SITE.labels;
  const busy = LOCKED_STATE[c.id] === 'busy';
  return `<section class="lock-panel" data-reveal>
    <span class="lock-icon">${icon('lock', 26)}</span>
    ${L.lockedHeading ? `<h3 class="lock-heading">${esc(L.lockedHeading)}</h3>` : ''}
    <p class="lock-note">${esc(L.lockedNote)}</p>
    <form class="lock-form" data-unlock="${esc(c.id)}">
      <label class="sr-only" for="pw-${esc(c.id)}">Password for ${esc(c.title)}</label>
      <input class="lock-input" id="pw-${esc(c.id)}" type="password" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"
        placeholder="Password" ${busy ? 'disabled' : ''}>
      <button type="submit" class="lock-button" ${busy ? 'disabled' : ''}>${esc(busy ? L.unlocking : L.unlock)}</button>
    </form>
    <p class="lock-error" aria-live="polite">${LOCKED_STATE[c.id] === 'error' ? esc(L.wrongPassword)
      : LOCKED_STATE[c.id] === 'missing' ? esc(L.lockedMissing) : ''}</p>
  </section>`;
};

/** Flip through the deck: arrows, keys, or swipe. */
const slideshow = (c, slides) => !slides.length ? '' : `
  <figure class="slideshow" data-slideshow="${esc(c.id)}" data-i="0" tabindex="0"
    aria-roledescription="slideshow" aria-label="${esc(c.title)} slides">
    <div class="slideshow-stage">
      <img class="slideshow-img" src="${slides[0]}" alt="Slide 1 of ${slides.length}">
      <button type="button" class="slideshow-hit is-prev" data-slide="-1" aria-label="Previous slide"></button>
      <button type="button" class="slideshow-hit is-next" data-slide="1" aria-label="Next slide"></button>
    </div>
    <figcaption class="slideshow-bar">
      <button type="button" class="slideshow-btn" data-slide="-1" aria-label="Previous slide">${icon('arrowLeft', 18)}</button>
      <span class="slideshow-count" aria-live="polite">1 / ${slides.length}</span>
      <button type="button" class="slideshow-btn" data-slide="1" aria-label="Next slide">${icon('arrowRight', 18)}</button>
      <button type="button" class="slideshow-btn is-full" data-fullscreen aria-label="Full screen">${icon('expand', 18)}</button>
    </figcaption>
  </figure>`;

const lockMark = (c) => c.locked ? `<span class="lock-mark" title="Password protected">${icon('lock', 14)}</span>` : '';


/* ── Case study layout ─────────────────────────────────────────────────────
   Big title and italic subtitle; the main picture or video front and centre
   with the first section beside it; then the rest of the sections swapping
   sides, each heading on a teal line that runs off the edge of the page.
   Painted ribbons, squiggles, stars and fish float behind. */

/** **bold** in case-study text becomes bold. */
const boldText = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

/* The painted shapes, cut straight from the design and kept in img/shapes/. */
const SHAPE_FOLDER = 'img/shapes/';
const shape = (name, cls) => `<img class="deco deco-${name} ${cls || ''}" src="${SITE_ROOT + SHAPE_FOLDER + name}.webp" alt="" aria-hidden="true">`;

/* Your own drawings: the fish, the fruit and you, in img/art/. Small fish come
   in their original colours and in coral, teal and gold to match the site. */
const ART_FOLDER = 'img/art/';
const art = (name, cls) => `<img class="deco art art-${name} ${cls || ''}" src="${SITE_ROOT + ART_FOLDER + name}.webp" alt="" aria-hidden="true" loading="lazy">`;

/* Five arrangements of shapes, taken in turn so no two studies look stamped out.
   The third (Way of Boats, the third study) is the design exactly. The fish
   trio always swims just after the title. */
const DECO_SETS = [
  () => shape('yellow-squiggle', 'at-left') + art('fish-goldfish-purple', 'at-right-low art-big'),
  () => shape('red-blob', 'at-title-left') + shape('teal-squiggle', 'at-right') + shape('teal-star', 'at-left-low'),
  () => shape('red-blob', 'at-title-left') + shape('teal-squiggle', 'at-right') + shape('yellow-squiggle', 'at-left-low'),
  () => shape('red-squiggle', 'at-title-left') + shape('teal-squiggle', 'at-right') + shape('yellow-squiggle', 'at-left-low'),
  () => shape('red-blob', 'at-title-left') + art('fish-blue', 'at-right-low art-big') + shape('yellow-squiggle', 'at-left'),
];

/* Flowing rivers behind a whole page. Each is placed down the page by
   percentage and tucked against one edge, so text stays clear. They glow
   slightly when the mouse passes over a bit that isn't under text. */
const RIVER_LAYOUTS = {
  lane: [
    ['river-blue-long', 'is-right', 3, 34],
    ['river-coral', 'is-left', 24, 40],
    ['art:fish-angelfish', 'is-right is-peek', 38, 22],
    ['river-blue', 'is-right', 52, 30],
    ['art:fish-blue', 'is-left is-peek', 62, 18],
    ['river-red', 'is-left', 74, 26],
    ['art:fish-small-pair-teal', 'is-right is-peek', 82, 9],
    ['river-blue-long', 'is-right', 90, 32],
  ],
  case: [
    ['river-blue-long', 'is-right', 24, 32],
    ['art:fish-pink', 'is-left is-peek', 42, 22],
    ['river-coral', 'is-left', 56, 40],
    ['art:fish-goldfish-purple', 'is-right is-peek', 70, 16],
    ['river-blue', 'is-right', 84, 28],
  ],
};

/* Rivers down the side margins of a page, mostly off the edge so the text
   column stays clear. */
const pageRivers = (layout) => `<div class="page-rivers" aria-hidden="true">${(RIVER_LAYOUTS[layout] || []).map(([name, cls, top, width]) => {
  /* "art:" names come from your drawings in img/art/, the rest from img/shapes/. */
  const own = name.indexOf('art:') === 0;
  const file = own ? name.slice(4) : name;
  return `<img class="river river-${file} ${cls}${own ? ' is-art' : ''}" src="${SITE_ROOT + (own ? ART_FOLDER : SHAPE_FOLDER) + file}.webp" alt=""
    style="top:${top}%;--river-w:${width}vw" loading="lazy">`;
}).join('')}</div>`;

/* One river tucked into a particular empty spot of the home page. */
const river = (name, spot) => `<img class="river river-${name} spot-${spot}" src="${SITE_ROOT + SHAPE_FOLDER + name}.webp" alt="" aria-hidden="true" loading="lazy">`;

/* The swirl and star that close a page, as at the bottom of the design. */
const pageEnd = () => `<div class="studio-end" aria-hidden="true">${shape('ribbon-swirl', 'at-end-left')}${shape('teal-star', 'at-end-right')}</div>`;

/** Pulls the big picture out of a study: a video, the cover, a triptych, or the first picture. */
function splitHero(c, sections) {
  const secs = sections.map((s) => Object.assign({}, s, { images: s.images.slice() }));
  let hero = null;
  for (const s of secs) {
    if (s.video && s.video.src) { hero = { kind: 'video', src: s.video.src }; s.video = null; break; }
  }
  if (!hero && c.cover) hero = { kind: 'image', img: c.cover };
  if (!hero) {
    for (const s of secs) {
      const trip = s.images.filter((im) => im.triptych);
      if (trip.length) { hero = { kind: 'triptych', imgs: trip }; s.images = s.images.filter((im) => !im.triptych); break; }
      if (s.images.length) { hero = { kind: 'image', img: s.images.shift() }; break; }
    }
  }
  const kept = secs.filter((s) => s.heading || s.body.length || s.images.length || (s.video && s.video.src));
  return { hero, secs: kept };
}

const heroMedia = (c, hero, slides) => {
  if (slides && slides.length) return slideshow(c, slides);
  if (!hero) return '';
  if (hero.kind === 'video') return videoOrSpace(hero.src, 'Play ' + c.title);
  if (hero.kind === 'triptych') return artColumn({ images: hero.imgs });
  return `<figure class="studio-hero-img"><img src="${esc(hero.img.src)}" alt="${esc(hero.img.alt || c.title)}" loading="lazy"></figure>`;
};

/* A video, or - when the line says something like "coming soon" instead of
   a link - a space held for it. */
const videoOrSpace = (src, label) => /^(https?:)?\/\//.test(src) || /\.(mp4|webm|mov)$/i.test(src)
  ? `<div class="studio-video">${reelBlock(src, label)}</div>`
  : `<div class="studio-video video-space"><span>${icon('play', 22)} ${esc(src)}</span></div>`;

const sectionText = (sec, level) => `
  ${sec.heading ? `<${level} class="studio-heading">${esc(sec.heading)}</${level}>` : ''}
  <div class="studio-text">${sec.body.map((b) => `<p>${boldText(b)}</p>`).join('')}</div>`;

const sectionArt = (sec) => {
  const vid = sec.video && sec.video.src ? videoOrSpace(sec.video.src, 'Play ' + (sec.heading || 'video')) : '';
  const trip = sec.images.filter((im) => im.triptych);
  const rest = sec.images.filter((im) => !im.triptych);
  if (!vid && !trip.length && !rest.length) return '';
  return `<div class="studio-art">${vid}${trip.length ? artColumn({ images: trip }) : ''}
    ${rest.length > 1 ? gallery(rest) : rest.map((im) => `<figure class="studio-shot">
      <img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('')}</div>`;
};

/* Two or more pictures in a section become a gallery: one in focus, the
   next peeking in from the side, flipped through in order with the arrows
   (or a swipe). Click a picture to see it large. */
const gallery = (images) => `<div class="studio-gallery" data-gallery>
    <div class="gallery-track" tabindex="0" aria-label="Pictures, ${images.length} in all. Scroll sideways to see them all.">
      ${images.map((im, i) => `<figure class="studio-shot gallery-slide${i === 0 ? ' is-active' : ''}">
        <img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('')}
    </div>
    <div class="gallery-bar">
      <button type="button" class="gallery-btn" data-gallery-step="-1" aria-label="Previous picture">${icon('arrowLeft', 18)}</button>
      <span class="gallery-progress" aria-hidden="true"><span class="gallery-progress-bar" style="width:${(100 / images.length).toFixed(1)}%"></span></span>
      <span class="gallery-count" aria-live="polite">1 / ${images.length}</span>
      <button type="button" class="gallery-btn" data-gallery-step="1" aria-label="Next picture">${icon('arrowRight', 18)}</button>
    </div>
  </div>`;

/** One case study, in full. `level` is h2 on its own page, h3 when stacked. */
function studioStudy(c, level, index) {
  const open = c.locked ? LOCKED_OPEN[c.id] : null;
  const sections = open ? open.sections : c.sections;
  const { hero, secs } = splitHero(c, sections);
  const first = secs[0] && (secs[0].heading || secs[0].body.length) ? secs[0] : null;
  const rest = first ? secs.slice(1) : secs;
  const locked = c.locked && !open;
  const titleTag = level === 'h2' ? 'h1' : 'h2';
  const subTag = level === 'h2' ? 'h2' : 'h3';

  const set = c.id === 'way-of-boats' ? 2 : (index % DECO_SETS.length === 2 ? 3 : index % DECO_SETS.length);
  return `<div class="studio-deco" aria-hidden="true">${DECO_SETS[set]()}</div>
    <header class="studio-title-block" data-reveal>
      <${titleTag} class="studio-title fit-title" data-lines="1">${breakable(c.title)} ${lockMark(c)}</${titleTag}>
      ${c.subtitle ? `<p class="studio-subtitle">${esc(c.subtitle)}</p>` : ''}
      ${art(['fish-school-three', 'fish-small-pair', 'fish-small-pair-coral', 'fish-small-a-teal', 'fish-school-three'][index % 5], 'deco-fish-trio at-title-end')}
    </header>
    ${locked ? lockPanel(c) : `
    <div class="studio-hero${first ? '' : ' is-solo'}" data-reveal>
      <div class="studio-hero-media">${heroMedia(c, hero, open && open.slides)}</div>
      ${first ? `<div class="studio-hero-text">${sectionText(first, subTag)}</div>` : ''}
    </div>
    ${c.link ? `<p class="studio-actions"><a class="case-visit" href="${esc(c.link)}" target="_blank" rel="noreferrer noopener"
        data-tip="Open it in a new tab">${esc(c.linkLabel || SITE.labels.visit)} ${icon('arrowRight', 16)}</a>
        ${art('fish-small-c-coral', 'studio-action-fish')}</p>` : ''}
    ${first && (first.images.length || first.video) ? `<div class="studio-below">${sectionArt(first)}</div>` : ''}
    ${rest.map((sec, i) => {
      const art = sectionArt(sec);
      return `<section class="studio-section ${i % 2 === 0 ? 'is-right' : 'is-left'}${art ? ' has-art' : ''}" data-reveal>
        <div class="studio-section-text">${sectionText(sec, subTag)}</div>${art}</section>`;
    }).join('')}`}`;
}

/** Where "All case studies" goes back to: the page that lists them. */
const casesHome = () => {
  const host = portfolio.lanes.find((l) => l.showsCaseStudies);
  return host ? host.key : 'home';
};

const casePage = (c) => `<main id="main" class="page case-page studio-page">
  ${pageRivers('case')}
  <div class="studio-width">
    <a class="lane-back" href="${pageHref(casesHome())}" data-nav="${casesHome()}" data-tip="Back to all case studies">
      ${icon('arrowLeft', 16)} ${esc(SITE.labels.allCases)}</a>
  </div>
  <article class="study studio-study" id="study-${esc(c.id)}">${studioStudy(c, 'h2', portfolio.caseStudies.indexOf(c))}</article>
  <div class="studio-width case-foot">
    <a class="to-top" href="${pageHref(casesHome())}" data-nav="${casesHome()}" data-tip="Back to all case studies">
      ${icon('arrowLeft', 18)} ${esc(SITE.labels.allCases)}</a>
  </div>
  ${pageEnd()}
</main>`;

/* A card for each study. Its frame is one of the hand-drawn cards from the
   design (img/shapes/card-frame-*.webp): teal, sky and peach, taken in turn. */
const studioCard = (c, i, group) => {
  const vid = c.sections.map((s) => s.video && parseVideoLink(s.video.src)).find((v) => v && v.thumb);
  const firstImg = (c.sections.find((s) => s.images.length) || { images: [] }).images[0];
  const art = (c.cover && c.cover.src) || (firstImg && firstImg.src) || (vid && vid.thumb) || '';
  const g = group ? group.split('|').map((x) => x.trim()) : null;
  const title = g ? g[0] : c.title;
  const sub = g ? (g[1] || '') : c.subtitle;
  const note = g ? `${c.groupSize} case studies` : c.cardNote;
  return `<a class="studio-card tone-${i % 3}" href="#study-${esc(c.id)}" data-anchor="study-${esc(c.id)}"
    data-tip="Jump to ${esc(title)}" data-reveal data-delay="${Math.min(i, 4)}">
    <span class="studio-card-art">${art
      ? `<img src="${esc(art)}" alt="" loading="lazy" onerror="this.remove()">`
      : ''}<span class="studio-card-num">${String(i + 1).padStart(2, '0')}</span></span>
    <span class="studio-card-title fit-title" data-lines="1">${esc(title)} ${g ? '' : lockMark(c)}</span>
    ${sub ? `<span class="studio-card-sub">${esc(sub)}</span>` : ''}
    ${note ? `<span class="studio-card-note">${esc(note)}</span>` : ''}
  </a>`;
};

/** One card per study, except studies sharing a "card group" share one card,
    which jumps to the first of them. */
const studioCards = () => {
  const seen = new Map();
  const cards = [];
  portfolio.caseStudies.forEach((c) => {
    if (!c.cardGroup) { cards.push([c, null]); return; }
    if (seen.has(c.cardGroup)) { seen.get(c.cardGroup).groupSize += 1; return; }
    const lead = Object.assign({}, c, { groupSize: 1 });
    seen.set(c.cardGroup, lead);
    cards.push([lead, c.cardGroup]);
  });
  return cards.map(([c, g], i) => studioCard(c, i, g)).join('');
};

/* The page that lists case studies: cards, a red band, then every study in full. */
function laneStudies(lane) {
  const list = portfolio.caseStudies;
  if (!lane.showsCaseStudies || !list.length) return '';
  const cards = lane.headerImage ? '' : `<section class="studio-cards" id="study-toc" aria-label="Case studies">${studioCards()}</section>`;
  return `${cards}
  <div class="studio-band" data-reveal><p class="studio-band-text">${esc(SITE.labels.casesBand)}</p></div>
  <div class="studio-stack">${studyRows(list)}</div>`;
}

/* Studies one after another, except that locked studies next to each other
   (and not yet unlocked) sit side by side as short cards to save space. */
function studyRows(list) {
  const one = (c, i, compact) => `<article class="study studio-study${compact ? ' is-compact' : ''}" id="study-${esc(c.id)}">
    ${studioStudy(c, 'h3', i)}
    ${compact ? '' : `<p class="study-foot"><a href="#study-toc" data-anchor="study-toc">${icon('arrowLeft', 14)} ${esc(SITE.labels.backToList)}</a></p>`}
  </article>`;
  const isShut = (c) => c && c.locked && !LOCKED_OPEN[c.id];
  let html = '';
  for (let i = 0; i < list.length; i += 1) {
    if (isShut(list[i]) && isShut(list[i + 1])) {
      html += `<div class="studio-locked-pair">${one(list[i], i, true)}${one(list[i + 1], i + 1, true)}</div>`;
      i += 1;
    } else {
      html += one(list[i], i, false);
    }
  }
  return html;
}


/* ── Pages ────────────────────────────────────────────────────────────────── */

const split = ({ tone = 'ocean', reverse = false, fill, plain }) => `
  <section class="split${reverse ? ' is-reverse' : ''}">
    <div class="split-fill tone-${tone}"><div class="split-inner" data-reveal>${fill}</div></div>
    <div class="split-plain"><div class="split-inner" data-reveal data-delay="1">${plain}</div></div>
  </section>`;

function homePage() {
  const S = SITE.site, H = SITE.home, B = SITE.board;
  return `
  <main id="main" class="page">
    <div class="backdrop" aria-hidden="true"><div class="backdrop-inner" id="backdropInner"></div></div>
    ${art('fish-angelfish-front', 'hero-angelfish')}
    <header class="hero is-lit">
      <div class="hero-media" aria-hidden="true">${HERO_VIDEO
        ? `<video src="${SITE_ROOT + HERO_VIDEO}" autoplay loop muted playsinline></video>` : ''}<span class="hero-screen"></span></div>
      <div class="hero-inner wrap">
        <div class="hero-text">
          <div class="hero-school" aria-hidden="true">
            ${['goldfish', 'tilt', 'strawberry', 'blue', 'small-a', 'small-b', 'orange', 'pair', 'pink']
              .map((n) => `<img class="hero-fish hf-${n}" src="${SITE_ROOT + ART_FOLDER}hero-${n}.webp" alt="">`).join('')}
          </div>
          <h1 class="hero-name${WORDMARK ? ' has-wordmark' : ''}">${WORDMARK
            ? `<img class="hero-wordmark" src="${SITE_ROOT + WORDMARK}" alt="${esc(S.name)}">`
            : esc(S.heroName)}</h1>
          <p class="hero-role">${esc(S.heroLine)}</p>
        </div>
        <figure class="hero-blob">
          <img src="${SITE_ROOT + AVATAR_2X}" alt="${esc(S.name)}" width="640" height="640">
        </figure>
        <a class="hero-blurb" href="mailto:${esc(S.email)}" data-tip="Email me — ${esc(S.email)}">${esc(S.helloNote)}</a>
      </div>
    </header>

    <section class="section">
      ${river('river-blue-long', 'board')}
      ${hanger()}
      <div class="board-wide" style="position:relative">
        <span class="board-callout">${esc(B.clickMe)}</span>
        <svg class="board-arrow" viewBox="0 0 90 70" fill="none" aria-hidden="true">
          <path d="M8 6 C 2 38, 26 60, 62 56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <path d="M48 44 l16 13 -19 8" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>
        ${board()}
      </div>
    </section>

    <section class="section wrap is-wide" id="experience">
      ${river('river-blue', 'skills-below')}
      <div class="work-split">
        <div>
          <div class="section-head" data-reveal>
            <p class="label">${esc(H.experienceLabel)}</p>
            <h2 class="t-med">${esc(H.experienceHeading)}</h2>
          </div>
          ${rolesWithJelly(portfolio.groups)}
        </div>
        <div class="work-split-rule">
          <header class="skills-head" data-reveal>
            <p class="label">${esc(H.skillsLabel)}</p>
            <h2 class="t-big">${esc(H.skillsHeading)}</h2>
          </header>
          ${skillFolders()}
        </div>
      </div>
    </section>

    ${workWall()}

    ${/* The "Case studies" list used to follow here. To bring it back: ${caseIndex()} */ ''}

    ${H.reels.length ? `<section class="section wrap is-wide">
      <div class="section-head" data-reveal><p class="label">${esc(H.reelsLabel)}</p></div>
      <div class="reel-pair">
        ${H.reels.map((r, i) => `<div class="reel-slot" id="${esc(r.id)}" data-reveal data-delay="${i + 1}">
            <h3 class="t-med reel-slot-title">${esc(r.label)}</h3>
            ${reelBlock(r.url, 'Play ' + r.label) || `<p class="t-reg muted reel-slot-empty">${esc(H.emptyReel)}</p>`}
          </div>`).join('')}
      </div>
    </section>` : ''}

    ${split({ tone: 'coral', fill: `
        <p class="label">${esc(H.connectLabel)}</p>
        <h2 class="t-big">${esc(H.connectHeading)}</h2>`,
      plain: `
        <h2 class="t-med">${esc(H.connectLine)}</h2>
        <div class="connect-row">
          ${S.youtube ? `<a class="connect-btn" href="${esc(S.youtube)}" target="_blank" rel="noreferrer noopener" aria-label="YouTube">${icon('youtube', 22)}</a>` : ''}
          ${S.linkedin ? `<a class="connect-btn" href="${esc(S.linkedin)}" target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">${icon('linkedin', 22)}</a>` : ''}
          ${S.linktree ? `<a class="connect-btn" href="${esc(S.linktree)}" target="_blank" rel="noreferrer noopener" aria-label="Linktree">${icon('linktree', 22)}</a>` : ''}
          <a class="connect-btn" href="mailto:${esc(S.email)}" aria-label="Email">${icon('mail', 22)}</a>
        </div>` })}

    <div class="wrap to-top-wrap">
      ${river('river-coral', 'end')}
      <button type="button" class="to-top" id="toTop" data-tip="Back to the top of the page">${icon('arrowUp', 18)} ${esc(H.backToTop)}</button>
    </div>
  </main>`;
}

function lanePage(lane) {
  const groups = portfolio.groupsForLane(lane.key);
  const hasProjects = lane.projects.length > 0;
  const related = groups.length ? `<section class="section" style="margin-bottom:0">
      <p class="label">${esc(SITE.labels.related)}</p>${accordion(groups)}</section>` : '';

  /* The page that lists case studies has its own, looser layout. */
  if (lane.showsCaseStudies) {
    return `
  <main id="main" class="page studio-page">
    ${lane.headerImage ? `
    <header class="studio-hero-head" style="--hdr:url('${esc(lane.headerImage)}');--hdr-phone:url('${esc(lane.headerImagePhone)}')">
      <div class="hdr-box">
        ${lane.headerWave ? `<img class="hdr-wave" src="${esc(lane.headerWave)}" alt="" aria-hidden="true">` : ''}
        <a class="back-link hdr-back" href="${pageHref('home')}" data-nav="home">${icon('arrowLeft', 16)} ${esc(SITE.labels.allWork)}</a>
        <h1 class="studio-page-title hdr-title" data-reveal>${esc(lane.label.replace(/\s*\/\s*/g, ' / '))}</h1>
        <p class="studio-tagline hdr-tagline" data-reveal data-delay="1">${esc(lane.tagline)}</p>
      </div>
      <nav class="hdr-cards" id="study-toc" aria-label="Case studies">${studioCards()}</nav>
    </header>` : `
    <header class="studio-lane-head">
      <div class="studio-deco" aria-hidden="true">${shape('ribbon-swirl', 'at-header')}${shape('teal-squiggle', 'at-header-right')}</div>
      <div class="wrap studio-lane-inner">
        <a class="back-link" href="${pageHref('home')}" data-nav="home">${icon('arrowLeft', 16)} ${esc(SITE.labels.allWork)}</a>
        <h1 class="studio-page-title fit-title" data-reveal>${breakable(lane.label.replace(/\s*\/\s*/g, ' / '))}</h1>
        <p class="studio-tagline" data-reveal data-delay="1">${esc(lane.tagline)}</p>
      </div>
    </header>`}
    ${laneStudies(lane)}
  </main>`;
  }

  return `
  <main id="main" class="page">${pageRivers('lane')}<div class="wrap">
    <a class="back-link" href="${pageHref('home')}" data-nav="home">${icon('arrowLeft', 16)} ${esc(SITE.labels.allWork)}</a>
    <header class="lane-head section">
      <span class="blob blob-ocean" data-parallax="0.22" style="width:300px;height:280px;top:-40px;right:-6%"></span>
      <h1 class="t-big fit-title" data-reveal>${breakable(lane.label)}</h1>
      <p class="t-med" data-reveal data-delay="1">${esc(lane.tagline)}</p>
      ${!hasProjects && lane.intro.length ? `<p class="t-reg lane-blurb" data-reveal data-delay="2">${esc(lane.intro.join(' '))}</p>` : ''}
    </header>
    ${hasProjects && lane.intro.length ? `<section class="section">${textBlock(lane.intro, 'content-intro')}</section>` : ''}
    ${jumpTiles(lane)}
    ${lane.projects.map(contentBlock).join('')}
    ${related}
  </div></main>`;
}

function navBar() {
  const S = SITE.site;
  return `<nav class="nav"><div class="nav-inner">
      <a class="nav-mark" href="${pageHref('home')}" data-nav="home">
        <img class="nav-avatar" src="${SITE_ROOT + AVATAR}" alt="" onerror="this.style.display='none'">
        ${esc(S.name)}</a>
      <div class="nav-links">
        ${portfolio.lanes.map((l) => `<a class="nav-link${state.view === l.key ? ' is-active' : ''}"
          href="${pageHref(l.key)}" data-tip="See my ${esc(l.label)} work"
          data-nav="${esc(l.key)}">${esc(l.label)}</a>`).join('')}
        ${S.linkedin ? `<a class="nav-icon" href="${esc(S.linkedin)}" target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">${icon('linkedin', 15)}</a>` : ''}
        ${S.linktree ? `<a class="nav-icon" href="${esc(S.linktree)}" target="_blank" rel="noreferrer noopener" aria-label="Linktree">${icon('linktree', 15)}</a>` : ''}
      </div>
      <button type="button" class="nav-toggle" id="navToggle"
        aria-expanded="${state.menu}" aria-controls="mobile-menu" aria-label="${state.menu ? 'Close menu' : 'Open menu'}">
        ${icon(state.menu ? 'x' : 'menu', 18)}</button>
    </div>
    <div class="nav-drawer${state.menu ? ' is-open' : ''}" id="mobile-menu">
      ${portfolio.lanes.map((l) => `<a class="nav-drawer-link${state.view === l.key ? ' is-active' : ''}"
        href="${pageHref(l.key)}" data-nav="${esc(l.key)}">${esc(l.label)}</a>`).join('')}
      <a class="nav-drawer-link" href="${pageHref('home')}" data-nav="home">Home</a>
      <div class="nav-drawer-icons">
        ${S.linkedin ? `<a class="connect-btn" href="${esc(S.linkedin)}" target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">${icon('linkedin', 16)}</a>` : ''}
        <a class="connect-btn" href="mailto:${esc(S.email)}" aria-label="Email">${icon('mail', 16)}</a>
      </div>
    </div></nav>`;
}

const footerBar = () => `<footer class="footer"><div class="wrap footer-inner">
    <span>${esc(SITE.site.footer)}</span>
    <div class="footer-links">
      <button type="button" class="fish-toggle" id="starToggle" data-tip="Turn the floating stars on or off">Stars: on</button>
    </div>
  </div></footer>`;

/* The swimming cursor's artwork. */
const fishCursorLayer = () => `<div class="fish-layer" id="fish"><svg class="fish-body" viewBox="-2 -2 42 28" fill="none">
    <path class="fish-tail" d="M26 12c2.7-3.1 6-5.6 9.4-6.8.8-.3 1.5.5 1.3 1.3-1.3 3.6-1.3 7.2 0 10.8.3.8-.5 1.6-1.3 1.3C32 17.4 28.7 14.9 26 12Z" fill="var(--accent)" opacity=".85"/>
    <path d="M27.5 12c0 5-6 8.7-12.8 8.7C7.9 20.7 1.4 17 1.4 12S7.9 3.3 14.7 3.3C21.5 3.3 27.5 7 27.5 12Z" fill="var(--accent)"/>
    <path class="fish-fin" d="M15.8 19.5c1.4 1.6 3.2 2.7 5 3.1.6.2 1.1-.5.8-1a11 11 0 0 1-1.2-3.8Z" fill="var(--accent)" opacity=".7"/>
    <circle cx="8.5" cy="10.1" r="1.8" fill="#000"/>
  </svg></div>`;
