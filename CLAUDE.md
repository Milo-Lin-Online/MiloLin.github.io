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
python3 build.py     # the only command. Reads src/, content/ and
                     # replaceables/ and writes one index.html.
```

There is no npm, no package.json, no node_modules, no dev server and no dist/.
`index.html` is ~1.2 MB with every image, style and script inlined; it opens by
double-click from `file://` and is the same file GitHub Pages serves. If you
find yourself reaching for a bundler, stop — she is not a developer and the
whole point is that she never runs a toolchain.

Fonts are the one external request: Montserrat and Caveat come from Google
Fonts over the network, so offline the page falls back to system fonts. To make
it fully self-contained, drop the font files into `replaceables/Brand/Header/`
and `Body/` — that system already inlines them.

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

`content/` drives the site. Milo drops folders in and `scan_content()` in
`build.py` walks them on each build. (It used to be Vite's `import.meta.glob`,
which is a bundler invention with no browser equivalent — one of the three
reasons the old file needed a dev server.)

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

**Leftovers from the React era** should be deleted from the repo if still
present: `package.json`, `package-lock.json`, `vite.config.js`,
`tailwind.config.js`, `eslint.config.js`, `src/*.jsx`, `node_modules/` and the
`.github/workflows` build job. Nothing in the current build reads any of them.

**New CSS rules must not be appended blindly.** The stylesheet is append-only
by habit, and an unqualified rule added after a `@media` block beats it at
every width. This broke mobile three separate times. Put new desktop rules
*before* the mobile block, or re-state the mobile override after them.

**A later block that doesn't reset a property inherits it.** The v6.1 case
study block set `max-width` on `.case-copy` but not `margin-inline`, so the
old block's `margin-inline: auto` survived and every section without a picture
sat indented. Same for `.case-section`'s old `margin-bottom`. When replacing a
component's styling, reset every property the old block set.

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

## v6.1 — case studies read from their folders

**The bug this fixed:** the case studies had been baked into `build.py` as a
hard-coded `const caseStudies = [...]` blob. Editing `content/casestudy1/` did
nothing at all, which defeats the entire premise of the project. They are now
read by `scan_case_studies()` and injected via the `{CASE_STUDIES_JSON}`
placeholder, the same build-time text swap the `${BRAND_*}` tokens use.

If a case study ever stops updating, check that first: look for a literal array
in `build.py` rather than the placeholder.

### The folder format

```
content/casestudy1/
  info.txt                    title, client, role, year, summary, tags, link
  cover.png                   optional, spans the top under the title
  01_Audience.txt             section 1, heading "Audience"
  02_What and why.txt         section 2
  02_screenshot.png           picture beside section 2
  05_video.txt                a YouTube/Vimeo link for section 5
  05_demo.mp4                 or a video file, which wins over the link
  HOW-TO-EDIT-THIS.txt        ignored — see below
```

Rules worth knowing:

- **Only numbered files become sections.** `parse_name()` returns `None` for an
  unnumbered file and the scanner skips it. This exists because
  `HOW-TO-EDIT-THIS.txt` otherwise became a 302-word section at the bottom of
  every case study page. Don't "fix" `parse_name` to accept unnumbered files.
- The number sets order; the words after it become the heading. A `.txt` and an
  image sharing a number land in the same section, and the `.txt` wins the
  heading regardless of sort order.
- Blank lines split a `.txt` into paragraphs.
- `info.txt` is `key: value` per line. The first tag becomes the kicker label.
- Lines starting with `#` in a video `.txt` are comments, so the shipped
  template renders no player until a real link is pasted in.
- Images inline at 1200px wide; the cover at 1400px.

### The layout

`.case-section` is a grid. `.has-art` (added when a section has any picture or
video) makes it two columns — `.case-copy` left at a 62ch measure, `.case-art`
right and `position: sticky`. Sections with no art stay one column at the same
left edge, which is what "make it look neater" meant. Below 860px it collapses
to one column and the art un-stickies, because sticky inside a stacked column
pins a picture over the next section.

Measures live on `.case-title` (740px) and `.case-standfirst` (620px), not on
`.case-head`. A `ch` cap there measures in the *body* font and squeezed the
standfirst into a narrow stack while the title had room to spare.

## v6.1 — the starfield sits behind the page

`.starfield` is `position: fixed` while content scrolls, so a star parked in a
"safe" margin still drifts across the reading column and the nav bar as the
page moves. Measured hits included the wordmark, a nav link and a body
paragraph. Fixed by stacking rather than by moving stars around:

```css
.starfield { z-index: 1; }   /* was 9995 — above everything, including nav */
.page      { position: relative; z-index: 2; }
```

The nav stays at `z-index: 100`. The three top-edge stars were also moved from
`top: 3%` down to `top: ~13%`, because the nav bar is 72px tall and is only 90%
opaque — anything behind it showed through as a smudge.

## v6.2 — whiteboard, uniform notes, fish magnets

### The board is a whiteboard

