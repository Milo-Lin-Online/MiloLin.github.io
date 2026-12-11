#!/usr/bin/env python3
"""Convert a Display P3 / HDR (PQ) image to sRGB for the web.

Why this exists
---------------
Photos exported from recent iPhones and Macs are often Display P3 with an
SMPTE ST 2084 (PQ) transfer curve — an HDR encoding. Browsers only render
that correctly when the ICC profile travels with the file. Strip the profile
(which most resize/convert steps do silently) and the browser reads HDR
numbers as if they were plain sRGB. The result looks washed out and flat, as
though someone pulled the saturation down.

Naively re-embedding the profile isn't enough either, because not every
browser honours it. This converts the pixels properly instead, so the file is
genuinely sRGB and looks right everywhere.

The steps are:
  1. undo the PQ curve to get linear display light, in nits
  2. scale so SDR diffuse white (203 nits, per ITU-R BT.2408) lands at 1.0
  3. rotate Display P3 primaries to sRGB primaries (both D65)
  4. re-encode with the sRGB transfer function

Usage
-----
    python3 tools/convert_photo.py input.png public/media/profile-cutout
    # writes profile-cutout.webp (900px) and profile-cutout@2x.webp (1600px)
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

# PQ constants, SMPTE ST 2084.
M1, M2 = 2610 / 16384, 2523 / 4096 * 128
C1, C2, C3 = 3424 / 4096, 2413 / 4096 * 32, 2392 / 4096 * 32

# Display P3 → sRGB. Both use D65, so no chromatic adaptation is needed.
P3_TO_SRGB = np.array(
    [
        [1.2249401, -0.2249401, 0.0],
        [-0.0420569, 1.0420569, 0.0],
        [-0.0196376, -0.0786361, 1.0982737],
    ]
)

# SDR diffuse white in nits (ITU-R BT.2408). Lower this to brighten the
# result, raise it to darken.
DIFFUSE_WHITE = 203.0


def pq_to_linear(values):
    """PQ-encoded 0..1 → linear display light in nits."""
    e = np.power(np.clip(values, 0, 1), 1 / M2)
    return np.power(np.clip(e - C1, 0, None) / (C2 - C3 * e), 1 / M1) * 10000.0


def linear_to_srgb(values):
    """Linear 0..1 → sRGB-encoded 0..1."""
    return np.where(
        values <= 0.0031308, values * 12.92, 1.055 * np.power(values, 1 / 2.4) - 0.055
    )


def convert(path):
    """Returns an sRGB RGBA image, converting only if the source needs it."""
    src = Image.open(path)
    im = src.convert("RGBA")
    icc = src.info.get("icc_profile") or b""

    # Read the profile description properly. A raw byte search doesn't work:
    # ICC v4 stores the description as UTF-16, so "PQ" is "P\0Q" in the file
    # and a plain `b"PQ" in icc` test silently misses it.
    desc = ""
    if icc:
        import io

        from PIL import ImageCms

        try:
            prof = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            desc = (ImageCms.getProfileDescription(prof) or "").strip()
        except Exception:
            desc = ""
    print(f"  ICC profile: {desc or '(none)'}")

    is_pq = "2084" in desc or "PQ" in desc.upper()

    if not is_pq:
        print("  source is not PQ-encoded — passing the pixels through unchanged")
        return im

    print("  source is Display P3 / PQ — converting to sRGB")
    a = np.asarray(im).astype(np.float64) / 255.0
    rgb, alpha = a[..., :3], a[..., 3]

    lin = np.clip(pq_to_linear(rgb) / DIFFUSE_WHITE, 0, None)
    lin = np.clip(lin @ P3_TO_SRGB.T, 0, 1)
    srgb = np.clip(linear_to_srgb(lin), 0, 1)

    out = np.dstack([srgb * 255, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)

    source, stem = Path(sys.argv[1]), Path(sys.argv[2])
    print(f"reading {source}")
    im = convert(source)

    # Trim fully transparent edges so the cut-out sits tight in its box.
    bbox = im.split()[3].getbbox()
    if bbox:
        im = im.crop(bbox)

    stem.parent.mkdir(parents=True, exist_ok=True)
    for suffix, width, quality in (("", 900, 88), ("@2x", 1600, 84)):
        out = im.copy()
        out.thumbnail((width, width * 3), Image.LANCZOS)
        target = stem.with_name(stem.name + suffix).with_suffix(".webp")
        out.save(target, "WEBP", quality=quality, method=6)
        size = target.stat().st_size / 1024
        print(f"  wrote {target}  {out.size[0]}x{out.size[1]}  {size:.0f} KB")


if __name__ == "__main__":
    main()
