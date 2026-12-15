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

import json
import base64
import hashlib
import io
import pathlib
import re
import shutil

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


# ── 3. Images, downscaled and written into assets/ ───────────────────────────
#
# Every picture on the site used to be base64'd straight into the HTML, which
# made one double-clickable file but also made each page 6.8 MB and copied the
# same images into all ten of them. Now each image is written once as a real
# file under assets/, in a folder that mirrors the content/ folder it came
# from, and the pages link to it. The browser caches it across pages, the repo
# is readable, and the folder still opens by double-click.
#
# Encoders don't return a URL — they return a "@a/..." token. The token becomes
# "assets/..." on a root page, "../assets/..." one level down, and "../..." from
# inside the stylesheet. Resolving it at write time is what lets one stylesheet
# and one script serve pages at two different depths.

ASSET_FILES = {}        # path under assets/  ->  bytes
_ASSET_BY_DIGEST = {}   # sha1  ->  path, so the same picture is written once


def _safe_seg(v):
    """A file or folder name safe on every OS, and legible in a repo."""
    v = re.sub(r"[^A-Za-z0-9._-]+", "-", str(v)).strip("-. ")
    return v or "file"


def emit_asset(data, folder, name):
    """Register bytes as assets/<folder>/<name>; return the '@a/...' token."""
    digest = hashlib.sha1(data).hexdigest()
    if digest in _ASSET_BY_DIGEST:
        return "@a/" + _ASSET_BY_DIGEST[digest]

    folder = "/".join(_safe_seg(p) for p in str(folder).split("/") if p)
    stem, dot, ext = _safe_seg(name).rpartition(".")
    if not dot:
        stem, ext = _safe_seg(name), "bin"
    rel = f"{folder}/{stem}.{ext}" if folder else f"{stem}.{ext}"

    # Two different pictures that want the same name: keep both.
    n = 2
    while rel in ASSET_FILES:
        rel = f"{folder}/{stem}-{n}.{ext}" if folder else f"{stem}-{n}.{ext}"
        n += 1

    ASSET_FILES[rel] = data
    _ASSET_BY_DIGEST[digest] = rel
    return "@a/" + rel


