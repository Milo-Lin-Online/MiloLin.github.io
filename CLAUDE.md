# Milo Lin — Portfolio

Project context for Claude Code. Read this before making changes.

## What this is

A Vite + React portfolio site deployed to GitHub Pages at
`https://milo-lin-online.github.io/MiloLin.github.io/`.

Repo: `Milo-Lin-Online/MiloLin.github.io`

Milo is an animation and 3D art student, **not a developer**. The single most
important constraint on this project: **she should not have to edit code to
update the site.** Prefer solutions that move things into files and folders she
can edit directly over solutions that add code she'd have to maintain.

## Commands

```bash
npm install          # npm install, NOT npm ci — see "Gotchas"
npm run dev          # local dev server
npm run build        # production build → dist/
python3 tools/build_preview.py   # regenerate the standalone preview file
```

## Architecture

```
src/
  domain/            plain ES6 classes, zero React
    Entity.js          abstract base (constructing it directly throws)
    Project.js         Project → ArtProject | TechArtProject | ProductProject
    Experience.js      Experience → Coop | Internship | Research | Studio
                                  | ClientProject | Leadership | Volunteer
    Portfolio.js       Lane, ExperienceGroup, Portfolio root + factory
  services/          self-contained animation classes, no React
    FishCursor.js      the fish that follows the pointer
    SplashEffect.js    canvas water splash on click
  content/
    loadContent.js     turns the content/ folder into site structure
  data/
    portfolio.data.js  ← hand-written content (bio, experience, skills)
  components/
  pages/
  styles/index.css     all styling, design tokens at the top
```

### The OOP layer is load-bearing, not decoration

Subclasses answer for themselves via `kindLabel`, `contextLine`, and `metaLine`.
Components never branch on type. If you find yourself writing
`if (type === 'client')` in JSX, add a subclass instead.

`Portfolio.from(data, content)` is the factory: it reads the `type` field from
the data file and picks the constructor.

## Content system — the important part

`content/` drives the site. Milo drops folders in and the site rebuilds around
them via `import.meta.glob` (build-time, so changes need a rebuild).

```
content/
  REEL.mp4                    home demo reel        (optional)
  about.txt                   replaces About Me     (optional)
  REEL.txt                    OR a link to a reel   (optional)
  <Section Name>/
    REEL.mp4 / REEL.txt       section reel          (optional)
    description.txt           intro text            (optional)
    <Block Name>/
      description.txt
      01_image.png            zero-padded order prefix
      02_image.png
```

Reels resolve in priority order: `REEL.mp4` → `REEL.txt` link → `reelUrl` in
`portfolio.data.js`. All three go through `<ReelPlayer>`; `hasReel()` decides
whether the heading renders. `parseVideoLink()` in `loadContent.js` handles
YouTube (watch / youtu.be / embed / shorts / live), Vimeo, and bare IDs, and
returns null on anything it can't parse so a typo hides the reel rather than
rendering a broken box.

Rules, all enforced in `loadContent.js`:

- Missing file → that part doesn't render. No empty placeholders, ever.
- Order prefixes are zero-padded by convention (`01_`, `02_`) so Finder's text
  sort matches the site's numeric sort. Unpadded still parses.
- Order prefix must be digits **followed by a separator** (`01_Thing`). This is
  why `3D Art` isn't read as order number 3.
- Extensions are stripped from **files only**, never folders — otherwise the
  folder `Board.fun` loses its `.fun`.
- A section folder whose name matches an existing lane merges into it. A new
  name creates a new lane, which appears in the nav automatically.
- Galleries reshape by image count via `data-count` in CSS (1 / 2 / 3 / 4+).

Full user-facing guide: `ADDING-WORK.md` (mirrored at `content/README.md`).

**If you change the naming rules in `loadContent.js`, mirror them in
`scan_content()` inside `tools/build_preview.py`.** The two implementations are
intentionally parallel and will silently diverge otherwise.

## Design rules — these came from explicit feedback

**v2.0.0 replaced the dark theme entirely.** Hawaii ocean / pale sand /
driftwood, bright and airy.

- **Exactly three text sizes**: `--big`, `--med`, `--reg`. This is a hard rule.
  Hierarchy below those comes from weight, colour, letter-spacing and case —
  never a fourth size. The only exception is `.version-badge` (a build marker).
  Audit with: walk computed `fontSize` on leaf nodes; expect exactly three.
