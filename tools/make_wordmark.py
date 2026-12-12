#!/usr/bin/env python3
"""Build the masthead graphic from a flat screenshot of the drawn name.

    python3 tools/make_wordmark.py drawing.png portrait.webp public/media/wordmark
    python3 tools/make_wordmark.py drawing.png --white public/media/wordmark-white

Pass `--white` in place of a portrait for the hero version: white letters, no
photo, for sitting over a darkened image.

What it does
------------
1. Separates the ink from the page. The dotted grid behind the drawing is
   light grey (~#e8e8e8), so a luminance threshold at 125 keeps the strokes
   and drops the dots.
2. Closes small breaks in the outlines, then flood-fills from the border to
   find "outside". Anything enclosed is a letter body and gets filled solid.
3. Reconstructs the O. In the source screenshot a photo was pasted over it,
   so only the bottom arc survives — not enough to trace. O_* below places a
   ring sized to the other letters; adjust those numbers if it sits wrong.
4. Composites the real portrait BEHIND the letters, so it shows through the
   O's counter and around the gaps.
"""

import os
import sys

import cv2
import numpy as np
from PIL import Image

INK_RGB = (38, 27, 20)     # brown-black, matching --driftwood
INK_THRESHOLD = 125        # above this is page or dotted grid
CLOSE_PX = 15              # seals small breaks before filling

