# Company logos

Drop logo files in this folder using the **exact filenames** below. The site
already points at every one of these paths — until a file exists, that row shows
a lettered monogram instead, and nothing breaks.

## Exact filenames to use

| Filename | Company / organisation | Used by |
|---|---|---|
| `wbgames_logo.png` | WB Games Boston | Product Management Co-op |
| `draftkings_logo.png` | DraftKings | Motion Graphics Co-op |
| `schellgames_logo.png` | Schell Games | Marketing / Product Intern |
| `goodwin_logo.png` | Goodwin Law | Multimedia & Marketing Co-op |
| `lykostudios_logo.png` | Lyko Studios | Environment Art & Unity Implementor |
| `deeplight_logo.png` | Deeplight Games | Contract Artist |
| `sandbox_logo.png` | Sandbox | Project Lead |
| `sentry_logo.png` | SENTRY (DHS research org) | Video Production & Animation Intern |
| `humonlab_logo.png` | HuM0N Lab | Research Assistant, Mocap Kinetics Lab |
| `northeastern_logo.png` | Northeastern University | **4 roles** — William Stout, Immersive Media Lab, Robotics Lab, Scout |
| `reinventnews_logo.png` | Reinventing Local TV News | Animation & Marketing |
| `knack_logo.png` | Knack | 3D Modeling & Animation Tutor |
| `generate_logo.png` | Generate Product Development Studio | Art Director |
| `scout_logo.png` | Scout (Northeastern) | Animator / Videographer |
| `freelance_logo.png` | Freelance | Art Direction Consultant |
| `nuvr_logo.png` | NUVR / NUXR Club | President |
| `animationclub_logo.png` | Northeastern Animation Club | Vice President |
| `siggraph_logo.png` | SIGGRAPH | Conference Volunteer row |

That's **17 files** covering 20 roles — `northeastern_logo.png` is reused by
three roles, so you only need it once.

## Format notes

- Any background works. The build flood-fills page-white to transparent from
  the edges in, so a logo copied off a white web page comes out clean. White
  inside the mark itself is kept.
- `.svg` also works — if you use SVG, change the extension in
  `src/data/portfolio.data.js` (search for `logos/`).
- Square-ish crops look best. They render at 38×38 with 4px padding, using
  `object-fit: contain`, so nothing gets cropped.
- Dark marks are fine: a row with a logo gets a white chip, not the teal blob.
- Drop the file in and run `python3 build.py`. Nothing else to edit.

## Supplied so far

- `wbgames_logo.png` — WB Games Boston
- `generate_logo.png` — Generate Product Development Studio

## Why these aren't already included

Company logos are trademarks, and I can't download them for you. Grab each from
the company's own press or brand page — most have one. Wikipedia's article for
each company usually links the official SVG too.


---

## Two more images the site looks for

| Path | What it is |
|---|---|
| `public/media/background.png` | Whole-page background. Drop any image here and it replaces the painted shapes entirely. Rename yours to exactly this. |
| `public/media/profile-cutout.png` | Background-removed portrait with transparency. Used automatically when present; the full photo shows until then. |

Both fail silently if missing — nothing breaks, you just get the painted
background and the uncut photo.
