"""
Phase 0 Visual Asset Pipeline for Her Garden (480x270 16-bit Hi-Bit Edition).

Generates a cohesive, strictly palette-locked 48-color pixel-art starter kit:
  1. palette_swatch.png         - visual swatch card of all 48 hue-shifted colors
  2. parallax_0_sky.png         - 4x4 Bayer-dithered sky, stars, and sun halo (480x270)
  3. parallax_1_clouds.png      - looping billowing cumulus cloud bank + birds (480x270)
  4. parallax_2_horizon.png     - misty ridges, 5-tier pagoda, distant aqueduct (480x270)
  5. parallax_3_mid_hills.png   - rolling bamboo/pine hills, sakura line, far falls (480x270)
  6. parallax_4_near_terrace.png- low stone walls, shrine fence, cottage roofs (480x270)
  7. parallax_6_foreground.png  - dark framing hanging wisteria & edge reeds (480x270)
  8. tiles_meadow.png           - 16x16 beveled turf, root soil, cliff, bridge, brook, props
  9. doll_sheet.png             - 48x48 animated doll sprite sheet (5 rows: idle/walk/run/air/special)
 10. doll_sheet_preview.png     - 4x labeled contact sheet for visual inspection
 11. Hero props                 - windmill, blades, mailbox, sakura_tree, torii_gate,
                                  stone_lantern, bunny_sheet, paper_boat, envelope_glow
 12. phase0_keyframe_mockup.png - exact 480x270 composed target frame w/ live pond reflection
 13. phase0_keyframe_3x.png     - 1440x810 nearest-neighbor preview for crisp inspection
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List, Sequence, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Step 1: Define repository-relative paths and load the locked 48-color palette.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "phase0"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VIRTUAL_W = 480
VIRTUAL_H = 270
TILE_SIZE = 16
DOLL_SIZE = 48

BAYER_4X4 = (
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


def hex_to_rgb(hex_code: str) -> Tuple[int, int, int]:
    stripped = hex_code.lstrip("#")
    return (int(stripped[0:2], 16), int(stripped[2:4], 16), int(stripped[4:6], 16))


def load_palette() -> Tuple[Dict[str, Tuple[int, int, int]], Dict[str, str]]:
    payload = json.loads(PALETTE_PATH.read_text(encoding="utf-8"))
    hex_map = payload["colors"]
    rgb_map = {name: hex_to_rgb(value) for name, value in hex_map.items()}
    return rgb_map, hex_map


PAL, PAL_HEX = load_palette()


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    red, green, blue = PAL[name]
    return (red, green, blue, alpha)


def add_pixel_outline(image: Image.Image, outline_name: str = "ink_deep") -> Image.Image:
    """Apply a crisp 1px 4-neighbor outer silhouette outline in a dark plum/indigo ink."""
    pixels = np.array(image, dtype=np.uint8)
    alpha = pixels[:, :, 3]
    opaque = alpha > 128
    # Detect transparent pixels directly adjacent (up/down/left/right) to any opaque pixel.
    border = np.zeros_like(opaque)
    border[1:, :] |= opaque[:-1, :]
    border[:-1, :] |= opaque[1:, :]
    border[:, 1:] |= opaque[:, :-1]
    border[:, :-1] |= opaque[:, 1:]
    border &= ~opaque
    out_r, out_g, out_b = PAL[outline_name]
    pixels[border] = (out_r, out_g, out_b, 255)
    return Image.fromarray(pixels)


def bayer_ramp_buffer(
    width: int,
    height: int,
    norm_field: np.ndarray,
    ramp_names: Sequence[str],
    dither_strength: float = 0.92,
) -> Image.Image:
    """Map a 0..1 float field onto a hue-shifted color ramp using 4x4 Bayer ordered dithering."""
    ramp_colors = np.array([PAL[name] for name in ramp_names], dtype=np.uint8)
    max_idx = len(ramp_names) - 1
    tile_h = math.ceil(height / 4)
    tile_w = math.ceil(width / 4)
    bayer_tiled = np.tile(BAYER_4X4, (tile_h, tile_w))[:height, :width]
    scaled = np.clip(norm_field, 0.0, 1.0) * max_idx
    base_idx = np.floor(scaled).astype(np.int32)
    frac = scaled - base_idx
    chosen = np.where(frac > bayer_tiled * dither_strength, np.minimum(base_idx + 1, max_idx), base_idx)
    rgb = ramp_colors[chosen]
    alpha = np.full((height, width, 1), 255, dtype=np.uint8)
    return Image.fromarray(np.concatenate([rgb, alpha], axis=2))


def apply_bayer_alpha_mask(image: Image.Image, alpha_field: np.ndarray) -> Image.Image:
    """Convert smooth alpha mask into crisp 1-bit pixel dithering using the 4x4 Bayer matrix."""
    arr = np.array(image, dtype=np.uint8)
    height, width = arr.shape[:2]
    bayer = np.tile(BAYER_4X4, (math.ceil(height / 4), math.ceil(width / 4)))[:height, :width]
    keep = alpha_field > bayer
    arr[:, :, 3] = np.where(keep & (arr[:, :, 3] > 0), 255, 0)
    return Image.fromarray(arr)


def periodic_ridge(width: int, base_y: float, harmonics: Sequence[Tuple[int, float, float]]) -> np.ndarray:
    """Generate a seamlessly looping horizontal terrain contour across x in [0, width)."""
    angles = (np.arange(width, dtype=np.float32) / width) * (2.0 * math.pi)
    ys = np.full(width, base_y, dtype=np.float32)
    for freq, amp, phase in harmonics:
        ys -= amp * np.sin(angles * freq + phase)
    return np.round(ys).astype(np.int32)


def draw_filled_ridge(
    draw_img: Image.Image,
    ridge_ys: np.ndarray,
    ramp_names: Sequence[str],
    top_band_px: int = 8,
    bottom_y: int | None = None,
) -> None:
    """Fill below a periodic ridge contour with a Bayer-dithered hue-shifted depth gradient."""
    arr = np.array(draw_img, dtype=np.uint8)
    height, width = arr.shape[:2]
    end_y = height if bottom_y is None else min(height, bottom_y)
    ramp_rgb = np.array([PAL[name] for name in ramp_names], dtype=np.uint8)
    bayer = np.tile(BAYER_4X4, (math.ceil(height / 4), math.ceil(width / 4)))[:height, :width]
    max_idx = len(ramp_names) - 1

    ys = np.arange(end_y, dtype=np.float32)[:, None]
    ridge_row = ridge_ys[None, :].astype(np.float32)
    mask = ys >= ridge_row
    depth_norm = np.clip((ys - ridge_row) / max(float(top_band_px), 1.0), 0.0, 1.0)
    scaled = depth_norm * max_idx
    base_idx = np.floor(scaled).astype(np.int32)
    frac = scaled - base_idx
    chosen = np.where(frac > bayer[:end_y, :] * 0.9, np.minimum(base_idx + 1, max_idx), base_idx)
    colored = ramp_rgb[chosen]
    for channel in range(3):
        arr[:end_y, :, channel] = np.where(mask, colored[:, :, channel], arr[:end_y, :, channel])
    arr[:end_y, :, 3] = np.where(mask, 255, arr[:end_y, :, 3])
    draw_img.paste(Image.fromarray(arr))


# Step 2: Build a crisp 3x5 pixel bitmap font helper (zero blurry OS anti-aliasing) + swatch card.
PIXEL_FONT_3X5: Dict[str, Tuple[str, ...]] = {
    "A": (".#.", "#.#", "###", "#.#", "#.#"),
    "B": ("##.", "#.#", "##.", "#.#", "##."),
    "C": (".##", "#..", "#..", "#..", ".##"),
    "D": ("##.", "#.#", "#.#", "#.#", "##."),
    "E": ("###", "#..", "##.", "#..", "###"),
    "F": ("###", "#..", "##.", "#..", "#.."),
    "G": (".##", "#..", "#.#", "#.#", ".##"),
    "H": ("#.#", "#.#", "###", "#.#", "#.#"),
    "I": ("###", ".#.", ".#.", ".#.", "###"),
    "J": ("..#", "..#", "..#", "#.#", ".#."),
    "K": ("#.#", "#.#", "##.", "#.#", "#.#"),
    "L": ("#..", "#..", "#..", "#..", "###"),
    "M": ("#.#", "###", "###", "#.#", "#.#"),
    "N": ("#.#", "###", "###", "###", "#.#"),
    "O": (".#.", "#.#", "#.#", "#.#", ".#."),
    "P": ("##.", "#.#", "##.", "#..", "#.."),
    "Q": (".#.", "#.#", "#.#", ".##", "..#"),
    "R": ("##.", "#.#", "##.", "#.#", "#.#"),
    "S": (".##", "#..", ".#.", "..#", "##."),
    "T": ("###", ".#.", ".#.", ".#.", ".#."),
    "U": ("#.#", "#.#", "#.#", "#.#", "###"),
    "V": ("#.#", "#.#", "#.#", "#.#", ".#."),
    "W": ("#.#", "#.#", "###", "###", "#.#"),
    "X": ("#.#", "#.#", ".#.", "#.#", "#.#"),
    "Y": ("#.#", "#.#", ".#.", ".#.", ".#."),
    "Z": ("###", "..#", ".#.", "#..", "###"),
    "0": (".#.", "#.#", "#.#", "#.#", ".#."),
    "1": (".#.", "##.", ".#.", ".#.", "###"),
    "2": ("##.", "..#", ".#.", "#..", "###"),
    "3": ("##.", "..#", ".#.", "..#", "##."),
    "4": ("#.#", "#.#", "###", "..#", "..#"),
    "5": ("###", "#..", "##.", "..#", "##."),
    "6": (".##", "#..", "###", "#.#", ".#."),
    "7": ("###", "..#", ".#.", ".#.", ".#."),
    "8": (".#.", "#.#", ".#.", "#.#", ".#."),
    "9": (".#.", "#.#", ".##", "..#", "##."),
    "/": ("..#", "..#", ".#.", "#..", "#.."),
    "-": ("...", "...", "###", "...", "..."),
    ":": ("...", ".#.", "...", ".#.", "..."),
    ".": ("...", "...", "...", "...", ".#."),
    " ": ("...", "...", "...", "...", "..."),
}


def draw_pixel_text(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    text: str,
    fill: Tuple[int, int, int, int],
    scale: int = 1,
    shadow: Tuple[int, int, int, int] | None = None,
) -> int:
    cursor_x = x
    for char in text.upper():
        glyph = PIXEL_FONT_3X5.get(char, PIXEL_FONT_3X5[" "])
        for row_idx, row_bits in enumerate(glyph):
            for col_idx, bit in enumerate(row_bits):
                if bit != "#":
                    continue
                px = cursor_x + col_idx * scale
                py = y + row_idx * scale
                if shadow is not None:
                    draw.rectangle([px + scale, py + scale, px + scale * 2 - 1, py + scale * 2 - 1], fill=shadow)
                draw.rectangle([px, py, px + scale - 1, py + scale - 1], fill=fill)
        cursor_x += 4 * scale
    return cursor_x


def build_palette_swatch() -> Image.Image:
    cols = 8
    rows = 6
    cell_w, cell_h = 84, 42
    pad_top = 26
    img = Image.new("RGBA", (cols * cell_w + 12, rows * cell_h + pad_top + 10), rgba("ink_deep"))
    draw = ImageDraw.Draw(img)
    draw_pixel_text(draw, 8, 8, "HER GARDEN - LOCKED 48-COLOR PALETTE", rgba("gold_glow"), scale=2, shadow=rgba("ink_plum"))
    names = list(PAL.keys())
    for idx, name in enumerate(names):
        col = idx % cols
        row = idx // cols
        x0 = 6 + col * cell_w + 3
        y0 = pad_top + row * cell_h + 3
        # Color chip with subtle top sheen.
        draw.rectangle([x0, y0, x0 + cell_w - 7, y0 + cell_h - 17], fill=rgba(name), outline=rgba("ink_plum"))
        draw.line([x0 + 1, y0 + 1, x0 + cell_w - 8, y0 + 1], fill=rgba("cream_paper", 55))
        label = name.replace("_", " ").upper()
        # Keep label centered cleanly inside 78px cell without clipping.
        draw_pixel_text(draw, x0 + 1, y0 + cell_h - 14, label[:14], rgba("cream_paper"), scale=1)
        draw_pixel_text(draw, x0 + 1, y0 + cell_h - 7, PAL_HEX[name].lstrip("#"), rgba("cloud_shadow"), scale=1)
    img.save(OUT_DIR / "palette_swatch.png")
    return img


# Step 3: Build the 6 seamless looping parallax strips (480x270 each).
def build_parallax_sky() -> Image.Image:
    yy, xx = np.mgrid[0:VIRTUAL_H, 0:VIRTUAL_W].astype(np.float32)
    # Warm morning/golden-hour horizon fading into crisp twilight-blue zenith.
    sky_grad = np.clip(yy / (VIRTUAL_H * 0.78), 0.0, 1.0)
    # Gentle sunlit glow cone centered at (334, 118).
    sun_x, sun_y = 334.0, 118.0
    sun_dist = np.hypot(xx - sun_x, (yy - sun_y) * 1.15)
    halo = np.clip(1.0 - sun_dist / 138.0, 0.0, 1.0) ** 1.65
    field = np.clip(sky_grad + halo * 0.28, 0.0, 1.0)
    sky = bayer_ramp_buffer(
        VIRTUAL_W,
        VIRTUAL_H,
        field,
        ["sky_twilight", "sky_dusk_blue", "sky_periwinkle", "sky_mauve", "sky_coral", "sky_peach", "sky_cream"],
    )
    draw = ImageDraw.Draw(sky)

    # Crisp Bayer-dithered twinkling pixel stars in upper sky.
    rng = np.random.default_rng(1994)
    for _ in range(34):
        sx = int(rng.integers(6, VIRTUAL_W - 6))
        sy = int(rng.integers(4, 92))
        if math.hypot(sx - sun_x, sy - sun_y) < 95:
            continue
        if rng.random() < 0.25:
            draw.point((sx, sy), fill=rgba("cloud_lit"))
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                draw.point((sx + dx, sy + dy), fill=rgba("sky_cream"))
        else:
            draw.point((sx, sy), fill=rgba("sky_cream"))

    # Soft Bayer-dithered pixel sun disc + warm outer glow halo (no harsh concentric steps).
    sun_arr = np.array(sky, dtype=np.uint8)
    dist_map = np.hypot(xx - sun_x, yy - sun_y)
    bayer = np.tile(BAYER_4X4, (math.ceil(VIRTUAL_H / 4), math.ceil(VIRTUAL_W / 4)))[:VIRTUAL_H, :VIRTUAL_W]
    halo_peach = np.clip((30.0 - dist_map) / 14.0, 0.0, 1.0)
    halo_cream = np.clip((20.0 - dist_map) / 9.0, 0.0, 1.0)
    halo_core = dist_map <= 10.5
    for c_idx in range(3):
        sun_arr[:, :, c_idx] = np.where(halo_peach > bayer, PAL["sky_peach"][c_idx], sun_arr[:, :, c_idx])
        sun_arr[:, :, c_idx] = np.where(halo_cream > bayer, PAL["sky_cream"][c_idx], sun_arr[:, :, c_idx])
        sun_arr[:, :, c_idx] = np.where(halo_core, PAL["cloud_lit"][c_idx], sun_arr[:, :, c_idx])
    sky = Image.fromarray(sun_arr)
    sky.save(OUT_DIR / "parallax_0_sky.png")
    return sky


def draw_pixel_cloud(img: Image.Image, center_x: int, base_y: int, width: int, puffs: Sequence[Tuple[float, float, float]]) -> None:
    """Stamp a sculpted flat-bottomed Ghibli cumulus bank with zero boxy protruding shadow bars."""
    height_canvas, width_canvas = VIRTUAL_H, VIRTUAL_W
    layer = Image.new("RGBA", (width_canvas, height_canvas), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    for wrap_offset in (-width_canvas, 0, width_canvas):
        cx = center_x + wrap_offset
        if cx + width < -10 or cx - width > width_canvas + 10:
            continue
        # Step 1: Draw silhouette strictly from rounded puff lobes (never a protruding box).
        for px_frac, py_off, rad in puffs:
            px = cx + int(px_frac * width)
            py = base_y - int(py_off)
            r = int(rad)
            draw.ellipse([px - r, py - r, px + r, py + r], fill=rgba("cloud_shadow"))
        # Soft inner bottom bridge strictly between leftmost and rightmost puff centers.
        left_x = cx + int(puffs[0][0] * width)
        right_x = cx + int(puffs[-1][0] * width)
        draw.rectangle([left_x, base_y - 6, right_x, base_y], fill=rgba("cloud_shadow"))
        # Step 2: Offset mid cream mass upward/left for warm sunlit top-left key light.
        for px_frac, py_off, rad in puffs:
            px = cx + int(px_frac * width)
            py = base_y - int(py_off) - 2
            r = max(2, int(rad) - 2)
            draw.ellipse([px - r, py - r, px + r, py + r], fill=rgba("cloud_mid"))
        draw.rectangle([left_x + 2, base_y - 6, right_x - 2, base_y - 3], fill=rgba("cloud_mid"))
        # Step 3: Bright sunlit upper rim lobes.
        for px_frac, py_off, rad in puffs:
            px = cx + int(px_frac * width) - 1
            py = base_y - int(py_off) - 4
            r = max(2, int(rad * 0.72))
            draw.ellipse([px - r, py - r, px + r, py + r], fill=rgba("cloud_lit"))
        # Step 4: Crisp flat cumulus underside cut with subtle wisp taper.
        draw.rectangle([0, base_y + 1, width_canvas, height_canvas], fill=(0, 0, 0, 0))
    # Subtle inner Bayer dither along cloud belly where shadow meets mid cream.
    carr = np.array(layer, dtype=np.uint8)
    shadow_rgb = np.array(PAL["cloud_shadow"], dtype=np.uint8)
    mid_rgb = np.array(PAL["cloud_mid"], dtype=np.uint8)
    is_opaque = carr[:, :, 3] > 0
    is_mid = is_opaque & np.all(carr[:, :, :3] == mid_rgb, axis=2)
    bayer = np.tile(BAYER_4X4, (math.ceil(VIRTUAL_H / 4), math.ceil(VIRTUAL_W / 4)))[:VIRTUAL_H, :VIRTUAL_W]
    # Check 1-3px below to dither the lower edge of cream puffs gently into mauve shadow.
    near_shadow = np.zeros_like(is_opaque)
    near_shadow[:-2, :] |= np.all(carr[2:, :, :3] == shadow_rgb, axis=2) & (carr[2:, :, 3] > 0)
    dither_swap = is_mid & near_shadow & (bayer > 0.55)
    carr[dither_swap, :3] = shadow_rgb
    img.alpha_composite(Image.fromarray(carr))


def build_parallax_clouds() -> Image.Image:
    clouds = Image.new("RGBA", (VIRTUAL_W, VIRTUAL_H), (0, 0, 0, 0))
    specs = [
        (78, 76, 84, [(-0.34, 4, 13), (-0.12, 13, 19), (0.14, 10, 16), (0.35, 3, 11)]),
        (218, 60, 62, [(-0.30, 3, 9), (-0.02, 11, 15), (0.28, 4, 10)]),
        (366, 88, 92, [(-0.36, 4, 12), (-0.10, 15, 21), (0.16, 11, 17), (0.38, 3, 11)]),
        (456, 54, 48, [(-0.28, 3, 8), (0.04, 8, 12), (0.28, 2, 8)]),
        (145, 112, 54, [(-0.28, 2, 8), (0.0, 8, 12), (0.28, 2, 8)]),
    ]
    for cx, by, width, puffs in specs:
        draw_pixel_cloud(clouds, cx, by, width, puffs)

    # Pixel flock silhouettes gliding cleanly near the sun/clouds.
    draw = ImageDraw.Draw(clouds)
    for bx, by in [(162, 46), (171, 43), (180, 48), (288, 52), (297, 49)]:
        draw.point((bx, by), fill=rgba("ink_plum"))
        draw.point((bx - 1, by - 1), fill=rgba("ink_plum"))
        draw.point((bx + 1, by - 1), fill=rgba("ink_plum"))
        draw.point((bx - 2, by), fill=rgba("far_plum"))
        draw.point((bx + 2, by), fill=rgba("far_plum"))

    clouds.save(OUT_DIR / "parallax_1_clouds.png")
    return clouds


def draw_pagoda_silhouette(img: Image.Image, center_x: int, base_y: int) -> None:
    """Draw a tiny atmospheric 5-tier Japanese pagoda crowning a distant mountain ridge."""
    draw = ImageDraw.Draw(img)
    body_col = rgba("far_plum")
    eave_col = rgba("ink_plum")
    win_col = rgba("gold_glow")
    # Stepped stone plinth terrace anchoring the pagoda solidly onto the distant ridge.
    draw.rectangle([center_x - 14, base_y - 1, center_x + 14, base_y + 3], fill=eave_col)
    draw.line([center_x - 13, base_y - 1, center_x + 13, base_y - 1], fill=rgba("cloud_shadow"))
    draw.rectangle([center_x - 17, base_y + 3, center_x + 17, base_y + 15], fill=body_col)
    for sx in (center_x - 12, center_x - 4, center_x + 4, center_x + 12):
        draw.line([sx, base_y + 4, sx, base_y + 14], fill=eave_col)
    for tier in range(5):
        tier_w = 24 - tier * 3
        tier_h = 8
        y_bot = base_y - tier * 9
        draw.rectangle([center_x - tier_w // 3, y_bot - tier_h, center_x + tier_w // 3, y_bot], fill=body_col)
        draw.point((center_x, y_bot - 4), fill=win_col)
        draw.point((center_x - 1, y_bot - 4), fill=rgba("gold_amber"))
        eave_pts = [
            (center_x - tier_w // 2 - 4, y_bot - tier_h + 2),
            (center_x, y_bot - tier_h - 3),
            (center_x + tier_w // 2 + 4, y_bot - tier_h + 2),
        ]
        draw.polygon(eave_pts, fill=eave_col)
        draw.point((center_x - tier_w // 2 - 4, y_bot - tier_h + 1), fill=eave_col)
        draw.point((center_x + tier_w // 2 + 4, y_bot - tier_h + 1), fill=eave_col)
    # Finial spire.
    draw.line([center_x, base_y - 49, center_x, base_y - 60], fill=eave_col)
    draw.point((center_x, base_y - 58), fill=rgba("sky_cream"))


def draw_aqueduct_silhouette(img: Image.Image, x0: int, y_top: int, spans: int = 5) -> None:
    """Draw a cohesive misty stone aqueduct with carved open archways (no floating dashes)."""
    draw = ImageDraw.Draw(img)
    arch_w = 18
    arch_h = 26
    total_w = spans * arch_w
    # Solid atmospheric spandrel body behind arches.
    draw.rectangle([x0, y_top, x0 + total_w, y_top + arch_h], fill=rgba("far_plum"))
    draw.line([x0, y_top, x0 + total_w, y_top], fill=rgba("sky_dusk_blue"))
    draw.line([x0, y_top + 3, x0 + total_w, y_top + 3], fill=rgba("ink_plum"))
    # Carve darker atmospheric recessed openings for each semicircular arch bay.
    for idx in range(spans):
        ax = x0 + idx * arch_w + 4
        arch_right = ax + arch_w - 8
        draw.pieslice([ax, y_top + 6, arch_right, y_top + 16], 180, 360, fill=rgba("sky_mauve"))
        draw.rectangle([ax, y_top + 11, arch_right, y_top + arch_h], fill=rgba("sky_dusk_blue"))
        # Inner shadowed rim on left of each stone pier for subtle 3D depth.
        draw.line([ax, y_top + 11, ax, y_top + arch_h], fill=rgba("ink_plum"))
    # Subtle stone parapet crest.
    for px in range(x0, x0 + total_w, 6):
        draw.point((px, y_top + 1), fill=rgba("cloud_shadow"))


def build_parallax_horizon() -> Image.Image:
    horizon = Image.new("RGBA", (VIRTUAL_W, VIRTUAL_H), (0, 0, 0, 0))
    ridge = periodic_ridge(VIRTUAL_W, 152.0, [(1, 16.0, 0.4), (2, 12.0, 2.0), (4, 5.0, 0.8), (7, 2.5, 1.7)])
    draw_filled_ridge(horizon, ridge, ["sky_dusk_blue", "far_plum", "far_sage", "mid_pine"], top_band_px=26)

    # Distant 5-tier pagoda perched on ridge peak near x=272.
    draw_pagoda_silhouette(horizon, 272, int(ridge[272]) + 4)
    # Stone aqueduct spanning the valley saddle cleanly above mist shelf (left side).
    draw_aqueduct_silhouette(horizon, 40, int(ridge[84]) - 18, spans=5)

    # Soft continuous atmospheric mist haze along base (zero rigid dashed scanlines).
    arr = np.array(horizon, dtype=np.uint8)
    bayer_h = np.tile(BAYER_4X4, (math.ceil(VIRTUAL_H / 4), math.ceil(VIRTUAL_W / 4)))[:VIRTUAL_H, :VIRTUAL_W]
    for y in range(174, 210):
        fade = np.clip((y - 174) / 36.0, 0.0, 1.0) * 0.42
        mask = (arr[y, :, 3] > 0) & (bayer_h[y, :] < fade)
        arr[y, mask, :3] = PAL["far_sage"]
    horizon = Image.fromarray(arr)
    horizon.save(OUT_DIR / "parallax_2_horizon.png")
    return horizon


def build_parallax_mid_hills() -> Image.Image:
    mid = Image.new("RGBA", (VIRTUAL_W, VIRTUAL_H), (0, 0, 0, 0))
    ridge = periodic_ridge(VIRTUAL_W, 174.0, [(1, 10.0, 1.2), (2, 11.0, 0.5), (3, 7.0, 2.4), (6, 3.0, 0.2)])
    draw_filled_ridge(mid, ridge, ["mid_moss", "mid_pine", "grass_deep"], top_band_px=24)

    # Clustered far sakura & pine treeline crowns hugging the ridge.
    draw = ImageDraw.Draw(mid)
    rng = np.random.default_rng(3301)
    for x in range(8, VIRTUAL_W, 13):
        if 194 <= x <= 232:
            continue  # Open notch for distant silver waterfall!
        ry = int(ridge[x])
        if rng.random() < 0.34:
            # Far pink sakura puff.
            rad = int(rng.integers(5, 9))
            draw.ellipse([x - rad, ry - rad + 2, x + rad, ry + rad], fill=rgba("sakura_shadow"))
            draw.ellipse([x - rad + 1, ry - rad + 1, x + rad - 1, ry + rad - 3], fill=rgba("sakura_mid"))
            draw.point((x - 1, ry - rad + 2), fill=rgba("sakura_lit"))
        else:
            # Rounded cypress/pine silhouette.
            rad = int(rng.integers(5, 8))
            draw.ellipse([x - rad, ry - rad - 1, x + rad, ry + 5], fill=rgba("mid_pine"))
            draw.ellipse([x - rad + 2, ry - rad, x + rad - 2, ry + 1], fill=rgba("mid_moss"))

    # Distant sparkling waterfall cascading down the notch at x=204..220.
    wf_top = int(ridge[212]) + 2
    draw.rectangle([204, wf_top, 220, 224], fill=rgba("water_mid"))
    for stripe_x in (207, 212, 217):
        draw.line([stripe_x, wf_top, stripe_x, 222], fill=rgba("water_bright"))
    for fy in range(wf_top + 4, 216, 11):
        draw.rectangle([206, fy, 208, fy + 4], fill=rgba("water_foam"))
        draw.rectangle([215, fy + 5, 217, fy + 9], fill=rgba("water_foam"))
    # Rising mist base puffs.
    for mx in range(198, 228, 7):
        draw.ellipse([mx - 5, 198, mx + 5, 206], fill=rgba("water_foam"))

    mid.save(OUT_DIR / "parallax_3_mid_hills.png")
    return mid


def build_parallax_near_terrace() -> Image.Image:
    terrace = Image.new("RGBA", (VIRTUAL_W, VIRTUAL_H), (0, 0, 0, 0))
    ridge = periodic_ridge(VIRTUAL_W, 194.0, [(2, 6.0, 0.9), (3, 5.0, 2.8), (5, 3.0, 1.1)])
    draw_filled_ridge(terrace, ridge, ["grass_mid", "grass_shadow", "grass_deep"], top_band_px=14)

    draw = ImageDraw.Draw(terrace)
    # Grounded dry-stone retaining wall curving continuously along left terrace behind cottage.
    for x in range(0, 178):
        wy = int(ridge[x])
        wall_top = wy - 8
        wall_bot = wy + 12
        draw.line([x, wall_top, x, wall_bot], fill=rgba("stone_shadow"))
        if x % 8 == 0:
            draw.line([x, wall_top, x, wall_bot], fill=rgba("ink_plum"))
        if (x // 4) % 2 == 0:
            draw.line([x, wall_top + 1, x, wall_top + 4], fill=rgba("stone_mid"))
        draw.point((x, wall_top), fill=rgba("stone_lit"))

    # Cozy Ghibli cottage perched at x=122 (shifted slightly clear of sakura canopy!).
    cy = int(ridge[122])
    draw.rectangle([96, cy - 23, 148, cy + 2], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
    # Warm timber framing beams + subtle stucco shadow beneath eave overhang.
    draw.line([97, cy - 21, 147, cy - 21], fill=rgba("cloud_shadow"))
    draw.line([97, cy - 11, 147, cy - 11], fill=rgba("wood_mid"))
    draw.line([122, cy - 22, 122, cy + 1], fill=rgba("wood_mid"))
    # Glowing leaded multi-pane window with flower box.
    draw.rectangle([102, cy - 17, 114, cy - 8], fill=rgba("gold_amber"), outline=rgba("wood_dark"))
    draw.rectangle([103, cy - 16, 113, cy - 9], fill=rgba("gold_glow"))
    draw.line([108, cy - 17, 108, cy - 8], fill=rgba("wood_dark"))
    draw.line([102, cy - 13, 114, cy - 13], fill=rgba("wood_dark"))
    draw.rectangle([101, cy - 8, 115, cy - 6], fill=rgba("wood_dark"))
    for fx, fcol in [(103, "poppy_red"), (107, "sakura_lit"), (111, "gold_glow")]:
        draw.point((fx, cy - 9), fill=rgba(fcol))
    # Plank cottage door with brass doorknob.
    draw.rectangle([128, cy - 16, 139, cy + 2], fill=rgba("wood_mid"), outline=rgba("wood_dark"))
    draw.line([131, cy - 15, 131, cy + 1], fill=rgba("wood_dark"))
    draw.line([135, cy - 15, 135, cy + 1], fill=rgba("wood_dark"))
    draw.point((137, cy - 7), fill=rgba("gold_glow"))
    # Terracotta tiled gable roof with layered ridge detail.
    draw.polygon([(88, cy - 20), (122, cy - 38), (156, cy - 20)], fill=rgba("wood_dark"), outline=rgba("ink_deep"))
    draw.polygon([(92, cy - 21), (122, cy - 36), (152, cy - 21)], fill=rgba("soil_mid"))
    draw.line([92, cy - 22, 122, cy - 36], fill=rgba("soil_lit"))
    for tile_y in range(cy - 33, cy - 21, 3):
        span = int((tile_y - (cy - 38)) * 1.65)
        draw.line([122 - span, tile_y, 122 + span, tile_y], fill=rgba("wood_dark"))
    # Stone chimney + puff of curling morning smoke.
    draw.rectangle([139, cy - 37, 146, cy - 24], fill=rgba("stone_mid"), outline=rgba("ink_deep"))
    draw.line([140, cy - 36, 140, cy - 25], fill=rgba("stone_lit"))
    draw.ellipse([142, cy - 44, 148, cy - 39], fill=rgba("cloud_mid"))
    draw.ellipse([147, cy - 50, 154, cy - 45], fill=rgba("cloud_lit"))

    # Low wildflower hedgerow dots along terrace crest.
    rng = np.random.default_rng(412)
    for x in range(182, VIRTUAL_W - 10, 8):
        hy = int(ridge[x])
        if rng.random() < 0.45:
            col = str(rng.choice(["poppy_red", "poppy_coral", "gold_glow", "sakura_lit"]))
            draw.point((x, hy - 2), fill=rgba(col))
            draw.point((x + 1, hy - 1), fill=rgba(col))

    terrace.save(OUT_DIR / "parallax_4_near_terrace.png")
    return terrace


def build_parallax_foreground() -> Image.Image:
    """Lush corner hanging wisteria & curved botanical ferns scrolling faster (1.28x)."""
    fg = Image.new("RGBA", (VIRTUAL_W, VIRTUAL_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(fg)
    # Hanging wisteria / sakura corner drapes top-left & top-right (center kept unobstructed).
    drapes = [(6, 40), (16, 56), (28, 30), (41, 20), (438, 22), (450, 50), (464, 38), (474, 24)]
    for dx, drop_len in drapes:
        draw.line([dx, 0, dx, drop_len - 4], fill=rgba("grass_deep"))
        for y in range(4, drop_len, 4):
            w = max(2, 4 - (y * 3) // max(drop_len, 1))
            shade = "sakura_shadow" if (y + dx) % 3 == 0 else "sky_mauve"
            draw.ellipse([dx - w, y - 2, dx + w, y + 2], fill=rgba(shade))
            if y % 8 == 4:
                draw.point((dx - 1, y - 1), fill=rgba("sakura_lit"))

    # Curved framing fern / grass blades hugging bottom corners cleanly (no straight spikes).
    def draw_curved_blade(bx: int, height: int, curve_dx: int, width_base: int) -> None:
        steps = 12
        for s_idx in range(steps):
            t0 = s_idx / steps
            t1 = (s_idx + 1) / steps
            y0 = int(VIRTUAL_H - t0 * height)
            y1 = int(VIRTUAL_H - t1 * height)
            x0 = int(bx + curve_dx * (t0 ** 1.7))
            x1 = int(bx + curve_dx * (t1 ** 1.7))
            thick = max(1, int(round(width_base * (1.0 - t0 * 0.85))))
            draw.line([x0, y0, x1, y1], fill=rgba("ink_indigo"), width=thick)
            if t0 < 0.75:
                draw.point((x0 + (1 if curve_dx > 0 else -1), y0), fill=rgba("grass_deep"))

    left_blades = [(4, 42, 16, 4), (10, 32, 12, 3), (18, 26, 15, 3), (26, 19, 10, 2)]
    right_blades = [(476, 44, -17, 4), (470, 34, -13, 3), (461, 27, -14, 3), (452, 18, -10, 2)]
    for bx, bh, cdx, bw in left_blades + right_blades:
        draw_curved_blade(bx, bh, cdx, bw)

    fg.save(OUT_DIR / "parallax_6_foreground.png")
    return fg


# Step 4: Craft 16x16 beveled meadow tileset (256x128 sheet).
def _draw_soil_base(tile: Image.Image, seed: int) -> None:
    rng = np.random.default_rng(seed)
    draw = ImageDraw.Draw(tile)
    draw.rectangle([0, 0, 15, 15], fill=rgba("soil_dark"))
    # Stratified sedimentary bands (authentic Yoshi's Island / Sonic 3 texture!).
    for y in range(16):
        band = "soil_mid" if y in (2, 3, 9, 10) else "soil_deep" if y in (6, 7, 13, 14) else "soil_dark"
        for x in range(16):
            jitter = int((x + seed) % 5 == 0)
            col = band
            if rng.random() < 0.14:
                col = "soil_lit" if band == "soil_mid" else "soil_deep"
            draw.point((x, (y + jitter) % 16), fill=rgba(col))
    # Embedded rounded pebbles & fine root tendrils.
    for _ in range(2):
        px = int(rng.integers(2, 12))
        py = int(rng.integers(3, 12))
        draw.rectangle([px, py, px + 2, py + 1], fill=rgba("soil_lit"))
        draw.point((px, py), fill=rgba("soil_pebble"))
        draw.point((px + 2, py + 2), fill=rgba("soil_deep"))
    if seed % 2 == 0:
        rx = int(rng.integers(3, 13))
        draw.line([rx, 0, rx - 1, 5, rx + 1, 9], fill=rgba("ink_earth"))


def build_tileset() -> Image.Image:
    sheet = Image.new("RGBA", (256, 128), (0, 0, 0, 0))

    # Row 0: Beveled mossy turf lip tiles (8 variants across x=0..127).
    for variant in range(8):
        tile = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (0, 0, 0, 0))
        _draw_soil_base(tile, 100 + variant)
        draw = ImageDraw.Draw(tile)
        rng = np.random.default_rng(200 + variant)
        # Deep overhanging shadow tucked underneath turf lip.
        for x in range(16):
            drop = 6 + int(math.sin((x + variant * 3) * 0.9) * 1.4)
            draw.line([x, 0, x, drop + 2], fill=rgba("soil_deep"))
            draw.line([x, 0, x, drop], fill=rgba("grass_deep"))
            draw.line([x, 0, x, max(2, drop - 2)], fill=rgba("grass_shadow"))
            draw.line([x, 0, x, max(1, drop - 3)], fill=rgba("grass_mid"))
            if rng.random() < 0.72:
                draw.point((x, 0), fill=rgba("grass_lit"))
                if rng.random() < 0.35:
                    draw.point((x, 1), fill=rgba("grass_gold"))
            else:
                draw.point((x, 0), fill=rgba("grass_gold"))
        # Left/right rounded cliff caps on variants 0 and 5.
        if variant == 0:
            for y in range(16):
                draw.point((0, y), fill=rgba("ink_deep"))
                if y < 6:
                    draw.point((1, y), fill=rgba("grass_shadow"))
        elif variant == 5:
            for y in range(16):
                draw.point((15, y), fill=rgba("ink_deep"))
                if y < 6:
                    draw.point((14, y), fill=rgba("grass_shadow"))
        # Occasional hanging clover/moss pixel & bright grass highlight.
        if variant in (1, 3, 6):
            mx = 4 + variant
            draw.point((mx, 7), fill=rgba("grass_mid"))
            draw.point((mx, 8), fill=rgba("grass_shadow"))
        sheet.paste(tile, (variant * TILE_SIZE, 0))

    # Row 1: Stratified soil fills (6 variants) + stone retaining wall tiles (2 variants).
    for variant in range(6):
        tile = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (0, 0, 0, 0))
        _draw_soil_base(tile, 300 + variant * 7)
        sheet.paste(tile, (variant * TILE_SIZE, TILE_SIZE))
    for variant in range(2):
        wall = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), rgba("stone_shadow"))
        wd = ImageDraw.Draw(wall)
        for row_idx, y in enumerate((0, 6, 11)):
            offset = (row_idx % 2) * 4 + variant * 2
            for bx in range(-4, 16, 8):
                wd.rectangle([bx + offset, y, bx + offset + 6, y + 4], fill=rgba("stone_mid"), outline=rgba("ink_plum"))
                wd.line([bx + offset + 1, y + 1, bx + offset + 5, y + 1], fill=rgba("stone_lit"))
        wd.point((3, 5), fill=rgba("grass_shadow"))
        wd.point((4, 5), fill=rgba("grass_mid"))
        sheet.paste(wall, ((6 + variant) * TILE_SIZE, TILE_SIZE))

    # Row 2: Wooden bridge deck, mossy stepping stone, and hanging moss beam.
    for variant in range(4):
        bridge = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (0, 0, 0, 0))
        bd = ImageDraw.Draw(bridge)
        bd.rectangle([0, 2, 15, 7], fill=rgba("wood_mid"), outline=rgba("ink_earth"))
        bd.line([1, 3, 14, 3], fill=rgba("soil_lit"))
        bd.line([4, 2, 4, 7], fill=rgba("wood_dark"))
        bd.line([11, 2, 11, 7], fill=rgba("wood_dark"))
        if variant % 2 == 0:
            bd.point((2, 4), fill=rgba("gold_amber"))
            bd.point((13, 4), fill=rgba("gold_amber"))
        sheet.paste(bridge, (variant * TILE_SIZE, 2 * TILE_SIZE))

    stone = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(stone)
    sd.ellipse([1, 9, 14, 15], fill=rgba("stone_shadow"), outline=rgba("ink_deep"))
    sd.ellipse([2, 8, 13, 13], fill=rgba("stone_mid"))
    sd.line([4, 9, 10, 9], fill=rgba("stone_lit"))
    sheet.paste(stone, (4 * TILE_SIZE, 2 * TILE_SIZE))

    # Bouncy red mushroom (idle & squashed frames).
    for state_idx, squash in enumerate((0, 3)):
        mush = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (0, 0, 0, 0))
        md = ImageDraw.Draw(mush)
        md.rectangle([6, 8 + squash, 9, 15], fill=rgba("cream_paper"), outline=rgba("ink_deep"))
        md.pieslice([1, 2 + squash, 14, 12 + squash], 180, 360, fill=rgba("poppy_red"), outline=rgba("ink_deep"))
        md.point((4, 5 + squash), fill=rgba("cloud_lit"))
        md.point((8, 4 + squash), fill=rgba("cloud_lit"))
        md.point((11, 6 + squash), fill=rgba("cream_paper"))
        sheet.paste(mush, ((5 + state_idx) * TILE_SIZE, 2 * TILE_SIZE))

    # Row 3: Animated water surface (4f) + deep water + wildflower tufts.
    for frame in range(4):
        wat = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), rgba("water_mid"))
        wd = ImageDraw.Draw(wat)
        for x in range(16):
            crest = int(math.sin((x + frame * 4) * 0.45) * 1.4) + 2
            wd.line([x, 0, x, crest], fill=(0, 0, 0, 0))
            wd.point((x, crest), fill=rgba("water_foam"))
            wd.point((x, crest + 1), fill=rgba("water_bright"))
        for y in range(7, 15, 4):
            wx = (frame * 3 + y) % 12
            wd.line([wx, y, wx + 3, y], fill=rgba("water_bright"))
        sheet.paste(wat, (frame * TILE_SIZE, 3 * TILE_SIZE))

    # Wildflower sprites (poppy, daisy, dandelion, tulip) in Row 3 cols 4..7.
    flower_specs = [
        ("poppy_red", "poppy_coral", "ink_deep"),
        ("cloud_lit", "cream_paper", "gold_glow"),
        ("gold_glow", "gold_amber", "wood_dark"),
        ("sakura_mid", "sakura_lit", "gold_glow"),
    ]
    for f_idx, (petal_a, petal_b, center) in enumerate(flower_specs):
        fl = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fl)
        fd.line([8, 15, 7, 10, 8, 6], fill=rgba("grass_shadow"))
        fd.point((6, 12), fill=rgba("grass_lit"))
        fd.point((10, 11), fill=rgba("grass_mid"))
        fd.ellipse([4, 2, 11, 8], fill=rgba(petal_a), outline=rgba("ink_deep"))
        fd.point((6, 3), fill=rgba(petal_b))
        fd.point((9, 3), fill=rgba(petal_b))
        fd.rectangle([7, 4, 8, 5], fill=rgba(center))
        sheet.paste(fl, ((4 + f_idx) * TILE_SIZE, 3 * TILE_SIZE))

    sheet.save(OUT_DIR / "tiles_meadow.png")
    return sheet


# Step 5: Hand-crafted 48x48 animated pixel-art doll sprite sheet.
def draw_doll_frame(
    pose: str,
    frame_idx: int,
) -> Image.Image:
    """Render one crisp 48x48 pixel-art frame of the scarf-wearing garden girl doll."""
    frame = Image.new("RGBA", (DOLL_SIZE, DOLL_SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(frame)

    bob = 0
    lean = 0
    left_leg = -2
    right_leg = 2
    left_foot_lift = 0
    right_foot_lift = 0
    arm_swing = 0
    skirt_flare = 0
    scarf_drop = 0
    blink = False
    hold_letter = False
    spin_view = 0

    if pose == "idle":
        bob = 1 if frame_idx in (1, 2) else 0
        scarf_drop = 1 if frame_idx in (1, 2) else 0
        blink = frame_idx == 3
    elif pose == "walk":
        cycle = [(-5, 5, 1, 0), (-3, 3, 0, 0), (0, 0, 0, 1), (5, -5, 0, 1), (3, -3, 0, 0), (0, 0, 1, 0)]
        left_leg, right_leg, left_foot_lift, right_foot_lift = cycle[frame_idx % 6]
        bob = -1 if frame_idx in (1, 4) else 0
        arm_swing = -left_leg // 2
        scarf_drop = -1 if bob else 1
    elif pose == "run":
        cycle = [(-8, 7, 3, 0), (-6, 5, 1, 2), (-1, 1, 0, 2), (4, -5, 0, 3), (8, -7, 0, 3), (5, -5, 2, 1), (0, 0, 2, 0), (-5, 5, 3, 0)]
        left_leg, right_leg, left_foot_lift, right_foot_lift = cycle[frame_idx % 8]
        lean = 2
        bob = -2 if frame_idx % 2 == 0 else 0
        arm_swing = -left_leg
        skirt_flare = 2
        scarf_drop = -2
    elif pose == "jump_rise":
        lean = 1
        left_leg, right_leg = -3, 4
        left_foot_lift, right_foot_lift = 4, 2
        skirt_flare = 2
        arm_swing = -4
        scarf_drop = 3
    elif pose == "jump_apex":
        left_leg, right_leg = -4, 4
        left_foot_lift, right_foot_lift = 3, 3
        skirt_flare = 4
        arm_swing = -3
        scarf_drop = 0
    elif pose == "fall":
        left_leg, right_leg = -2, 3
        left_foot_lift, right_foot_lift = 1, 3
        skirt_flare = 5
        arm_swing = -5
        scarf_drop = -4
    elif pose == "land":
        bob = 3 if frame_idx == 0 else 1
        skirt_flare = 3 if frame_idx == 0 else 1
        left_leg, right_leg = -3, 3
    elif pose == "crouch":
        bob = 5
        skirt_flare = 4
        left_leg, right_leg = -4, 4
        scarf_drop = 1
    elif pose == "twirl":
        spin_view = frame_idx % 4
        skirt_flare = 5
        bob = -1 if frame_idx % 2 == 0 else 0
        scarf_drop = -1
    elif pose == "pickup":
        bob = -1 if frame_idx == 1 else 0
        hold_letter = True
        arm_swing = -5

    cx = 24 + lean
    feet_y = 43
    hip_y = 32 + bob
    shoulder_y = 21 + bob
    head_y = 14 + bob

    # Flowing rose scarf behind neck (dynamic velocity wave).
    scarf_pts = [
        (cx - 3, shoulder_y + 1),
        (cx - 8, shoulder_y + 1 + scarf_drop),
        (cx - 13, shoulder_y + (2 if pose != "run" else 0) + scarf_drop),
        (cx - 17, shoulder_y + (4 if pose != "run" else -1) + scarf_drop + (1 if frame_idx % 2 else -1)),
    ]
    for seg_i in range(len(scarf_pts) - 1):
        draw.line([scarf_pts[seg_i], scarf_pts[seg_i + 1]], fill=rgba("poppy_red"), width=3)
    draw.line([scarf_pts[0], scarf_pts[2]], fill=rgba("sakura_mid"), width=1)

    # Back hair curtain (chestnut warm dark plum-brown).
    draw.ellipse([cx - 8, head_y - 6, cx + 6, head_y + 10], fill=rgba("wood_dark"))

    # Legs & red mary-jane shoes.
    for leg_off, lift, back_shade in ((left_leg, left_foot_lift, True), (right_leg, right_foot_lift, False)):
        fx = cx + leg_off
        fy = feet_y - lift
        skin = rgba("soil_pebble") if back_shade else rgba("sky_peach")
        draw.line([cx + (leg_off // 3), hip_y, fx, fy - 2], fill=skin, width=3)
        draw.ellipse([fx - 3, fy - 3, fx + 4, fy], fill=rgba("sakura_shadow" if back_shade else "poppy_red"))
        draw.point((fx + 2, fy - 2), fill=rgba("sakura_lit"))

    # Pleated cream dress + blush cardigan hem + rose sash.
    hem_w = 8 + skirt_flare
    dress_pts = [
        (cx - 5, shoulder_y + 1),
        (cx + 5, shoulder_y + 1),
        (cx + hem_w, hip_y + 6),
        (cx - hem_w, hip_y + 6),
    ]
    draw.polygon(dress_pts, fill=rgba("cream_paper"))
    # Shaded left pleat + soft blush ribbon trim.
    draw.polygon([(cx - 5, shoulder_y + 1), (cx - 1, shoulder_y + 1), (cx - 2, hip_y + 6), (cx - hem_w, hip_y + 6)], fill=rgba("cloud_mid"))
    draw.line([(cx - hem_w + 1, hip_y + 4), (cx + hem_w - 1, hip_y + 4)], fill=rgba("sakura_mid"), width=2)
    draw.line([(cx - 5, shoulder_y + 3), (cx + 5, shoulder_y + 3)], fill=rgba("poppy_red"), width=2)

    # Front arm & waving hand (or Zelda-style envelope held clearly overhead above head!).
    if hold_letter:
        draw.line([cx + 2, shoulder_y + 2, cx + 6, head_y - 9], fill=rgba("cream_paper"), width=3)
        draw.line([cx + 6, head_y - 9, cx + 5, head_y - 11], fill=rgba("sky_peach"), width=2)
        env_x0, env_y0 = cx + 1, head_y - 18
        if env_y0 < 1:
            env_y0 = 1
        draw.rectangle([env_x0, env_y0, env_x0 + 10, env_y0 + 7], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
        draw.line([env_x0, env_y0, env_x0 + 5, env_y0 + 4, env_x0 + 10, env_y0], fill=rgba("soil_pebble"))
        draw.point((env_x0 + 5, env_y0 + 3), fill=rgba("poppy_red"))
        draw.point((env_x0 + 4, env_y0 + 2), fill=rgba("gold_glow"))
    else:
        ax = cx + 3 + (arm_swing // 2)
        draw.line([cx + 2, shoulder_y + 2, ax, hip_y - 1], fill=rgba("sky_peach"), width=2)

    if spin_view == 2:
        # Back-of-head view during twirl: rich chestnut bob curtain + rose ribbon tails!
        draw.ellipse([cx - 8, head_y - 8, cx + 8, head_y + 6], fill=rgba("wood_dark"))
        draw.ellipse([cx - 6, head_y - 7, cx + 6, head_y + 2], fill=rgba("wood_mid"))
        draw.line([cx - 4, head_y - 5, cx + 3, head_y - 5], fill=rgba("soil_lit"))
        # Cute red hair ribbon bow centered on the back of her bob.
        draw.ellipse([cx - 5, head_y - 4, cx - 1, head_y], fill=rgba("poppy_red"))
        draw.ellipse([cx + 1, head_y - 4, cx + 5, head_y], fill=rgba("sakura_mid"))
        draw.line([cx - 2, head_y, cx - 4, head_y + 5], fill=rgba("poppy_red"), width=2)
        draw.line([cx + 2, head_y, cx + 4, head_y + 5], fill=rgba("poppy_red"), width=2)
        draw.point((cx, head_y - 2), fill=rgba("gold_glow"))
    else:
        # Expressive anime-style head + rosy cheeks + blinking eyes.
        draw.ellipse([cx - 6, head_y - 7, cx + 7, head_y + 6], fill=rgba("cream_paper"))
        draw.ellipse([cx - 5, head_y - 6, cx + 6, head_y + 5], fill=rgba("sky_peach"))
        draw.ellipse([cx - 5, head_y - 6, cx + 5, head_y + 3], fill=rgba("cloud_lit"))
        eye_x = cx + (2 if spin_view == 0 else -1 if spin_view == 3 else 4)
        draw.point((eye_x + 1, head_y + 2), fill=rgba("sakura_mid"))
        draw.point((eye_x + 2, head_y + 2), fill=rgba("sakura_mid"))
        if blink:
            draw.line([eye_x - 1, head_y, eye_x + 2, head_y], fill=rgba("ink_deep"))
        else:
            draw.rectangle([eye_x, head_y - 2, eye_x + 1, head_y + 1], fill=rgba("ink_deep"))
            draw.point((eye_x + 1, head_y - 2), fill=rgba("cloud_lit"))

        # Lush chestnut bob hair bangs + specular highlight + side rose ribbon bow!
        draw.pieslice([cx - 8, head_y - 9, cx + 8, head_y + 4], 165, 360, fill=rgba("wood_dark"))
        draw.polygon([(cx - 8, head_y - 2), (cx - 2, head_y - 4), (cx - 5, head_y + 4), (cx - 9, head_y + 3)], fill=rgba("wood_dark"))
        draw.line([cx - 4, head_y - 6, cx + 3, head_y - 6], fill=rgba("soil_lit"))
        # Rose bow sitting on hair crown.
        draw.ellipse([cx - 9, head_y - 9, cx - 4, head_y - 5], fill=rgba("poppy_red"))
        draw.ellipse([cx - 4, head_y - 10, cx, head_y - 6], fill=rgba("sakura_mid"))
        draw.point((cx - 4, head_y - 7), fill=rgba("gold_glow"))

    return add_pixel_outline(frame, "ink_deep")


def build_doll_sprite_sheet() -> Tuple[Image.Image, Image.Image]:
    rows = [
        ("idle", 4),
        ("walk", 6),
        ("run", 8),
        ("air", 8),  # rise(2), apex(1), fall(2), land(2), pickup(1)
        ("special", 5),  # crouch(1), twirl(4)
    ]
    sheet = Image.new("RGBA", (DOLL_SIZE * 8, DOLL_SIZE * len(rows)), (0, 0, 0, 0))
    air_sequence = [
        ("jump_rise", 0), ("jump_rise", 1), ("jump_apex", 0),
        ("fall", 0), ("fall", 1), ("land", 0), ("land", 1), ("pickup", 1),
    ]
    special_sequence = [("crouch", 0), ("twirl", 0), ("twirl", 1), ("twirl", 2), ("twirl", 3)]

    for r_idx, (pose, count) in enumerate(rows):
        for c_idx in range(count):
            if pose == "air":
                sub_pose, sub_idx = air_sequence[c_idx]
                img = draw_doll_frame(sub_pose, sub_idx)
            elif pose == "special":
                sub_pose, sub_idx = special_sequence[c_idx]
                img = draw_doll_frame(sub_pose, sub_idx)
            else:
                img = draw_doll_frame(pose, c_idx)
            sheet.paste(img, (c_idx * DOLL_SIZE, r_idx * DOLL_SIZE))

    sheet.save(OUT_DIR / "doll_sheet.png")

    # Build a crisp 3x upscaled labeled contact sheet for visual review.
    scale = 3
    preview = Image.new("RGBA", (sheet.width * scale + 110, sheet.height * scale + 28), rgba("sky_indigo"))
    pdraw = ImageDraw.Draw(preview)
    upscaled = sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST)
    preview.alpha_composite(upscaled, (104, 22))
    labels = ["IDLE (4f)", "WALK (6f)", "RUN (8f)", "AIR/PICK (8f)", "CROUCH/SPIN (5f)"]
    for r_idx, label in enumerate(labels):
        y = 22 + r_idx * DOLL_SIZE * scale + 60
        pdraw.text((8, y), label, fill=rgba("cream_paper"))
    pdraw.text((8, 6), "HER GARDEN - 48x48 CUSTOM DOLL SPRITE SHEET (3x NEAREST)", fill=rgba("gold_glow"))
    preview.save(OUT_DIR / "doll_sheet_preview.png")
    return sheet, preview


# Step 6: Build signature meadow props locked to the exact same 48-color palette.
def build_props() -> Dict[str, Image.Image]:
    props: Dict[str, Image.Image] = {}

    # 1. Timber & stone windmill tower (72x104) + separate spinning sail blades (88x88).
    wm = Image.new("RGBA", (72, 104), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wm)
    wd.polygon([(18, 101), (26, 26), (46, 26), (54, 101)], fill=rgba("cream_paper"))
    wd.polygon([(18, 101), (26, 26), (34, 26), (32, 101)], fill=rgba("cloud_mid"))
    # Stone plinth base with staggered masonry bricks.
    wd.rectangle([16, 78, 56, 101], fill=rgba("stone_shadow"))
    for row_i, by in enumerate((79, 85, 91, 97)):
        off = 4 if (row_i % 2) else 0
        for bx in range(16 + off, 54, 9):
            x_end = min(55, bx + 7)
            wd.rectangle([bx, by, x_end, min(100, by + 4)], fill=rgba("stone_mid"))
            wd.line([bx + 1, by, x_end - 1, by], fill=rgba("stone_lit"))
    # Timber cross-bracing beams & collar trim.
    wd.line([23, 52, 49, 52], fill=rgba("wood_mid"), width=3)
    wd.line([26, 28, 46, 78], fill=rgba("wood_dark"), width=2)
    wd.line([46, 28, 26, 78], fill=rgba("wood_dark"), width=2)
    # Cozy doorway + plank vertical seams + lit warm upper window.
    wd.pieslice([30, 84, 42, 96], 180, 360, fill=rgba("wood_dark"))
    wd.rectangle([30, 90, 42, 101], fill=rgba("wood_dark"))
    wd.line([34, 88, 34, 100], fill=rgba("ink_earth"))
    wd.line([38, 88, 38, 100], fill=rgba("ink_earth"))
    wd.point((40, 95), fill=rgba("gold_glow"))
    wd.rectangle([32, 40, 40, 48], fill=rgba("gold_amber"), outline=rgba("wood_dark"))
    wd.rectangle([33, 41, 39, 47], fill=rgba("gold_glow"))
    wd.line([36, 40, 36, 48], fill=rgba("wood_dark"))
    # Seated terracotta dome cap flush on dark timber eave collar (zero gap!).
    wd.rectangle([22, 25, 50, 29], fill=rgba("wood_dark"))
    wd.line([22, 26, 50, 26], fill=rgba("wood_mid"))
    wd.pieslice([20, 8, 52, 44], 180, 360, fill=rgba("poppy_red"))
    wd.pieslice([23, 11, 44, 38], 180, 360, fill=rgba("poppy_coral"))
    wd.pieslice([26, 15, 36, 27], 180, 360, fill=rgba("sky_peach"))
    wd.rectangle([20, 24, 52, 26], fill=rgba("wood_dark"))
    wd.rectangle([33, 4, 39, 10], fill=rgba("gold_amber"))
    wd.point((34, 5), fill=rgba("gold_glow"))
    wm = add_pixel_outline(wm, "ink_deep")
    wm.save(OUT_DIR / "windmill.png")
    props["windmill"] = wm

    blades = Image.new("RGBA", (88, 88), (0, 0, 0, 0))
    bd = ImageDraw.Draw(blades)
    cx, cy = 44, 44
    for angle_deg in (0, 90, 180, 270):
        ang = math.radians(angle_deg)
        dx, dy = math.cos(ang), math.sin(ang)
        px, py = -dy, dx
        tip_x, tip_y = cx + dx * 38, cy + dy * 38
        # Wooden spar.
        bd.line([cx, cy, tip_x, tip_y], fill=rgba("wood_dark"), width=2)
        # Cream lattice cloth sail.
        sail = [
            (cx + dx * 10, cy + dy * 10),
            (cx + dx * 36, cy + dy * 36),
            (cx + dx * 36 + px * 11, cy + dy * 36 + py * 11),
            (cx + dx * 10 + px * 9, cy + dy * 10 + py * 9),
        ]
        bd.polygon(sail, fill=rgba("cream_paper"), outline=rgba("wood_mid"))
        for frac in (0.38, 0.58, 0.78):
            rx = cx + dx * (36 * frac)
            ry = cy + dy * (36 * frac)
            bd.line([rx, ry, rx + px * 10, ry + py * 10], fill=rgba("soil_pebble"))
    bd.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=rgba("gold_amber"), outline=rgba("ink_deep"))
    blades = add_pixel_outline(blades, "ink_deep")
    blades.save(OUT_DIR / "windmill_blades.png")
    props["windmill_blades"] = blades

    # 2. Organic sculpted pixel-art cherry blossom tree (112x112, scalloped SNES leaf clusters).
    tree = Image.new("RGBA", (112, 112), (0, 0, 0, 0))
    td = ImageDraw.Draw(tree)
    # Gnarled curved trunk + spreading roots + bark grooves.
    trunk = [(38, 108), (47, 101), (49, 80), (47, 58), (60, 56), (62, 82), (66, 101), (76, 108), (60, 106), (52, 108)]
    td.polygon(trunk, fill=rgba("wood_dark"))
    td.polygon([(53, 107), (54, 60), (60, 60), (61, 106)], fill=rgba("wood_mid"))
    td.line([57, 62, 57, 94], fill=rgba("soil_lit"))
    td.line([51, 74, 52, 96], fill=rgba("ink_earth"))
    # Forked upper boughs reaching organically beneath the scalloped blossoms.
    td.line([52, 66, 26, 48], fill=rgba("wood_dark"), width=5)
    td.line([52, 64, 28, 46], fill=rgba("wood_mid"), width=2)
    td.line([59, 64, 84, 46], fill=rgba("wood_dark"), width=5)
    td.line([59, 62, 82, 44], fill=rgba("wood_mid"), width=2)
    td.line([55, 62, 55, 38], fill=rgba("wood_dark"), width=4)

    # Organic scalloped foliage clusters (dark underside -> shadow -> mid -> lit -> petal flecks).
    rng_t = np.random.default_rng(7701)
    cluster_centers = [
        (26, 44, 12), (40, 34, 14), (56, 24, 16), (72, 32, 14), (86, 44, 12),
        (36, 48, 12), (52, 42, 15), (68, 46, 13), (20, 48, 8), (92, 48, 8),
        (46, 26, 11), (66, 24, 11), (18, 40, 7), (94, 40, 7),
    ]
    # Layer A: Deep canopy underside shadow pockets (plum-rose, never black).
    for cx_p, cy_p, rad in cluster_centers:
        td.ellipse([cx_p - rad, cy_p - rad + 2, cx_p + rad, cy_p + rad + 2], fill=rgba("ink_plum"))
    # Layer B: Scalloped small leaf tufts around every cluster rim to shatter circle symmetry!
    for cx_p, cy_p, rad in cluster_centers:
        for ang_i in range(0, 360, 40):
            ang = math.radians(ang_i + int(rng_t.integers(-12, 12)))
            lx = int(cx_p + math.cos(ang) * (rad * 0.78))
            ly = int(cy_p + math.sin(ang) * (rad * 0.72))
            lr = int(rng_t.integers(4, 7))
            td.ellipse([lx - lr, ly - lr + 1, lx + lr, ly + lr + 1], fill=rgba("sakura_shadow"))
    # Layer C: Mid pink overlapping ruffled blossom clouds offset toward upper-left sun.
    for cx_p, cy_p, rad in cluster_centers:
        td.ellipse([cx_p - rad + 2, cy_p - rad, cx_p + rad - 2, cy_p + rad - 4], fill=rgba("sakura_mid"))
        for _ in range(4):
            ox = int(rng_t.integers(-rad // 2, rad // 2 + 1))
            oy = int(rng_t.integers(-rad // 2, rad // 3 + 1))
            td.ellipse([cx_p + ox - 4, cy_p + oy - 3, cx_p + ox + 4, cy_p + oy + 3], fill=rgba("sakura_mid"))
    # Layer D: Sunlit blush crown petals & bright cream specular pixel clusters.
    lit_clusters = [(28, 36, 9), (44, 24, 11), (56, 16, 12), (69, 25, 9), (83, 37, 8), (50, 34, 9), (38, 41, 7)]
    for cx_p, cy_p, rad in lit_clusters:
        td.ellipse([cx_p - rad, cy_p - rad, cx_p + rad, cy_p + rad - 2], fill=rgba("sakura_lit"))
        for _ in range(5):
            px = int(cx_p + rng_t.integers(-rad + 2, rad - 1))
            py = int(cy_p + rng_t.integers(-rad + 2, rad - 4))
            td.point((px, py), fill=rgba("cloud_lit"))
            if rng_t.random() < 0.45:
                td.point((px + 1, py), fill=rgba("cream_paper"))
    # Subtle soft twig fork nestled right above the trunk collar (no floating eyebrow lines).
    td.line([54, 58, 49, 53], fill=rgba("wood_dark"), width=2)
    td.line([58, 57, 63, 52], fill=rgba("wood_dark"), width=2)
    # Dangling blossom tendrils fluttering off lower rim.
    for dx, dy0, dlen in [(22, 54, 7), (35, 57, 9), (74, 57, 8), (89, 53, 6)]:
        for py in range(dy0, dy0 + dlen, 2):
            td.point((dx + (py % 2), py), fill=rgba("sakura_mid" if py < dy0 + dlen - 2 else "sakura_lit"))
    # Bayer-dithered blossom shadow speckles between mid and shadow zones.
    tree_arr = np.array(tree, dtype=np.uint8)
    s_mid = np.array(PAL["sakura_mid"], dtype=np.uint8)
    s_shd = np.array(PAL["sakura_shadow"], dtype=np.uint8)
    is_mid_px = (tree_arr[:, :, 3] > 0) & np.all(tree_arr[:, :, :3] == s_mid, axis=2)
    below_shd = np.zeros_like(is_mid_px)
    below_shd[:-2, :] = np.all(tree_arr[2:, :, :3] == s_shd, axis=2)
    bayer_t = np.tile(BAYER_4X4, (math.ceil(112 / 4), math.ceil(112 / 4)))[:112, :112]
    tree_arr[is_mid_px & below_shd & (bayer_t > 0.52), :3] = s_shd
    tree = add_pixel_outline(Image.fromarray(tree_arr), "ink_plum")
    tree.save(OUT_DIR / "sakura_tree.png")
    props["sakura_tree"] = tree

    # 3. Cozy wooden mailbox (24x32) with crimson flag up.
    mb = Image.new("RGBA", (24, 32), (0, 0, 0, 0))
    md = ImageDraw.Draw(mb)
    md.rectangle([10, 15, 13, 30], fill=rgba("wood_dark"))
    md.line([12, 16, 12, 29], fill=rgba("wood_mid"))
    md.rectangle([4, 7, 19, 16], fill=rgba("wood_mid"))
    md.pieslice([4, 3, 19, 11], 180, 360, fill=rgba("soil_lit"))
    md.rectangle([6, 9, 13, 13], fill=rgba("cream_paper"))
    md.line([18, 4, 18, 12], fill=rgba("ink_deep"))
    md.rectangle([18, 4, 22, 7], fill=rgba("poppy_red"))
    mb = add_pixel_outline(mb, "ink_deep")
    mb.save(OUT_DIR / "mailbox.png")
    props["mailbox"] = mb

    # 4. Carved mossy toro stone lantern (24x44) - lit & unlit pair (48x44).
    lan = Image.new("RGBA", (48, 44), (0, 0, 0, 0))
    for variant, lit in enumerate((False, True)):
        one = Image.new("RGBA", (24, 44), (0, 0, 0, 0))
        ld = ImageDraw.Draw(one)
        ld.rectangle([5, 36, 18, 41], fill=rgba("stone_shadow"))
        ld.rectangle([8, 22, 15, 36], fill=rgba("stone_mid"))
        ld.line([9, 23, 9, 35], fill=rgba("stone_lit"))
        ld.rectangle([5, 19, 18, 22], fill=rgba("stone_shadow"))
        box_fill = "gold_glow" if lit else "ink_indigo"
        ld.rectangle([8, 11, 15, 19], fill=rgba(box_fill))
        if lit:
            ld.rectangle([10, 13, 13, 17], fill=rgba("cloud_lit"))
        ld.polygon([(2, 12), (12, 4), (22, 12)], fill=rgba("stone_mid"))
        ld.line([4, 11, 12, 5], fill=rgba("stone_lit"))
        ld.point((6, 10), fill=rgba("grass_mid"))
        ld.rectangle([10, 2, 13, 4], fill=rgba("stone_lit"))
        one = add_pixel_outline(one, "ink_deep")
        lan.paste(one, (variant * 24, 0))
    lan.save(OUT_DIR / "stone_lantern.png")
    props["stone_lantern"] = lan

    # 5. Vermilion Japanese torii gate (96x96).
    torii = Image.new("RGBA", (96, 96), (0, 0, 0, 0))
    gd = ImageDraw.Draw(torii)
    gd.rectangle([18, 78, 30, 93], fill=rgba("stone_shadow"))
    gd.rectangle([66, 78, 78, 93], fill=rgba("stone_shadow"))
    gd.rectangle([21, 18, 27, 80], fill=rgba("poppy_red"))
    gd.rectangle([69, 18, 75, 80], fill=rgba("poppy_red"))
    gd.line([25, 18, 25, 79], fill=rgba("poppy_coral"))
    gd.line([73, 18, 73, 79], fill=rgba("poppy_coral"))
    gd.rectangle([12, 26, 84, 32], fill=rgba("poppy_red"))
    gd.rectangle([44, 16, 52, 27], fill=rgba("ink_plum"))
    gd.point((48, 21), fill=rgba("gold_glow"))
    gd.polygon([(6, 10), (48, 16), (90, 10), (92, 16), (48, 20), (4, 16)], fill=rgba("poppy_coral"))
    gd.polygon([(4, 6), (48, 12), (92, 6), (90, 11), (48, 16), (6, 11)], fill=rgba("ink_plum"))
    torii = add_pixel_outline(torii, "ink_deep")
    torii.save(OUT_DIR / "torii_gate.png")
    props["torii_gate"] = torii

    # 6. Animated hopping bunny sheet (24x20 x 4 frames).
    bunny = Image.new("RGBA", (96, 20), (0, 0, 0, 0))
    for frame_i in range(4):
        one = Image.new("RGBA", (24, 20), (0, 0, 0, 0))
        bd = ImageDraw.Draw(one)
        hop = 3 if frame_i == 2 else 1 if frame_i == 1 else 0
        bd.ellipse([4, 10 - hop, 14, 17 - hop], fill=rgba("cream_paper"))
        bd.ellipse([12, 7 - hop, 19, 14 - hop], fill=rgba("cloud_lit"))
        bd.ellipse([13, 1 - hop, 15, 8 - hop], fill=rgba("cloud_lit"))
        bd.ellipse([16, 2 - hop, 18, 8 - hop], fill=rgba("sakura_lit"))
        bd.ellipse([2, 11 - hop, 5, 14 - hop], fill=rgba("cloud_lit"))
        bd.point((17, 10 - hop), fill=rgba("ink_deep"))
        one = add_pixel_outline(one, "ink_plum")
        bunny.paste(one, (frame_i * 24, 0))
    bunny.save(OUT_DIR / "bunny_sheet.png")
    props["bunny_sheet"] = bunny

    # 7. Glowing cream envelope with crimson wax seal (20x16).
    env = Image.new("RGBA", (20, 16), (0, 0, 0, 0))
    ed = ImageDraw.Draw(env)
    ed.rectangle([2, 3, 17, 13], fill=rgba("cream_paper"))
    ed.line([2, 3, 9, 9, 17, 3], fill=rgba("soil_pebble"))
    ed.ellipse([8, 6, 12, 10], fill=rgba("poppy_red"))
    ed.point((9, 7), fill=rgba("gold_glow"))
    env = add_pixel_outline(env, "ink_earth")
    env.save(OUT_DIR / "envelope_glow.png")
    props["envelope_glow"] = env

    # 8. Paper boat (20x14).
    boat = Image.new("RGBA", (20, 14), (0, 0, 0, 0))
    pd = ImageDraw.Draw(boat)
    pd.polygon([(1, 8), (18, 8), (15, 12), (4, 12)], fill=rgba("cream_paper"))
    pd.polygon([(5, 8), (10, 2), (14, 8)], fill=rgba("cloud_lit"))
    pd.line([5, 10, 14, 10], fill=rgba("cloud_shadow"))
    boat = add_pixel_outline(boat, "ink_indigo")
    boat.save(OUT_DIR / "paper_boat.png")
    props["paper_boat"] = boat

    return props


# Step 7: Composite the exact 480x270 target keyframe mockup + 3x nearest preview.
def build_keyframe_mockup(
    sky: Image.Image,
    clouds: Image.Image,
    horizon: Image.Image,
    mid_hills: Image.Image,
    terrace: Image.Image,
    foreground: Image.Image,
    tileset: Image.Image,
    doll_sheet: Image.Image,
    props: Dict[str, Image.Image],
) -> Image.Image:
    frame = Image.new("RGBA", (VIRTUAL_W, VIRTUAL_H), rgba("ink_deep"))
    frame.alpha_composite(sky)
    frame.alpha_composite(clouds)
    frame.alpha_composite(horizon)
    frame.alpha_composite(mid_hills)
    frame.alpha_composite(terrace)

    # Background props: timber windmill + spinning sails, gnarled sakura tree, mailbox.
    frame.alpha_composite(props["windmill"], (332, 114))
    frame.alpha_composite(props["windmill_blades"], (324, 96))
    frame.alpha_composite(props["sakura_tree"], (18, 100))
    frame.alpha_composite(props["torii_gate"], (402, 118))

    # Build shallow brook mirror region (x = 208..336, y = 216..270) BEFORE ground lip.
    reflection_src = frame.crop((208, 140, 336, 214)).transpose(Image.FLIP_TOP_BOTTOM)
    ref_arr = np.array(reflection_src, dtype=np.uint8)
    water_h, water_w = 54, 128
    water_canvas = np.zeros((water_h, water_w, 4), dtype=np.uint8)
    water_base = np.array(PAL["water_mid"], dtype=np.float32)
    for y in range(water_h):
        src_y = min(ref_arr.shape[0] - 1, int(y * 1.15))
        shift = int(round(math.sin(y * 0.42) * 2.0))
        row = np.roll(ref_arr[src_y], shift, axis=0)
        # Tint reflected pixels into cool palette water tones.
        blend = 0.56 if y < 22 else 0.72
        rgb = np.clip(row[:, :3].astype(np.float32) * (1.0 - blend) + water_base * blend, 0, 255).astype(np.uint8)
        water_canvas[y, :, :3] = rgb
        water_canvas[y, :, 3] = 255
        if y % 6 == 2:
            wx = (y * 9) % (water_w - 14)
            water_canvas[y, wx : wx + 10, :3] = PAL["water_foam"]
    frame.alpha_composite(Image.fromarray(water_canvas), (208, 216))

    # Paint beveled 16x16 terrain cliffs flanking the shallow stepping-stone brook.
    ground_y = 208
    for col in range(0, VIRTUAL_W // TILE_SIZE):
        px = col * TILE_SIZE
        in_brook = 208 <= px < 336
        if in_brook:
            # Animated brook top shimmer tile.
            tile_water = tileset.crop(((col % 4) * 16, 48, (col % 4) * 16 + 16, 64))
            frame.alpha_composite(tile_water, (px, 214))
            if col in (14, 16, 18):
                step_stone = tileset.crop((64, 32, 80, 48))
                frame.alpha_composite(step_stone, (px, 205))
                # Subtle submerged shadow + white water ripple ring around stepping stone.
                wdraw = ImageDraw.Draw(frame)
                wdraw.arc([px - 1, 215, px + 16, 222], 15, 165, fill=rgba("water_foam"))
                wdraw.line([px + 2, 220, px + 13, 220], fill=rgba("water_deep"))
            continue
        variant = 5 if px == 192 else 0 if px == 336 else ((col % 4) + 1)
        top_tile = tileset.crop((variant * 16, 0, variant * 16 + 16, 16))
        frame.alpha_composite(top_tile, (px, ground_y))
        for row_y in range(ground_y + 16, VIRTUAL_H, 16):
            soil_var = (col * 3 + row_y) % 6
            soil_tile = tileset.crop((soil_var * 16, 16, soil_var * 16 + 16, 32))
            frame.alpha_composite(soil_tile, (px, row_y))
    # Subtle shoreline wet-bank trim & tiny foam ticks where cliffs touch water.
    bdraw = ImageDraw.Draw(frame)
    for bank_x, foam_x in [(208, 209), (335, 332)]:
        bdraw.line([bank_x, 216, bank_x, 269], fill=rgba("water_deep"))
        for fy in (217, 228, 241, 255):
            bdraw.line([foam_x, fy, foam_x + 3, fy], fill=rgba("water_foam"))

    # Scatter crisp wildflower tufts across the beveled meadow top.
    for fx, f_var in [(36, 0), (62, 1), (90, 0), (144, 2), (166, 3), (362, 0), (396, 1), (426, 2)]:
        ft = tileset.crop(((4 + f_var) * 16, 48, (5 + f_var) * 16, 64))
        frame.alpha_composite(ft, (fx, ground_y - 12))

    # Interactive meadow props: mailbox, red mushroom, lit stone lantern, paper boat, high-contrast bunny.
    frame.alpha_composite(props["mailbox"], (112, ground_y - 29))
    mush = tileset.crop((80, 32, 96, 48))
    frame.alpha_composite(mush, (176, ground_y - 13))
    lit_lantern = props["stone_lantern"].crop((24, 0, 48, 44))
    frame.alpha_composite(lit_lantern, (344, ground_y - 40))
    frame.alpha_composite(props["paper_boat"], (252, 224))
    bunny_hop = props["bunny_sheet"].crop((48, 0, 72, 20))
    frame.alpha_composite(bunny_hop, (388, ground_y - 19))

    # Glowing envelope floating softly above the open mailbox spawn hint.
    frame.alpha_composite(props["envelope_glow"], (114, ground_y - 49))

    # Custom 48x48 running doll hero right beside the brook!
    hero = doll_sheet.crop((DOLL_SIZE * 2, DOLL_SIZE * 2, DOLL_SIZE * 3, DOLL_SIZE * 3))
    frame.alpha_composite(hero, (132, ground_y - 42))

    # Graceful curved Guiding Wind ribbons swooping from meadow sky over doll toward envelope & brook.
    draw = ImageDraw.Draw(frame)
    def draw_wind_ribbon(x_start: int, y_start: int, span: int, amp: float, phase: float) -> None:
        prev = None
        for step in range(span + 1):
            frac = step / max(span, 1)
            px = x_start + step
            py = int(round(y_start + math.sin(frac * math.pi * 1.4 + phase) * amp - frac * 10))
            if prev is not None:
                # Tapered bright crest on center portion of gust.
                col = "cloud_lit" if 0.25 < frac < 0.78 else "cream_paper"
                draw.line([prev, (px, py)], fill=rgba(col))
            prev = (px, py)
        # Drifting tiny pink sakura petal riding the wind tip.
        draw.rectangle([x_start + span + 2, int(round(y_start - 10)), x_start + span + 3, int(round(y_start - 9))], fill=rgba("sakura_lit"))

    draw_wind_ribbon(58, 128, 54, 4.5, 0.2)
    draw_wind_ribbon(168, 118, 62, 5.5, 1.3)
    draw_wind_ribbon(268, 134, 48, 3.5, 2.2)

    # Subtle foreground framing leaves/wisteria drape.
    frame.alpha_composite(foreground)

    # Crisp authentic 16-bit SNES pixel HUD (zone label top-left, 0/12 wax-seal counter top-right, zero mini-map).
    draw.rectangle([8, 7, 108, 22], fill=rgba("ink_deep", 220), outline=rgba("ink_plum"))
    draw.rectangle([9, 8, 107, 21], outline=rgba("cloud_shadow"))
    draw_pixel_text(draw, 14, 12, "SUNLIT POPPY MEADOW", rgba("sky_cream"), scale=1, shadow=rgba("ink_plum"))

    draw.rectangle([422, 7, 472, 22], fill=rgba("ink_deep", 220), outline=rgba("ink_plum"))
    draw.rectangle([423, 8, 471, 21], outline=rgba("cloud_shadow"))
    draw.ellipse([428, 11, 435, 18], fill=rgba("poppy_red"), outline=rgba("gold_glow"))
    draw_pixel_text(draw, 440, 12, "0/12", rgba("cream_paper"), scale=1, shadow=rgba("ink_plum"))

    frame.save(OUT_DIR / "phase0_keyframe_mockup.png")
    upscaled = frame.resize((VIRTUAL_W * 3, VIRTUAL_H * 3), Image.NEAREST)
    upscaled.save(OUT_DIR / "phase0_keyframe_3x.png")
    return frame


def main() -> None:
    print("[phase0] Generating locked 48-color SNES/Genesis assets...")
    build_palette_swatch()
    sky = build_parallax_sky()
    clouds = build_parallax_clouds()
    horizon = build_parallax_horizon()
    mid_hills = build_parallax_mid_hills()
    terrace = build_parallax_near_terrace()
    foreground = build_parallax_foreground()
    tileset = build_tileset()
    doll_sheet, _ = build_doll_sprite_sheet()
    props = build_props()
    build_keyframe_mockup(sky, clouds, horizon, mid_hills, terrace, foreground, tileset, doll_sheet, props)
    files = sorted(OUT_DIR.glob("*.png"))
    total_kb = sum(p.stat().st_size for p in files) / 1024.0
    print(f"[phase0] Wrote {len(files)} crisp PNG assets ({total_kb:.1f} KB total) to {OUT_DIR}")


if __name__ == "__main__":
    main()