- **Palette**: `--sand` page, `--cream` panels, `--sticky` notes,
  `--driftwood` for ALL text, `--ocean`/`--deep` as the major accent, with
  `--coral` (#D9042B), `--mango`, `--apricot` and `--sunshine` as bold accents.
  As of v2.1.0 these are used at **full strength**, not as washes — decorative
  blobs sit at 0.9–1.0 opacity, folders are solid ocean/mango/coral, and
  headings are weight 800. "Bolder, stronger" was the explicit brief; don't
  quietly pale it back down.
- **Split sections** (`<Split>` / `.split`) are the main layout motif: half the
  width in an accent colour with white text, half cream with brown text.
  `reverse` flips which side the colour is on, so consecutive splits alternate.
  Below 860px they stack with the colour half on top. The split element spans
  the full page; readable width is capped by `.split-inner`, whose children are
  in normal flow and get their rhythm from `.split-inner > * + *`.
- **Shapes are large.** They're sized in `vw` and deliberately run off the page
  edges — colour fields, not decorative dots. Milo rejected the small version
  explicitly; don't shrink them back to a few hundred px.
- **Sticky notes are draggable** (`src/services/StickyDrag.js`) and still
  clickable. A press under 4px of movement is a click and navigates; anything
  more is a drag and the resulting click is swallowed once. Drag writes `--dx`
  and `--dy` custom properties and the stylesheet owns the transform, so drag,
  tilt and hover compose rather than overwrite. Bounds are measured once on
  press, so dragging never reads layout. Enabled only for `(pointer: fine)` —
  on touch a note covers too much screen and would trap page scroll.
- **Folders are built from parts**, not a coloured rectangle: `.folder-tab`
  (staggered left offset per folder, clip-path cut sides), `.folder-back`,
  `.folder-papers` (three sheets, always rendered — real images when they
  exist, blank paper otherwise), and `.folder-front` with a top-lit gradient.
  Hover tips the cover down and fans the sheets up. Sheet images come from
  `Lane.previewImages`, which prefers `content/` images over project media.
- **Editorial scale.** `--big` is deliberately enormous (up to 132px) against
  an unchanged `--reg`, and uppercase. Fashion portfolios run on extreme size
  contrast; that gap IS the design. Still only three sizes.
- **The bulletin board** (`src/components/BulletinBoard.jsx`) holds three kinds
  of pinned thing, all draggable: sticky notes on the left, a torn scrap of
  ruled paper on the right with the current roles, and one skill fish per
  category along the bottom. Layout is a 3-area grid (notes / paper / shoal).
- **Board positions persist** in `localStorage` under `milo-board-layout-v1`.
  Every draggable needs a stable `data-drag-id`. Saved positions are restored
  even where dragging is disabled (touch), so a layout arranged on desktop
  still reads correctly on a phone. All storage access is in try/catch —
  private browsing throws, and a portfolio that can't remember note positions
  should still work.
- **Skill fish**: one per category, coloured from `profile.skillColors` in the
  data file. Hovering rotates to the next skill in that category; clicking adds
  `.is-swimming`, removed on `animationend` so it can fire again.
- **The masthead overlaps the portrait and the name.** They sit side by side
  in normal flow, and ONLY `.masthead-name` carries a negative margin — that's
  what slides the M under the photo. An earlier version positioned the portrait
  absolutely at `top: 50%`, which centred it on the whole stack rather than the
  name, so it dropped onto the tagline. Keep the overlap on the name alone.
- **Drifting fish** around the masthead are static: `FishShape` takes `still`
  (no tail animation) and `flip` (faces the other way). Positions are in
  `MASTHEAD_FISH`; they're `pointer-events: none`, z-index 0, and hidden below
  860px where they'd land on stacked content.
- **The page is one long gradient** from `--sand` to `--sand-4` with a fine
  paper noise tiled over it. Both are `background-image` on body, BEHIND the
  text — an earlier version was an overlay on top, which muted the type. The
  noise is `background-attachment: fixed` so it never slides.
- **Sticky notes never resize.** The blurb shows beside the pointer via
  `CursorTip` (`data-tip` on any element). On touch there's no hover and so no
  tip, so the mobile block puts the blurb back inline.
- **Text guards are global**: `body * { min-width: 0 }` lets flex and grid
  children shrink below their content width, and `overflow-wrap: anywhere` on
  text elements stops long words running out of their box. These are why
  nothing overlaps; don't remove them to fix a one-off.
- **Fish spots use pixel offsets from the top and bottom edges**, not
  percentages. Percentages were measured against the board's full height, so on
  a tall board "top: 2%" landed well inside the content area and the labels sat
  on the notes. The board carries ~126px of padding top and bottom as a clear
  band: a fish with a two-line label is ~88px tall, and the offsets reach 34px,
  so the band has to clear 122px. Shrink the padding and the labels collide.
- **Which category goes in which spot** is `profile.fishOrder` in the data
  file; the first four entries are the top band. Motion + Video and
  Production + Ops are first by request.
- **Skill names are always visible** on the board, on a dark plate so they read
  against the cork wherever a fish is dragged, and they wrap at 104px.
- **The showcase piece is a polaroid** — thin even borders on three sides, a
  deep chin at the bottom, and the caption written on the chin rather than on a
  separate strip of paper. It sits inside the notes column, centred below them.
- **The feature piece** is a square photo print pinned mid-board, picked at
  random from `Portfolio.allImages` once per mount (so it changes on refresh,
  not on re-render), with a torn white paper caption under it reading
  `profile.featureCaption`.
- **Fish decorate the board edges** at percentage positions (`FISH_SPOTS`), in
  their category colour. Labels only appear on hover so the board stays
  decorative. The wrapper is `display: contents` on desktop so the fish
  position against `.board`; on mobile it becomes a real flex row.
- **The same fish appears beside each category heading** in the Skills
  section, in the same colour — `profile.skillColors` is the single source.
- **`window.__MILO_LAYOUT__()`** prints the current board arrangement as JSON.
  Dragged positions live in the visitor's own localStorage, so this is how a
  layout becomes the default everyone sees.
- **Tilt overhangs.** A 212px note rotated 6° has a bounding box ~22px wider
  than itself. Combining tilt with a negative margin put neighbours over each
  other's titles; the notes now use a real 18px column gap and get their
  messiness from tilt and vertical offsets alone. Re-check with the
  "covered titles" measurement after changing tilts.
- **Note width is load-bearing.** At 250px the notes were 31px too wide for the
  board's left column and stacked one per row, leaving the board half empty.
  They're sized so two fit across; if you change the column ratio, re-check.
- **The scrap's torn edge eats its own box** — `clip-path` starts cutting at 96%
  height, so it needs deep bottom padding or the credits line gets sliced.
- **The question section is a cork bulletin board.** Noise-based cork (SVG
  turbulence multiplied over warm brown — an earlier dot-gradient version read
  as polka dots because the dots repeated on a visible grid), a wooden frame,
  and an inset shadow. Notes carry coloured pushpins drawn with nested
  gradients, and overlap by 10px against 28px of padding, so they lap over each
  other's margins but never over each other's words. Keep that ratio: at -22px
  the titles were clipped by neighbouring notes.
- **Note scatter is a fixed table** (`NOTE_SCATTER`), not `Math.random`, so the
  board looks identical on every render. The offsets feed both `--dx/--dy` and
  `data-dx/data-dy`, so StickyDrag picks a note up from where it actually sits.
- **Water waves** (`src/components/Waves.jsx`) are painted brush strokes, not
  squiggly lines: each is a closed path whose top and bottom edges MEET at both
  ends, which is what tapers them to a point, and swell in the middle. Three
  genuinely different gestures (`variant` 1–3) so repeats don't look stamped.
  The gesture table is the single source of truth and is copied into the
  preview generator at build time — edit it in the component, not in both.
- **SideLock** places large tapered colour forms in the page margins. These
  carry the teal/orange/red through long cream stretches; blobs in the middle
  of the page were read as too small and too uniform.
- **Water waves** divide sections. Three nested
  ribbons with wavy top AND bottom edges, so the band floats on the page
  instead of being a filled block with a wavy lid — the first version had a
  solid base and only worked fused to a colour block. Inline SVG with
  `preserveAspectRatio="none"`, placed OUTSIDE `.wrap` so it spans the page.
  `tone="warm"` gives the sand-coloured set.
- **Mobile is held to a strict standard.** Audited at 390px for: horizontal
  overflow (none), tap targets below 44px (none), text below 15px (none), and
  elements wider than the viewport (none). Re-run that audit after layout
  changes. Everything is one column, notes straighten and open their blurbs,
  the note curl is hidden (it clipped text at that width), drag is off, blobs
  drop to 0.55 opacity, and `@media (hover: none)` supplies `:active` press
  states since there's no hover to rely on.
- **A paper grain** sits over the whole page: `body::after`, SVG turbulence as
  a data URI, `mix-blend-mode: multiply`, no network request.
- **Sticky notes** are styled as physical paper: an off-axis gradient, an
  adhesive strip (`::before`), a curling corner (`::after`) that peels further
  on hover, and three layered shadows (contact, lift, inset curvature). Hover
  tips them toward the viewer with `perspective() rotateX()`.
- **The note wording is verbatim Milo's**, including her casing. Don't tidy it.
  The handwriting is `--hand` (Caveat); weights are imported in `index.html`.
- **Colour bands** (`.band.band-ocean` etc.) still exist but are mostly
  superseded by splits paint full-width stripes so the
  page reads as blocks rather than one cream field. A band element spans the
  page and holds a `.wrap` inside — never give a band a max-width, and never
  fake full-bleed with a `100vw` pseudo-element: that overflows by the
  scrollbar width and puts a horizontal scrollbar on every page.
- **`html` and `body` use `overflow-x: clip`** (with `hidden` as fallback),
  because blobs deliberately hang off section edges. `clip` doesn't make the
  root a scroll container, so fixed/sticky keep working.
- **Decorative blobs paint above static siblings** unless content is given an
  explicit layer. The `position: relative; z-index: 1` block near the top of
  the shapes section is what keeps blobs behind the folders and cards.
- **Generous space.** `--s1` … `--s7`; `--s7` separates major sections.
  "Airy, light and trustworthy" is the brief.
- **Soft paper shadows are fine now** — they make the sticky notes and cards
  read as physical. Glows are still out: no `filter`, no radial gradients.
- **Organic shapes** come from lopsided `border-radius`, not SVG paths, so they
  stretch with their content. See `.blob`, `.cloud`, `.avatar`.
- **Montserrat** for everything, via `--display` in `index.css`. Weights
  400/500/600/700/800 are imported in `index.html` — if you use a weight that
  isn't in that list the browser fakes it and it looks wrong.
- Home page order: masthead → "what are YOU most interested in?" sticky notes
  → demo reel → about (on a cloud) → professional experience → portfolio
  folders → skills → connect.
- **Experience rows alternate** left/right (`.acc-item.is-right`) on desktop
  and straighten out below 720px, where alternation just looks inconsistent.
- **Sticky notes** are driven by `profile.stickyNotes` in the data file. Blue
  text on cream-yellow; the blurb collapses via `grid-template-rows` so a note
  is only as tall as what's visible, and genuinely grows on hover.
- **Folder tabs** are the sideways-filed-folder motif, but they're just three
  buttons — nobody is forced to browse that way, and the nav is always present.

Sections she removed and does not want back: "What I do", "How I work",
"What I'm into".

## Gotchas

**`npm ci` fails.** The committed `package-lock.json` predates a dependency
cleanup and still lists `tailwindcss`, `lucide-react`, and `eslint`. The CI
workflow uses `npm install` deliberately. Either keep it that way or regenerate
the lockfile.

**Two files should be deleted from the repo** if still present:
`tailwind.config.js` and `eslint.config.js`. Both are orphaned — neither
dependency exists any more.

**`index.html` can't be opened directly.** It's a Vite build source. It ships
with a fallback notice inside `#root` explaining this, which React overwrites on
mount. Don't remove it.

**Fish glyph geometry.** `FishGlyph` in `primitives.jsx` is drawn for a 38×24
viewBox. The `transform-origin` values for `.fish-tail` and `.fish-fin` in
`index.css` depend on it. Change one, change the other.

**Bullet list items.** `.bullets li` used to be a grid container, which put every
inline `<strong>` in its own grid cell and broke bolded stats across lines. The
marker is now a positioned pseudo-element. Don't convert it back to grid.

**Scroll effects** live in `src/services/ScrollEffects.js`. `ScrollReveal`
uses IntersectionObserver (no scroll listener, unobserves after revealing).
`Parallax` measures geometry once on attach and resize, never during scroll, so
scrolling never forces layout. Mark elements with `data-reveal` (+ optional
`data-delay="1"`–`"4"`) and `data-parallax="0.25"`.

**Experience sorting** is by `latestISO`: `recentISO` if set, else `9999-99`
for a current role, else `startISO`. A role with several stints sets
`recentISO` to the start of the most recent one — see HuM0N Lab.

**Deployment is via GitHub Actions**, `.github/workflows/deploy.yml`, on every
push to `main`. Pages must be set to Source = "GitHub Actions" in repo settings.
See `DEPLOY.md`.

## replaceables/ — the no-code brand layer

`src/content/loadBrand.js` reads `replaceables/` at build time and emits one
stylesheet, injected after `index.css` in `App.jsx` so it wins.

| folder | what it does |
|---|---|
| `Background/` | one image → the whole-page background, replaces the painted SVG |
| `Hero/` | one gif/video/image → plays behind the name, with a 50% screen |
| `Brand/colors.txt` | `name: hex` → CSS custom properties via `COLOUR_VARS` |
| `Brand/Header/` | font files → every heading |
| `Brand/Body/` | font files → everything else |

- **Every part is optional.** Empty folder → built-in default. Never add a
  code path that assumes a file is present.
- **Font weight is read from the filename** (`-Bold` → 700). The `WEIGHTS`
  table is matched longest-first so "extrabold" isn't read as "bold".
- **Montserrat stays behind the dropped font** in the stack, so a file that
  fails to load falls back to the original look, not to Times.
- `colors.txt` uses friendly names, never CSS variable names. `COLOUR_VARS` is
  the map. Add a name there, not in the text file's format.
- **Mirror any change in `scan_brand()` in `build_preview.py`.** It inlines
  fonts as base64 and passes GIFs through untouched — re-encoding a GIF
  through Pillow freezes it on frame one.

## v6.0 — white page, live-text hero

- **The page is plain white.** The page-length gradient and the paper grain are
  gone; the painted backdrop SVG is hidden (`.backdrop svg { display: none }`)
  and only paints if an image is dropped into `replaceables/Background/`.
- **Text is dark teal** `#10474F`, set from `replaceables/Brand/colors.txt` —
  NOT from `index.css`. The brand sheet is injected after the stylesheet, so
  `colors.txt` always wins. Change colours there, not in the CSS.
- **The hero name is live text**, not the wordmark image: `clamp(56px, 11vw,
  150px)`, so it scales to any screen, stays selectable and carries the `h1`
  on its own. The drawn wordmark is still built and still used when footage is
  dropped into `replaceables/Hero/`.
- **The hero is a 2x2 grid** with named areas (`blurb blurb / name photo`).
  The handwritten note had been absolutely positioned and landed on the photo;
  giving it its own row means the two cannot collide at any width.
- **The photo sits in the `.blob` border-radius**, the same lopsided shape the
  section headings use, so they read as one language.

## The hero

`src/components/Hero.jsx`. **Full-bleed**: the media starts at y=0 and runs up
behind the fixed nav, so the opening shot is footage rather than a strip of
page above it. `.page:has(.hero.is-lit)` drops the page's 112px top padding and
the hero carries the nav clearance itself; there's an `@supports not
selector(:has(*))` fallback that pulls the hero up by the same amount.

The nav floats transparently while the hero is under it and fades back to solid
once you scroll past. The switch is `body.hero-at-top`, set from an
IntersectionObserver in `Hero.jsx` — not a scroll listener, so scrolling costs
nothing. The same observer is mirrored as `mountHeroNav()` in the preview.

With footage present it adds `.is-lit`, which
switches to `wordmark-white.webp` and turns on the aura — three stacked
drop-shadows at increasing blur and decreasing opacity, which reads as a glow
that fades out rather than a hard shadow. Without footage it falls back to the
dark wordmark on cream automatically.

`muted` and `playsInline` on the video are not optional: browsers refuse to
autoplay without them and it silently sits on frame one.

Build the white wordmark with:

    python3 tools/make_wordmark.py drawing.png --white public/media/wordmark-white

## Cursor tips are the explanation layer

Anything a visitor can act on carries a `data-tip`, and `CursorTip` shows it
beside the pointer. Add one whenever you add an interactive element — the page
has no other affordance telling people that notes drag, fish rotate, or the
polaroid reshuffles. `[data-tip] { cursor: pointer }` is the visual cue.

Tips live next to the markup they describe: the board's in `BulletinBoard.jsx`
(with tear-off wording in `TAB_TIPS`), rows in `ExperienceAccordion.jsx`, nav
in `Chrome.jsx`, the rest in `HomePage.jsx`.

**Sticky notes are flat** — one solid `--sticky` fill, no gradients and no
inset shading. The cast shadow is what keeps them reading as pinned paper.

## v3.3 notes

- **`.page > *` sets `position: relative; z-index: 1`** so content sits over the
  painted `.backdrop`. That rule is the same specificity as `.backdrop`'s own
  `position: absolute` and comes later, so the backdrop needs the more specific
  `.page > .backdrop` re-assertion. Without it the backdrop drops into normal
  flow and pushes the page 4,800px down.
- **`.board-wide` sizes in `%`, never `vw`** — vw includes the scrollbar and
  pushed the board off the right edge.
- **`.board-notes` is an explicit 2-column grid.** Left to flex wrapping the
  notes came out one per row and made that column 941px tall.
- **Mobile resets must come after the desktop rule they undo.** The masthead's
  negative margin was appended after the `max-width: 860px` reset and so won
  at phone width, hanging the name off the left edge.
- **Headings and labels use `overflow-wrap: normal`**; only body text gets
  `anywhere`. Otherwise "Videography" and "SKILLS" break mid-word.
- **Photo cutout**: `profile.photoCutout` points at
  `public/media/profile-cutout.png` and falls back to the full photo via an
  `onError` handler. True background removal is not possible in this
  environment — supply the transparent PNG.

## Experience bullets are verbatim

As of v3.0.0 every bullet in `experienceGroups` is **copied exactly** from
Milo's master bullet list (473 bullets across three resume PDFs). Four per role
where four distinct options exist; fewer where the list only offers variants of
the same sentence.

- **Don't reword them.** Typos and phrasing are hers; "Qualiysis", "Retargetting"
  and the trailing period on the Animation Club outreach line are in the source.
- **No `**bold**` markup on them**, because that would alter the strings. The
  stat highlighting is therefore off for these bullets. Adding it back means
  accepting a diff from the source.
- Bullets use **double quotes** in the data file; several contain apostrophes
  ("stakeholders'", "PA's", "branch's").
- **No bullet repeats across roles**, including near-duplicates. Check with a
  prefix comparison before adding more.
- Roles with fewer than four: Deeplight Games (1), Sandbox (1), William Stout
  (3), HuM0N Lab (3), Immersive Media Lab (3), Scout (3). The list has no more
  unique material for these.
- **Robotics Lab Tech is not in the master list** and keeps its older wording.
  It's flagged inline in the data file.

## Content conventions

- `**bold**` in `portfolio.data.js` bullets renders as a highlighted stat. Used
  for real numbers only.
- Roles with no confirmed dates use `start: ''`, which hides the date line rather
  than showing a guess. Search `NEEDS DATES`.
- Company logos live in `public/logos/` with exact filenames listed in
  `public/logos/README.md`. Missing file falls back to a monogram.

## Outstanding

1. **Pages source setting** — must be switched to "GitHub Actions" or nothing
   deploys. Highest priority; the live site is currently a stale build.
2. **Four roles need dates** (search `NEEDS DATES` in `portfolio.data.js`).
3. **Company logos** — 15 files, none supplied yet.
4. **Reels** — no video files exist yet; every reel section is hidden.
5. **Project images** — most project cards render a typographic plate.
6. **`milo-portfolio-preview.html` and `OPEN-THIS-preview.html`** are generated
   duplicates committed to the repo. Consider gitignoring them once local dev is
   working, since they're only there so the site can be viewed without a build.

## Verification

There are no automated tests. Before claiming something works, actually run it:
`npm run dev` and check the page, or `npm run build` and confirm it compiles.
Past sessions could only lint and statically analyse, which let real rendering
bugs through — the bolded-stat grid bug and the clipped fish glyph both survived
type-checking and were only caught by looking at a rendered page.
