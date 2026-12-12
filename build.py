#!/usr/bin/env python3
"""
Builds the website.

    python3 build.py

Reads the stylesheet, the domain classes, the content folders and
replaceables/, and writes ONE file: index.html.

That file is the whole site. It runs from a double-click — no server, no npm,
no node_modules — and the same file is what GitHub Pages serves. Images live
beside it in public/ as ordinary files.

Run this after changing anything in content/, replaceables/, src/data/ or
src/styles/. That is the only command this project has.
"""

import base64
import io
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"


def read(rel):
    return (SRC / rel).read_text()


# ── 1. Stylesheet, verbatim ──────────────────────────────────────────────────
css = read("styles/index.css")


# ── 2. Domain classes, in dependency order, with modules stripped ────────────
def to_script(source):
    source = re.sub(r"^\s*import .*?;\s*$", "", source, flags=re.M | re.S)
    source = re.sub(r"^export default .*?;\s*$", "", source, flags=re.M)
    source = re.sub(r"^export ", "", source, flags=re.M)
    return source


domain = "\n".join(
    to_script(read(f))
    for f in ("domain/Entity.js", "domain/Project.js", "domain/Experience.js", "domain/Portfolio.js")
)
fish = to_script(read("services/FishCursor.js"))
splash = to_script(read("services/SplashEffect.js"))
scroll = to_script(read("services/ScrollEffects.js"))
stickydrag = to_script(read("services/StickyDrag.js"))
cursortip = to_script(read("services/CursorTip.js"))
version = to_script(read("version.js"))


