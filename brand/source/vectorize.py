"""Rebuild the H&H Patente B logo from the low-res raster as a clean SVG."""

import json
import re
import sys
from pathlib import Path

import numpy as np
import vtracer
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).parent
SCALE = 8
BLUR = float(sys.argv[1]) if len(sys.argv) > 1 else 0.65
CORNER = int(sys.argv[2]) if len(sys.argv) > 2 else 60
LENGTH = float(sys.argv[3]) if len(sys.argv) > 3 else 4.0

NAVY = "#0F2743"
GREEN = "#009246"  # official Italian flag green
RED = "#CE2B37"  # official Italian flag red
WHITE = "#FFFFFF"

raw = Image.open(HERE / "logo_raw.png").convert("RGB")
W, H = raw.size
big = np.asarray(raw.resize((W * SCALE, H * SCALE), Image.LANCZOS)).astype(float)
small = np.asarray(raw).astype(int)

bg = np.array([238, 239, 233.0])
navy_c = np.array([15, 39, 67.0])

# --- flag band (from the raw image) ---
r, g, b = small[..., 0], small[..., 1], small[..., 2]
green_s = (g > r + 40) & (g > b + 20)
red_s = (r > g + 60) & (r > b + 50)
white_s = small.min(2) > 248
band_rows = np.where(green_s.any(1) | red_s.any(1))[0]
y0, y1 = band_rows.min(), band_rows.max()


def edge_fit(mask, side):
    """Fit x = a*y + b to the left/right edge of a mask, per row, over the band."""
    ys, xs = [], []
    for y in range(y0 + 2, y1 - 1):
        cols = np.where(mask[y])[0]
        if len(cols):
            ys.append(y)
            xs.append(cols.min() if side == "left" else cols.max() + 1)
    return np.polyfit(ys, xs, 1)


def x_at(fit, y):
    return float(np.polyval(fit, y))


# Use sub-pixel row coverage to find top/bottom of the bar.
flag_any = green_s | red_s | white_s
col_profile = flag_any[:, 60:260].mean(1)
rows = np.where(col_profile > 0.5)[0]
top, bot = rows.min(), rows.max() + 1

g_left, g_right = edge_fit(green_s, "left"), edge_fit(green_s, "right")
r_left, r_right = edge_fit(red_s, "left"), edge_fit(red_s, "right")


def para(lfit, rfit):
    pts = [
        (x_at(lfit, top), top),
        (x_at(rfit, top), top),
        (x_at(rfit, bot), bot),
        (x_at(lfit, bot), bot),
    ]
    return " ".join(f"{x * SCALE:.1f},{y * SCALE:.1f}" for x, y in pts)


flag_svg = (
    f'<polygon fill="{GREEN}" points="{para(g_left, g_right)}"/>'
    f'<polygon fill="{WHITE}" points="{para(g_right, r_left)}"/>'
    f'<polygon fill="{RED}" points="{para(r_left, r_right)}"/>'
)

# --- navy mask from the upscaled image, excluding the flag band ---
# Soft "ink coverage" field at source resolution: 0 = background, 1 = navy.
# Interpolating and blurring this field (not a hard mask) gives smooth anti-staircase contours.
s = small.astype(float)
d_navy = np.linalg.norm(s - navy_c, axis=2)
d_paper = np.minimum(np.linalg.norm(s - bg, axis=2), np.linalg.norm(s - 255.0, axis=2))
cover = d_paper / (d_paper + d_navy + 1e-6)
cover_img = Image.fromarray((cover * 255).astype(np.uint8))
cover_big = np.asarray(cover_img.resize((W * SCALE, H * SCALE), Image.BICUBIC)).astype(float) / 255
cover_big = ndimage.gaussian_filter(cover_big, sigma=SCALE * BLUR)
navy = cover_big > 0.5
band = slice((top - 1) * SCALE, (bot + 1) * SCALE)
navy[band] = False
lab, n = ndimage.label(navy)
sizes = ndimage.sum(navy, lab, range(1, n + 1))
navy = np.isin(lab, np.where(sizes >= 40 * SCALE)[0] + 1)

# The wordmark below the flag is retypeset in Montserrat (textfit.py), so trace only the mark.
TEXT_TOP = 200
mark = navy.copy()
mark[TEXT_TOP * SCALE :] = False

mask_img = Image.fromarray(np.where(mark, 0, 255).astype(np.uint8)).convert("RGB")
mask_path = HERE / "navy_mask.png"
mask_img.save(mask_path)
traced = HERE / "navy_traced.svg"
vtracer.convert_image_to_svg_py(
    str(mask_path),
    str(traced),
    colormode="binary",
    mode="spline",
    filter_speckle=8,
    corner_threshold=CORNER,
    length_threshold=LENGTH,
    splice_threshold=45,
    path_precision=2,
)
svg_txt = traced.read_text()
paths = re.findall(r"<path[^>]*/>", svg_txt)
navy_svg = "".join(
    re.sub(r'fill="[^"]*"', f'fill="{NAVY}"', p) for p in paths
)

text = json.loads((HERE / "text_paths.json").read_text())
text_svg = (
    f'<g fill="{NAVY}" transform="scale({SCALE})">'
    + "".join(f'<path d="{t["d"]}"/>' for t in text.values())
    + "</g>"
)


def write_svg(name, body, bottom):
    """Crop to content: x from the flag bar, y from the car roof down to `bottom`."""
    ys, xs = np.where(mark)
    pad = 6 * SCALE
    minx = x_at(g_left, bot) * SCALE - pad
    maxx = x_at(r_right, top) * SCALE + pad
    miny, maxy = ys.min() - pad, bottom + pad
    vb = f"{minx:.0f} {miny:.0f} {maxx - minx:.0f} {maxy - miny:.0f}"
    (HERE / name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>\n')
    return vb


mark_body = f'<g fill-rule="evenodd">{navy_svg}</g>{flag_svg}'
print("logo", write_svg("logo.svg", mark_body + text_svg, 301 * SCALE), file=sys.stderr)
print("mark", write_svg("logo-mark.svg", mark_body, bot * SCALE), file=sys.stderr)