`.board` lost the cork: SVG noise over warm brown and the stained-wood border
are replaced by a cool near-white gradient and an aluminium frame. Two things
depended on the brown and had to move with it:

- `.sticky::after`, the curled corner, paints the surface *behind* the note.
  It was `#b07a44`, so every post-it kept a brown triangle.
- `.board-fish-label` had cream text on a dark plate "so it stays readable
  against the cork". On white that is a heavy black lozenge, so it is now dark
  text on a soft white pill.

If the surface is ever changed again, grep the board block for brown values
before assuming it is one rule.

### All post-its are the same square

`aspect-ratio: 1` was already set and was **not** enough. It is only a
suggestion: a flex column whose content is taller than the box pushes the box
taller, which is why the Videography note rendered 233px against its
neighbours' 168px. The fix is a hard `width`/`height` plus `overflow: hidden`,
and `fitStickyText()` in `build.py`, which steps the title's font size down
until `scrollHeight` fits `clientHeight`. It runs at the end of `render()` and
on resize, so notes Milo adds later fit too. The floor is 56% of the base size.

**This is unqualified CSS appended at the end of the stylesheet**, so it beats
the 860px and 720px blocks that come before it. Both are re-stated after it.
Below 720px the notes stop being square on purpose: there is no hover on touch,
so the blurb goes inline and the note has to grow to its text.

### Pins are fish magnets

`.sticky::before`, `.feature-pin` and `.takeone-pin` were round domes. They now
use `mask-image` with the fish silhouette (the same two paths as `fishShape()`
in `build.py`), so one shape takes each note's colour from the gradient painted
behind it. Notes:

- `filter: drop-shadow()` not `box-shadow` — box-shadow draws the element's
  rectangle, ignoring the mask.
- The eye is two stacked radial-gradients in the same `background`; the mask
  clips them to the body. Without it the magnets read as coloured blobs.
- The box is 38×21, matching the fish's own 54:30 ratio. A square squashes it.
- `.sticky:first-child::before` is offset right, because the "Click me"
  callout sits over that note's top centre.

## v6.3 — logos, resume order, marker board

### Logos were never wired up

`asset('logos/x.png')` resolved through the `images` map in `build.py`, and no
logo was ever in it, so every call returned `''` and all 20 rows fell through
to the lettered monogram no matter what sat in `public/logos/`. `scan_logos()`
now walks that folder, so a correctly named file just appears.

It also flood-fills page-white to transparent from the **edges inward**
(`strip_white_bg`). A global white-to-alpha pass would punch holes in white
letterforms inside a mark, such as the WB shield's lettering.

A row that has an image gets a white chip instead of the teal blob
(`.avatar:has(img)`), because most brand marks are dark blue or black and turn
to mud on teal.

### Role order is authored, not sorted

`ExperienceGroup.get items()` ran `.sort(Experience.compare)`, which silently
threw away the order in `portfolio.data.js`. Milo arranges her roles the way
her resume reads — Warner Bros, Reinvent, DraftKings, contract, Schell,
Goodwin, then the Northeastern roles — which is **not** reverse-chronological.
The sort is gone and the heading changed from "Most recent first" to "In
resume order". To change the page order, reorder the data file.

Two groups now: `professional` and `independent` (Generate, Sandbox, Scout,
Deeplight, Lyko, Knack, NUVR, Animation Club, SIGGRAPH).

### The board is a whiteboard, properly

- **Notes are magnets, not post-its.** Rounded tile, no corner curl, tight
  contact shadow, and each one tinted to its own fish colour — five identical
  pale-yellow squares read as a sticky pad however they are shaded.
- **Hover draws a marker border on** instead of moving the note. The lift,
  scale and rotate are all cancelled; an inline SVG with `pathLength="100"`
  animates `stroke-dashoffset` 100 → 0, so the dash maths needs no knowledge
  of the real geometry. Erase is quicker than draw, by design.
- **The "currently" block is marker on the board**, not taped paper: no sheet,
  rules, red margin, tape or torn edge, and each role sits in a hand-drawn box.
  `vector-effect: non-scaling-stroke` matters on those boxes because
  `preserveAspectRatio="none"` would otherwise fatten the sides.
- **The rope** was two straight lines spanning the full viewport, so its ends
  landed exactly on the board's outer corners. `.hanger` now matches
  `.board-wide`'s box at every width, and the path sags and tucks its ends
  behind the top frame.
- **Contrast moved with the surface.** `.scrap-role` in `--ocean` was fine on
  cream and reads 3.87:1 on white; it is two steps darker now. Re-run the board
  contrast audit after any surface change.

### v6.4 — a URL for every page, and word magnets

### Routing without a server

GitHub Pages serves files, not routes, so `/product` has to resolve to
something on disk. The build writes two kinds of thing:

- `404.html`, a copy of the page. Pages serves it for any path it has no file
  for, and the router reads the path and shows the right view. This is what
  makes all 45 routes work, jobs and projects included.
