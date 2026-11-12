"""Retypeset the logo wordmark in Montserrat, fitted glyph-by-glyph onto the original raster.

Writes text_paths.json: {line_name: svg path data in raw-image pixel coordinates}.
"""

import json
import subprocess
from pathlib import Path

import numpy as np
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).parent
FONT = HERE.parent / "fonts" / "Montserrat.ttf"

raw = np.asarray(Image.open(HERE / "logo_raw.png").convert("RGB")).astype(float)
RH, RW = raw.shape[:2]
navy_c, bg = np.array([15, 39, 67.0]), np.array([238, 239, 233.0])
dn = np.linalg.norm(raw - navy_c, axis=2)
dp = np.minimum(np.linalg.norm(raw - bg, axis=2), np.linalg.norm(raw - 255, axis=2))
cover = dp / (dp + dn)

LINES = {"hh": ("H&H", (200, 272)), "patente": ("PATENTEB", (274, 306))}


def subpixel_edges(profile):
    """First/last crossing of 0.5 in a 0..1 profile, linearly interpolated."""
    idx = np.where(profile >= 0.5)[0]
    i0, i1 = idx.min(), idx.max()
    lo = i0 - 1 + (0.5 - profile[i0 - 1]) / (profile[i0] - profile[i0 - 1])
    hi = i1 + (profile[i1] - 0.5) / (profile[i1] - profile[i1 + 1])
    return lo + 0.5, hi + 0.5  # pixel centers -> edges


def glyph_boxes(y0, y1):
    band = cover[y0:y1]
    mask = band > 0.5
    lab, _ = ndimage.label(mask)
    boxes = []
    objs = ndimage.find_objects(lab)
    for k, sl in sorted(enumerate(objs, 1), key=lambda o: o[1][1].start):
        if (sl[1].stop - sl[1].start) < 4:
            continue
        x0, x1 = sl[1].start - 2, sl[1].stop + 2
        # Only this glyph's (slightly grown) pixels, so touching neighbours don't leak in.
        own = ndimage.binary_dilation(lab == k, iterations=1)
        cols = np.pad((band * own)[:, x0:x1], 1)
        x0 -= 1
        colprof = cols.max(0)
        rowprof = cols.max(1)
        l, r = subpixel_edges(colprof)
        t, b = subpixel_edges(rowprof)
        boxes.append((x0 + l, y0 - 1 + t, x0 + r, y0 - 1 + b))
    return boxes


def instance(weight):
    font = TTFont(FONT)
    return instantiateVariableFont(font, {"wght": weight})


def glyph_path(font, char, box, cap_box_h, line_top):
    """Path for `char` scaled so cap height = cap_box_h, centered horizontally in box."""
    gs = font.getGlyphSet()
    name = font.getBestCmap()[ord(char)]
    cap = font["OS/2"].sCapHeight
    s = cap_box_h / cap
    bp = BoundsPen(gs)
    gs[name].draw(bp)
    xmin, _, xmax, _ = bp.bounds
    cx_box = (box[0] + box[2]) / 2
    cx_g = (xmin + xmax) / 2 * s
    dx = cx_box - cx_g
    dy = line_top + cap_box_h  # baseline: font y-up -> image y-down
    sp = SVGPathPen(gs)
    gs[name].draw(TransformPen(sp, (s, 0, 0, -s, dx, dy)))
    return sp.getCommands()


def rasterize(d):
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{RW}" height="{RH}" '
        f'viewBox="0 0 {RW} {RH}"><path d="{d}" fill="#000"/></svg>'
    )
    png = subprocess.run(
        ["rsvg-convert", "-b", "white"], input=svg.encode(), capture_output=True, check=True
    ).stdout
    from io import BytesIO

    im = np.asarray(Image.open(BytesIO(png)).convert("L")).astype(float)
    return 1 - im / 255


results = {}
for key, (text, (y0, y1)) in LINES.items():
    boxes = glyph_boxes(y0, y1)
    assert len(boxes) == len(text), (key, len(boxes), boxes)
    # Cap height from the H / flat-topped letters (median of box heights, ignores overshoot).
    tops = np.median([b[1] for b in boxes])
    bots = np.median([b[3] for b in boxes])
    cap_h = bots - tops
    target = cover[y0:y1]
    best = None
    for w in range(500, 901, 50):
        font = instance(w)
        d = " ".join(glyph_path(font, ch, bx, cap_h, tops) for ch, bx in zip(text, boxes))
        r = rasterize(d)[y0:y1]
        err = np.abs(r - target).sum()
        print(f"{key} wght={w} err={err:.0f}")
        if best is None or err < best[0]:
            best = (err, w, d)
    print(f"==> {key}: best weight {best[1]}")
    results[key] = {"weight": best[1], "d": best[2]}

(HERE / "text_paths.json").write_text(json.dumps(results))