def data_uri(path, width, alpha=False, quality=78):
    """Encode an image from public/ and register it under assets/images/site/.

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
    # The same source is encoded at several widths (avatar at 160 and at 660),
    # so the width belongs in the filename or they would collide.
    stem = pathlib.Path(path).stem
    return emit_asset(buf.getvalue(), "images/site", f"{stem}-{im.size[0]}.webp")



def strip_white_bg(im, tol=14):
    """Makes the page-white around a logo transparent, by flooding in from the
    edges only. A global 'white -> alpha' pass would also punch holes in white
    letterforms inside the mark (the WB shield's lettering, for one), so the
    fill has to start from the border and stop at the artwork."""
    from collections import deque
    from PIL import Image
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()

    def near_white(c):
        return c[0] >= 255 - tol and c[1] >= 255 - tol and c[2] >= 255 - tol

    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near_white(px[x, y]) and not seen[y * w + x]:
                seen[y * w + x] = 1; q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if near_white(px[x, y]) and not seen[y * w + x]:
                seen[y * w + x] = 1; q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (255, 255, 255, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and near_white(px[nx, ny]):
                seen[ny * w + nx] = 1
                q.append((nx, ny))
    return im


def scan_logos():
    """Every image in public/logos/ becomes an inlined asset keyed the way
    portfolio.data.js asks for it: logos/<filename>.

    Logos used to be missing from the `images` map entirely, so asset() handed
    back '' and all 20 rows fell through to the lettered monogram no matter
    what was on disk. Walking the folder means Milo drops a correctly named
    file in and it appears — no code edit, which is the whole point.
    """
    from PIL import Image
    out = {}
    folder = ROOT / "public" / "logos"
    if not folder.is_dir():
        return out
    for f in sorted(folder.iterdir()):
        if f.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp", ".svg"}:
            continue
        key = "logos/" + f.name
        if f.suffix.lower() == ".svg":
            out[key] = emit_asset(f.read_bytes(), "images/logos", f.stem + ".svg")
            continue
        im = Image.open(f)
        im = strip_white_bg(im)
        im.thumbnail((128, 128), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=92, method=6)
        out[key] = emit_asset(buf.getvalue(), "images/logos", f.stem + ".webp")
    if out:
        print(f"  logos: {len(out)}")
    return out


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

images.update(scan_logos())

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
        "accent": ["--ocean", "--accent"], "accent-deep": ["--deep", "--accent-deep"],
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
        url = emit_asset(path.read_bytes(), "fonts", path.stem + ext)
        return (f'@font-face{{font-family:"{family}";'
                f'src:url("{url}") '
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
        out["background"] = data_uri_abs(bg, 1600, folder="images/brand", name="background.webp")

    hv = pick("Hero", VID)
    hs = pick("Hero", IMG | {".gif"})
    if hv:
        # The hero reel is the single biggest file on the site. Inlining it put
        # a copy in every page; as a real file the browser fetches it once and
        # can stream it instead of waiting for the whole HTML document.
        out["hero"] = {"kind": "video",
                       "src": emit_asset(hv.read_bytes(), "video", hv.name)}
    elif hs:
        out["hero"] = {"kind": "image",
                       "src": data_uri_abs(hs, 1600, keep_gif=True,
                                           folder="images/brand", name="hero" + hs.suffix.lower())}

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


LAST_IMAGE_SIZE = {"wh": (1000, 600)}


def data_uri_abs(path, width, keep_gif=False, quality=82, folder="images/misc", name=None):
    """Encode any file by absolute path into assets/<folder>/. GIFs pass
    through untouched so they keep animating — re-encoding one through Pillow
    would freeze it."""
    from PIL import Image

    if keep_gif and path.suffix.lower() == ".gif":
        return emit_asset(path.read_bytes(), folder, name or (path.stem + ".gif"))
    im = Image.open(path).convert("RGB")
    w, h = im.size
    if w > width:
        im = im.resize((width, round(h * width / w)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6)
    LAST_IMAGE_SIZE["wh"] = im.size
    stem = pathlib.Path(name).stem if name else path.stem
    return emit_asset(buf.getvalue(), folder, stem + ".webp")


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

    def img_uri(path, folder, width=760):
        """Write one project image into assets/images/<lane>/<project>/.

        The folder names keep Milo's numeric prefixes, so assets/images mirrors
        content/ row for row and she can tell at a glance which built file came
        from which source picture."""
        from PIL import Image
        im = Image.open(path).convert("RGB")
        w, h = im.size
        if w > width:
            im = im.resize((width, round(h * width / w)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=76, method=6)
        return emit_asset(buf.getvalue(), folder, path.stem + ".webp")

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
        [d for d in base.iterdir() if d.is_dir()
         and not d.name.lower().startswith("casestudy")
         and d.name.lower() != "case studies"],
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
                   "description": None, "images": [], "videos": [], "stats": [], "views": []}
            for f in sorted([f for f in bd.iterdir() if f.is_file()], key=lambda x: order(x.name)):
                if f.name.lower() == "description.txt":
                    blk["description"] = f.read_text().strip() or None
                elif f.name.lower() == "views.txt":
                    # "title | views | date | mine" per line. Dates are
                    # optional: without them the chart falls back to the
                    # order of the lines, which is the order the videos were
                    # posted in.
                    def _num(v):
                        v = v.strip().upper().replace(",", "")
                        mult = 1000 if v.endswith("K") else (1000000 if v.endswith("M") else 1)
                        v = v.rstrip("KM")
                        try:
                            return int(round(float(v) * mult))
                        except ValueError:
                            return None
                    for line in f.read_text().splitlines():
                        line = line.strip()
                        if not line or line.startswith("#"):
                            continue
                        parts = [x.strip() for x in line.split("|")]
                        if len(parts) < 2:
                            continue
                        n = _num(parts[1])
                        if n is None:
                            continue
                        blk["views"].append({
                            "title": parts[0],
                            "views": n,
                            "date": parts[2] if len(parts) > 2 else "",
                            "mine": len(parts) > 3 and parts[3].lower().startswith("mine"),
                        })
                elif f.name.lower() == "stats.txt":
                    # "label | value | note" per line. Tiles, not a chart:
                    # a handful of headline figures has no shape to plot, and
                    # inventing a trend line to fill one would be a lie on a
                    # portfolio.
                    for line in f.read_text().splitlines():
                        line = line.strip()
                        if not line or line.startswith("#"):
                            continue
                        parts = [x.strip() for x in line.split("|")]
                        if len(parts) >= 2 and parts[1]:
                            blk.setdefault("stats", []).append({
                                "label": parts[0],
                                "value": parts[1],
                                "note": parts[2] if len(parts) > 2 else "",
                            })
                elif f.name.lower() == "reel.txt":
                    # One link per line, optional "| title" after it. A whole
                    # list rather than a single reel, because a project can
                    # have a film, a behind-the-scenes cut and a breakdown.
                    for line in f.read_text().splitlines():
                        line = line.strip()
                        if not line or line.startswith("#"):
                            continue
                        url, _, title = line.partition("|")
                        url = url.strip()
                        if url.lower().startswith(("http://", "https://")):
                            blk["videos"].append({"url": url, "title": title.strip()})
                elif f.suffix.lower() in VID:
                    blk["videos"].append({"file": f"content/{d.name}/{bd.name}/{f.name}",
                                          "title": display(f.name, True)})
                elif f.suffix.lower() in IMG:
                    blk["images"].append({
                        "src": img_uri(f, f"images/{slugify(d.name)}/{slugify(bd.name)}"),
                        "alt": display(f.name, True)})
            if blk["images"] or blk["description"] or blk["videos"] or blk["stats"] or blk["views"]:
                entry["blocks"].append(blk)
        sections.append(entry)

    return {"home": home, "sections": sections}


content_js = "const CONTENT = " + __import__("json").dumps(scan_content()) + ";\n"


def slugify_py(v):
    return re.sub(r"^-+|-+$", "", re.sub(r"[^a-z0-9]+", "-", str(v).lower()))


# ── 5c. content/casestudyN/ folders ─────────────────────────────────────────
def scan_case_studies():
    """Reads content/casestudy*/ into the shape casePage() renders.

    An earlier build baked the studies in as a hard-coded JSON blob, which
    meant editing the folders changed nothing. This walks them properly:

      info.txt          title, client, role, year, summary, tags, link
      cover.*           the picture on the index card
      NN_Heading.txt    a section; the name after the number is its heading
      NN_anything.jpg   images for that section
      NN_video.txt      a YouTube/Vimeo link for that section
      NN_clip.mp4       or a video file, which wins over a link
    """
    IMG = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"}
    VID = {".mp4", ".webm", ".mov", ".m4v"}
    base = ROOT / "content"
    if not base.is_dir():
        return []

    def parse_name(filename):
        """Returns (order, heading) for a numbered file, or None for anything
        else. Unnumbered files are notes to herself — a HOW-TO-EDIT-THIS.txt
        must not turn into a section at the end of the page."""
        stem = re.sub(r"\.[^.]+$", "", filename)
        m = re.match(r"^(\d+)[_\-.\s]+(.*)$", stem)
        if not m:
            return None
        return (int(m.group(1)), re.sub(r"[_-]+", " ", m.group(2)).strip())

    def paragraphs(raw):
        return [
            re.sub(r"\s*\r?\n\s*", " ", block).strip()
            for block in re.split(r"\r?\n\s*\r?\n", raw)
            if block.strip()
        ]

    studies = []
    # Case studies live in their own folder so they can be named by placement:
    #   content/Case Studies/1_Movie EPK/
    # The leading number sets the order on the page and the name after it is
    # the title, unless info.txt gives one. The parent is excluded from the
    # section scan, or it would become a page of its own.
    home = base / "Case Studies"
    if not home.is_dir():
        home = base
    def order_key(d):
        m = re.match(r"^(\d+)[_\-.\s]+", d.name)
        return (int(m.group(1)) if m else 10**9, d.name.lower())
    folders = sorted(
        [d for d in home.iterdir()
         if d.is_dir() and (re.match(r"^\d+[_\-.\s]", d.name) or d.name.lower().startswith("casestudy"))],
        key=order_key,
    )

    for folder in folders:
        info, sections, cover = {}, {}, None
        # assets/images/case-studies/1-movie-epk/ — the numeric prefix is kept
        # so the built folder lines up with content/Case Studies/1_Movie EPK.
        asset_dir = "images/case-studies/" + (slugify_py(folder.name) or "untitled")

        for f in sorted(folder.iterdir()):
            if not f.is_file():
                continue
            ext = f.suffix.lower()

            if f.name.lower() == "info.txt":
                for line in f.read_text().splitlines():
                    m = re.match(r"^\s*([A-Za-z][\w -]*)\s*:\s*(.*)$", line)
                    if m:
                        info[m.group(1).strip().lower()] = m.group(2).strip()
                continue

            if ext in IMG and f.stem.lower() == "cover":
                cover = {"src": data_uri_abs(f, 1200, quality=78, folder=asset_dir, name=f.stem), "alt": ""}
                continue

            parsed = parse_name(f.name)
            if parsed is None:
                continue
            order, name = parsed
            sec = sections.setdefault(
                order, {"order": order, "heading": name, "body": [], "images": [], "video": None}
            )

            if ext == ".txt":
                # NN_video.txt holds a link, not prose. `#` lines are comments,
                # so the shipped template produces no player until a real link
                # is pasted in.
                if re.fullmatch(r"video", name, re.I):
                    link = next(
                        (ln.strip() for ln in f.read_text().splitlines()
                         if ln.strip() and not ln.strip().startswith("#")),
                        None,
                    )
                    if link:
                        sec["video"] = {"kind": "link", "src": link}
                    # "video" is the file's job, not the section's name. Left
                    # as the heading it printed a section called "video".
                    if sec["heading"].lower() == "video":
                        sec["heading"] = ""
                    continue
                sec["heading"] = name or sec["heading"]
                sec["body"] = paragraphs(f.read_text())
            elif ext in IMG:
                # A filename containing "triptych" marks a panel that has to
                # sit flush against its neighbours - the three pieces are one
                # artwork, so a gutter between them cuts the picture up.
                src = data_uri_abs(f, 1000, quality=76, folder=asset_dir, name=f.stem)
                w, h = LAST_IMAGE_SIZE["wh"]
                sec["images"].append({
                    "src": src,
                    "alt": name,
                    # Intrinsic size reserves the space before the image
                    # loads. Without it a lazy image arriving mid-scroll grows
                    # the page under an in-flight anchor jump, and the jump
                    # lands on the wrong section.
                    "w": w,
                    "h": h,
                    "triptych": bool(re.search(r"tri?p?tych", f.stem, re.I)),
                })
            elif ext in VID:
                sec["video"] = {
                    "kind": "file",
                    "src": emit_asset(f.read_bytes(), asset_dir, f.name),
                }

        ordered = [
            sec for sec in sorted(sections.values(), key=lambda x: x["order"])
            if sec["body"] or sec["images"] or sec["video"]
        ]
        if not ordered:
            continue

        studies.append({
            "id": slugify_py(re.sub(r"^\d+[_\-.\s]+", "", folder.name)) or folder.name,
            "title": info.get("title")
                     or re.sub(r"^\d+[_\-.\s]+", "", folder.name).replace("_", " ").strip(),
            "client": info.get("client", ""),
            "role": info.get("role", ""),
            "year": info.get("year", ""),
            "summary": info.get("summary", ""),
            "link": info.get("link", ""),
            "tags": [t.strip() for t in info.get("tags", "").split(",") if t.strip()],
            "cover": cover,
            "sections": ordered,
        })

    total_art = sum(len(sec["images"]) for st in studies for sec in st["sections"])
    print(f"  case studies: {len(studies)}  images: {total_art}")
    return studies


case_studies = scan_case_studies()


# ── 5d. content/roles.txt ───────────────────────────────────────────────────
def scan_roles():
    """One editable file for every role on the site.

    roles.txt carries the words — title, company, dates, summary, bullets —
    and the order and grouping. It does NOT carry brand colour, logo or lane
    tags; those stay in portfolio.data.js and are merged back in by id at
    runtime, so editing this file can never silently drop a logo.

    Returns None when the file is absent, which leaves the data file in charge.
    """
    f = ROOT / "content" / "roles.txt"
    if not f.is_file():
        return None

    groups, group, role = [], None, None

    def close_role():
        nonlocal role
        if role and (role.get("role") or role.get("org")):
            group["items"].append(role)
        role = None

    def close_group():
        nonlocal group
        close_role()
        if group and group["items"]:
            groups.append(group)
        group = None

    for raw in f.read_text().splitlines():
        line = raw.rstrip()
        if line.lstrip().startswith("#"):
            continue
        if line.startswith("=="):
            close_group()
            group = {"key": "", "label": line[2:].strip(), "note": "", "items": []}
            continue
        if group is None:
            continue                      # preamble, before the first group
        if not line.strip():
            close_role()
            continue
        if line.lstrip().startswith("-"):
            if role is not None:
                role.setdefault("bullets", []).append(line.lstrip()[1:].strip())
            continue
        m = re.match(r"^\s*([A-Za-z][\w ]*)\s*:\s*(.*)$", line)
        if not m:
            continue
        key, val = m.group(1).strip().lower(), m.group(2).strip()
        if key == "note" and role is None:
            group["note"] = val
            continue
        if key == "id":
            close_role()
            role = {"id": val, "bullets": []}
            continue
        if role is None:
            continue
        if key == "when":
            # "Jun 2026 - Present" -> start / end, which is what the renderer
            # expects. An en dash counts as a separator too.
            parts = re.split(r"\s*[-\u2013\u2014]\s*", val, maxsplit=1)
            role["start"] = parts[0].strip()
            tail = parts[1].strip() if len(parts) > 1 else ""
            role["end"] = None if tail.lower() in ("", "present", "now") else tail
        elif key == "tools":
            role["tools"] = [t.strip() for t in val.split(",") if t.strip()]
        elif key == "short":
            role["orgShort"] = val
        else:
            role[key] = val

    close_group()
    total = sum(len(g["items"]) for g in groups)
    print(f"  roles: {total} in {len(groups)} groups (from content/roles.txt)")
    for i, g in enumerate(groups):
        g["key"] = re.sub(r"[^a-z0-9]+", "-", g["label"].lower()).strip("-") or f"group{i}"
    return groups


roles_from_file = scan_roles()
roles_js = (
    "const ROLES_FILE = " + json.dumps(roles_from_file, ensure_ascii=False) + ";\n"
    if roles_from_file else "const ROLES_FILE = null;\n"
)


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

const caseStudies = {CASE_STUDIES_JSON};

const portfolio = Portfolio.from(applyRolesFile(portfolioData), content);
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
  /* Every role, always. The collapse existed to keep the section short, but
     she asked for the full list, so there is nothing left to toggle. */
  const cap = Infinity;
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
  </section>`).join('');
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


/* A line chart of video views over posting order.
   Drawn as SVG against the site's own tokens rather than a chart library:
   one series, so no legend; the only colour that carries meaning is the
   highlight on her own videos. Hover is a real requirement here, not a
   flourish - 18 points cannot all carry a label. */
function viewsChart(rows, id) {
  if (!rows.length) return '';
  const W = 980;
  const H = 360;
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

  /* The band marks the months of the internship, so it only appears once the
     dates are actually in views.txt. Drawn from posting order alone it would
     sweep in other people's videos and silently claim them. Until then the
     highlight lives on her own points, which are known. */
  const haveDates = rows.some((r) => r.date);
  const mineIdx = rows.map((r, i) => (r.mine ? i : -1)).filter((i) => i >= 0);
  const band = haveDates && mineIdx.length
    ? { from: x(Math.min(...mineIdx)) - 14, to: x(Math.max(...mineIdx)) + 14 }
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
      ${rows.map((r, i) => `<g class="chart-pt${r.mine ? ' is-mine' : ''}"
        data-i="${i}" data-title="${esc(r.title)}" data-views="${fmt(r.views)}"
        data-when="${esc(r.date || 'date not set')}">
        <circle class="chart-dot" cx="${x(i).toFixed(1)}" cy="${y(r.views).toFixed(1)}" r="5"></circle>
        <circle class="chart-hit" cx="${x(i).toFixed(1)}" cy="${y(r.views).toFixed(1)}" r="22"></circle>
      </g>`).join('')}
      <text class="chart-axis" x="${PAD.l}" y="${H - 16}">oldest</text>
      <text class="chart-axis" x="${W - PAD.r}" y="${H - 16}" text-anchor="end">newest</text>
      ${band ? `<text class="chart-axis is-mine" x="${((band.from + band.to) / 2).toFixed(1)}"
        y="${H - 16}" text-anchor="middle">my months</text>` : ''}
      ${!band && mineIdx.length ? `<text class="chart-axis is-mine" x="${x(mineIdx[Math.floor(mineIdx.length / 2)]).toFixed(1)}"
        y="${H - 16}" text-anchor="middle">mine, highlighted</text>` : ''}
    </svg>
    <div class="chart-tip" hidden></div>
    <figcaption class="chart-note">Lifetime views per Short, oldest to newest.${haveDates ? ''
      : ' Posting order, not calendar spacing \u2014 add dates in views.txt and the months of the internship get marked.'}</figcaption>
  </figure>`;
}

const contentBlock = (b) => `
  <section class="content-block" data-reveal>
    <h3 class="content-block-title">${esc(b.name)}</h3>
    ${(b.views || []).length ? viewsChart(b.views, b.slug) : ''}
    ${(b.stats || []).length ? `<div class="stat-row">
      ${b.stats.map((st) => `<div class="stat-tile">
        <p class="stat-value">${esc(st.value)}</p>
        <p class="stat-label">${esc(st.label)}</p>
        ${st.note ? `<p class="stat-note">${esc(st.note)}</p>` : ''}
      </div>`).join('')}
    </div>` : ''}
    ${textBlock(b.description)}
    ${(b.videos || []).length ? `<div class="content-videos">
      ${b.videos.map((v) => {
        const player = reelBlock(v.file ? { file: v.file } : { link: v.url }, v.title || b.name);
        return player ? `<figure class="content-video">${player}
          ${v.title ? `<figcaption>${esc(v.title)}</figcaption>` : ''}</figure>` : '';
      }).join('')}
    </div>` : ''}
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


/* Each word is set as loose plastic letters on the board, the way a fridge
   magnet alphabet goes up: one tile per character, colours cycling, every
   tile sitting at its own slight angle. Spaces become real gaps between
   words so the line can wrap between them and not mid-word. */
const MAGNET_TONES = ['coral', 'ocean', 'mango', 'lagoon', 'sunshine', 'seafoam'];

function letterMagnets(text, seed) {
  let n = seed * 7;
  /* Grouped by word, each word a nowrap row. Letting the letters wrap freely
     split "Product" across two lines as "Produc / t". */
  const words = String(text).split(/\s+/).filter(Boolean).map((word) => {
    const tiles = word.split('').map((ch) => {
      n += 1;
      const tone = MAGNET_TONES[n % MAGNET_TONES.length];
      /* Deterministic, so the letters do not jump on every re-render. */
      const tilt = ((n * 37) % 9) - 4;
      const lift = ((n * 23) % 5) - 2;
      return `<span class="mag mag-${tone}" style="--mt:${tilt}deg;--ml:${lift}px">${esc(ch)}</span>`;
    }).join('');
    return `<span class="mag-word">${tiles}</span>`;
  }).join('');
  return `<span class="mag-line" aria-hidden="true">${words}</span>`
    + `<span class="sr-only">${esc(text)}</span>`;
}


/* The hover outline: a marker line that draws itself on, the way an explainer
   video boxes something in. It sits in a layer OUTSIDE the piece — inset by a
   negative margin — so the line never crosses the artwork it is pointing at.
   pathLength="100" normalises the path, so the dash maths is the same whatever
   the real geometry of the box is. */
const drawOutline = () => `<svg class="draw-outline" viewBox="0 0 100 100"
  preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <path pathLength="100" d="M2,4 C28,1 70,2 97,3 C99,30 98,70 97,96
    C70,99 28,98 3,97 C1,70 2,30 2,4" /></svg>`;

/* The hook is a fish. It cannot live inside the rope's SVG: that one is
   preserveAspectRatio="none" so it can stretch to the board's width, which
   would squash a fish by the same factor. It sits over the top instead,
   keeping its own proportions. */
const hanger = () => `<div class="hanger-wrap" aria-hidden="true">
  <svg class="hanger" viewBox="0 0 1000 60" preserveAspectRatio="none">
    <path class="hanger-rope" d="M74,60 C206,55 334,45 496,18 C658,45 786,55 926,60"
      stroke="currentColor" fill="none" stroke-linecap="round"/>
  </svg>
  <span class="hanger-fish">${fishShape('var(--coral)', { still: true, size: 42 })}</span>
</div>`;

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

/* The tear-off flyer is gone: these are five small magnets along the bottom
   of the board now, each with its own colour and angle. The paper sheet was
   the last object on a whiteboard that was still pretending to be cork. */
const MAGNET_TONES_BOTTOM = ['coral', 'ocean', 'mango', 'lagoon', 'seafoam'];

const takeOne = (pr) => `<div class="chip-row">
  ${(pr.contacts || []).map((c, i) => `<a class="chip chip-${MAGNET_TONES_BOTTOM[i % MAGNET_TONES_BOTTOM.length]}"
    href="${esc(c.href)}" style="--ct:${((i * 31) % 7) - 3}deg"
    data-tip="${esc(TAB_TIPS[c.label] || ('Open ' + c.label))}"
    ${c.href.startsWith('http') ? 'target="_blank" rel="noreferrer noopener"' : ''}>
    ${icon(c.icon, 16)}<span>${esc(c.label)}</span></a>`).join('')}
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
        /* No data-drag-id: she asked for these three to stay put. The drag
           system only picks up elements that carry one. */
        return `<button type="button" class="sticky" data-nav="${esc(n.go)}"
          data-tip="${esc(n.blurb)}"
          style="--tilt:${s.r}deg;--dx:0px;--dy:0px;z-index:${1 + (i % 3)}">
          ${drawOutline()}
          <span class="sticky-title">${letterMagnets(n.title, i)}</span>
          <span class="sticky-blurb">${esc(n.blurb)}</span>
        </button>`; }).join('')}
    </div>

    <div class="board-feature">
      <div class="feature pinned" data-drag-id="feature" data-dx="0" data-dy="0"
        data-tip="A piece of my work, picked at random each time the page loads. Drag it anywhere on the board."
        style="--tilt:2deg;--dx:0px;--dy:0px">
        <span class="feature-pin" aria-hidden="true"></span>
        ${drawOutline()}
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
        ${drawOutline()}
        <p class="scrap-head">${esc(sc.heading)}
          <svg class="scrap-underline" viewBox="0 0 190 10" aria-hidden="true" focusable="false">
            <path d="M3,6 C44,2 96,3 142,5 C160,6 174,7 186,5" /></svg></p>
        <ul class="scrap-list">${sc.roles.map((r, i) => `<li>
          <svg class="scrap-box" viewBox="0 0 240 92" preserveAspectRatio="none"
            aria-hidden="true" focusable="false">
            <path d="M5,8 C70,3 158,5 234,7 C237,32 236,62 235,86
                     C160,90 72,88 7,85 C3,60 4,32 5,8" /></svg>
          <span class="scrap-role">${esc(r.role)}</span>
          <span class="scrap-org">${esc(r.org)}</span>
          <span class="scrap-when">${esc(r.when)}</span></li>`).join('')}</ul>
        <p class="scrap-credits">${esc(sc.credits)}</p>
      </div>`}
    </div>

    ${takeOne(pr)}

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

const caseIndex = (bare) => !caseStudies.length ? '' : `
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


/* Panels of one artwork, rendered flush. Kept out of the normal figure flow
   because .case-art puts a gap between figures, which would cut the picture
   into three. */
const artColumn = (sec) => {
  const panels = sec.images.filter((im) => im.triptych);
  const rest = sec.images.filter((im) => !im.triptych);
  return (panels.length
    ? `<figure class="case-triptych" data-panels="${panels.length}">
        ${panels.map((im) => `<img src="${im.src}" alt="${esc(im.alt)}" loading="lazy"
          width="${im.w || 1000}" height="${im.h || 600}">`).join('')}
      </figure>`
    : '')
    + rest.map((im) => `<figure><img src="${im.src}" alt="${esc(im.alt)}" loading="lazy"
        width="${im.w || 1000}" height="${im.h || 600}"></figure>`).join('');
};

const casePage = (c) => {
  const meta = [c.client, c.role, c.year].filter(Boolean);

  return `<main id="main" class="page case-page">
    <div class="wrap case-shell">
      <button type="button" class="lane-back" data-nav="home" data-tip="Back to all case studies">
        ${icon('arrowLeft', 16)} All case studies</button>

      <header class="case-head">
        ${c.tags.length ? `<p class="case-kicker">${esc(c.tags[0])}</p>` : ''}
        <h1 class="case-title">${esc(c.title)}</h1>
        ${meta.length ? `<p class="case-meta">${meta.map(m => `<span>${esc(m)}</span>`).join('')}</p>` : ''}
        ${c.summary ? `<p class="case-standfirst">${esc(c.summary)}</p>` : ''}
        ${c.link ? `<a class="case-visit" href="${esc(c.link)}" target="_blank" rel="noreferrer noopener"
          data-tip="Open the live site in a new tab">Visit the live site ${icon('arrowRight', 16)}</a>` : ''}
      </header>

      ${c.cover && c.cover.src ? `<figure class="case-cover"><img src="${c.cover.src}" alt="" loading="lazy"></figure>` : ''}

      ${c.sections.map(sec => {
        const hasArt = sec.images.length > 0 || (sec.video && sec.video.src);
        /* Text on the left, pictures on the right. With nothing to show the
           section collapses to one readable column on its own. */
        return `<section class="case-section${hasArt ? ' has-art' : ''}" data-reveal>
          <div class="case-copy">
            ${sec.heading ? `<h2 class="case-heading">${esc(sec.heading)}</h2>` : ''}
            ${sec.body.map(b => `<p>${esc(b)}</p>`).join('')}
          </div>
          ${hasArt ? `<div class="case-art">
            ${sec.video && sec.video.src ? `<div class="case-video">${
              reelBlock(sec.video.kind === 'file' ? { file: sec.video.src } : { link: sec.video.src },
                        'Play ' + (sec.heading || 'the demo')) || ''}</div>` : ''}
            ${artColumn(sec)}
          </div>` : ''}
        </section>`;
      }).join('')}

      <div class="case-foot">
        <button type="button" class="to-top" data-nav="home" data-tip="Back to all case studies">
          ${icon('arrowLeft', 18)} All case studies</button>
      </div>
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


/* The case studies had no home of their own: they rendered two thirds of the
   way down the home page with nothing in the nav pointing at them, so unless
   you scrolled past the skills and the board you never knew they were there.
   Now they are a page, which also gives them a URL. */
const casesPage = () => `<main id="main" class="page cases-page">
  <header class="section wrap cases-head" data-reveal>
    <p class="label">Case Studies</p>
    <h1 class="t-big">Selected work, start to finish</h1>
    <p class="cases-stand">How each one started, what I changed and what it did.</p>
  </header>
  ${caseIndex(true)}
</main>`;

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
        <a class="hero-blurb" href="mailto:${esc(pr.email)}"
          data-tip="Email me — ${esc(pr.email)}">${esc(pr.heroBlurb)}</a>
      </div>
    </header>

    <section class="section">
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


    <section class="section wrap is-wide" id="experience">
      <div class="work-split">
        <div>
          <div class="section-head" data-reveal>
            <p class="label">Experience</p>
            <h2 class="t-med">In resume order</h2>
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

    <section class="section wrap is-wide">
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


/* A lane that has case studies leads with them: a row of image boxes that
   acts as a table of contents, then each study laid out in full, one after
   another down the page. Clicking a box jumps to its study. */
function laneStudies(lane) {
  if (lane.key !== 'product' || !caseStudies.length) return '';

  const toc = caseStudies.map((c, i) => {
    const art = (c.cover && c.cover.src)
      || (c.sections.find((sec) => sec.images.length) || { images: [] }).images[0];
    const src = art && (art.src || art);
    return `<a class="toc-card" href="#study-${esc(c.id)}" data-anchor="study-${esc(c.id)}"
      data-tip="Jump to ${esc(c.title)}">
      <span class="toc-art">${src
        ? `<img src="${src}" alt="" loading="lazy">`
        : `<span class="toc-art-empty">${esc(String(i + 1).padStart(2, '0'))}</span>`}</span>
      <span class="toc-body">
        <span class="toc-title">${esc(c.title)}</span>
        ${c.summary ? `<span class="toc-desc">${esc(c.summary)}</span>` : ''}
      </span></a>`;
  }).join('');

  const studies = caseStudies.map((c) => {
    const meta = [c.client, c.role, c.year].filter(Boolean);
    return `<article class="study" id="study-${esc(c.id)}">
      <header class="study-head">
        ${c.tags.length ? `<p class="case-kicker">${esc(c.tags[0])}</p>` : ''}
        <h2 class="study-title">${esc(c.title)}</h2>
        ${meta.length ? `<p class="case-meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</p>` : ''}
        ${c.summary ? `<p class="case-standfirst">${esc(c.summary)}</p>` : ''}
        ${c.link ? `<a class="case-visit" href="${esc(c.link)}" target="_blank" rel="noreferrer noopener">Visit the live site ${icon('arrowRight', 16)}</a>` : ''}
      </header>
      ${c.sections.map((sec) => {
        const hasArt = sec.images.length > 0 || (sec.video && sec.video.src);
        return `<section class="case-section${hasArt ? ' has-art' : ''}" data-reveal>
          <div class="case-copy">
            ${sec.heading ? `<h3 class="case-heading">${esc(sec.heading)}</h3>` : ''}
            ${sec.body.map((bd) => `<p>${esc(bd)}</p>`).join('')}
          </div>
          ${hasArt ? `<div class="case-art">
            ${sec.video && sec.video.src ? `<div class="case-video">${
              reelBlock(sec.video.kind === 'file' ? { file: sec.video.src } : { link: sec.video.src },
                        'Play ' + (sec.heading || c.title)) || ''}</div>` : ''}
            ${artColumn(sec)}
          </div>` : ''}
        </section>`;
      }).join('')}
      <p class="study-foot"><a href="#study-toc" data-anchor="study-toc">${icon('arrowLeft', 14)} Back to the list</a></p>
    </article>`;
  }).join('');

  return `<section class="section" id="study-toc">
    <p class="label">Case Studies</p>
    <div class="toc-row">${toc}</div>
  </section>
  <div class="study-stack">${studies}</div>`;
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
    ${laneStudies(lane)}
    ${contentSection(lane.content)}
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


/* ── Real URLs for every page ─────────────────────────────────────────────
   GitHub Pages has no server-side routing, so the page works out its own
   base path at runtime: whatever sits in front of a slug it recognises.
   That way one build serves correctly from /MiloLin.github.io/ AND from the
   custom domain at /, with nothing to configure in either place.

   Direct hits on a deep URL are handled by 404.html, which is a copy of this
   page — GitHub Pages serves it for any path it has no file for, and the
   router below then reads the path and shows the right view.

   Opened from file:// there is no meaningful path, so routing goes quiet and
   navigation behaves exactly as it did before. */

const LANE_SLUGS = { product: 'product', motion: 'motiongraphics', cgi: 'cgi', other: 'other-projects' };

const ROUTES = (() => {
  const bySlug = new Map();
  const byView = new Map();
  const add = (slug, view) => {
    if (!slug || bySlug.has(slug) || byView.has(view)) return;
    bySlug.set(slug, view);
    byView.set(view, slug);
  };

  /* Order is precedence: a lane keeps its slug if a job wants the same one. */
  (portfolio.lanes || []).forEach((l) => add(LANE_SLUGS[l.key] || slugify(l.key), l.key));
  caseStudies.forEach((c) => add(slugify(c.title) || slugify(c.id), 'case:' + c.id));
  (portfolio.groups || []).forEach((g) => (g.items || []).forEach((e) => add(slugify(e.id), 'work:' + e.id)));
  (portfolio.lanes || []).forEach((l) => (l.projects || []).forEach((pr) => add(slugify(pr.id), 'project:' + pr.id)));

  return { bySlug, byView };
})();

const routingLive = location.protocol === 'http:' || location.protocol === 'https:';

/* The base is the path minus the trailing slug, if the last segment is one we
   know. Anything else is the site root. */
function readLocation() {
  if (!routingLive) return { base: '', view: 'home' };
  const parts = location.pathname.replace(/\/+$/, '').split('/');
  const last = parts[parts.length - 1];
  if (last === 'index.html' || last === '404.html') parts.pop();
  else if (ROUTES.bySlug.has(last)) {
    parts.pop();
    return { base: parts.join('/') + '/', view: ROUTES.bySlug.get(last) };
  }
  return { base: parts.join('/') + '/', view: 'home' };
}

const ROUTE_BASE = readLocation().base;

function urlForView(view) {
  const slug = ROUTES.byView.get(view);
  return ROUTE_BASE + (slug || '');
}

/* state.view holds the page; an open job or project is a view too, so that
   each one has a URL of its own to share. */
function applyView(view) {
  state.open = null;
  state.modal = null;
  state.menu = false;
  if (view.indexOf('work:') === 0) {
    state.view = 'home';
    state.open = view.slice(5);
  } else if (view.indexOf('project:') === 0) {
    const id = view.slice(8);
    let found = null;
    let host = 'home';
    (portfolio.lanes || []).forEach((l) => {
      const hit = l.projects && l.find && l.find(id);
      if (hit && !found) { found = hit; host = l.key; }
    });
    state.view = host;
    state.modal = found;
  } else {
    state.view = view;
  }
}

function currentRouteView() {
  if (state.modal && state.modal.id) return 'project:' + state.modal.id;
  if (state.open) return 'work:' + state.open;
  return state.view;
}

function pushRoute(replace) {
  if (!routingLive) return;
  const url = urlForView(currentRouteView()) + location.search + location.hash;
  try {
    history[replace ? 'replaceState' : 'pushState']({ v: currentRouteView() }, '', url);
  } catch (e) { /* file:// and sandboxed frames both refuse; not worth caring */ }
}

/* Per-page title and description, so a shared link previews as that page
   rather than as the home page every time. */
function applyMeta() {
  const view = state.view;
  const lane = portfolio.lane(view);
  const study = view.indexOf('case:') === 0
    ? caseStudies.find((c) => c.id === view.slice(5)) : null;
  const name = portfolio.profile.name || 'Milo Lin';
  let title = name + ' \u2014 ' + (portfolio.profile.heroLine || 'Portfolio');
  let desc = portfolio.profile.summary || '';

  if (state.modal) {
    title = state.modal.title + ' \u2014 ' + name;
    desc = state.modal.subtitle || desc;
  } else if (state.open) {
    const all = (portfolio.groups || []).flatMap((g) => g.items || []);
    const job = all.find((e) => e.id === state.open);
    if (job) {
      title = job.role + ' at ' + (job.orgShort || job.org) + ' \u2014 ' + name;
      desc = job.summary || desc;
    }
  } else if (study) {
    title = study.title + ' \u2014 ' + name;
    desc = study.summary || desc;
  } else if (lane) {
    title = lane.label + ' \u2014 ' + name;
    desc = lane.blurb || lane.note || desc;
  }

  document.title = title;
  const set = (sel, attr, val) => {
    const el = document.head.querySelector(sel);
    if (el && val) el.setAttribute(attr, val);
  };
  set('meta[name="description"]', 'content', desc);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', desc);
  if (routingLive) set('link[rel="canonical"]', 'href', location.origin + urlForView(currentRouteView()));
}

window.addEventListener('popstate', () => {
  const here = readLocation();
  applyView(here.view);
  render();
  window.scrollTo(0, 0);
});

function render() {
  applyMeta();
  const lane = portfolio.lane(state.view);
  const study = state.view.indexOf('case:') === 0
    ? caseStudies.find(c => c.id === state.view.slice(5))
    : null;
  const pr = portfolio.profile;
  document.getElementById('root').innerHTML = `
    <canvas class="splash-layer" id="splash"></canvas>
    <div class="starfield" id="starfield" aria-hidden="true"></div>
    <div class="cursor-tip" id="cursorTip" aria-hidden="true"></div>

    <div class="fish-layer" id="fish"><svg class="fish-body" viewBox="-2 -2 42 28" fill="none">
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
  fitStickyText();

  const toggle = document.getElementById('navToggle');
  if (toggle) toggle.onclick = () => { state.menu = !state.menu; render(); };
}

document.addEventListener('click', (ev) => {
  const nav = ev.target.closest('[data-nav]');
  if (nav) { applyView(nav.dataset.nav); pushRoute(); render(); window.scrollTo(0, 0); return; }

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
  if (acc) {
    state.open = state.open === acc.dataset.acc ? null : acc.dataset.acc;
    pushRoute(); render(); return;
  }

  const proj = ev.target.closest('[data-proj]');
  if (proj) {
    const lane = portfolio.lane(state.view);
    state.modal = lane ? lane.find(proj.dataset.proj) : null;
    pushRoute(); render(); return;
  }
  if (ev.target.closest('.modal-close') || ev.target.classList.contains('modal-scrim')) {
    state.modal = null; pushRoute(); render();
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
  if (ev.key === 'Escape' && state.modal) { state.modal = null; pushRoute(); render(); }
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
  { left: '2%', top: '9%', size: 30, tone: 'mango', shape: 0, spin: -18, delay: 0, drift: 11 },
  { left: '1.5%', top: '58%', size: 24, tone: 'ocean', shape: 1, spin: 24, delay: 1.7, drift: 13 },
  { left: '95%', top: '12%', size: 26, tone: 'sunshine', shape: 0, spin: 33, delay: 0.9, drift: 14 },
  { left: '96%', top: '56%', size: 28, tone: 'coral', shape: 0, spin: -21, delay: 1.2, drift: 10 },
  { left: '20%', top: '13%', size: 18, tone: 'ocean', shape: 1, spin: -29, delay: 2.5, drift: 10 },
  { left: '71%', top: '94%', size: 22, tone: 'mango', shape: 0, spin: 27, delay: 3.0, drift: 9 },
];

const STAR_DOTS = [
  { left: '3%', top: '46%', size: 6, tone: 'lagoon', delay: 2.8, drift: 12 },
  { left: '88%', top: '45%', size: 5, tone: 'mango', delay: 1.5, drift: 13 },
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

/* Every post-it is the same square, so a long title has to shrink to fit
   rather than stretching its note. Pure CSS can't measure text, so this
   steps the font size down until the content stops overflowing. Runs after
   each render and on resize, and it works for notes Milo adds later. */
function fitStickyText() {
  var notes = document.querySelectorAll('.board .sticky');
  for (var i = 0; i < notes.length; i++) {
    var note = notes[i];
    var body = note.querySelector('.sticky-title');
    if (!body) continue;
    /* The magnet layout sizes its own letters and the note grows to fit them,
       so there is nothing to shrink. Left running, this just walked the title
       size down to its floor for no effect. */
    if (body.querySelector('.mag-line')) continue;
    body.style.fontSize = '';
    var max = parseFloat(getComputedStyle(body).fontSize);
    var size = max;
    /* clientHeight is the padding box, which is what the text has to live in. */
    var room = function () { return note.scrollHeight <= note.clientHeight + 0.5; };
    while (!room() && size > max * 0.56) {
      size -= 0.5;
      body.style.fontSize = size + 'px';
    }
  }
}

var fitFrame = null;
window.addEventListener('resize', function () {
  if (fitFrame !== null) cancelAnimationFrame(fitFrame);
  fitFrame = requestAnimationFrame(function () { fitFrame = null; fitStickyText(); });
});


/* The nav is fixed and 72px tall, so a raw #anchor jump buries the heading
   underneath it. These scroll with an offset instead. */
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('[data-anchor]');
  if (!a) return;
  const target = document.getElementById(a.dataset.anchor);
  if (!target) return;
  ev.preventDefault();
  /* scrollIntoView, not a computed offset. The old version measured the
     target's position once and scrolled to that number — but the case study
     images above it are lazy-loaded, so they finish loading mid-scroll, the
     page grows underneath, and the scroll lands somewhere else entirely.
     scrollIntoView keeps tracking the element, and scroll-margin-top in the
     CSS keeps it clear of the fixed nav. */
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});


/* Chart tooltips. Delegated, so it works for every chart on the page and
   survives a re-render. */
document.addEventListener('pointerover', (ev) => {
  const pt = ev.target.closest('.chart-pt');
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
  const pt = ev.target.closest('.chart-pt');
  if (!pt) return;
  pt.classList.remove('is-on');
  const tip = pt.closest('.chart') && pt.closest('.chart').querySelector('.chart-tip');
  if (tip) tip.hidden = true;
});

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

applyView(readLocation().view);
pushRoute(true);
render();
console.log('%cMilo Lin portfolio ' + VERSION_LABEL + ' (standalone preview)', 'color:#22d3ee');
"""


html = rf"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Milo Lin — Product · Marketing · CGI</title>
<meta name="description" content="Portfolio of Milo Lin — product management, marketing media, CGI and game art.">
<link rel="canonical" href="">
<meta property="og:type" content="website">
<meta property="og:title" content="Milo Lin — Product · Marketing · CGI">
<meta property="og:description" content="Portfolio of Milo Lin — product management, marketing media, CGI and game art.">
<meta name="twitter:card" content="summary_large_image">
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
/* Where assets/ is, worked out from this script's own URL. The same file is
   loaded by a page at the site root and by pages one level down (/product,
   /way-of-boats), so a hard-coded "assets/" would break half of them. Reading
   it off the script element is right on https and from a double-clicked
   file:// page alike. */
var ASSET_BASE = (function () {{
  var s = document.currentScript;
  if (!s) {{
    var all = document.getElementsByTagName('script');
    for (var i = all.length - 1; i >= 0; i--) {{
      if (all[i].src && /site\.js(\?|$)/.test(all[i].src)) {{ s = all[i]; break; }}
    }}
  }}
  if (s && s.src) return s.src.replace(/[^\/]*$/, '').replace(/js\/$/, '');
  return 'assets/';
}})();

/* Image URLs travel through the data as "@a/images/..." tokens and only become
   real URLs here. Every piece of markup on the page is written into #root, so
   resolving on the way in catches src, srcset, href and url() in one place
   without the renderer having to know assets/ exists. */
var resolveA = function (s) {{ return String(s).split('@a/').join(ASSET_BASE); }};

(function interceptRoot() {{
  var el = document.getElementById('root');
  var d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (!el || !d) return;
  Object.defineProperty(el, 'innerHTML', {{
    get: function () {{ return d.get.call(this); }},
    set: function (v) {{ d.set.call(this, resolveA(v)); }},
    configurable: true,
  }});
}})();

{image_map}
{content_js}
{roles_js}

/* roles.txt is the editable layer. It carries the words, the order and the
   grouping; the data file keeps brand colour, logo, lane tags and the ISO
   sort date. Merging by id means editing the text file can never silently
   drop a logo or unhook a role from its lane. */
function applyRolesFile(data) {{
  if (!ROLES_FILE) return data;
  const byId = new Map();
  (data.experienceGroups || []).forEach((g) => (g.items || []).forEach((e) => byId.set(e.id, e)));

  data.experienceGroups = ROLES_FILE.map((g) => ({{
    key: g.key,
    label: g.label,
    note: g.note,
    items: (g.items || []).map((r) => {{
      const base = byId.get(r.id) || {{}};
      const merged = Object.assign({{}}, base, r);
      /* An empty bullet list in the file means "no bullets", not "fall back
         to the old ones" — otherwise deleting a bullet would do nothing. */
      merged.bullets = r.bullets || [];
      if (!merged.startISO && base.startISO) merged.startISO = base.startISO;
      return merged;
    }}),
  }})).filter((g) => g.items.length);
  return data;
}}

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
html = html.replace("{CASE_STUDIES_JSON}", json.dumps(case_studies, ensure_ascii=False))
html = html.replace("${BRAND_LIT}", lit)
html = html.replace("${BRAND_HERO_MEDIA}", media)
html = html.replace("${BRAND_HASPHOTO}", " has-photo" if brand["background"] else "")
html = html.replace(
    "${BRAND_BGIMG}",
    f'<img class="backdrop-photo" src="{brand["background"]}" alt="">' if brand["background"] else "",
)
if brand["css"]:
    html = html.replace("</head>", f"<style id=\"brand-overrides\">{brand['css']}</style>\n</head>")


# ── 9. One file per page ────────────────────────────────────────────────────
# GitHub Pages serves static files only, so a URL like /product has to BE a
# file. Two mechanisms, and the site needs both:
#
#   404.html  — a copy of the page. Pages serves it for any path it has no
#               file for, and the router then reads the path. This is what
#               makes all 45 routes work, jobs and projects included.
#   <slug>/index.html — a real file for the handful of pages worth sharing.
#               These return 200 instead of 404 and, more to the point, carry
#               their own baked <title> and og: tags. A link crawler does not
#               run the JS, so without this every shared link would preview as
#               the home page.
#
# The per-page copies are ~1.3 MB each, which is why only the lanes and case
# studies get one rather than all 45 routes.

def head_meta(src, title, desc):
    out = src
    out = re.sub(r"<title>.*?</title>", "<title>" + html_escape(title) + "</title>", out, count=1, flags=re.S)
    for attr, key in (("name", "description"), ("property", "og:description")):
        out = re.sub(r'(<meta ' + attr + r'="' + re.escape(key) + r'" content=")[^"]*(")',
                     lambda m: m.group(1) + html_escape(desc) + m.group(2), out, count=1)
    out = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
                 lambda m: m.group(1) + html_escape(title) + m.group(2), out, count=1)
    return out