# ── 3. Images, downscaled and inlined as data URIs ───────────────────────────
def data_uri(path, width, alpha=False, quality=78):
    """Inline an image as a data URI.

    `alpha=True` keeps transparency — the cut-out portrait has none to spare,
    and converting it to RGB flattened it onto black.
    """
    from PIL import Image

    im = Image.open(ROOT / "public" / path)
    im = im.convert("RGBA" if alpha else "RGB")
    w, h = im.size
    if w > width:
        im = im.resize((width, round(h * width / w)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


images = {
    "media/profile.webp": data_uri("media/profile.webp", 460),
    "media/profile@2x.webp": data_uri("media/profile.webp", 460),
    # The portrait is the one image people look AT, so the preview carries it
    # at close to shipping quality. At 560/q78 it visibly lost saturation and
    # read as if it had been edited.
    "media/wordmark.webp": data_uri("media/wordmark.webp", 1400, alpha=True, quality=90),
    "media/wordmark-white.webp": data_uri("media/wordmark-white.webp", 1400, alpha=True, quality=90),
    "media/wordmark-white@2x.webp": data_uri("media/wordmark-white.webp", 1400, alpha=True, quality=90),
    "media/avatar.webp": data_uri("media/avatar.webp", 160),
    "media/avatar@2x.webp": data_uri("media/avatar.webp", 660, quality=88),
    "media/wordmark@2x.webp": data_uri("media/wordmark.webp", 1400, alpha=True, quality=90),
    "media/profile-cutout.webp": data_uri("media/profile-cutout.webp", 820, alpha=True, quality=92),
    "media/profile-cutout@2x.webp": data_uri("media/profile-cutout.webp", 820, alpha=True, quality=92),
    "media/boardfun-blockout.webp": data_uri("media/boardfun-blockout.webp", 900),
    "media/boardfun-sculpt.webp": data_uri("media/boardfun-sculpt.webp", 330),
}

# ── 4. Content file, with asset() pointed at the inlined images ──────────────
data = read("data/portfolio.data.js")
data = re.sub(r"^const asset = .*?;\s*$", "const asset = (p) => IMAGES[p] || '';", data, flags=re.M)
data = to_script(data)

image_map = "const IMAGES = {\n" + "".join(
    f"  {k!r}: {v!r},\n".replace("'", '"', 2) for k, v in images.items()
) + "};\n"
# keep JS-safe quoting
image_map = "const IMAGES = {\n" + "".join(f'  "{k}": "{v}",\n' for k, v in images.items()) + "};\n"




# ── 5b. content/ folder, scanned the same way loadContent.js does ───────────
def scan_brand():
    """Mirrors src/content/loadBrand.js so the preview reflects replaceables/."""
    import json

    base = ROOT / "replaceables"
    out = {"background": None, "hero": None, "css": ""}
    if not base.is_dir():
        return out

    COLOUR_VARS = {
        "text": ["--driftwood"], "text-on-colour": ["--cream"],
        "accent": ["--ocean"], "accent-deep": ["--deep"],
        "page": ["--sand"], "panel": ["--shell"], "sticky": ["--sticky"],
        "blue": ["--bg-blue", "--lagoon"], "gold": ["--bg-gold", "--sunshine"],
        "red": ["--bg-red"], "coral": ["--coral"], "mango": ["--mango"],
        "sunshine": ["--sunshine"],
    }
    WEIGHTS = [("extrabold", 800), ("extra-bold", 800), ("ultrabold", 800),
               ("semibold", 600), ("semi-bold", 600), ("demibold", 600),
               ("extralight", 200), ("extra-light", 200), ("ultralight", 200),
               ("thin", 100), ("light", 300), ("regular", 400), ("book", 400),
               ("normal", 400), ("medium", 500), ("black", 900), ("heavy", 900),
               ("bold", 700)]
    FORMATS = {".woff2": "woff2", ".woff": "woff", ".ttf": "truetype", ".otf": "opentype"}
    MIME = {".woff2": "font/woff2", ".woff": "font/woff",
            ".ttf": "font/ttf", ".otf": "font/otf"}

    def face(path, family):
        low = path.stem.lower()
        weight = 400
        for token, value in WEIGHTS:
            if token in low:
                weight = value
                break
        style = "italic" if ("italic" in low or "oblique" in low) else "normal"
        ext = path.suffix.lower()
        b64 = base64.b64encode(path.read_bytes()).decode()
        return (f'@font-face{{font-family:"{family}";'
                f'src:url("data:{MIME.get(ext, "font/ttf")};base64,{b64}") '
                f'format("{FORMATS.get(ext, "truetype")}");'
                f"font-weight:{weight};font-style:{style};font-display:swap;}}")

    def pick(folder, exts):
        d = base / folder
        if not d.is_dir():
            return None
        files = sorted([f for f in d.iterdir() if f.is_file() and f.suffix.lower() in exts])
        return files[0] if files else None

    IMG = {".jpg", ".jpeg", ".png", ".webp", ".avif"}
    VID = {".mp4", ".webm", ".mov", ".m4v"}
    FONT = {".woff2", ".woff", ".ttf", ".otf"}

    bg = pick("Background", IMG)
    if bg:
        out["background"] = data_uri_abs(bg, 1600)

    hv = pick("Hero", VID)
    hs = pick("Hero", IMG | {".gif"})
    if hv:
        out["hero"] = {"kind": "video", "src": "data:video/mp4;base64," +
                       base64.b64encode(hv.read_bytes()).decode()}
    elif hs:
        out["hero"] = {"kind": "image", "src": data_uri_abs(hs, 1600, keep_gif=True)}

    css = []
    header = base / "Brand" / "Header"
    body = base / "Brand" / "Body"
    hfiles = sorted([f for f in header.iterdir() if f.suffix.lower() in FONT]) if header.is_dir() else []
    bfiles = sorted([f for f in body.iterdir() if f.suffix.lower() in FONT]) if body.is_dir() else []
    for f in hfiles:
        css.append(face(f, "BrandHeader"))
    for f in bfiles:
        css.append(face(f, "BrandBody"))

    colours = {}
    cfile = base / "Brand" / "colors.txt"
    if cfile.is_file():
        for line in cfile.read_text().splitlines():
            clean = line.split("#")[0]
            m = re.match(r"^\s*([A-Za-z][\w-]*)\s*:\s*([0-9A-Fa-f]{3,8})\s*$", clean)
            if not m:
                continue
            for var in COLOUR_VARS.get(m.group(1).strip().lower(), []):
                colours[var] = "#" + m.group(2)

    root = "".join(f"{k}:{v};" for k, v in colours.items())
    if hfiles:
        root += '--display-header:"BrandHeader",\'Montserrat\',sans-serif;'
    if bfiles:
        root += '--display:"BrandBody",\'Montserrat\',sans-serif;'
    if root:
        css.append(":root{" + root + "}")
    if hfiles:
        css.append("h1,h2,h3,h4,.t-big,.t-med,.nav-mark,.case-heading,"
                   ".skill-group-name,.cabinet-name{font-family:var(--display-header);}")
    out["css"] = "\n".join(css)
    print(f"  brand: bg={'yes' if bg else 'no'}  hero={'yes' if (hv or hs) else 'no'}  "
          f"fonts={len(hfiles)}H/{len(bfiles)}B  colours={len(colours)}")
    return out


def data_uri_abs(path, width, keep_gif=False):
    """Inline any file by absolute path. GIFs pass through untouched so they
    keep animating — re-encoding one through Pillow would freeze it."""
    from PIL import Image

    if keep_gif and path.suffix.lower() == ".gif":
        return "data:image/gif;base64," + base64.b64encode(path.read_bytes()).decode()
    im = Image.open(path).convert("RGB")
    w, h = im.size
    if w > width:
        im = im.resize((width, round(h * width / w)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=82, method=6)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


brand = scan_brand()


def scan_content():
    """Mirrors src/content/loadContent.js so the preview shows real folders."""
    import json

    base = ROOT / "content"
    if not base.is_dir():
        return {"home": {"reel": None, "reelLink": None, "about": None}, "sections": []}

    # Order prefix: digits + a separator ("01_"), so "3D Art" stays intact.
    ORDER_PREFIX = r"^(\d+)[_\-.\s]+"

    IMG = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif", ".svg"}
    VID = {".mp4", ".webm", ".mov", ".m4v"}

    def order(name):
        m = re.match(ORDER_PREFIX, name)
        return (int(m.group(1)) if m else 10**9, name.lower())

    def display(name, is_file=False):
        # Extensions are stripped only for files: the folder "Board.fun" has to
        # keep its ".fun", and "3D Art" must not lose its leading "3" — which is
        # why ORDER_PREFIX requires a separator after the digits.
        if is_file:
            name = re.sub(r"\.[a-z0-9]+$", "", name, flags=re.I)
        name = re.sub(ORDER_PREFIX, "", name)
        return re.sub(r"\s{2,}", " ", name.replace("_", " ")).strip()

    def slugify(v):
        return re.sub(r"^-+|-+$", "", re.sub(r"[^a-z0-9]+", "-", v.lower()))

    def img_uri(path, width=760):
        from PIL import Image
        im = Image.open(path).convert("RGB")
        w, h = im.size
        if w > width:
            im = im.resize((width, round(h * width / w)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=76, method=6)
        return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()

    home = {"reel": None, "reelLink": None, "about": None}
    for f in base.iterdir():
        if f.is_file():
            if f.suffix.lower() in VID and f.stem.lower() == "reel":
                home["reel"] = f"content/{f.name}"
            elif f.name.lower() == "reel.txt":
                home["reelLink"] = f.read_text().strip() or None
            elif f.name.lower() in ("about.txt", "description.txt"):
                home["about"] = f.read_text().strip() or None

    sections = []
    # casestudyN folders belong to the case study loader, not the section
    # scan — otherwise each becomes a portfolio section in the navigation.
    for d in sorted(
        [d for d in base.iterdir() if d.is_dir() and not d.name.lower().startswith("casestudy")],
        key=lambda x: order(x.name),
    ):
        entry = {"name": display(d.name), "slug": slugify(display(d.name)),
                 "reel": None, "reelLink": None, "description": None, "blocks": []}
        for f in d.iterdir():
            if f.is_file():
                if f.suffix.lower() in VID and f.stem.lower() == "reel":
                    entry["reel"] = f"content/{d.name}/{f.name}"
                elif f.name.lower() == "reel.txt":
                    entry["reelLink"] = f.read_text().strip() or None
                elif f.name.lower() == "description.txt":
                    entry["description"] = f.read_text().strip() or None

        for bd in sorted([b for b in d.iterdir() if b.is_dir()], key=lambda x: order(x.name)):
            blk = {"name": display(bd.name), "slug": slugify(display(bd.name)),
                   "description": None, "images": []}
            for f in sorted([f for f in bd.iterdir() if f.is_file()], key=lambda x: order(x.name)):
                if f.name.lower() == "description.txt":
                    blk["description"] = f.read_text().strip() or None
                elif f.suffix.lower() in IMG:
                    blk["images"].append({"src": img_uri(f), "alt": display(f.name, True)})
            if blk["images"] or blk["description"]:
                entry["blocks"].append(blk)
        sections.append(entry)

    return {"home": home, "sections": sections}


content_js = "const CONTENT = " + __import__("json").dumps(scan_content()) + ";\n"

# ── 5. The vanilla render layer ─────────────────────────────────────────────
renderer = r"""
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** **bold** → highlighted stat, matching the React <Rich> component. */
const rich = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong class="stat">$1</strong>');

const LANE_LABELS = { art: '3D Art', techart: 'Tech Art', product: 'Product + Marketing' };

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
  boat: '<path d="M12 3v9" stroke-width="1.4"/><path d="M12.9 4.2 18 10.2a.5.5 0 0 1-.4.8h-4.7V4.5c0-.5.6-.7.9-.3Z" fill="currentColor" stroke="none"/><path d="M3.4 14h17.2l-2.2 4.7a2 2 0 0 1-1.8 1.1H7.4a2 2 0 0 1-1.8-1.1L3.4 14Z" stroke-width="1.4"/>',
};
const icon = (name, size = 18, cls = '') =>
  `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

const NOTE_SCATTER = [
  { r: -5, x: 2, y: 4 },
  { r: 4.5, x: -14, y: 22 },
  { r: -2.5, x: 10, y: -8 },
  { r: 4, x: -2, y: 18 },
  { r: -5, x: 14, y: 30 },
];

/* Must stay in step with FISH_SPOTS in src/components/BulletinBoard.jsx. */
const FISH_SPOTS = [
  { top: '10px', left: '3%', r: -14 },
  { top: '18px', left: '22%', r: 8 },
  { top: '8px', left: '42%', r: 18 },
  { top: '20px', left: '61%', r: -6 },
  { top: '14px', left: '81%', r: 11 },
  { bottom: '18px', left: '4%', r: 12 },
  { bottom: '24px', left: '23%', r: 16 },
  { bottom: '14px', left: '43%', r: -10 },
  { bottom: '22px', left: '62%', r: -20 },
  { bottom: '16px', left: '82%', r: 7 },
];

const DRIFTERS = [
  { color: 'lagoon', top: '6%', left: '2%', size: 46, r: -16 },
  { color: 'sunshine', top: '3%', right: '3%', size: 34, r: 12 },
  { color: 'coral', top: '46%', right: '1%', size: 40, r: -8 },
  { color: 'shallow', top: '70%', left: '1%', size: 30, r: 18 },
];

/* The cabinets are the single source; the board's fish use this flattened
   view so a folder and its fish always agree on colour. */
function flattenSkills(groups) {
  const skills = {}, colors = {};
  (groups || []).forEach(g => { skills[g.name] = g.items; colors[g.name] = g.color; });
  return { skills, colors };
}

const caseStudies = [{"id": "casestudy1", "title": "Way of Boats", "client": "Personal project", "role": "Design, build and game economy", "year": "2025", "summary": "A productivity site built for four friends trying to get their lives together, with streaks, shared goals and a fish economy.", "link": "https://milo-lin-online.github.io/Productivity_WayOfBoats/", "tags": ["Supabase", "Web build", "Game design", "Habit tracking"], "cover": null, "sections": [{"order": 1, "heading": "Audience", "body": ["Users and groups collaborating on productive good habit building, task tracking, and long-term projects."], "images": [], "video": null}, {"order": 2, "heading": "What and why", "body": ["One summer, I decided I wanted to get my life together, and I forced 3 of my good friends to join a weekly call to list out our tasks for the week and our progress on summer goals. After realizing that Notion, Jira, Trello, shared-emails-to-one-Notion-page, Sheets, Docs, would work for us, I decided to custom-make something fun.", "Then this site was born, a site that linked task tracking, calendar planning, streak goals and habits, and my own personal 3-2-1 style of individual updates: 3 things that went well or are looking forward to, 2 high-priority tasks, and 1 easy task to get started."], "images": [], "video": null}, {"order": 3, "heading": "Assumptions", "body": ["Study groups may work for one 2-hour session, but long-term goal planning takes precise task tracking and consistent encouragement, rather than impending deadlines as motivation.", "People work better in groups, where productivity and progress become competitive or have an individual reward or prize."], "images": [], "video": null}, {"order": 4, "heading": "Pain points and features", "body": ["Pain point: needing to use multiple sites, sheets and documents to do goal planning, tracking and resource management.", "Feature: the site is a collaboration for all three, which links data in multiple visual styles customizable by user groups.", "Pain point: productivity stopping from lack of motivation.", "Feature: collaborative sites where you can see and interact with your friends, knowing when they are getting things done, and having a buddy to check in with or share resources for likeminded goals."], "images": [], "video": null}, {"order": 5, "heading": "Demo", "body": ["A walkthrough of the site in use — task tracking, streaks and the shared room."], "images": [], "video": null}, {"order": 6, "heading": "Monetization", "body": ["Opportunities for monetization: cosmetics, boat icons, background photos, fish art, profile stickers, and limited edition items.", "Free-to-play aspect: items can be earned, and packs are limited on a cycle to encourage hard work to earn them.", "Streak resets give players the ability to patch up missed streak days, one day per reset, which can be used ahead of time like sick days. Fish food allows the ability to steal fish from others, bought in groups for retaliation. Data can be transferred to another group or room."], "images": [], "video": null}]}, {"id": "casestudy2", "title": "Packs Studio Tool", "client": "WB Games Boston — Warner Bros. Discovery", "role": "Product Management Co-op", "year": "2026", "summary": "An internal hub that pulls live game data so the monetization team can build bundles from evidence instead of rough maths.", "link": "", "tags": ["Product tooling", "Airtable", "Monetization", "Live ops"], "cover": null, "sections": [{"order": 1, "heading": "Purpose", "body": ["Efficiency and supporting strategic thinking with an informational hub tailored to our product."], "images": [], "video": null}, {"order": 2, "heading": "Assumptions", "body": ["The product monetization team workflow for bundle offers involves both manual data entry and strategic planning. This task often gets put towards co-ops or put aside as it becomes tedious, and is a blocker from creating complex or new opportunities to monetize.", "The monetization team also needs to find correct values to inflate purchases so sales can improve with time. This includes manually finding each old sale in 17 possible sheets, and comparing values based on \"vibe\" or rough math. This tends to be tedious and has allowed for errors in the past to inflate our bundle values to over the top levels.", "This tool aims to make the processes 60% more efficient by giving PMs the power to easily sort through data and input data with a single click. The tool also catches any unusual data, and acts as a checker before making rash or incorrect decisions."], "images": [], "video": null}, {"order": 3, "heading": "Solution", "body": ["The Packs Studio Tool draws straight from our game data, allowing us to work faster and with data-backed decisions, drawing from our Airtable and real game historical data to make monetization decisions.", "Onboarding features include a tutorial for new hires or co-ops to use the tool. An analytics section helps PMs who specialize with monetization to clearly see our revenue results from pack data."], "images": [], "video": null}, {"order": 4, "heading": "Result", "body": ["Packs and bundles were shipped faster and on time, fewer mistakes were made, and a large amount of tickets were created to inflate or regulate our values based on the analytics analysis the tool provided.", "This helped us get on a better playing field for future monetization opportunities."], "images": [], "video": null}]}];

const portfolio = Portfolio.from(portfolioData, content);
const state = { view: 'home', open: null, modal: null, menu: false };

const tagRow = (items) =>
  !items || !items.length ? '' :
  `<div class="tag-row">${items.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;

const bullets = (items) =>
  !items || !items.length ? '' :
  `<ul class="bullets">${items.map((b) => `<li><span>${rich(b)}</span></li>`).join('')}</ul>`;

/** Logo when the file exists, monogram when it doesn't. */
const avatar = (e) => e.logo
  ? `<div class="avatar"><img src="${esc(e.logo)}" alt="" loading="lazy"
       onerror="this.parentNode.textContent='${esc(e.initials)}'"></div>`
  : `<div class="avatar">${esc(e.initials)}</div>`;

function accordionRow(e, i) {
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
        ${e.period ? `<span class="acc-period">${esc(e.period)}${e.isCurrent ? ' \u00B7 now' : ''}</span>` : ''}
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
            <p class="aside-label">Progression</p>
            <ol class="progression">${e.progression.map((s, i) => `
              <li class="${i === e.progression.length - 1 ? 'is-current' : ''}">
                <span class="progression-role">${esc(s.role)}</span>
                ${s.note ? `<span class="progression-note">${esc(s.note)}</span>` : ''}
              </li>`).join('')}</ol></div>` : ''}
        ${e.tools && e.tools.length ? `<div class="aside-block">
            <p class="aside-label">Tools &amp; methods</p>${tagRow(e.tools)}</div>` : ''}
        ${e.lanes && e.lanes.length ? `<div class="aside-block">
            <p class="aside-label">Related work</p>
            <div class="tag-row">${e.lanes.map((l) =>
              `<button type="button" class="lane-chip" data-nav="${l}">${LANE_LABELS[l]}</button>`).join('')}</div></div>` : ''}
      </aside>
    </div></div></div>
  </div>`;
}

const accordion = (groups, limit) => {
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const cap = limit && !window.__expandRoles ? limit : Infinity;
  let shown = 0;
  const visible = [];
  for (const g of groups) {
    if (shown >= cap) break;
    const items = g.items.slice(0, cap - shown);
    shown += items.length;
    if (items.length) visible.push({ g, items });
  }
  return visible.map(({ g, items }) => `
  <section class="acc-group">
    <header class="acc-group-head" data-reveal>
      <p class="label">${esc(g.label)}</p>
      ${g.note ? `<p class="t-reg faint">${esc(g.note)}</p>` : ''}</header>
    <div class="acc-list">${items.map((e, i) => accordionRow(e, i)).join('')}</div>
  </section>`).join('') + (limit && total > limit
    ? `<button type="button" class="show-more" id="showMore" data-tip="${window.__expandRoles ? 'Collapse back to the recent ones' : 'Show every role, oldest included'}">${window.__expandRoles ? 'Show fewer roles' : `Show all ${total} roles`}</button>`
    : '');
};

const projectCard = (p) => `
  <button type="button" class="proj-card" data-proj="${esc(p.id)}" data-reveal>
    <div class="proj-media">
      ${p.cover
        ? `<img src="${p.cover.src}" alt="${esc(p.cover.alt || p.title)}" loading="lazy">`
        : `<div class="proj-plate"><span>${esc(p.plate)}</span></div>`}
    </div>
    <div class="proj-text">
      <h3 class="proj-title">${esc(p.title)}</h3>
      ${p.subtitle ? `<p class="proj-sub">${rich(p.subtitle)}</p>` : ''}
      ${p.metaLine ? `<p class="proj-meta">${esc(p.metaLine)}</p>` : ''}
    </div>
  </button>`;

const videoReel = (src) => `<div class="video-reel"><video controls preload="metadata" playsinline>
  <source src="${esc(src)}"></video></div>`;

const embedReel = (v, label) => `<div class="reel" data-embed="${esc(v.embedUrl)}">
  <button type="button" class="reel-play" data-play="${esc(v.embedUrl)}">
    <span class="ring">${icon('play', 18)}</span>${esc(label || 'Play reel')}</button></div>`;

/** file > REEL.txt link > reelUrl in the data file. Empty means no reel at all. */
const reelBlock = (sources, label) => {
  if (sources.file) return videoReel(sources.file);
  const v = parseVideoLink(sources.link) || parseVideoLink(sources.fallback);
  return v ? embedReel(v, label) : '';
};

const textBlock = (t, cls) => {
  const paras = toParagraphs(t);
  return paras.length ? `<div class="content-text ${cls || ''}">${paras.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : '';
};

const contentBlock = (b) => `
  <section class="content-block" data-reveal>
    <h3 class="content-block-title">${esc(b.name)}</h3>
    ${textBlock(b.description)}
    ${b.images.length ? `<div class="content-gallery" data-count="${Math.min(b.images.length, 4)}">
      ${b.images.map(im => `<figure class="content-shot"><img src="${im.src}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('')}
    </div>` : ''}
  </section>`;

const GESTURES = {
  1: {
    // Rises from a point on the left, swells through the middle, tapers right.
    back:
      'M0,74 C190,30 420,40 620,64 C830,89 1040,124 1240,104 C1340,94 1400,78 1440,66 ' +
      'C1396,96 1332,118 1240,128 C1036,150 826,112 620,88 C418,64 192,56 0,74 Z',
    mid:
      'M30,86 C230,54 440,62 640,84 C840,106 1030,136 1230,120 C1320,112 1380,98 1430,88 ' +
      'C1384,110 1318,128 1230,138 C1026,158 836,126 640,102 C442,78 232,70 30,86 Z',
    front:
      'M90,98 C280,74 470,82 660,100 C850,118 1020,142 1200,130 C1280,124 1340,114 1390,106 ' +
      'C1344,122 1286,134 1200,142 C1016,156 846,134 660,114 C474,94 284,88 90,98 Z',
    drops: [
      { cx: 250, cy: 40, rx: 27, ry: 10, layer: 1, o: 0.9 },
      { cx: 905, cy: 48, rx: 17, ry: 7, layer: 0, o: 1 },
      { cx: 1205, cy: 30, rx: 10, ry: 5, layer: 1, o: 0.85 },
      { cx: 520, cy: 144, rx: 19, ry: 7, layer: 0, o: 0.9 },
      { cx: 1050, cy: 152, rx: 11, ry: 5, layer: 1, o: 0.7 },
      { cx: 690, cy: 26, rx: 6, ry: 6, layer: 2, o: 0.8 },
    ],
  },
  2: {
    // Breaks the other way: heavy on the left, trailing off to the right.
    back:
      'M0,58 C140,92 300,118 520,112 C760,105 980,62 1200,52 C1320,46 1390,50 1440,58 ' +
      'C1388,76 1318,82 1200,80 C976,76 764,132 520,138 C296,144 134,96 0,58 Z',
    mid:
      'M20,74 C170,104 330,126 540,120 C770,113 970,78 1180,68 C1294,63 1362,66 1412,72 ' +
      'C1360,88 1296,94 1180,92 C960,88 774,138 540,144 C322,150 170,110 20,74 Z',
    front:
      'M70,92 C210,116 360,132 560,127 C780,121 960,94 1150,86 C1252,82 1312,84 1360,88 ' +
      'C1310,100 1254,104 1150,103 C952,100 782,142 560,147 C356,152 212,124 70,92 Z',
    drops: [
      { cx: 1290, cy: 32, rx: 22, ry: 9, layer: 1, o: 0.9 },
      { cx: 400, cy: 26, rx: 13, ry: 6, layer: 0, o: 0.95 },
      { cx: 760, cy: 36, rx: 8, ry: 4, layer: 1, o: 0.8 },
      { cx: 980, cy: 152, rx: 20, ry: 8, layer: 0, o: 0.85 },
      { cx: 300, cy: 154, rx: 10, ry: 4, layer: 1, o: 0.7 },
      { cx: 1130, cy: 20, rx: 6, ry: 6, layer: 2, o: 0.8 },
    ],
  },
  3: {
    // A long shallow sweep with a late swell.
    back:
      'M0,96 C220,78 440,66 680,70 C900,74 1100,104 1290,86 C1366,79 1410,68 1440,58 ' +
      'C1404,92 1360,112 1290,120 C1094,142 894,104 680,98 C442,92 222,106 0,96 Z',
    mid:
      'M40,106 C250,92 460,82 690,86 C900,90 1086,116 1268,100 C1338,94 1382,84 1416,74 ' +
      'C1382,102 1340,118 1268,126 C1080,142 896,116 690,110 C464,104 254,114 40,106 Z',
    front:
      'M110,116 C300,106 490,98 700,102 C898,106 1066,126 1234,112 C1296,107 1334,100 1364,92 ' +
      'C1332,112 1296,124 1234,130 C1062,144 898,126 700,122 C494,118 304,122 110,116 Z',
    drops: [
      { cx: 170, cy: 62, rx: 24, ry: 9, layer: 1, o: 0.88 },
      { cx: 1340, cy: 36, rx: 15, ry: 7, layer: 0, o: 1 },
      { cx: 560, cy: 46, rx: 9, ry: 4, layer: 1, o: 0.8 },
      { cx: 860, cy: 146, rx: 18, ry: 7, layer: 0, o: 0.9 },
      { cx: 420, cy: 152, rx: 9, ry: 4, layer: 1, o: 0.65 },
      { cx: 1010, cy: 30, rx: 7, ry: 7, layer: 2, o: 0.75 },
    ],
  },
};

const WAVE_PALETTES = {
  blue: ['var(--shallow)', 'var(--lagoon)', 'var(--ocean)'],
  warm: ['var(--sunshine)', 'var(--apricot)', 'var(--mango)'],
  fire: ['var(--apricot)', 'var(--mango)', 'var(--coral)'],
};

const wave = ({ variant = 1, flip = false, tone = 'blue' } = {}) => {
  const g = GESTURES[variant] || GESTURES[1];
  const pal = WAVE_PALETTES[tone] || WAVE_PALETTES.blue;
  return `<div class="wave is-tight${flip ? ' is-flipped' : ''}" aria-hidden="true">
    <svg viewBox="0 0 1440 170" preserveAspectRatio="none">
      <path fill="${pal[0]}" d="${g.back}"/>
      <path fill="${pal[1]}" d="${g.mid}"/>
      <path fill="${pal[2]}" d="${g.front}"/>
      ${g.drops.map(d => `<ellipse cx="${d.cx}" cy="${d.cy}" rx="${d.rx}" ry="${d.ry}" fill="${pal[d.layer]}" opacity="${d.o}"/>`).join('')}
    </svg></div>`;
};

const sideLock = ({ side = 'left', tone = 'ocean', top = '0', height = '58vh', parallax = 0.18 } = {}) =>
  `<span class="side-lock side-${side} lock-${tone}" style="top:${top};height:${height}" data-parallax="${parallax}" aria-hidden="true"></span>`;

/* Must stay in step with MASTHEAD_FISH in src/pages/HomePage.jsx. */
const MASTHEAD_FISH = [
  { at: { top: '4%', left: '2%' }, tone: 'ocean', flip: false, r: -8 },
  { at: { top: '12%', right: '7%' }, tone: 'coral', flip: true, r: 6 },
  { at: { bottom: '26%', left: '8%' }, tone: 'mango', flip: true, r: -4 },
  { at: { bottom: '2%', right: '28%' }, tone: 'lagoon', flip: false, r: 10 },
  { at: { bottom: '6%', right: '2%' }, tone: 'sunshine', flip: true, r: -12 },
  { at: { top: '40%', left: '-2%' }, tone: 'shallow', flip: false, r: 4 },
];

const fishShape = (color, opts = {}) => `<svg class="fish-shape${opts.flip ? ' is-flipped' : ''}${opts.still ? ' is-still' : ''}" ${opts.size ? `style="width:${opts.size}px"` : ''} viewBox="0 0 54 30" fill="none" aria-hidden="true">
  <path class="fish-shape-tail" d="M37,15 C41,10 46,6 51,4 C52,3.6 53,4.5 52.6,5.6 C50.8,10.8 50.8,19.2 52.6,24.4 C53,25.5 52,26.4 51,26 C46,24 41,20 37,15 Z" fill="${color}" opacity="0.82"/>
  <path d="M39,15 C39,21.6 30.4,26.4 20.6,26.4 C10.8,26.4 1.6,21.6 1.6,15 C1.6,8.4 10.8,3.6 20.6,3.6 C30.4,3.6 39,8.4 39,15 Z" fill="${color}"/>
  <circle cx="11" cy="12.4" r="2.4" fill="var(--cream)"/>
  <circle cx="11" cy="12.4" r="1.1" fill="var(--driftwood)"/>
</svg>`;

const scrollCue = () => `<svg class="scroll-cue" viewBox="0 0 40 54" fill="none" aria-hidden="true">
  <path d="M20 4 v38 m-11-11 11 11 11-11" stroke="currentColor" stroke-width="3.5"
    stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const hanger = () => `<svg class="hanger" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
  <path d="M40 58 L498 16 L960 58" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
  <circle cx="500" cy="13" r="7" fill="currentColor"/>
</svg>`;

const skillFolders = (pr) => `<div class="skill-bin">
  ${(pr.skills || []).map((g, i) => `
    <section class="skill-group" style="--cat:var(--${g.color})"
      data-tip="${g.items.length} things I use for ${esc(g.name.toLowerCase())} work" data-reveal data-delay="${Math.min(i,4)}">
      <h3 class="skill-group-name">${fishShape(`var(--${g.color})`, { still: true })}${esc(g.name)}</h3>
      <ul class="skill-apps">${g.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </section>`).join('')}
</div>`;

const TAB_TIPS = {
  LinkedIn: 'Open my LinkedIn profile in a new tab',
  Resume: 'Jump down to my work experience',
  Email: 'Start an email to me',
  'CGI reel': 'Jump down to my CGI and games reel',
  'Motion reel': 'Jump down to my motion graphics reel',
};

const takeOne = (pr) => `<div class="takeone" data-tip="Tear off whichever one you need">
  <span class="takeone-pin" aria-hidden="true"></span>
  <p class="takeone-head">take one</p>
  <div class="takeone-tabs">
    ${(pr.contacts || []).map(c => `<a class="takeone-tab" href="${esc(c.href)}"
      data-tip="${esc(TAB_TIPS[c.label] || ('Open ' + c.label))}"
      ${c.href.startsWith('http') ? 'target="_blank" rel="noreferrer noopener"' : ''}>
      ${icon(c.icon, 16)}<span>${esc(c.label)}</span></a>`).join('')}
  </div>
</div>`;

const contactStrip = (pr) => `<div class="contacts-strip">
  ${(pr.contacts || []).map(c => `<a class="contact-tab" href="${esc(c.href)}"
    ${c.href.startsWith('http') ? 'target="_blank" rel="noreferrer noopener"' : ''}>
    ${icon(c.icon, 20)}<span>${esc(c.label)}</span></a>`).join('')}
</div>`;

const board = (pr) => {
  const flat = flattenSkills(pr.skills);
  const cats = Object.entries(flat.skills);
  const sc = pr.boardScrap;
  const imgs = portfolio.allImages;
  const pick = imgs.length ? imgs[Math.floor(Math.random() * imgs.length)] : null;

  return `<div class="board" id="board">
    <div class="board-notes">
      ${(pr.stickyNotes || []).map((n, i) => {
        const s = NOTE_SCATTER[i % NOTE_SCATTER.length];
        return `<button type="button" class="sticky pinned" data-nav="${esc(n.go)}"
          data-drag-id="note-${i}" data-dx="${s.x}" data-dy="${s.y}" data-tip="${esc(n.blurb)} — click to go there, or drag the note anywhere"
          style="--tilt:${s.r}deg;--dx:${s.x}px;--dy:${s.y}px;z-index:${1 + (i % 3)}">
          <span class="sticky-title">${esc(n.title)}</span>
          <span class="sticky-blurb">${esc(n.blurb)}</span>
          <span class="sticky-go" aria-hidden="true">${icon('arrowRight', 16)}</span>
        </button>`; }).join('')}
    </div>

    <div class="board-feature">
      <div class="feature pinned" data-drag-id="feature" data-dx="0" data-dy="0"
        data-tip="A piece of my work, picked at random each time the page loads. Drag it anywhere on the board."
        style="--tilt:-2deg;--dx:0px;--dy:0px">
        <span class="feature-pin" aria-hidden="true"></span>
        <div class="feature-frame">
          ${pick ? `<img src="${pick.src}" alt="${esc(pick.alt || 'Featured work')}" loading="lazy">`
                 : `<span class="feature-empty">Add work to content/ and it shows up here</span>`}
        </div>
        <p class="feature-caption">${esc(pr.featureCaption || 'Done by Milo Lin')}</p>
      </div>
    </div>

    <div class="board-paper">
      ${!sc ? '' : `<div class="scrap pinned" data-drag-id="scrap" data-dx="0" data-dy="0"
        data-tip="Where I'm working right now. Drag it anywhere on the board."
        style="--tilt:2.4deg;--dx:0px;--dy:0px">
        <span class="scrap-tape" aria-hidden="true"></span>
        <p class="scrap-head">${esc(sc.heading)}</p>
        <ul class="scrap-list">${sc.roles.map(r => `<li>
          <span class="scrap-role">${esc(r.role)}</span>
          <span class="scrap-org">${esc(r.org)}</span>
          <span class="scrap-when">${esc(r.when)}</span></li>`).join('')}</ul>
        <p class="scrap-credits">${esc(sc.credits)}</p>
      </div>`}
    </div>

    <div class="board-bottom">${takeOne(pr)}</div>

    <div class="board-shoal">
      ${cats.map(([cat, list], i) => {
        const col = flat.colors[cat] || 'ocean';
        const sp = FISH_SPOTS[i % FISH_SPOTS.length];
        return `<button type="button" class="board-fish pinned" data-drag-id="fish-${i}"
          data-dx="0" data-dy="0" data-skills='${esc(JSON.stringify(list))}' data-idx="0"
          style="${sp.top ? `top:${sp.top};` : ''}${sp.bottom ? `bottom:${sp.bottom};` : ''}left:${sp.left};--tilt:${sp.r}deg;--dx:0px;--dy:0px"
          title="${esc(cat)}: ${esc(list[0])}"
          data-tip="${esc(cat)} — hover to flip through them, click to make it swim, drag to move it">
          ${fishShape(`var(--${col})`)}
          <span class="board-fish-label">${esc(list[0])}</span>
        </button>`; }).join('')}
    </div>
  </div>`;
};

const caseIndex = () => !caseStudies.length ? '' : `
  <section class="section wrap" id="case-studies">
    <div class="section-head" data-reveal>
      <p class="label">Case Studies</p>
      <h2 class="t-med">Selected work, start to finish</h2>
    </div>
    <ul class="case-list">
      ${caseStudies.map((c, i) => `<li data-reveal data-delay="${Math.min(i,4)}">
        <button type="button" class="case-link" data-case="${esc(c.id)}"
          data-tip="${esc(c.summary || ('Open the ' + c.title + ' case study'))}">
          ${c.cover && c.cover.src ? `<span class="case-thumb"><img src="${c.cover.src}" alt=""></span>` : ''}
          <span class="case-link-text">
            <span class="case-link-title">${esc(c.title)}</span>
            ${c.client ? `<span class="case-link-client">${esc(c.client)}</span>` : ''}
          </span>
          <span class="case-link-year">${esc(c.year)}</span>
        </button></li>`).join('')}
    </ul>
  </section>`;

const casePage = (c) => {
  const meta = [c.client, c.role, c.year].filter(Boolean);
  return `<main id="main" class="page case-page">
    <div class="wrap">
      <button type="button" class="lane-back" data-nav="home" data-tip="Back to all case studies">
        ${icon('arrowLeft', 16)} All case studies</button>
      <header class="case-head">
        <h1 class="t-big">${esc(c.title)}</h1>
        ${meta.length ? `<p class="case-meta">${meta.map(m => `<span>${esc(m)}</span>`).join('')}</p>` : ''}
        ${c.summary ? `<p class="t-med case-standfirst">${esc(c.summary)}</p>` : ''}
        ${c.link ? `<a class="case-visit" href="${esc(c.link)}" target="_blank" rel="noreferrer noopener"
          data-tip="Open the live site in a new tab">Visit the live site ${icon('arrowRight', 16)}</a>` : ''}
        ${c.tags.length ? `<ul class="case-tags">${c.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </header>
    </div>
    ${c.sections.map(sec => `<section class="case-section" data-reveal>
      ${sec.heading || sec.body.length ? `<div class="wrap case-copy">
        ${sec.heading ? `<h2 class="case-heading">${esc(sec.heading)}</h2>` : ''}
        ${sec.body.map(b => `<p class="t-reg">${esc(b)}</p>`).join('')}
      </div>` : ''}
      ${sec.video && sec.video.src ? `<div class="case-video">${
        reelBlock(sec.video.kind === 'file' ? { file: sec.video.src } : { link: sec.video.src },
                  'Play ' + (sec.heading || 'the demo')) || ''}</div>` : ''}
      ${sec.images.length ? `<div class="case-shots count-${Math.min(sec.images.length,3)}">
        ${sec.images.map(im => `<figure><img src="${im.src}" alt="${esc(im.alt)}" loading="lazy"></figure>`).join('')}
      </div>` : ''}
    </section>`).join('')}
    <div class="wrap case-foot">
      <button type="button" class="to-top" data-nav="home" data-tip="Back to all case studies">
        ${icon('arrowLeft', 18)} All case studies</button>
    </div>
  </main>`;
};

const split = ({ tone = 'ocean', reverse = false, fill, plain }) => `
  <section class="split${reverse ? ' is-reverse' : ''}">
    <div class="split-fill tone-${tone}"><div class="split-inner" data-reveal>${fill}</div></div>
    <div class="split-plain"><div class="split-inner" data-reveal data-delay="1">${plain}</div></div>
  </section>`;

const contentSection = (c) => !c ? '' : `
  ${c.description ? `<section class="section">${textBlock(c.description, 'content-intro')}</section>` : ''}
  ${c.blocks.map(contentBlock).join('')}`;

function homePage() {
  const pr = portfolio.profile;
  const about = content.home.about ? toParagraphs(content.home.about) : pr.about;
  const reelHtml = reelBlock({ file: content.home.reel, link: content.home.reelLink, fallback: pr.reelUrl }, 'Play demo reel');

  return `
  <main id="main" class="page">
    <!-- A dropped image in replaceables/Background/ still paints here; with
         the folder empty the page is simply white. -->
    <div class="backdrop${BRAND_HASPHOTO}" aria-hidden="true"><div class="backdrop-inner" id="backdropInner">${BRAND_BGIMG}</div></div>
    <header class="hero${BRAND_LIT}">
      ${BRAND_HERO_MEDIA}

      <div class="hero-inner wrap">
        <div class="hero-text">
          <h1 class="hero-name">MiLO LiN</h1>
          <p class="hero-role">${esc(pr.heroLine)}</p>
        </div>

        <!-- The photo sits inside the same organic shape the section
             headings use, so the two read as one language. -->
        <figure class="hero-blob">
          <img src="${pr.avatar2x}" alt="Milo Lin" width="640" height="640">
        </figure>

        <!-- Handwritten, pinned to the top right at a slight angle. -->
        <p class="hero-blurb">${esc(pr.heroBlurb)}</p>
      </div>
    </header>

    <section class="section">
      <div class="wrap section-head" style="text-align:center" data-reveal>
        <p class="label">Start anywhere</p>
        <h2 class="t-med" style="margin-top:var(--s2)">What are <em>YOU</em> most interested in?</h2>
      </div>
      ${hanger()}
      <div class="board-wide" style="position:relative">
        <span class="board-callout">Click me</span>
        <svg class="board-arrow" viewBox="0 0 90 70" fill="none" aria-hidden="true">
          <path d="M8 6 C 2 38, 26 60, 62 56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <path d="M48 44 l16 13 -19 8" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>
        ${board(pr)}
      </div>
    </section>


    <section class="section wrap" id="experience">
      <div class="work-split">
        <div>
          <div class="section-head" data-reveal>
            <p class="label">Experience</p>
            <h2 class="t-med">Most recent first</h2>
          </div>
          ${accordion(portfolio.groups, 6)}
        </div>
        <div class="work-split-rule">
          <header class="skills-head" data-reveal>
            <p class="label">My toolkit!</p>
            <h2 class="t-big">SKILLS</h2>
          </header>
          ${skillFolders(pr)}
        </div>
      </div>
    </section>


    ${caseIndex()}

    <section class="section wrap">
      <div class="section-head" data-reveal><p class="label">Demo Reels</p></div>
      <div class="reel-pair">
        ${(pr.reels || []).map((r, i) => {
          const html = reelBlock({ fallback: r.url }, `Play ${r.label}`);
          return `<div class="reel-slot" id="${esc(r.id)}" data-reveal data-delay="${i+1}">
            <h3 class="t-med reel-slot-title">${esc(r.label)}</h3>
            ${html || `<p class="t-reg muted reel-slot-empty">Add a link in <code>portfolio.data.js</code> under <code>reels</code>, or drop a REEL.mp4 into the matching content folder.</p>`}
          </div>`; }).join('')}
      </div>
    </section>

    ${split({ tone: 'coral', fill: `
        <p class="label">Connect</p>
        <h2 class="t-big">Say hello</h2>`,
      plain: `
        <h2 class="t-med">${esc(pr.connectLine)}</h2>
        <div class="connect-row">
          <a class="connect-btn" href="${esc(pr.youtube)}" target="_blank" rel="noreferrer noopener">${icon('youtube', 22)}</a>
          <a class="connect-btn" href="${esc(pr.linkedin)}" target="_blank" rel="noreferrer noopener">${icon('linkedin', 22)}</a>
          <a class="connect-btn" href="${esc(pr.linktree)}" target="_blank" rel="noreferrer noopener">${icon('linktree', 22)}</a>
          <a class="connect-btn" href="mailto:${esc(pr.email)}">${icon('mail', 22)}</a>
        </div>` })}

    <div class="wrap to-top-wrap">
      <button type="button" class="to-top" id="toTop" data-tip="Back to the top of the page">${icon('arrowUp', 18)} Back to top</button>
    </div>

  </main>`;
}

function lanePage(lane) {
  const groups = portfolio.groupsForLane(lane.key);
  return `
  <main id="main" class="page"><div class="wrap">
    <button type="button" class="back-link" data-nav="home">${icon('arrowLeft', 16)} All work</button>
    <header class="lane-head section">
      <span class="blob blob-ocean" data-parallax="0.22" style="width:300px;height:280px;top:-40px;right:-6%"></span>
      <h1 class="t-big" data-reveal>${esc(lane.label)}</h1>
      <p class="t-med" data-reveal data-delay="1">${esc(lane.tagline)}</p>
      ${!(lane.content && lane.content.description) && lane.blurb ? `<p class="t-reg lane-blurb" data-reveal data-delay="2">${esc(lane.blurb)}</p>` : ''}
    </header>
    ${(() => {
      const src = { file: lane.content && lane.content.reel, link: lane.content && lane.content.reelLink, fallback: lane.reelUrl };
      const r = reelBlock(src, `Play ${lane.label} reel`);
      return r ? `<section class="section"><p class="label">Reel</p>${r}</section>` : '';
    })()}
    ${contentSection(lane.content)}
        ${lane.projects.length ? `<section class="section">
      <p class="label">${lane.hasContent ? 'More work' : 'Work'}</p>
      <div class="proj-grid">${lane.projects.map(projectCard).join('')}</div>
    </section>` : ''}
    ${groups.length ? `<section class="section" style="margin-bottom:0">
      <p class="label">Related Experience</p>${accordion(groups)}</section>` : ''}
  </div></main>`;
}

function modalMarkup() {
  if (!state.modal) return '';
  const p = state.modal;
  return `
  <div class="modal-scrim" data-close-modal><div class="modal">
    <div class="modal-head">
      <div><h2 class="modal-title">${esc(p.title)}</h2>
        ${p.subtitle ? `<p class="modal-sub">${rich(p.subtitle)}</p>` : ''}</div>
      <button type="button" class="modal-close" data-close-modal aria-label="Close">${icon('x', 16)}</button>
    </div>
    <div class="modal-body">
      ${p.hasMedia ? `<div class="modal-gallery">${p.media.map((m) => `
        <figure class="modal-shot"><img src="${m.src}" alt="${esc(m.alt || p.title)}" loading="lazy">
        ${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
      ${bullets(p.bullets)}
      ${p.note ? `<p class="modal-note">${esc(p.note)}</p>` : ''}
      ${p.tools && p.tools.length ? `<div><p class="aside-label">Tools</p>${tagRow(p.tools)}</div>` : ''}
      ${p.links && p.links.length ? `<div class="link-row">${p.links.map((l) =>
        `<a class="link-pill" href="${esc(l.href)}" target="_blank" rel="noreferrer noopener">${esc(l.label)}</a>`).join('')}</div>` : ''}
    </div>
  </div></div>`;
}

function render() {
  const lane = portfolio.lane(state.view);
  const study = state.view.indexOf('case:') === 0
    ? caseStudies.find(c => c.id === state.view.slice(5))
    : null;
  const pr = portfolio.profile;
  document.getElementById('root').innerHTML = `
    <canvas class="splash-layer" id="splash"></canvas>
    <div class="starfield" id="starfield" aria-hidden="true"></div>
    <div class="cursor-tip" id="cursorTip" aria-hidden="true"></div>

    <div class="fish-layer" id="fish"><svg class="fish-body" viewBox="0 0 38 24" fill="none">
      <path class="fish-tail" d="M26 12c2.7-3.1 6-5.6 9.4-6.8.8-.3 1.5.5 1.3 1.3-1.3 3.6-1.3 7.2 0 10.8.3.8-.5 1.6-1.3 1.3C32 17.4 28.7 14.9 26 12Z" fill="var(--accent)" opacity=".85"/>
      <path d="M27.5 12c0 5-6 8.7-12.8 8.7C7.9 20.7 1.4 17 1.4 12S7.9 3.3 14.7 3.3C21.5 3.3 27.5 7 27.5 12Z" fill="var(--accent)"/>
      <path class="fish-fin" d="M15.8 19.5c1.4 1.6 3.2 2.7 5 3.1.6.2 1.1-.5.8-1a11 11 0 0 1-1.2-3.8Z" fill="var(--accent)" opacity=".7"/>
      <circle cx="8.5" cy="10.1" r="1.8" fill="#000"/>
    </svg></div>

    <nav class="nav"><div class="nav-inner">
      <button type="button" class="nav-mark" data-nav="home">
        <img class="nav-avatar" src="${pr.avatar}" alt="" onerror="this.style.display='none'">
        Milo Lin</button>
      <div class="nav-links">
        ${portfolio.lanes.map((l) => `<button type="button"
          class="nav-link${state.view === l.key ? ' is-active' : ''}"
          data-tip="See my ${esc(l.label)} work"
          data-nav="${l.key}">${esc(l.label)}</button>`).join('')}
        <a class="nav-icon" href="${esc(pr.linkedin)}" target="_blank" rel="noreferrer noopener">${icon('linkedin', 15)}</a>
        <a class="nav-icon" href="${esc(pr.linktree)}" target="_blank" rel="noreferrer noopener">${icon('linktree', 15)}</a>
      </div>
      <button type="button" class="nav-toggle" id="navToggle"
        aria-expanded="${state.menu}" aria-label="${state.menu ? 'Close menu' : 'Open menu'}">
        ${icon(state.menu ? 'x' : 'menu', 18)}</button>
    </div>
    <div class="nav-drawer${state.menu ? ' is-open' : ''}" id="mobile-menu">
      ${portfolio.lanes.map((l) => `<button type="button"
        class="nav-drawer-link${state.view === l.key ? ' is-active' : ''}"
        data-nav="${l.key}">${esc(l.label)}</button>`).join('')}
      <button type="button" class="nav-drawer-link" data-nav="home">Home</button>
      <div class="nav-drawer-icons">
        <a class="connect-btn" href="${esc(pr.linkedin)}" target="_blank" rel="noreferrer noopener">${icon('linkedin', 16)}</a>
        <a class="connect-btn" href="mailto:${esc(pr.email)}">${icon('mail', 16)}</a>
      </div>
    </div></nav>

    ${study ? casePage(study) : lane ? lanePage(lane) : homePage()}

    <footer class="footer"><div class="wrap footer-inner">
      <span>&copy; 2026 Milo Lin &mdash; ${esc(pr.location)}</span>
      <div class="footer-links">
        <button type="button" class="fish-toggle" id="fishToggle">Fish cursor: on</button>
        <button type="button" class="fish-toggle" id="starToggle"
          data-tip="Turn the floating stars on or off">Stars: on</button>
      </div>
    </div></footer>

    <span class="version-badge" title="Build ${VERSION_LABEL}">${VERSION_LABEL}</span>
    ${modalMarkup()}`;

  mountFish();
  mountSplash();
  mountScroll();
  mountDrag();
  mountTip();
  mountTextures();
  renderStars();
  mountParallax();
  mountHeroNav();

  const toggle = document.getElementById('navToggle');
  if (toggle) toggle.onclick = () => { state.menu = !state.menu; render(); };
}

document.addEventListener('click', (ev) => {
  const nav = ev.target.closest('[data-nav]');
  if (nav) { state.view = nav.dataset.nav; state.open = null; state.modal = null; state.menu = false; render(); window.scrollTo(0, 0); return; }

  const play = ev.target.closest('[data-play]');
  if (play) {
    const wrap = play.closest('.reel');
    wrap.innerHTML = `<iframe src="${play.dataset.play}?autoplay=1" title="Reel"
      allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
    return;
  }

  if (ev.target.closest('#starToggle')) {
    starsOn = !starsOn;
    try { localStorage.setItem('milo-stars', starsOn ? 'on' : 'off'); } catch {}
    renderStars();
  mountParallax();
  mountHeroNav();
    return;
  }

  if (ev.target.closest('#showMore')) { window.__expandRoles = !window.__expandRoles; render(); return; }

  if (ev.target.closest('#toTop')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

  const folder = ev.target.closest('[data-folder]');
  if (folder) {
    const open = folder.classList.toggle('is-open');
    folder.setAttribute('aria-expanded', String(open));
    return;
  }

  const caseBtn = ev.target.closest('[data-case]');
  if (caseBtn) { state.view = 'case:' + caseBtn.dataset.case; render(); window.scrollTo(0,0); return; }

  const fish = ev.target.closest('.board-fish');
  if (fish) { fish.classList.add('is-swimming'); return; }

  const acc = ev.target.closest('[data-acc]');
  if (acc) { state.open = state.open === acc.dataset.acc ? null : acc.dataset.acc; render(); return; }

  const proj = ev.target.closest('[data-proj]');
  if (proj) {
    const lane = portfolio.lane(state.view);
    state.modal = lane ? lane.find(proj.dataset.proj) : null;
    render(); return;
  }
  if (ev.target.closest('.modal-close') || ev.target.classList.contains('modal-scrim')) {
    state.modal = null; render();
  }
});

// Hovering a fish rotates to the next skill in its category; clicking sends it
// for a swim. Delegated, so it survives a re-render.
document.addEventListener('mouseover', (ev) => {
  const fish = ev.target.closest && ev.target.closest('.board-fish');
  if (!fish) return;
  let list; try { list = JSON.parse(fish.dataset.skills); } catch { return; }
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
  if (ev.key === 'Escape' && state.modal) { state.modal = null; render(); }
});

/* Mirrors src/components/Textures.jsx: publishes profile.textures as CSS
   custom properties. Unset ones resolve to `none` and the painted fallback
   shows through. */
/* Mirrors src/components/StarField.jsx — paper cut-out stars and dots. */
const STAR_SHAPES = [
  'M12 1.2 L14.8 8.2 L22.4 8.7 L16.4 13.5 L18.5 20.9 L12 16.6 L5.5 21.0 L7.6 13.4 L1.6 8.5 L9.2 8.3 Z',
  'M12.3 1.0 L15.1 8.5 L22.2 8.3 L16.1 13.8 L18.9 20.6 L11.8 16.4 L5.8 21.2 L7.3 13.1 L1.8 8.8 L9.4 8.0 Z',
  'M11.8 1.4 L14.6 7.9 L22.6 9.0 L16.7 13.2 L18.2 21.2 L12.2 16.8 L5.2 20.7 L7.9 13.7 L1.4 8.3 L9.0 8.6 Z',
];

const STARS = [
  /* Left margin */
  { left: '2%', top: '9%', size: 30, tone: 'mango', shape: 0, spin: -18, delay: 0, drift: 11 },
  { left: '5%', top: '34%', size: 17, tone: 'coral', shape: 2, spin: -7, delay: 3.2, drift: 9 },
  { left: '1.5%', top: '58%', size: 24, tone: 'ocean', shape: 1, spin: 24, delay: 1.7, drift: 13 },
  { left: '6%', top: '82%', size: 15, tone: 'sunshine', shape: 2, spin: 16, delay: 5.1, drift: 13 },
  /* Right margin */
  { left: '95%', top: '12%', size: 26, tone: 'sunshine', shape: 0, spin: 33, delay: 0.9, drift: 14 },
  { left: '91%', top: '33%', size: 16, tone: 'mango', shape: 2, spin: -11, delay: 0.5, drift: 11 },
  { left: '96%', top: '56%', size: 28, tone: 'coral', shape: 0, spin: -21, delay: 1.2, drift: 10 },
  { left: '90%', top: '78%', size: 19, tone: 'ocean', shape: 1, spin: -34, delay: 2.0, drift: 12 },
  /* Top and bottom edges, kept well clear of the centre column */
  { left: '22%', top: '3%', size: 18, tone: 'ocean', shape: 1, spin: -29, delay: 2.5, drift: 10 },
  { left: '74%', top: '4%', size: 14, tone: 'coral', shape: 2, spin: 12, delay: 4.3, drift: 12 },
  { left: '26%', top: '93%', size: 20, tone: 'sunshine', shape: 1, spin: 38, delay: 3.7, drift: 15 },
  { left: '71%', top: '94%', size: 22, tone: 'mango', shape: 0, spin: 27, delay: 3.0, drift: 9 },
];

const STAR_DOTS = [
  { left: '8%', top: '20%', size: 7, tone: 'coral', delay: 1.1, drift: 10 },
  { left: '3%', top: '46%', size: 6, tone: 'lagoon', delay: 2.8, drift: 12 },
  { left: '9%', top: '70%', size: 5, tone: 'sunshine', delay: 0.6, drift: 9 },
  { left: '93%', top: '22%', size: 7, tone: 'ocean', delay: 3.9, drift: 11 },
  { left: '88%', top: '45%', size: 5, tone: 'mango', delay: 1.5, drift: 13 },
  { left: '94%', top: '68%', size: 6, tone: 'coral', delay: 4.6, drift: 10 },
  { left: '40%', top: '2.5%', size: 5, tone: 'lagoon', delay: 2.2, drift: 12 },
  { left: '57%', top: '96%', size: 6, tone: 'sunshine', delay: 3.4, drift: 11 },
];

let starsOn = (() => {
  // ?stars=on / ?stars=off wins over everything, so two links can be put side
  // by side for an A/B comparison without touching any settings.
  try {
    const f = new URLSearchParams(location.search).get('stars');
    if (f === 'on' || f === 'off') return f === 'on';
  } catch (e) {}
  try { const v = localStorage.getItem('milo-stars'); if (v !== null) return v === 'on'; } catch (e) {}
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
})();

/* Mirrors the parallax in src/components/Backdrop.jsx. Driven by scroll
   POSITION, never document height — so opening a section never moves it. */
var PARALLAX_RANGE = 900, PARALLAX_RATE = 0.09, parallaxBound = false, parallaxFrame = null;

/* Looks the element up every time rather than closing over it: this preview
   rebuilds the whole DOM on each render, so a captured reference would point
   at a detached node and the backdrop would snap back to zero. */
function parallaxWrite() {
  parallaxFrame = null;
  var inner = document.getElementById('backdropInner');
  if (!inner) return;
  var offset = Math.min(window.scrollY * PARALLAX_RATE, PARALLAX_RANGE);
  inner.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
}

/* Mirrors the observer in src/components/Hero.jsx: the nav floats
   transparently while the hero is under it, then returns to solid. */
var heroObserver = null;
function mountHeroNav() {
  var hero = document.querySelector('.hero.is-lit');
  if (heroObserver) { heroObserver.disconnect(); heroObserver = null; }
  document.body.classList.remove('hero-at-top');
  if (!hero) return;
  document.body.classList.add('hero-at-top');
  heroObserver = new IntersectionObserver(function (entries) {
    document.body.classList.toggle('hero-at-top', entries[0].isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px', threshold: 0 });
  heroObserver.observe(hero);
}

function mountParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  parallaxWrite();                 // re-apply after every render
  if (parallaxBound) return;
  parallaxBound = true;
  window.addEventListener('scroll', function () {
    if (parallaxFrame === null) parallaxFrame = requestAnimationFrame(parallaxWrite);
  }, { passive: true });
}

function renderStars() {
  const host = document.getElementById('starfield');
  const btn = document.getElementById('starToggle');
  if (btn) btn.textContent = 'Stars: ' + (starsOn ? 'on' : 'off');
  if (!host) return;
  if (!starsOn) { host.innerHTML = ''; return; }

  const defs = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>' +
    '<linearGradient id="paperShade" x1="0" y1="0" x2="0.35" y2="1">' +
    '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>' +
    '<stop offset="55%" stop-color="#ffffff" stop-opacity="0"/>' +
    '<stop offset="100%" stop-color="#000000" stop-opacity="0.45"/>' +
    '</linearGradient></defs></svg>';

  const stars = STARS.map(function (s) {
    return '<span class="star" style="left:' + s.left + ';top:' + s.top +
      ';--star-size:' + s.size + 'px;--star-spin:' + s.spin + 'deg;--star-delay:' + s.delay +
      's;--star-drift:' + s.drift + 's"><svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="' + STAR_SHAPES[s.shape] + '" fill="var(--' + s.tone + ')" stroke="var(--' +
      s.tone + ')" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="' + STAR_SHAPES[s.shape] + '" fill="url(#paperShade)" opacity="0.3"/>' +
      '</svg></span>';
  }).join('');

  const dots = STAR_DOTS.map(function (d) {
    return '<span class="star star-dot" style="left:' + d.left + ';top:' + d.top +
      ';--star-size:' + d.size + 'px;--star-spin:0deg;--star-delay:' + d.delay +
      's;--star-drift:' + d.drift + 's;background:var(--' + d.tone + ')"></span>';
  }).join('');

  host.innerHTML = defs + stars + dots;
}

function mountTextures() {
  const root = document.documentElement;
  const t = portfolioData.profile.textures || {};
  const map = {
    '--tex-page': t.background, '--tex-board': t.board,
    '--tex-sticky': t.sticky, '--tex-plate': t.titlePlate,
  };
  for (const [name, src] of Object.entries(map)) {
    if (src) root.style.setProperty(name, `url("${src}")`);
    else root.style.removeProperty(name);
  }
}

let tipInstance = null;
function mountTip() {
  if (tipInstance) tipInstance.detach();
  tipInstance = null;
  const el = document.getElementById('cursorTip');
  if (el) tipInstance = new CursorTip(el).attach();
}

let dragInstance = null;
function mountDrag() {
  if (dragInstance) dragInstance.detach();
  dragInstance = null;
  const field = document.querySelector('.board');
  if (field) {
    dragInstance = new StickyDrag(field, { selector: '.pinned', storageKey: 'milo-board-layout-v1' }).attach();
    window.__MILO_LAYOUT__ = () => {
      const out = {};
      field.querySelectorAll('[data-drag-id]').forEach((el) => {
        out[el.dataset.dragId] = [Number(el.dataset.dx || 0), Number(el.dataset.dy || 0)];
      });
      console.log(JSON.stringify(out, null, 2));
      return out;
    };
  }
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
  const el = document.getElementById('splash');
  if (splashInstance) splashInstance.detach();
  splashInstance = null;
  if (el && SplashEffect.isSupported()) splashInstance = new SplashEffect(el).attach();
}

let fishInstance = null;
let fishOn = FishCursor.isSupported();

function mountFish() {
  const el = document.getElementById('fish');
  if (fishInstance) fishInstance.detach();
  fishInstance = null;
  if (fishOn && el && FishCursor.isSupported()) fishInstance = new FishCursor(el).attach();
  const btn = document.getElementById('fishToggle');
  if (btn) {
    btn.textContent = 'Fish cursor: ' + (fishOn ? 'on' : 'off');
    btn.onclick = (e) => { e.stopPropagation(); fishOn = !fishOn; render(); };
  }
}

render();
console.log('%cMilo Lin portfolio ' + VERSION_LABEL + ' (standalone preview)', 'color:#22d3ee');
"""


html = rf"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Milo Lin — portfolio preview</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
{css}
</style>
</head>
<body>
<div id="root"></div>
<script>
{image_map}
{content_js}
const slugify = (v) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const slug = slugify;
const toParagraphs = (t) => !t ? [] : String(t).split(/\n\s*\n/).map(b => b.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
function parseVideoLink(raw) {{
  if (!raw) return null;

  // A REEL.txt might have a trailing newline, or a stray comment line.
  const value = String(raw)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith('#'));

  if (!value) return null;

  const youtube =
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{{11}})/.exec(
      value
    );
  if (youtube) {{
    return {{
      provider: 'youtube',
      id: youtube[1],
      // -nocookie means YouTube sets no tracking cookie until playback starts.
      embedUrl: `https://www.youtube-nocookie.com/embed/${{youtube[1]}}`,
    }};
  }}

  const vimeo = /vimeo\.com\/(?:video\/)?(?:channels\/[^/]+\/)?(\d{{6,}})/.exec(value);
  if (vimeo) {{
    return {{
      provider: 'vimeo',
      id: vimeo[1],
      embedUrl: `https://player.vimeo.com/video/${{vimeo[1]}}`,
    }};
  }}

  // A bare 11-character YouTube ID pasted on its own.
  if (/^[A-Za-z0-9_-]{{11}}$/.test(value)) {{
    return {{
      provider: 'youtube',
      id: value,
      embedUrl: `https://www.youtube-nocookie.com/embed/${{value}}`,
    }};
  }}

  return null;
}}
const content = CONTENT;

{version}
{domain}
{fish}
{splash}
{scroll}
{stickydrag}
{cursortip}
{data}
{renderer}
</script>
</body>
</html>
"""

# ── Substitute the brand placeholders at build time ──────────────────────────
# These are plain text swaps, not JS: the preview has no module system to read
# replaceables/ at runtime, so the values are baked in here.
hero = brand["hero"]
lit = " is-lit" if hero else ""

if hero and hero["kind"] == "video":
    media = (
        '<div class="hero-media" aria-hidden="true">'
        f'<video src="{hero["src"]}" autoplay loop muted playsinline></video>'
        '<span class="hero-screen"></span></div>'
    )
elif hero:
    media = (
        '<div class="hero-media" aria-hidden="true">'
        f'<img src="{hero["src"]}" alt="">'
        '<span class="hero-screen"></span></div>'
    )
else:
    media = ""

html = html.replace("${BRAND_LIT ? pr.wordmarkWhite : pr.wordmark}",
                    "${pr.wordmarkWhite}" if hero else "${pr.wordmark}")
html = html.replace("${BRAND_LIT}", lit)
html = html.replace("${BRAND_HERO_MEDIA}", media)
html = html.replace("${BRAND_HASPHOTO}", " has-photo" if brand["background"] else "")
html = html.replace(
    "${BRAND_BGIMG}",
    f'<img class="backdrop-photo" src="{brand["background"]}" alt="">' if brand["background"] else "",
)
if brand["css"]:
    html = html.replace("</head>", f"<style id=\"brand-overrides\">{brand['css']}</style>\n</head>")

out = ROOT / "index.html"
out.write_text(html)
print(f"wrote {out.name}  ({len(html) / 1024:.0f} KB)")
print("Double-click index.html to open it. No server, no npm.")
