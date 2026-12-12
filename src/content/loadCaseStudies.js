/**
 * ═══════════════════════════════════════════════════════════════════════════
 * CASE STUDY LOADER — turns `content/casestudy1/`, `casestudy2/` … into pages
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * You never need to edit this file. Drop a folder in, push, and the site
 * builds the page around whatever it finds.
 *
 * ── The folder shape ───────────────────────────────────────────────────────
 *
 *   content/
 *     casestudy1/
 *       info.txt                ← the title, client, role, year, summary
 *       cover.jpg               ← the image on the index card (optional)
 *
 *       01_The brief.txt        ← a section. The name after the number is its
 *       01_hero.jpg               heading; the file's text is its body.
 *       01_context.jpg            Images with the same number sit under it.
 *
 *       02_What I did.txt
 *       02_process-a.jpg
 *       02_process-b.jpg
 *
 *       05_Demo.txt           ← a section like any other
 *       05_video.txt          ← a YouTube/Vimeo link; the player sits here
 *       05_demo.mp4           ← or a video file, same effect
 *
 *       03_Outcome.txt
 *
 * ── info.txt ───────────────────────────────────────────────────────────────
 *
 *   One `key: value` per line. Everything is optional except `title`.
 *
 *       title: Game of Thrones Live Events
 *       client: WB Games Boston
 *       role: Product Management Co-op
 *       year: 2026
 *       summary: One sentence, shown on the index card.
 *       link: https://example.com/the-live-thing
 *
 * ── The rules ──────────────────────────────────────────────────────────────
 *
 *  • Sections sort by their leading number, as numbers — `10_` comes after
 *    `9_`, not before it.
 *  • A section with a .txt and no images is just text. Images and no .txt is
 *    just a gallery. Either works.
 *  • Underscores and hyphens in a heading become spaces, so `01_The-brief.txt`
 *    and `01_The brief.txt` both read "The brief".
 *  • A blank line in a .txt starts a new paragraph.
 *  • Delete a folder and the case study disappears. Nothing else to change.
 */

const texts = import.meta.glob('/content/casestudy*/**/*.txt', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const images = import.meta.glob('/content/casestudy*/**/*.{png,jpg,jpeg,webp,gif,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const videos = import.meta.glob('/content/casestudy*/**/*.{mp4,webm,mov,m4v}', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** `/content/casestudy2/01_Brief.txt` → `casestudy2` */
function folderOf(path) {
  const match = path.match(/\/content\/(casestudy[^/]*)\//i);
  return match ? match[1] : null;
}

/** `01_The-brief.txt` → { order: 1, name: 'The brief' } */
function parseName(file) {
  const base = file.replace(/\.[^.]+$/, '');
  const match = base.match(/^(\d+)[_\-.\s]+(.*)$/);
  if (!match) return { order: Number.POSITIVE_INFINITY, name: base.replace(/[_-]+/g, ' ').trim() };
  return { order: Number(match[1]), name: match[2].replace(/[_-]+/g, ' ').trim() };
}

/** Key/value lines from info.txt. Unknown keys are kept, so adding one is safe. */
function parseInfo(raw) {
  const out = {};
  for (const line of (raw ?? '').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z][\w -]*)\s*:\s*(.*)$/);
    if (match) out[match[1].trim().toLowerCase()] = match[2].trim();
  }
  return out;
}

/** Blank lines separate paragraphs. */
function toParagraphs(raw) {
  return (raw ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim().replace(/\s*\r?\n\s*/g, ' '))
    .filter(Boolean);
}

function build() {
  const folders = new Map();

  const ensure = (name) => {
    if (!folders.has(name)) {
      folders.set(name, { id: name, info: {}, cover: null, sections: new Map() });
    }
    return folders.get(name);
  };

  // Text first: info.txt, then numbered section files.
  for (const [path, raw] of Object.entries(texts)) {
    const folder = folderOf(path);
    if (!folder) continue;
    const study = ensure(folder);
    const file = path.split('/').pop();

    if (/^info\.txt$/i.test(file)) {
      study.info = parseInfo(raw);
      continue;
    }

    const { order, name } = parseName(file);
    const key = String(order);
    const section =
      study.sections.get(key) ?? { order, heading: name, body: [], images: [], video: null };

    // `NN_video.txt` is a link to a video, not prose. Lines starting with #
    // are comments, so the example file ships with instructions and no reel.
    if (/^video$/i.test(name)) {
      const link = (raw ?? '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line && !line.startsWith('#'));
      if (link) section.video = { kind: 'link', src: link };
      study.sections.set(key, section);
      continue;
    }

    section.heading = name || section.heading;
    section.body = toParagraphs(raw);
    study.sections.set(key, section);
  }

  // Then images: cover.* goes to the card, numbered ones join their section.
  for (const [path, url] of Object.entries(images)) {
    const folder = folderOf(path);
    if (!folder) continue;
    const study = ensure(folder);
    const file = path.split('/').pop();

    if (/^cover\./i.test(file)) {
      study.cover = { src: url, alt: '' };
      continue;
    }

    const { order, name } = parseName(file);
    const key = String(order);
    const section =
      study.sections.get(key) ?? { order, heading: '', body: [], images: [], video: null };
    section.images.push({ src: url, alt: name, order, file });
    study.sections.set(key, section);
  }

  // A video file beats a link for the same section: it needs no network and
  // no cookie banner.
  for (const [path, url] of Object.entries(videos)) {
    const folder = folderOf(path);
    if (!folder) continue;
    const study = ensure(folder);
    const file = path.split('/').pop();
    const { order } = parseName(file);
    const key = String(order);
    const section =
      study.sections.get(key) ?? { order, heading: '', body: [], images: [], video: null };
    section.video = { kind: 'file', src: url };
    study.sections.set(key, section);
  }

  return [...folders.values()]
    .map((study) => {
      const sections = [...study.sections.values()]
        .map((section) => ({
          ...section,
          images: section.images.sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true })),
        }))
        .filter((section) => section.body.length || section.images.length || section.video)
        .sort((a, b) => a.order - b.order);

      return {
        id: study.id,
        // Falls back to the folder name so a study without info.txt still works.
        title: study.info.title || study.id,
        client: study.info.client || '',
        role: study.info.role || '',
        year: study.info.year || '',
        summary: study.info.summary || '',
        link: study.info.link || '',
        tags: (study.info.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        cover: study.cover ?? sections.find((s) => s.images.length)?.images[0] ?? null,
        sections,
      };
    })
    .filter((study) => study.sections.length)
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

export const caseStudies = build();