# The reconstructed o. It is LOWERCASE: x-height tall, sitting on the same
# baseline as the capitals rather than running their full height.
# Capitals in the source run roughly y150 → y850, so the baseline is ~850 and
# an x-height of ~58% puts the top of the o near y445.
BASELINE = 852
X_HEIGHT = 408
O_CENTRE = (1272, BASELINE - X_HEIGHT // 2)
O_OUTER = (168, X_HEIGHT // 2)
O_STROKE = 16
O_WOBBLE = 3.5               # how far the ring wanders off a true ellipse


def wobbly_ellipse(centre, radii, wobble, seed, points=220):
    """An ellipse that wanders, so it sits beside hand-drawn letters."""
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, 7)
    t = np.linspace(0, 2 * np.pi, points, endpoint=False)
    # A few low-frequency harmonics read as a wavering hand; high-frequency
    # noise just looks like a bad scan.
    r = 1 + wobble / 100.0 * sum(
        noise[k] * np.sin((k + 2) * t + noise[k] * 3) for k in range(5)
    )
    return np.stack([centre[0] + radii[0] * r * np.cos(t),
                     centre[1] + radii[1] * r * np.sin(t)], 1).astype(np.int32)


def main():
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(1)

    drawing, portrait, stem = sys.argv[1], sys.argv[2], sys.argv[3]
    white = portrait == "--white"
    ink_rgb = (255, 253, 248) if white else INK_RGB
    a = np.asarray(Image.open(drawing).convert("RGB"))
    h, w = a.shape[:2]

    grey = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    mx, mn = a.max(2).astype(np.int16), a.min(2).astype(np.int16)
    notbg = grey < 240

    # Drop the pasted photo: the real portrait goes in later, behind.
    colour = cv2.morphologyEx(((mx - mn) > 45).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, _, stats, _ = cv2.connectedComponentsWithStats(colour, 8)
    photo = np.zeros((h, w), bool)
    if n > 1:
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        px, py, pw, _, _ = stats[big]
        bottom = int(np.where(notbg[:, px:px + pw].mean(1) > 0.9)[0].max()) + 1
        photo[py:bottom, px:px + pw] = True
        print(f"  dropped the pasted photo at x{px}-{px + pw} y{py}-{bottom}")

    ink = ((grey < INK_THRESHOLD) & ~photo).astype(np.uint8)

    # Rebuild the O, which the pasted photo destroyed.
    outer = wobbly_ellipse(O_CENTRE, O_OUTER, O_WOBBLE, seed=7)
    inner = wobbly_ellipse(O_CENTRE, (O_OUTER[0] - 60, O_OUTER[1] - 70), O_WOBBLE, seed=19)
    cv2.polylines(ink, [outer], True, 1, O_STROKE, cv2.LINE_AA)
    cv2.polylines(ink, [inner], True, 1, O_STROKE, cv2.LINE_AA)
    print("  reconstructed the O")

    closed = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, np.ones((CLOSE_PX, CLOSE_PX), np.uint8))

    # Fill: everything the outside can't reach is a letter body.
    flood = closed.copy()
    cv2.floodFill(flood, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 2)
    enclosed = ((flood != 2) & (closed == 0)).astype(np.uint8)
    letters = ((closed > 0) | (enclosed > 0)).astype(np.uint8)

    # …except the O's counter, which must stay open so the portrait shows.
    counter = np.zeros((h, w), np.uint8)
    cv2.fillPoly(counter, [inner], 1)
    counter = cv2.erode(counter, np.ones((O_STROKE + 6, O_STROKE + 6), np.uint8))
    letters[counter > 0] = 0
    print(f"  letters cover {letters.mean() * 100:.1f}% of the frame")

    letter_alpha = cv2.GaussianBlur(letters * 255, (0, 0), 0.7).astype(np.float32) / 255.0

    if white:
        # Hero version: the letters alone, in cream, no photo at all.
        img = Image.fromarray(
            np.dstack([
                np.full((*letter_alpha.shape, 3), ink_rgb, np.float32),
                letter_alpha * 255,
            ]).astype(np.uint8),
            "RGBA",
        )
        img = img.crop(Image.fromarray((letter_alpha * 255).astype(np.uint8)).getbbox())
        print(f"  white wordmark, no photo — {img.size[0]}x{img.size[1]}")
        for suffix, width, quality in (("", 1600, 92), ("@2x", 2600, 88)):
            o = img.copy()
            o.thumbnail((width, width), Image.LANCZOS)
            target = f"{stem}{suffix}.webp"
            o.save(target, "WEBP", quality=quality, method=6)
            print(f"  wrote {target}  {o.size[0]}x{o.size[1]}  {os.path.getsize(target) / 1024:.0f} KB")
        return

    # The portrait, scaled to the o and placed IN FRONT of the letters.
    por = Image.open(portrait).convert("RGBA")
    # Head and shoulders only. The full cut-out is mostly the dark sculpture,
    # which reads as a black mass behind near-black letters.
    pw0, ph0 = por.size
    # 0.26 is just above the sculpture: measured, the first wide band of dark
    # pixels starts at 0.268 of the cut-out's height. Crop any lower and a hard
    # grey arc cuts across the word.
    por = por.crop((int(pw0 * 0.17), 0, int(pw0 * 0.83), int(ph0 * 0.26)))
    # Sized so she perches ON the o rather than swallowing it: the letter has
    # to stay readable with her in front of it.
    target_h = int(X_HEIGHT * 1.25)
    por.thumbnail((target_h * 2, target_h), Image.LANCZOS)
    pa = np.asarray(por).astype(np.float32)
    ph, pw2 = pa.shape[:2]

    layer = np.zeros((h, w, 4), np.float32)
    ox = int(O_CENTRE[0] - pw2 / 2)
    # Her lower edge lands just past the top of the o, so she sits on it and
    # overlaps the upper arc without covering the counter.
    oy = int(O_CENTRE[1] - O_OUTER[1] - ph * 0.72)
    x0, y0 = max(ox, 0), max(oy, 0)
    x1, y1 = min(ox + pw2, w), min(oy + ph, h)
    layer[y0:y1, x0:x1] = pa[y0 - oy:y1 - oy, x0 - ox:x1 - ox]

    # Standard source-over: the portrait on top, the letters beneath.
    top_a = layer[..., 3:4] / 255.0
    top_rgb = layer[..., :3]
    base_a = letter_alpha[..., None]
    base_rgb = np.full_like(top_rgb, ink_rgb, dtype=np.float32)

    out_alpha = top_a + base_a * (1 - top_a)
    safe = np.where(out_alpha > 0, out_alpha, 1)
    out_rgb = (top_rgb * top_a + base_rgb * base_a * (1 - top_a)) / safe
    out_rgb = np.clip(out_rgb, 0, 255)
    out_alpha = np.clip(out_alpha[..., 0], 0, 1)

    img = Image.fromarray(np.dstack([out_rgb, out_alpha * 255]).astype(np.uint8), "RGBA")
    img = img.crop(Image.fromarray((out_alpha * 255).astype(np.uint8)).getbbox())
    print(f"  trimmed to {img.size[0]}x{img.size[1]}")

    for suffix, width, quality in (("", 1400, 90), ("@2x", 2400, 86)):
        o = img.copy()
        o.thumbnail((width, width), Image.LANCZOS)
        target = f"{stem}{suffix}.webp"
        o.save(target, "WEBP", quality=quality, method=6)
        print(f"  wrote {target}  {o.size[0]}x{o.size[1]}  {os.path.getsize(target) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