- `<slug>/index.html` for the five pages worth sharing (3 lanes, 2 case
  studies). These return 200 and, more importantly, carry baked `<title>` and
  `og:` tags. **A link crawler does not run the JS**, so without these every
  shared link would preview as the home page. They are ~1.3 MB each, which is
  why only five exist rather than all 45.

**The base path is worked out at runtime**, not configured. `readLocation()`
takes the path, and if the last segment is a slug it recognises, everything in
front of it is the base. One build therefore serves correctly from
`/MiloLin.github.io/` and from the custom domain at `/`. Opened from
`file://`, `routingLive` is false, nothing touches the URL and navigation
behaves as it always did.

Slugs: lanes use `LANE_SLUGS` (`motion` → `motiongraphics`), case studies use
their title, jobs and projects use their ids, and the table is first-come so a
lane always wins a name over a job.

A job or project is a route too — `work:<id>` and `project:<id>` — so opening
an accordion row or a project modal pushes a URL that can be shared back.

### The board's three word magnets

`stickyNotes` is down to three: Product Case Studies, Marketing Media, CGI and
Game Art. Each title renders through `letterMagnets()` as one plastic tile per
character.

- Letters are grouped into `.mag-word` spans with `flex-wrap: nowrap`.
  Without that, free-wrapping letters split "Product" into "Produc / t".
- Colours and angles come from a counter seeded by the note index, so they are
  stable across re-renders rather than jumping about.
- **The bright palette failed contrast badly** — white letters measured
  1.67–3.57:1. Each gradient now starts from a tone that already clears 4.5:1
  against white. Yellow cannot carry white text at any usable darkness, so
  that one tile takes dark letters instead.

### Nothing on the board lifts

Every draggable piece is pinned to its resting transform on hover, and the
shadows are frozen too — a growing shadow is the same lift by another name.
The only hover feedback is `drawOutline()`, a marker box that draws itself on.

Two traps found doing it:

- **`vector-effect: non-scaling-stroke` breaks `pathLength`.** The browser then
  measures the dash pattern in screen units rather than the normalised length,
  so `stroke-dasharray: 100` no longer matched and part of the box stayed drawn
  at rest. It is fine on `.scrap-box`, which has no dash animation.
- **A round `stroke-linecap` paints a dot at zero dash length**, leaving specks
  on the board at rest. Butt caps end cleanly.
- The take-one rests at `-1deg` from a rule of its own, not from `--tilt`, so
  a shared `rotate(var(--tilt, 0deg))` quietly straightened it.

The outline sits at `inset: -14px` — drawn clear of the artwork, not along its
edge.

## The hero blurb is a mailto link

It had `pointer-events: none` from its decorative days, so it was not clickable
at all. It is an `<a>` to her address now, `inline-block` so the hit area hugs
the words, coral on hover and sunshine when the hero is lit.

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

1. **Pages source setting** — should now be "Deploy from a branch", not
   "GitHub Actions". The build is a plain static `index.html` with no CI step,
   so the old Actions workflow is dead weight. Verify before assuming the live
   site is current.
2. **Four roles need dates** (search `NEEDS DATES` in `portfolio.data.js`).
3. **Company logos** — 15 files, none supplied yet.
4. **Reels** — no video files exist yet; every reel section is hidden.
5. **Project images** — most project cards render a typographic plate.
6. **Case study placeholders** — `content/casestudy1/` ships two labelled
   `*_PLACEHOLDER-replace-me.png` files so the two-column layout is visible and
   self-explaining. They go when she drops in real screenshots.
7. **The lowercase `o` in the drawn wordmark is a reconstruction**, not her
   hand — her source screenshot had a photo pasted over it. A clean export of
   the drawing would let the real `o` be swapped in.
8. **Hero footage** — `replaceables/Hero/` holds a labelled placeholder GIF.
   The real clip goes there, any name, and the 50% screen is applied for her.

## Verification

There are no automated tests. Before claiming something works, actually run it:
run `python3 build.py`, then open `index.html` in a real browser and look at it.

Playwright is installed globally and is the only real test mechanism:

```bash
node /tmp/reg.mjs    # cross-width regression, 1600/1360/1024/860/390
```

The checks worth keeping: no horizontal scroll, no tap target under 44px,
nothing wider than the viewport, nothing escaping the bulletin board (the
take-one's tear tabs hanging ~28px below the frame is intentional), body
background pure white, no console errors, and geometric overlap tests for the
starfield against nav links and body text.

Two traps in verification itself:

- **Full-page screenshots smear fixed layers.** The starfield is
  `position: fixed`; in a `fullPage` capture its stars appear scattered down
  the whole page. Measure overlaps in a real viewport, not from the image.
- **Caveat does not load in a sandbox** (fonts.gstatic.com is usually
  blocked), so the handwritten bits render in a fallback that is wider than
  the real thing. Montserrat is normally present, so body and heading layout
  measurements are trustworthy; handwriting widths are not.

Past sessions could only lint and statically analyse, which let real rendering
bugs through — the bolded-stat grid bug and the clipped fish glyph both survived
type-checking and were only caught by looking at a rendered page.