def html_escape(v):
    return (str(v).replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


def split_out_assets(html):
    """Pull the stylesheet and the script out of the page into real files.

    Returns the HTML shell, which is now a few KB of markup plus two links.
    Tokens are resolved per destination, because a relative URL means a
    different thing depending on which file it is written in:

      in assets/css/site.css   @a/fonts/x.woff2 -> ../fonts/x.woff2
      in a root page           @a/images/y.webp -> assets/images/y.webp
      in /product/index.html   @a/images/y.webp -> ../assets/images/y.webp
      in assets/js/site.js     left as a token, resolved in the browser

    The script keeps its tokens because one shared file is loaded from both
    depths; ASSET_BASE in the browser is what settles it.
    """
    style = re.search(r"<style>\n(.*?)\n</style>", html, re.S)
    if not style:
        raise SystemExit("build: could not find the <style> block to extract")
    sheet = style.group(1)
    html = html[:style.start()] + '<link rel="stylesheet" href="@a/css/site.css">' + html[style.end():]

    # The brand overrides have to stay *after* index.css so replaceables/Brand
    # keeps winning. Same file, appended, same outcome.
    for m in list(re.finditer(r'<style id="brand-overrides">(.*?)</style>\n?', html, re.S)):
        sheet += "\n\n/* ── replaceables/Brand ── */\n" + m.group(1)
        html = html.replace(m.group(0), "")

    script = re.search(r"<script>\n(.*?)\n</script>", html, re.S)
    if not script:
        raise SystemExit("build: could not find the <script> block to extract")
    code = script.group(1)
    html = (html[:script.start()]
            + '<script src="@a/js/site.js"></script>'
            + html[script.end():])

    assets = ROOT / "assets"
    if assets.is_dir():
        shutil.rmtree(assets)          # stale images would linger forever
    for rel, blob in ASSET_FILES.items():
        dest = assets / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(blob)

    (assets / "css").mkdir(parents=True, exist_ok=True)
    (assets / "js").mkdir(parents=True, exist_ok=True)
    (assets / "css" / "site.css").write_text(sheet.replace("@a/", "../"))
    (assets / "js" / "site.js").write_text(code)

    total = sum(len(b) for b in ASSET_FILES.values())
    print(f"  assets: {len(ASSET_FILES)} files, {total / 1048576:.1f} MB"
          f"  +  site.css ({len(sheet) / 1024:.0f} KB)"
          f"  +  site.js ({len(code) / 1024:.0f} KB)")
    return html


def depth_links(html, depth):
    """Point a page's asset links at the right place for how deep it sits."""
    return html.replace("@a/", ("../" * depth) + "assets/")


def fallback_page(html):
    """404.html, which cannot have its asset links fixed at build time.

    Pages serves this file for every path it has no file for, and the URL bar
    still shows whatever the visitor typed. That path is the base every
    relative URL in the file resolves against, so a baked-in "assets/..."
    is right for /site/some-job and wrong for /site/some-job/ — one stray
    trailing slash and the page arrives with no stylesheet at all.

    So this one page works its own root out at runtime: strip the last
    segment off the path and everything hangs off that. The script is
    appended on DOMContentLoaded rather than inserted inline, because a
    dynamically added script runs as soon as it loads, which can be before
    #root exists.
    """
    boot = """<script>
(function () {
  var root = location.pathname.replace(/\\/[^\\/]*\\/?$/, '/');
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = root + 'assets/css/site.css';
  document.head.appendChild(link);
  function go() {
    var s = document.createElement('script');
    s.src = root + 'assets/js/site.js';
    document.body.appendChild(s);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', go);
  } else { go(); }
})();
</script>"""
    out = html.replace('<link rel="stylesheet" href="@a/css/site.css">', boot, 1)
    out = out.replace('<script src="@a/js/site.js"></script>', "", 1)
    # The stylesheet and the script are the two that matter and they are now
    # runtime-resolved. Anything else left in the shell — only the optional
    # backdrop image — takes the ordinary root prefix, which is correct for
    # the no-trailing-slash URLs the router actually produces.
    return depth_links(out, 0)


def write_pages(html):
    name = "Milo Lin"
    pages = []

    # lane pages, slugs matching LANE_SLUGS in the router
    lane_slugs = {"product": "product", "motion": "motiongraphics", "cgi": "cgi",
                  "other": "other-projects"}
    data_src = read("data/portfolio.data.js")
    for m in re.finditer(r"key: '(product|motion|cgi|other)',\s*\n\s*label: '([^']*)'", data_src):
        key, label = m.group(1), m.group(2).encode().decode("unicode_escape")
        pages.append((lane_slugs[key], f"{label} \u2014 {name}",
                      f"{label} work by {name} \u2014 selected projects and roles."))

    for c in case_studies:
        pages.append((slugify_py(c["title"]) or slugify_py(c["id"]),
                      f"{c['title']} \u2014 {name}",
                      c.get("summary") or f"A case study by {name}."))

    written = 0
    for slug, title, desc in pages:
        if not slug:
            continue
        folder = ROOT / slug
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "index.html").write_text(depth_links(head_meta(html, title, desc), 1))
        written += 1

    (ROOT / "404.html").write_text(fallback_page(html))

    # Without this GitHub Pages runs the files through Jekyll first, which
    # quietly drops anything whose name starts with an underscore.
    (ROOT / ".nojekyll").write_text("")
    print(f"  pages: {written} with their own meta, plus 404.html for the other routes")


html = split_out_assets(html)

out = ROOT / "index.html"
out.write_text(depth_links(html, 0))
print(f"wrote {out.name}  ({len(depth_links(html, 0)) / 1024:.0f} KB)")
write_pages(html)
print("Double-click index.html to open it. No server, no npm.")
