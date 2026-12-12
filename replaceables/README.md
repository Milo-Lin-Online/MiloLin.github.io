# Replaceables

Everything in here can be swapped without touching code. Drop a file in,
rebuild, done.

```
replaceables/
  Background/    the painting behind the whole site
  Hero/          the moving image behind your name at the top
  Brand/
    colors.txt   every colour on the site
    Header/      drop a font file here → used for all headings
    Body/        drop a font file here → used for all body text
```

---

## Background/

Drop **one** image here and it becomes the background of the entire page,
with the parallax drift. Any of `.jpg .png .webp .avif`.

Nothing in the folder → the painted SVG shows instead. Nothing breaks.

Make it **tall** — at least 2000px — since it stretches down the whole page.

## Hero/

Drop **one** file here and it plays behind your name at the top of the site.

- `.gif` — plays automatically, loops forever
- `.mp4` / `.webm` — plays automatically, loops, muted (browsers require muted
  for autoplay, so don't rely on sound)
- `.jpg` / `.png` / `.webp` — a still image works too

A dark screen sits over it at 50% so the white lettering stays readable.
Nothing in the folder → the hero falls back to the cream page, and your name
goes dark instead of white, automatically.

## Brand/colors.txt

One `name: hex` per line. `#` starts a comment. Delete a line to fall back to
the built-in default.

## Brand/Header/ and Brand/Body/

Drop a font file in either folder and it becomes that family across the whole
site. Accepts `.woff2 .woff .ttf .otf`.

- **Header/** → every heading, your name in the nav, section titles
- **Body/** → paragraphs, labels, buttons, everything else

**Prefer `.woff2`.** It's roughly half the size of `.ttf` for the same font,
and the whole web uses it. If you only have a `.ttf` or `.otf`, it still
works — it's just a slower first load.

Several weights of the same family? Drop them all in. Name them so the weight
is in the filename and they'll be matched up:

```
Brand/Header/
  MyFont-Regular.woff2
  MyFont-Bold.woff2
  MyFont-Black.woff2
```

Recognised in a filename: `thin` `extralight` `light` `regular` `book`
`medium` `semibold` `bold` `extrabold` `black` `heavy`, and `italic`.
Anything unrecognised is treated as regular weight.

Empty folder → the site keeps using Montserrat.

### Where to find fonts you can legally use

Google Fonts (`fonts.google.com`) — free for commercial use, download the
family and drop the `.ttf` files in. Or any font you've bought a licence for.
