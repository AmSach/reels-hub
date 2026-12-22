"""
Generates Phase-0-grade dithered biome parallax silhouettes, gilded vanity mirror, and organic ground strata.
Matches assets/phase0/parallax_2_horizon.png and parallax_3_mid_hills.png craft:
  - 4x4 Bayer ordered dithering along every slope gradient, snow facet & valley mist veil
  - Crisp 2-3px lit crest rims separating layered mountains cleanly from twilight sky
  - Organic multi-tiered pine boughs, clustered maple/apple foliage, swaying leafy bamboo, curved roofs
Outputs strictly to her-garden-2d/assets/world/ (zero edits to assets/phase0/):
  - bg_orchard.png       (480x140, rolling dithered amber hills, cider barn, stone silo, windmill, maples)
  - bg_bamboo.png        (480x140, misty jade forest, segmented leafy bamboo, arched stone moon-bridge)
  - bg_lotus.png         (480x140, rainy violet ridges, curved-eave lakeside pavilions, lotus pads)
  - bg_winter.png        (480x140, faceted snowy alpine peaks, tiered snow-laden pines, curved torii)
  - wardrobe_mirror.png  (32x40, ornate gilded vanity mirror w/ tiny flowers & ribbon hook)
  - ground_strata.png    (64x48, organic earthy soil/slate strata w/ pebbles & roots)
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image, ImageDraw

PROJECT_ROOT = Path("E:/creative-code-reels/her-garden-2d")
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "world"

PAL: Dict[str, Tuple[int, int, int]] = {
    k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16))
    for k, v in json.loads(PALETTE_PATH.read_text(encoding="utf-8"))["colors"].items()
}

# Canonical 4x4 Bayer matrix normalized to [0..15] / 16 matching Phase 0 sky & hills.
BAYER_4 = (
    np.array(
        [
            [0, 8, 2, 10],
            [12, 4, 14, 6],
            [3, 11, 1, 9],
            [15, 7, 13, 5],
        ],
        dtype=np.float32,
    )
    / 16.0
)


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    r, g, b = PAL[name]
    return (r, g, b, alpha)


def add_outline(image: Image.Image, ink: str = "ink_deep") -> Image.Image:
    pixels = np.array(image, dtype=np.uint8)
    opaque = pixels[:, :, 3] > 128
    border = np.zeros_like(opaque)
    border[1:, :] |= opaque[:-1, :]
    border[:-1, :] |= opaque[1:, :]
    border[:, 1:] |= opaque[:, :-1]
    border[:, :-1] |= opaque[:, 1:]
    border &= ~opaque
    or_, og, ob = PAL[ink]
    pixels[border] = (or_, og, ob, 255)
    return Image.fromarray(pixels)


def wrap_ridge_y(base_y: float, freqs: List[Tuple[float, float, float]], w: int = 480) -> np.ndarray:
    """Computes a smooth periodic ridge profile across [0..w) so parallax wraps cleanly."""
    xs = np.arange(w, dtype=np.float32)
    ys = np.full(w, base_y, dtype=np.float32)
    for amp, freq, phase in freqs:
        ys += np.sin((xs / w) * 2.0 * math.pi * freq + phase) * amp
    return np.rint(ys).astype(np.int32)


def paint_dithered_ridge(
    arr: np.ndarray,
    ridge_y: np.ndarray,
    crest_rgb: Tuple[int, int, int],
    mid_rgb: Tuple[int, int, int],
    deep_rgb: Tuple[int, int, int],
    rim_px: int = 3,
    band_px: int = 18,
    alpha: int = 255,
    mist_bottom: bool = False,
) -> None:
    """Paints a periodic hill band using Phase 0 Bayer 4x4 ordered dithering from crest to deep base."""
    h, w, _ = arr.shape
    ys = np.arange(h)[:, None]
    ry = ridge_y[None, :]
    depth = ys - ry
    mask = depth >= 0
    bayer = np.tile(BAYER_4, (h // 4 + 1, w // 4 + 1))[:h, :w]

    # Step 1: Crisp lit crest -> mid tone ordered dither.
    t_top = np.clip(depth / max(1.0, float(rim_px + 5)), 0.0, 1.0)
    use_mid = t_top > bayer
    # Step 2: Mid tone -> deep shadow ordered dither.
    t_bot = np.clip((depth - (rim_px + 4)) / max(1.0, float(band_px)), 0.0, 1.0)
    use_deep = t_bot > bayer

    layer = np.zeros_like(arr)
    for c in range(3):
        col = np.where(use_deep, deep_rgb[c], np.where(use_mid, mid_rgb[c], crest_rgb[c]))
        layer[:, :, c] = np.where(mask, col, 0)
    layer[:, :, 3] = np.where(mask, alpha, 0)

    if mist_bottom:
        t_mist = np.clip((ys - (h - 20)) / 20.0, 0.0, 1.0)
        layer[:, :, 3] = np.where(mask & (t_mist > bayer * 1.4), np.minimum(layer[:, :, 3], 235), layer[:, :, 3])

    # Manual alpha composite strictly over existing pixels.
    src_a = layer[:, :, 3:4].astype(np.float32) / 255.0
    dst_a = arr[:, :, 3:4].astype(np.float32) / 255.0
    out_a = src_a + dst_a * (1.0 - src_a)
    safe_a = np.where(out_a > 1e-5, out_a, 1.0)
    out_rgb = (layer[:, :, :3].astype(np.float32) * src_a + arr[:, :, :3].astype(np.float32) * dst_a * (1.0 - src_a)) / safe_a
    arr[:, :, :3] = np.clip(np.rint(out_rgb), 0, 255).astype(np.uint8)
    arr[:, :, 3:4] = np.clip(np.rint(out_a * 255.0), 0, 255).astype(np.uint8)


def draw_pixel_pine(
    d: ImageDraw.ImageDraw,
    cx: int,
    base_y: int,
    height: int,
    snow_on_top: bool,
    dark_col: Tuple[int, int, int, int],
    mid_col: Tuple[int, int, int, int],
    hi_col: Tuple[int, int, int, int],
    trunk_col: Tuple[int, int, int, int],
) -> None:
    """Detailed multi-tiered evergreen spruce matching Phase 0 Hi-Bit foliage craft (zero bare cones!)."""
    # Grounded wooden trunk segment peeking at base.
    tw = max(2, height // 14)
    d.rectangle([cx - tw // 2, base_y - 5, cx + tw // 2, base_y + 1], fill=trunk_col)
    tiers = max(4, min(6, height // 6))
    for i in range(tiers):
        t = i / (tiers - 1)
        ty_top = int(base_y - height + t * (height - 10))
        ty_bot = ty_top + int(height * 0.24) + 3
        half_w = int(3 + t * (height * 0.34))
        # Jagged drooping outer boughs.
        d.polygon(
            [
                (cx, ty_top),
                (cx - half_w, ty_bot - 1),
                (cx - half_w + 2, ty_bot + 1),
                (cx - 2, ty_bot - 1),
                (cx, ty_bot + 1),
                (cx + 2, ty_bot - 1),
                (cx + half_w - 2, ty_bot + 1),
                (cx + half_w, ty_bot - 1),
            ],
            fill=dark_col,
        )
        # Mid-tone sunlit left face of bough tier.
        d.polygon(
            [
                (cx, ty_top + 1),
                (cx - half_w + 1, ty_bot - 2),
                (cx - 1, ty_bot - 2),
            ],
            fill=mid_col,
        )
        if snow_on_top:
            # Irregular drifted snow pillows along upper left/center bough tips only.
            sw = max(2, half_w - 1)
            d.polygon(
                [
                    (cx, ty_top),
                    (cx - sw, ty_top + 4 + (i % 2)),
                    (cx - sw // 2, ty_top + 3),
                    (cx + 1, ty_top + 4),
                    (cx + sw - 2, ty_top + 3 + (i % 2)),
                ],
                fill=hi_col,
            )


def draw_pixel_foliage_crown(
    d: ImageDraw.ImageDraw,
    cx: int,
    base_y: int,
    rad: int,
    shadow_col: Tuple[int, int, int, int],
    mid_col: Tuple[int, int, int, int],
    lit_col: Tuple[int, int, int, int],
    trunk_col: Tuple[int, int, int, int],
    with_trunk: bool = True,
) -> None:
    """Clustered pixel foliage canopy matching Phase 0 rounded tree silhouettes (zero floating eggs)."""
    if with_trunk:
        d.rectangle([cx - 2, base_y - rad, cx + 1, base_y + 2], fill=trunk_col)
    lobes = [(-rad // 2, -rad // 3, int(rad * 0.72)), (rad // 2, -rad // 4, int(rad * 0.68)), (0, -rad + 2, int(rad * 0.85))]
    for ox, oy, r in lobes:
        d.ellipse([cx + ox - r, base_y + oy - r, cx + ox + r, base_y + oy + r], fill=shadow_col)
    for ox, oy, r in lobes:
        r2 = max(2, r - 1)
        d.ellipse([cx + ox - r2, base_y + oy - r2 - 1, cx + ox + r2 - 1, base_y + oy + r2 - 2], fill=mid_col)
    # Warm sunlit top-left leaf highlight tufts.
    d.ellipse([cx - rad // 2 - 2, base_y - rad - 1, cx + 2, base_y - rad // 2], fill=lit_col)
    d.ellipse([cx - rad + 1, base_y - rad // 2 - 2, cx - 2, base_y - rad // 4], fill=lit_col)


def build_bg_orchard() -> Image.Image:
    w, h = 480, 140
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    # Layer 1: Distant misty plum-peach hills with Phase 0 Bayer stipple!
    far_y = wrap_ridge_y(70, [(14, 2, 0.25), (6, 4, 1.3), (3, 7, 2.2)], w)
    paint_dithered_ridge(arr, far_y, (194, 140, 148), (156, 108, 126), (122, 86, 110), rim_px=3, band_px=20, alpha=230)

    # Layer 2: Rolling amber autumn ridge.
    mid_y = wrap_ridge_y(88, [(10, 3, 1.4), (5, 5, 0.4), (2, 8, 2.8)], w)
    paint_dithered_ridge(arr, mid_y, (168, 102, 74), (128, 76, 66), (86, 56, 58), rim_px=3, band_px=18)

    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)

    # Clustered maple/apple orchard groves grounded cleanly into mid_y!
    for mx, mr in ((28, 11), (46, 8), (68, 10), (166, 9), (186, 12), (244, 10), (266, 8), (288, 11), (378, 10), (402, 12), (426, 9), (452, 8)):
        gy = int(mid_y[mx % w]) + 2
        if mx % 3 == 0:
            draw_pixel_foliage_crown(d, mx, gy, mr, (112, 42, 42, 255), (176, 74, 48, 255), (232, 138, 64, 255), (64, 40, 36, 255))
        else:
            draw_pixel_foliage_crown(d, mx, gy, mr, (124, 58, 38, 255), (196, 104, 46, 255), (248, 182, 92, 255), (64, 40, 36, 255))

    # Detailed Cider Barn & Stone Silo silhouette on west hill crest!
    by = int(mid_y[118]) + 6
    d.rectangle([98, by - 26, 134, by + 8], fill=(104, 48, 52, 255))
    # Gambrel classic barn roof w/ eaves & lit shingle highlight.
    d.polygon([(92, by - 24), (102, by - 36), (116, by - 42), (130, by - 36), (140, by - 24)], fill=(68, 34, 44, 255))
    d.line([(94, by - 25), (103, by - 36), (116, by - 41)], fill=(142, 82, 86, 255))
    # Timber barn siding ticks + silo w/ iron bands & domed tin cap.
    for sx in range(102, 132, 6):
        d.line([(sx, by - 24), (sx, by + 4)], fill=(86, 38, 44, 255))
    d.rectangle([134, by - 38, 146, by + 8], fill=(132, 88, 76, 255))
    d.rectangle([134, by - 38, 138, by + 8], fill=(166, 118, 96, 255))
    for ry in (by - 28, by - 18, by - 8):
        d.line([(134, ry), (146, ry)], fill=(78, 48, 48, 255))
    d.pieslice([133, by - 46, 147, by - 32], 180, 360, fill=(92, 68, 78, 255))
    d.line([(135, by - 40), (140, by - 45)], fill=(182, 152, 146, 255))
    # Warm loft window & X-braced hay door.
    d.rectangle([111, by - 31, 121, by - 23], fill=rgba("gold_amber"))
    d.rectangle([112, by - 30, 120, by - 24], fill=rgba("gold_glow"))
    d.rectangle([108, by - 18, 124, by + 2], fill=(64, 34, 38, 255))
    d.rectangle([110, by - 16, 122, by], fill=rgba("gold_amber"))
    d.line([(110, by - 16), (122, by)], fill=(74, 38, 40, 255))
    d.line([(122, by - 16), (110, by)], fill=(74, 38, 40, 255))

    # Distant wooden farm windmill perched on east crest!
    wx = 336
    wy = int(mid_y[wx]) + 4
    d.polygon([(wx - 6, wy + 6), (wx - 3, wy - 28), (wx + 3, wy - 28), (wx + 6, wy + 6)], fill=(86, 52, 54, 255))
    d.line([(wx - 5, wy - 4), (wx + 5, wy - 4)], fill=(64, 38, 42, 255))
    d.line([(wx - 4, wy - 16), (wx + 4, wy - 16)], fill=(64, 38, 42, 255))
    d.ellipse([wx - 2, wy - 30, wx + 2, wy - 26], fill=(138, 92, 74, 255))
    for dx, dy in ((-14, -14), (14, 14), (14, -14), (-14, 14)):
        d.line([(wx, wy - 28), (wx + dx, wy - 28 + dy)], fill=(128, 86, 70, 255), width=2)
    # Split-rail wooden fence hugging the hill beside the windmill.
    for fx in range(298, 328, 8):
        fy = int(mid_y[fx]) + 1
        d.line([(fx, fy - 5), (fx, fy + 2)], fill=(72, 46, 42, 255))
    d.line([(298, int(mid_y[298]) - 3), (326, int(mid_y[326]) - 3)], fill=(104, 70, 58, 255))

    # Layer 3: Foreground golden-olive orchard terrace w/ Bayer dithering + low hedge tufts.
    arr2 = np.array(im, dtype=np.uint8)
    fore_y = wrap_ridge_y(110, [(6, 2, 0.9), (3, 5, 2.0)], w)
    paint_dithered_ridge(arr2, fore_y, (132, 102, 62), (92, 70, 52), (56, 46, 42), rim_px=2, band_px=14)
    im = Image.fromarray(arr2)
    d = ImageDraw.Draw(im)
    for hx in range(10, 474, 26):
        hy = int(fore_y[hx]) + 1
        draw_pixel_foliage_crown(d, hx, hy, 5, (48, 48, 38, 255), (78, 72, 46, 255), (128, 108, 60, 255), (48, 36, 32, 255), with_trunk=False)
    return im


def draw_bamboo_stalk(
    d: ImageDraw.ImageDraw,
    bx: int,
    top_y: int,
    width: int,
    lean: int,
    body_col: Tuple[int, int, int, int],
    hi_col: Tuple[int, int, int, int],
    node_col: Tuple[int, int, int, int],
    leaf_dark: Tuple[int, int, int, int],
    leaf_lit: Tuple[int, int, int, int],
    with_leaves: bool,
) -> None:
    """Smoothly curving segmented Arashiyama bamboo culm with feathered crown & zero mid-stalk kinks."""
    pts: List[Tuple[float, float]] = []
    steps = 12
    for i in range(steps + 1):
        t = i / steps
        py = 139.0 - t * (139.0 - top_y)
        px = float(bx) + math.sin(t * math.pi * 0.65) * lean
        pts.append((px, py))
    # Continuous smooth stalk outline (zero stepped 1px rectangle jumps!).
    for i in range(steps):
        d.line([pts[i], pts[i + 1]], fill=body_col, width=width)
        if width >= 3:
            d.line([(pts[i][0] - width * 0.25, pts[i][1]), (pts[i + 1][0] - width * 0.25, pts[i + 1][1])], fill=hi_col, width=1)
    # Pale nodal rings + varied drooping 3-blade bamboo leaf sprays along upper culm.
    for ny in range(122, top_y + 2, -18):
        t = (139.0 - ny) / max(1.0, 139.0 - top_y)
        cx = int(round(bx + math.sin(t * math.pi * 0.65) * lean))
        d.line([(cx - width // 2 - 1, ny), (cx + width // 2 + 1, ny)], fill=node_col)
        if with_leaves and ny < 98:
            side = 1 if ((bx * 3 + ny) // 18) % 2 == 0 else -1
            for angle_dx, dy1, dy2 in ((side * 11, -3, 1), (side * 9, 1, 5), (side * 5, -5, -1)):
                d.polygon([(cx, ny), (cx + angle_dx, ny + dy1), (cx + int(angle_dx * 0.62), ny + dy2)], fill=leaf_dark)
            d.line([(cx, ny), (cx + side * 7, ny - 2)], fill=leaf_lit)
    # Feathery crown cap hiding the culm top naturally (never a chopped flat stick!).
    tx, ty = int(round(pts[-1][0])), int(round(pts[-1][1]))
    for side in (-1, 1):
        d.polygon([(tx, ty), (tx + side * 10, ty - 3), (tx + side * 6, ty + 3)], fill=leaf_dark)
        d.polygon([(tx, ty), (tx + side * 7, ty + 3), (tx + side * 3, ty + 7)], fill=leaf_dark)
        d.line([(tx, ty), (tx + side * 7, ty - 2)], fill=leaf_lit)


def build_bg_bamboo() -> Image.Image:
    w, h = 480, 140
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    # Layer 1: Distant misty slate-jade hills with Phase 0 Bayer stipple!
    far_y = wrap_ridge_y(72, [(16, 2, 0.7), (6, 5, 2.0)], w)
    paint_dithered_ridge(arr, far_y, (108, 148, 144), (66, 102, 104), (42, 74, 80), rim_px=3, band_px=22, alpha=215)
    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)

    # Layer 2: Soft far misty bamboo grove.
    for idx, bx in enumerate(range(10, 476, 20)):
        lean = ((idx * 3) % 7) - 3
        top_y = 14 + ((idx * 13) % 28)
        draw_bamboo_stalk(
            d, bx, top_y, 2, lean,
            (54, 92, 92, 200), (88, 130, 124, 190), (108, 152, 142, 205),
            (52, 96, 86, 195), (86, 138, 122, 195), with_leaves=(idx % 2 == 0),
        )

    # Layer 3: Mid rolling forest bank + curved stone moon-bridge!
    arr2 = np.array(im, dtype=np.uint8)
    mid_y = wrap_ridge_y(94, [(9, 3, 2.1), (4, 6, 0.8)], w)
    paint_dithered_ridge(arr2, mid_y, (68, 114, 104), (42, 78, 76), (26, 52, 56), rim_px=3, band_px=16)
    im = Image.fromarray(arr2)
    d = ImageDraw.Draw(im)

    # Ornate stone moon-bridge with radial arch voussoirs & parapet railing.
    b_cx, b_y = 240, int(mid_y[240]) + 18
    d.pieslice([b_cx - 32, b_y - 34, b_cx + 32, b_y + 18], 180, 360, fill=(68, 86, 94, 245))
    d.pieslice([b_cx - 20, b_y - 22, b_cx + 20, b_y + 20], 180, 360, fill=(92, 128, 128, 220))
    d.arc([b_cx - 32, b_y - 34, b_cx + 32, b_y + 18], 180, 360, fill=(138, 166, 162, 235), width=2)
    d.arc([b_cx - 21, b_y - 23, b_cx + 21, b_y + 19], 180, 360, fill=(44, 64, 70, 240), width=1)
    # Stone bridge balustrade posts.
    for ang_deg in range(200, 345, 22):
        rad = math.radians(ang_deg)
        px = int(b_cx + math.cos(rad) * 32)
        py = int(b_y - 8 + math.sin(rad) * 26)
        d.rectangle([px - 1, py - 4, px + 1, py + 1], fill=(122, 148, 144, 240))

    # Distant glowing stone shrine lantern perched beside the left side of the bridge.
    lx, ly = 198, int(mid_y[198]) - 2
    d.rectangle([lx - 2, ly - 10, lx + 2, ly + 2], fill=(82, 98, 100, 245))
    d.polygon([(lx - 5, ly - 10), (lx, ly - 15), (lx + 5, ly - 10)], fill=(62, 78, 84, 245))
    d.rectangle([lx - 1, ly - 9, lx + 1, ly - 5], fill=rgba("gold_glow"))

    # Layer 4: Nearer crisp bamboo stalks with upper feathery leaf canopy!
    near_specs = ((16, 4, 2), (56, 3, -2), (88, 4, 1), (144, 3, -1), (178, 4, 2), (298, 4, -2), (336, 3, 2), (382, 4, -1), (424, 3, 1), (458, 4, -2))
    for bx, bw, lean in near_specs:
        draw_bamboo_stalk(
            d, bx, 6, bw, lean,
            (28, 60, 60, 255), (68, 118, 108, 255), (96, 152, 134, 255),
            (32, 78, 68, 250), (88, 144, 120, 245), with_leaves=True,
        )

    # Layer 5: Foreground dark mossy bank with subtle Bayer stipple!
    arr3 = np.array(im, dtype=np.uint8)
    fore_y = wrap_ridge_y(118, [(5, 3, 0.4), (2, 7, 1.5)], w)
    paint_dithered_ridge(arr3, fore_y, (56, 94, 86), (32, 60, 62), (20, 38, 44), rim_px=2, band_px=12)
    return Image.fromarray(arr3)


def draw_curved_pavilion(d: ImageDraw.ImageDraw, px: int, base_y: int) -> None:
    """Graceful curved-eave Japanese lakeside pavilion echoing Phase 0 pagoda silhouette."""
    # Stone dock plinth.
    d.rectangle([px - 22, base_y - 4, px + 22, base_y + 4], fill=(64, 62, 94, 255))
    d.line([(px - 22, base_y - 4), (px + 22, base_y - 4)], fill=(122, 116, 158, 255))
    # Main pavilion pillars & glowing shoji screen.
    d.rectangle([px - 15, base_y - 22, px + 15, base_y - 4], fill=(48, 42, 74, 255))
    d.rectangle([px - 9, base_y - 18, px + 9, base_y - 5], fill=(224, 178, 112, 235))
    d.rectangle([px - 7, base_y - 16, px + 7, base_y - 6], fill=(250, 214, 138, 235))
    for lx in (px - 3, px + 3):
        d.line([(lx, base_y - 18), (lx, base_y - 5)], fill=(72, 54, 78, 230))
    d.line([(px - 9, base_y - 12), (px + 9, base_y - 12)], fill=(72, 54, 78, 230))
    # Sweeping lower upturned roof.
    d.polygon([(px - 28, base_y - 22), (px - 16, base_y - 28), (px, base_y - 34), (px + 16, base_y - 28), (px + 28, base_y - 22)], fill=(34, 30, 60, 255))
    d.line([(px - 28, base_y - 22), (px - 16, base_y - 28), (px, base_y - 33)], fill=(104, 96, 146, 255))
    # Upper gallery tier + warm window pin-light.
    d.rectangle([px - 10, base_y - 42, px + 10, base_y - 30], fill=(48, 42, 74, 255))
    d.rectangle([px - 4, base_y - 38, px + 4, base_y - 32], fill=(248, 208, 132, 235))
    # Upper sweeping roof + tall brass spire finial.
    d.polygon([(px - 20, base_y - 40), (px - 10, base_y - 46), (px, base_y - 52), (px + 10, base_y - 46), (px + 20, base_y - 40)], fill=(30, 26, 56, 255))
    d.line([(px - 20, base_y - 40), (px - 10, base_y - 46), (px, base_y - 51)], fill=(116, 108, 158, 255))
    d.line([(px, base_y - 52), (px, base_y - 60)], fill=(154, 142, 184, 255))
    d.point((px, base_y - 60), fill=rgba("gold_glow"))
    # Warm golden lantern reflections shimmering downward on water edge.
    for ry, rw in ((base_y + 6, 14), (base_y + 9, 10), (base_y + 12, 6)):
        d.line([(px - rw // 2, ry), (px + rw // 2, ry)], fill=(238, 198, 128, 110))


def build_bg_lotus() -> Image.Image:
    w, h = 480, 140
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    # Layer 1: Distant misty violet alpine mountains w/ Bayer stipple.
    far_y = wrap_ridge_y(66, [(20, 2, 0.3), (8, 4, 1.4), (3, 7, 2.7)], w)
    paint_dithered_ridge(arr, far_y, (132, 118, 166), (92, 82, 128), (64, 58, 100), rim_px=3, band_px=22, alpha=220)
    # Layer 2: Mid indigo misty ridge.
    mid_y = wrap_ridge_y(88, [(11, 3, 1.8), (5, 5, 0.5)], w)
    paint_dithered_ridge(arr, mid_y, (94, 88, 134), (62, 58, 98), (44, 44, 78), rim_px=3, band_px=18)

    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)
    # Graceful distant willow trees flanking the pavilions.
    for wx in (78, 178, 314, 412):
        wy = int(mid_y[wx]) + 6
        draw_pixel_foliage_crown(d, wx, wy, 10, (36, 48, 72, 240), (54, 70, 96, 240), (88, 104, 138, 240), (42, 36, 62, 245))
        for vx in range(wx - 7, wx + 8, 3):
            d.line([(vx, wy - 4), (vx, wy + 8 + (vx % 4))], fill=(52, 74, 96, 210))

    for px in (128, 364):
        draw_curved_pavilion(d, px, int(mid_y[px]) + 16)

    # Layer 3: Soft dithered reflective lotus lake shoreline (zero pink triangles!).
    arr2 = np.array(im, dtype=np.uint8)
    shore_y = wrap_ridge_y(112, [(5, 2, 0.9), (2, 6, 2.2)], w)
    paint_dithered_ridge(arr2, shore_y, (76, 90, 128), (46, 56, 86), (30, 38, 66), rim_px=2, band_px=14)
    im = Image.fromarray(arr2)
    d = ImageDraw.Draw(im)
    for lx in range(18, 470, 34):
        ly = int(shore_y[lx]) + 6
        d.ellipse([lx - 9, ly, lx + 9, ly + 4], fill=(42, 74, 84, 240))
        d.line([(lx - 6, ly + 1), (lx + 3, ly + 1)], fill=(76, 118, 118, 230))
        if (lx // 34) % 2 == 0:
            # Tiny 3-petal lotus blossom instead of flat triangle!
            d.ellipse([lx - 4, ly - 3, lx - 1, ly + 1], fill=rgba("sakura_mid", 235))
            d.ellipse([lx + 1, ly - 3, lx + 4, ly + 1], fill=rgba("sakura_mid", 235))
            d.ellipse([lx - 2, ly - 5, lx + 2, ly], fill=rgba("sakura_lit", 245))
            d.point((lx, ly - 2), fill=rgba("gold_glow"))
    return im


def build_bg_winter() -> Image.Image:
    """
    Phase-0-grade snowy alpine peaks with Bayer-dithered lit/shadow ridges,
    multi-tiered frost-dusted evergreen pines, and a curved-eave distant Torii shrine gate!
    """
    w, h = 480, 140
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    bayer = np.tile(BAYER_4, (h // 4 + 1, w // 4 + 1))[:h, :w]

    # Step 1: Natural jagged asymmetric alpine mountain peaks (wrap cleanly x=0..480!).
    peaks_anchors = [
        (0, 86), (26, 62), (48, 38), (68, 56), (92, 82),
        (124, 58), (154, 24), (176, 44), (196, 64), (218, 78),
        (246, 54), (272, 34), (294, 52), (324, 80),
        (358, 52), (388, 22), (414, 48), (442, 74), (480, 86),
    ]
    ridge_y = np.zeros(w, dtype=np.int32)
    slope_dir = np.zeros(w, dtype=np.float32)  # <0 means sunlit left face, >0 shadow right face!
    for i in range(len(peaks_anchors) - 1):
        x0, y0 = peaks_anchors[i]
        x1, y1 = peaks_anchors[i + 1]
        for x in range(x0, x1):
            t = (x - x0) / max(1.0, float(x1 - x0))
            jitter = int(math.sin(x * 0.37) * 1.4 + math.cos(x * 0.19) * 1.1)
            ridge_y[x] = int(y0 + (y1 - y0) * t) + jitter
            slope_dir[x] = (y1 - y0) / max(1.0, float(x1 - x0))

    # Paint faceted moonlit snow faces + Bayer-dithered slate-indigo rock shadow faces!
    for x in range(w):
        ry = ridge_y[x]
        lit_side = slope_dir[x] < 0
        for y in range(ry, h):
            depth = y - ry
            # Jagged snowline boundary undulating down each ridge.
            snow_reach = (32 if lit_side else 18) + int(math.sin(x * 0.18 + (0.0 if lit_side else 1.4)) * 7)
            bv = bayer[y, x]
            if depth < snow_reach:
                t_snow = depth / max(1.0, float(snow_reach))
                if lit_side:
                    # Crisp moonlit ice-white transitioning via Bayer stipple to pale periwinkle!
                    if t_snow < bv * 0.72:
                        arr[y, x] = (232, 240, 255, 255)
                    elif t_snow < bv + 0.35:
                        arr[y, x] = (196, 214, 242, 255)
                    else:
                        arr[y, x] = (140, 158, 204, 255)
                else:
                    # Shadow side: cool periwinkle snow dithered rapidly into slate-indigo crags!
                    if t_snow < bv * 0.55:
                        arr[y, x] = (164, 180, 222, 255)
                    elif t_snow < bv + 0.25:
                        arr[y, x] = (108, 120, 168, 255)
                    else:
                        arr[y, x] = (72, 78, 126, 255)
            else:
                t_rock = min(1.0, (depth - snow_reach) / 30.0)
                if t_rock > bv:
                    arr[y, x] = (52, 56, 98, 255)
                else:
                    arr[y, x] = (72, 78, 126, 255)

    # Layer 2: Soft snowy rolling foothill ridge w/ Bayer mist & rim!
    mid_y = wrap_ridge_y(88, [(9, 2, 0.6), (4, 5, 2.0)], w)
    paint_dithered_ridge(arr, mid_y, (124, 136, 182), (62, 70, 114), (36, 42, 78), rim_px=2, band_px=16)

    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)

    # Layer 3: Detailed multi-tiered frost-dusted evergreen spruce trees (ZERO bare triangles!).
    pine_positions = [
        (12, 22), (30, 18), (54, 26), (76, 19), (104, 25), (126, 20), (168, 24), (190, 28),
        (214, 19), (268, 21), (292, 27), (318, 20), (344, 25), (366, 18), (402, 26), (428, 21), (456, 24),
    ]
    for tx, th in pine_positions:
        ty = int(mid_y[tx]) + 5
        draw_pixel_pine(
            d, tx, ty, th, snow_on_top=True,
            dark_col=(24, 34, 64, 255),
            mid_col=(42, 58, 96, 255),
            hi_col=(214, 228, 248, 245),
            trunk_col=(36, 28, 48, 255),
        )

    # Layer 4: Authentic curved-eave distant crimson Torii shrine gate nestled in the valley saddle!
    gx = 240
    gy = int(mid_y[gx]) + 10
    # Stone pillar bases.
    d.rectangle([gx - 15, gy - 4, gx - 9, gy + 4], fill=(58, 60, 92, 255))
    d.rectangle([gx + 9, gy - 4, gx + 15, gy + 4], fill=(58, 60, 92, 255))
    # Twin vermilion pillars w/ shaded edge.
    d.rectangle([gx - 14, gy - 26, gx - 10, gy - 4], fill=rgba("poppy_red", 245))
    d.rectangle([gx + 10, gy - 26, gx + 14, gy - 4], fill=rgba("poppy_red", 245))
    d.line([(gx - 14, gy - 26), (gx - 14, gy - 4)], fill=(238, 112, 96, 245))
    d.line([(gx + 10, gy - 26), (gx + 10, gy - 4)], fill=(238, 112, 96, 245))
    # Lower horizontal nuki tie beam + central plaque.
    d.rectangle([gx - 18, gy - 21, gx + 18, gy - 18], fill=rgba("poppy_red", 245))
    d.rectangle([gx - 2, gy - 26, gx + 2, gy - 20], fill=rgba("ink_deep"))
    d.point((gx, gy - 23), fill=rgba("gold_glow"))
    # Upturned curved top kasagi beam + crisp snow pillow!
    d.polygon([(gx - 23, gy - 30), (gx - 16, gy - 27), (gx + 16, gy - 27), (gx + 23, gy - 30), (gx + 22, gy - 25), (gx - 22, gy - 25)], fill=rgba("poppy_red", 250))
    d.polygon([(gx - 23, gy - 31), (gx - 15, gy - 28), (gx + 15, gy - 28), (gx + 23, gy - 31), (gx + 22, gy - 29), (gx - 22, gy - 29)], fill=(228, 240, 255, 250))
    # Tiny glowing stone toro lantern beside the shrine gate!
    d.rectangle([gx - 23, gy - 8, gx - 19, gy + 2], fill=(74, 80, 112, 245))
    d.polygon([(gx - 25, gy - 8), (gx - 21, gy - 12), (gx - 17, gy - 8)], fill=(214, 228, 248, 240))
    d.point((gx - 21, gy - 6), fill=rgba("gold_glow"))

    # Layer 5: Foreground snowy indigo valley slopes w/ Bayer stipple!
    arr2 = np.array(im, dtype=np.uint8)
    fore_y = wrap_ridge_y(110, [(6, 3, 1.5), (3, 5, 0.3)], w)
    paint_dithered_ridge(arr2, fore_y, (132, 148, 196), (48, 56, 94), (24, 28, 56), rim_px=2, band_px=12)
    return Image.fromarray(arr2)


def build_wardrobe_mirror() -> Image.Image:
    """32x40 ornate gilded vanity mirror w/ tiny flowers & ribbon hook."""
    im = Image.new("RGBA", (32, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.line([9, 30, 6, 38], fill=rgba("wood_dark"), width=3)
    d.line([23, 30, 26, 38], fill=rgba("wood_dark"), width=3)
    d.line([8, 34, 24, 34], fill=rgba("wood_mid"), width=2)
    d.ellipse([6, 4, 25, 32], fill=rgba("gold_amber"))
    d.ellipse([8, 6, 23, 30], fill=rgba("gold_glow"))
    d.ellipse([9, 8, 22, 28], fill=rgba("water_mid"))
    d.ellipse([10, 9, 21, 27], fill=rgba("water_bright"))
    d.line([11, 22, 19, 10], fill=rgba("water_foam"), width=2)
    d.line([15, 25, 21, 16], fill=rgba("cloud_lit"), width=1)
    d.ellipse([5, 6, 10, 11], fill=rgba("poppy_red"))
    d.point((7, 8), fill=rgba("gold_glow"))
    d.ellipse([21, 7, 26, 12], fill=rgba("sakura_lit"))
    d.point((23, 9), fill=rgba("cloud_lit"))
    d.rectangle([14, 1, 17, 4], fill=rgba("gold_glow"))
    return add_outline(im, "ink_deep")


def build_ground_strata() -> Image.Image:
    """Wide 256x64 (16-tile) non-repeating organic earth, clay strata, river stones & branching roots."""
    w, h = 256, 64
    rng = np.random.default_rng(202705)
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[:, :] = (46, 31, 29, 255)
    # Four undulating sedimentary clay/loam/bedrock bands w/ Phase 0 Bayer stipple!
    b0 = wrap_ridge_y(2, [(2.0, 2, 0.2), (1.3, 5, 1.4)], w)
    paint_dithered_ridge(arr, b0, (82, 54, 44), (66, 43, 37), (52, 34, 32), rim_px=2, band_px=12)
    b1 = wrap_ridge_y(16, [(3.2, 3, 1.1), (1.6, 7, 2.5)], w)
    paint_dithered_ridge(arr, b1, (64, 42, 36), (50, 33, 31), (38, 25, 28), rim_px=2, band_px=14)
    b2 = wrap_ridge_y(34, [(3.0, 2, 2.4), (1.8, 6, 0.6)], w)
    paint_dithered_ridge(arr, b2, (52, 36, 36), (40, 27, 30), (28, 19, 26), rim_px=2, band_px=14)
    b3 = wrap_ridge_y(50, [(2.5, 4, 0.8), (1.2, 9, 1.9)], w)
    paint_dithered_ridge(arr, b3, (36, 25, 30), (26, 18, 26), (18, 12, 22), rim_px=1, band_px=10)

    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)
    # Organic buried soil specks & subtle micro-grain so zero flat bands appear.
    for _ in range(180):
        sx = int(rng.integers(0, w))
        sy = int(rng.integers(2, h - 2))
        tone = int(rng.integers(0, 3))
        col = ((96, 68, 56, 195), (32, 22, 24, 190), (118, 86, 70, 150))[tone]
        d.rectangle([sx, sy, sx + int(rng.integers(0, 2)), sy], fill=col)
    # Varied natural embedded river stones (irregular sizes/shapes, zero stamped repeat!).
    for _ in range(34):
        px = int(rng.integers(6, w - 6))
        py = int(rng.integers(6, h - 6))
        rx = int(rng.integers(2, 6))
        ry = int(rng.integers(1, 4))
        depth_t = py / h
        base = (int(108 - depth_t * 42), int(84 - depth_t * 36), int(76 - depth_t * 28), 255)
        hi = (min(255, base[0] + 28), min(255, base[1] + 24), min(255, base[2] + 20), 235)
        sh = (max(0, base[0] - 24), max(0, base[1] - 20), max(0, base[2] - 16), 255)
        d.ellipse([px - rx, py - ry + 1, px + rx, py + ry + 1], fill=sh)
        d.ellipse([px - rx, py - ry, px + rx, py + ry], fill=base)
        d.line([(px - max(1, rx - 1), py - ry + 1), (px + max(0, rx // 2), py - ry + 1)], fill=hi)
    # Branching organic tree roots draping irregularly from the top lip.
    for rx in (12, 39, 71, 108, 134, 176, 211, 238):
        depth = int(rng.integers(10, 26))
        mid_x = rx + int(rng.integers(-4, 5))
        end_x = mid_x + int(rng.integers(-5, 6))
        d.line([(rx, 0), (mid_x, depth // 2), (end_x, depth)], fill=(54, 34, 28, 240), width=1)
        if depth > 15:
            d.line([(mid_x, depth // 2), (mid_x + int(rng.integers(-6, 7)), depth - 2)], fill=(44, 27, 24, 215), width=1)
    # Occasional warm sand/quartz glint flecks deep underground.
    for _ in range(18):
        qx = int(rng.integers(4, w - 4))
        qy = int(rng.integers(18, h - 6))
        d.point((qx, qy), fill=(168, 138, 114, 190))
    return im


def build_ground_strata_stone() -> Image.Image:
    """Wide 256x64 (16-tile) mossy slate/granite cliff strata replacing repetitive dotted bricks."""
    w, h = 256, 64
    rng = np.random.default_rng(202709)
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    arr[:, :] = (34, 36, 56, 255)
    b0 = wrap_ridge_y(2, [(2.2, 3, 0.5), (1.2, 6, 2.0)], w)
    paint_dithered_ridge(arr, b0, (70, 76, 102), (52, 56, 82), (40, 44, 68), rim_px=2, band_px=14)
    b1 = wrap_ridge_y(18, [(3.5, 2, 1.8), (1.5, 5, 0.3)], w)
    paint_dithered_ridge(arr, b1, (54, 60, 86), (40, 44, 70), (30, 32, 54), rim_px=2, band_px=16)
    b2 = wrap_ridge_y(36, [(2.8, 4, 2.2), (1.4, 8, 1.1)], w)
    paint_dithered_ridge(arr, b2, (42, 46, 72), (30, 32, 56), (22, 24, 44), rim_px=2, band_px=14)
    b3 = wrap_ridge_y(52, [(2.0, 3, 0.4), (1.0, 7, 1.5)], w)
    paint_dithered_ridge(arr, b3, (28, 30, 50), (20, 22, 40), (14, 16, 30), rim_px=1, band_px=10)

    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)
    # Natural horizontal fracture seams & irregular slab cracks.
    for cx in range(10, w, 24):
        sx = cx + int(rng.integers(-6, 7))
        sy = int(rng.integers(4, 24))
        ln = int(rng.integers(8, 22))
        d.line([(sx, sy), (sx + int(rng.integers(-3, 4)), sy + ln // 2), (sx + int(rng.integers(-5, 6)), sy + ln)], fill=(20, 20, 36, 225), width=1)
        d.line([(sx + 1, sy), (sx + 1, sy + ln // 2)], fill=(86, 94, 126, 110), width=1)
    # Irregular mossy pockets & embedded granite stones.
    for _ in range(30):
        px = int(rng.integers(6, w - 6))
        py = int(rng.integers(5, h - 6))
        rx = int(rng.integers(3, 7))
        ry = int(rng.integers(2, 4))
        col = (64, 70, 96, 245) if py < 30 else (46, 50, 76, 245)
        d.ellipse([px - rx, py - ry, px + rx, py + ry], fill=col)
        d.line([(px - rx + 1, py - ry + 1), (px + rx // 2, py - ry + 1)], fill=(104, 114, 146, 190))
    # Subtle moss/jade hanging drips from top lip & tiny mineral flecks.
    for mx in (18, 46, 84, 120, 152, 196, 228):
        ml = int(rng.integers(5, 13))
        d.line([(mx, 0), (mx, ml)], fill=(54, 92, 82, 225), width=2)
        d.point((mx, ml + 1), fill=(86, 132, 114, 195))
    for _ in range(22):
        qx = int(rng.integers(4, w - 4))
        qy = int(rng.integers(12, h - 6))
        d.point((qx, qy), fill=(122, 168, 178, 175) if qy % 2 == 0 else (164, 156, 206, 165))
    return im


def main() -> None:
    assets = {
        "bg_orchard.png": build_bg_orchard(),
        "bg_bamboo.png": build_bg_bamboo(),
        "bg_lotus.png": build_bg_lotus(),
        "bg_winter.png": build_bg_winter(),
        "wardrobe_mirror.png": build_wardrobe_mirror(),
        "ground_strata.png": build_ground_strata(),
        "ground_strata_stone.png": build_ground_strata_stone(),
    }
    for name, img in assets.items():
        p = OUT_DIR / name
        img.save(p)
        print(f"Wrote {p} ({img.size[0]}x{img.size[1]})")

    if len(sys.argv) > 1:
        sheet = Image.new("RGBA", (960, 310), (48, 44, 82, 255))
        sheet.alpha_composite(assets["bg_orchard.png"], (0, 0))
        sheet.alpha_composite(assets["bg_bamboo.png"], (480, 0))
        sheet.alpha_composite(assets["bg_lotus.png"], (0, 155))
        sheet.alpha_composite(assets["bg_winter.png"], (480, 155))
        sheet.save(sys.argv[1])
        print(f"Wrote preview {sys.argv[1]}")


if __name__ == "__main__":
    main()
