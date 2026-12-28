"""
Phase 1 World Asset Pipeline for Her Garden (6-Biome 480x270 Hi-Bit Game).

Reads the locked 48-color palette from data/palette.json and writes strictly to
assets/world/ so assets/phase0/ remains 100% untouched and preserved.

Outputs:
  - tiles_world.png       (256x160 16x16 modular tileset covering all 6 biomes,
                           thorns, crumbling bridges, moving rafts, lilypads,
                           waterfall columns, ruins, bamboo, night blooms)
  - sky_sunset.png        (480x270 Bayer-dithered rose/coral sunset sky)
  - sky_twilight.png      (480x270 Bayer-dithered dusk indigo/mauve sky + stars)
  - sky_moonlit.png       (480x270 Bayer-dithered moonlit sky + crescent moon halo)
  - windmill_blades_8.png (704x88 8 pre-baked nearest-neighbor blade angles)
  - wishing_tree.png      (160x148 ancient glowing wishing sakura tree climax)
  - shrine_arch.png       (112x104 moonlit stone/vermilion shrine gate w/ bell)
  - willow_tree.png       (112x128 weeping wisteria/willow tree for Lotus Pond)
  - bamboo_cluster.png    (64x136 layered bamboo grove prop)
  - ruin_arch.png         (96x88 cracked mossy temple archway)
  - koi_sheet.png         (64x16 4-frame leaping calico/gold koi sprite)
  - bird_sheet.png        (48x12 4-frame flapping swallow sprite)
  - heart_hud.png         (36x12 full / cracked / empty petal-heart resolve icons)
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, Sequence, Tuple

import numpy as np
from PIL import Image, ImageDraw

# Step 1: Load locked 48-color palette and ensure isolated Phase 1 output directory.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "world"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VIRTUAL_W = 480
VIRTUAL_H = 270
TILE_SIZE = 16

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
    s = hex_code.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))


PAL: Dict[str, Tuple[int, int, int]] = {
    k: hex_to_rgb(v) for k, v in json.loads(PALETTE_PATH.read_text(encoding="utf-8"))["colors"].items()
}


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    r, g, b = PAL[name]
    return (r, g, b, alpha)


def add_pixel_outline(image: Image.Image, outline_name: str = "ink_deep") -> Image.Image:
    pixels = np.array(image, dtype=np.uint8)
    opaque = pixels[:, :, 3] > 128
    border = np.zeros_like(opaque)
    border[1:, :] |= opaque[:-1, :]
    border[:-1, :] |= opaque[1:, :]
    border[:, 1:] |= opaque[:, :-1]
    border[:, :-1] |= opaque[:, 1:]
    border &= ~opaque
    out_r, out_g, out_b = PAL[outline_name]
    pixels[border] = (out_r, out_g, out_b, 255)
    return Image.fromarray(pixels)


def bayer_sky(
    ramp_names: Sequence[str],
    orb_xy: Tuple[float, float] | None,
    orb_type: str = "none",
    star_count: int = 40,
    seed: int = 101,
) -> Image.Image:
    yy, xx = np.mgrid[0:VIRTUAL_H, 0:VIRTUAL_W].astype(np.float32)
    grad = np.clip(yy / (VIRTUAL_H * 0.80), 0.0, 1.0)
    field = grad.copy()
    if orb_xy is not None:
        ox, oy = orb_xy
        dist = np.hypot(xx - ox, (yy - oy) * 1.1)
        halo = np.clip(1.0 - dist / 145.0, 0.0, 1.0) ** 1.7
        field = np.clip(field + halo * (0.34 if orb_type == "sun" else 0.19), 0.0, 1.0)

    ramp_rgb = np.array([PAL[name] for name in ramp_names], dtype=np.uint8)
    max_idx = len(ramp_names) - 1
    bayer = np.tile(BAYER_4X4, (math.ceil(VIRTUAL_H / 4), math.ceil(VIRTUAL_W / 4)))[:VIRTUAL_H, :VIRTUAL_W]
    scaled = field * max_idx
    base_idx = np.floor(scaled).astype(np.int32)
    frac = scaled - base_idx
    chosen = np.where(frac > bayer * 0.92, np.minimum(base_idx + 1, max_idx), base_idx)
    rgb = ramp_rgb[chosen]
    arr = np.concatenate([rgb, np.full((VIRTUAL_H, VIRTUAL_W, 1), 255, dtype=np.uint8)], axis=2)

    if orb_xy is not None and orb_type == "sun":
        ox, oy = orb_xy
        dmap = np.hypot(xx - ox, yy - oy)
        peach_mask = np.clip((32.0 - dmap) / 14.0, 0.0, 1.0) > bayer
        cream_mask = np.clip((20.0 - dmap) / 8.0, 0.0, 1.0) > bayer
        core_mask = dmap <= 11.0
        arr[peach_mask, :3] = PAL["sky_coral"]
        arr[cream_mask, :3] = PAL["sky_peach"]
        arr[core_mask, :3] = PAL["sky_cream"]
    elif orb_xy is not None and orb_type == "moon":
        ox, oy = orb_xy
        dmap = np.hypot(xx - ox, yy - oy)
        halo_a = np.clip((46.0 - dmap) / 22.0, 0.0, 1.0) > bayer
        halo_b = np.clip((24.0 - dmap) / 8.0, 0.0, 1.0) > bayer
        disc = dmap <= 14.5
        cut = np.hypot(xx - (ox + 6.5), yy - (oy - 3.5)) <= 12.0
        arr[halo_a, :3] = PAL["sky_dusk_blue"]
        arr[halo_b, :3] = PAL["water_foam"]
        arr[disc & ~cut, :3] = PAL["cloud_lit"]
        # Gentle cream moon edge shimmer.
        arr[disc & ~cut & (dmap > 12.5), :3] = PAL["sky_cream"]

    img = Image.fromarray(arr)
    draw = ImageDraw.Draw(img)
    rng = np.random.default_rng(seed)
    for _ in range(star_count):
        sx = int(rng.integers(6, VIRTUAL_W - 6))
        sy = int(rng.integers(4, 132))
        if orb_xy is not None and math.hypot(sx - orb_xy[0], sy - orb_xy[1]) < 42:
            continue
        r = rng.random()
        if r < 0.2:
            draw.point((sx, sy), fill=rgba("cloud_lit"))
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                draw.point((sx + dx, sy + dy), fill=rgba("gold_glow" if seed > 300 else "sky_cream"))
        elif r < 0.5:
            draw.point((sx, sy), fill=rgba("cream_paper"))
        else:
            draw.point((sx, sy), fill=rgba("water_foam" if seed > 300 else "sky_peach"))
    return img


# Step 2: Build master 256x160 tileset covering all 6 biomes + obstacles + water + props.
def _draw_soil_block(tile: Image.Image, seed: int, palette: Tuple[str, str, str, str, str]) -> None:
    deep_c, dark_c, mid_c, lit_c, peb_c = palette
    rng = np.random.default_rng(seed)
    draw = ImageDraw.Draw(tile)
    draw.rectangle([0, 0, 15, 15], fill=rgba(dark_c))
    # Vary organic fracture blocks so cliffs do not read like rigid horizontal bricks.
    for y in range(16):
        band = mid_c if y in (2, 3, 10, 11) else deep_c if y in (6, 7, 14) else dark_c
        for x in range(16):
            wave = int(round(math.sin((x + seed * 1.7) * 0.55) * 1.1))
            yy = (y + wave) % 16
            col = band
            if rng.random() < 0.16:
                col = lit_c if band == mid_c else deep_c
            draw.point((x, yy), fill=rgba(col))
    # Rounded geological pebbles/stones + occasional roots.
    stone_count = 3 if (seed % 3 == 0) else 2
    for _ in range(stone_count):
        px = int(rng.integers(1, 12))
        py = int(rng.integers(2, 12))
        sw = 3 if rng.random() < 0.4 else 2
        draw.rectangle([px, py, px + sw, py + 2], fill=rgba(mid_c))
        draw.rectangle([px, py, px + sw - 1, py + 1], fill=rgba(lit_c))
        draw.point((px, py), fill=rgba(peb_c))
        draw.point((px + sw, py + 2), fill=rgba(deep_c))
    if seed % 2 == 0:
        rx = int(rng.integers(3, 13))
        draw.line([rx, 0, rx - 1, 5, rx + 1, 10, rx, 14], fill=rgba("ink_earth"))


def _draw_grass_top(
    tile: Image.Image,
    variant: int,
    grass_ramp: Tuple[str, str, str, str, str],
    soil_ramp: Tuple[str, str, str, str, str],
    cap_left: bool = False,
    cap_right: bool = False,
) -> None:
    g_deep, g_shd, g_mid, g_lit, g_gold = grass_ramp
    _draw_soil_block(tile, 500 + variant * 13, soil_ramp)
    draw = ImageDraw.Draw(tile)
    rng = np.random.default_rng(800 + variant * 7)
    for x in range(16):
        drop = 5 + int(math.sin((x + variant * 3) * 0.85) * 1.6)
        draw.line([x, 0, x, drop + 2], fill=rgba(soil_ramp[0]))
        draw.line([x, 0, x, drop], fill=rgba(g_deep))
        draw.line([x, 0, x, max(2, drop - 2)], fill=rgba(g_shd))
        draw.line([x, 0, x, max(1, drop - 3)], fill=rgba(g_mid))
        draw.point((x, 0), fill=rgba(g_gold if rng.random() > 0.65 else g_lit))
        if rng.random() < 0.35:
            draw.point((x, 1), fill=rgba(g_lit))
    if variant % 2 == 1:
        mx = 3 + (variant * 3) % 9
        draw.line([mx, 6, mx, 9], fill=rgba(g_shd))
        draw.point((mx, 6), fill=rgba(g_mid))
    if cap_left:
        for y in range(16):
            draw.point((0, y), fill=rgba("ink_deep"))
            if y < 6:
                draw.point((1, y), fill=rgba(g_shd))
    if cap_right:
        for y in range(16):
            draw.point((15, y), fill=rgba("ink_deep"))
            if y < 6:
                draw.point((14, y), fill=rgba(g_shd))


def build_tileset() -> Image.Image:
    sheet = Image.new("RGBA", (256, 160), (0, 0, 0, 0))
    meadow_soil = ("soil_deep", "soil_dark", "soil_mid", "soil_lit", "soil_pebble")
    meadow_grass = ("grass_deep", "grass_shadow", "grass_mid", "grass_lit", "grass_gold")
    bamboo_grass = ("ink_indigo", "grass_deep", "mid_pine", "mid_moss", "grass_lit")
    bamboo_soil = ("ink_plum", "soil_deep", "stone_shadow", "stone_mid", "stone_lit")
    sunset_grass = ("ink_plum", "grass_deep", "grass_shadow", "sakura_shadow", "sakura_mid")
    moon_grass = ("ink_indigo", "far_plum", "far_sage", "stone_lit", "water_foam")

    def put(col: int, row: int, tile: Image.Image) -> None:
        sheet.paste(tile, (col * TILE_SIZE, row * TILE_SIZE))

    # Row 0: Meadow turf caps & centers (cols 0..7) + multi-tile rock boulders inside cliffs (8..11) + stone caps (12..15).
    for v in range(8):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_grass_top(t, v, meadow_grass, meadow_soil, cap_left=(v == 0), cap_right=(v == 7))
        put(v, 0, t)
    for v in range(4):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_soil_block(t, 920 + v * 19, meadow_soil)
        d = ImageDraw.Draw(t)
        # Chunky embedded grey-brown boulder / mossy vein breaking repetition.
        if v == 0:
            d.ellipse([2, 3, 13, 12], fill=rgba("stone_shadow"), outline=rgba("soil_deep"))
            d.ellipse([3, 4, 11, 9], fill=rgba("stone_mid"))
            d.line([4, 5, 8, 5], fill=rgba("stone_lit"))
        elif v == 1:
            d.line([2, 0, 6, 8, 12, 15], fill=rgba("ink_earth"), width=2)
            d.line([10, 0, 8, 6, 4, 13], fill=rgba("grass_deep"), width=1)
            d.point((8, 7), fill=rgba("grass_shadow"))
        elif v == 2:
            d.rectangle([1, 2, 14, 13], fill=rgba("soil_deep"))
            d.polygon([(2, 12), (5, 3), (12, 4), (14, 11)], fill=rgba("stone_shadow"))
            d.polygon([(5, 4), (11, 5), (10, 8), (4, 8)], fill=rgba("stone_mid"))
        else:
            d.ellipse([3, 4, 9, 10], fill=rgba("soil_lit"), outline=rgba("soil_deep"))
            d.point((4, 5), fill=rgba("soil_pebble"))
            d.point((12, 10), fill=rgba("grass_shadow"))
            d.point((11, 11), fill=rgba("grass_mid"))
        put(8 + v, 0, t)
    for v in range(4):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(t)
        d.rectangle([0, 0, 15, 15], fill=rgba("stone_shadow"), outline=rgba("ink_plum"))
        for ry in (1, 6, 11):
            off = (ry % 2) * 3 + v
            for bx in range(-2, 16, 7):
                x0 = max(1, bx + off)
                x1 = min(14, bx + off + 5)
                if x0 <= x1:
                    d.rectangle([x0, ry, x1, min(14, ry + 3)], fill=rgba("stone_mid"))
                    d.line([x0, ry, max(x0, x1 - 1), ry], fill=rgba("stone_lit"))
        if v in (0, 2):
            d.line([2, 0, 9, 0], fill=rgba("grass_mid"), width=2)
            d.point((4, 2), fill=rgba("grass_shadow"))
        put(12 + v, 0, t)

    # Row 1: Stratified soil fills (0..5) + dark cliff left/right trims (6..7) + stone retaining walls (8..9) + deep ruin rock (10..13) + hanging moss (14..15).
    for v in range(6):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_soil_block(t, 1200 + v * 23, meadow_soil)
        put(v, 1, t)
    for side_i in range(2):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_soil_block(t, 1300 + side_i * 9, meadow_soil)
        d = ImageDraw.Draw(t)
        edge_x = 0 if side_i == 0 else 15
        d.line([edge_x, 0, edge_x, 15], fill=rgba("ink_deep"))
        put(6 + side_i, 1, t)
    for v in range(2):
        t = Image.new("RGBA", (16, 16), rgba("stone_shadow"))
        d = ImageDraw.Draw(t)
        for ri, y in enumerate((0, 6, 11)):
            off = (ri % 2) * 4 + v * 2
            for bx in range(-4, 16, 8):
                d.rectangle([bx + off, y, bx + off + 6, y + 4], fill=rgba("stone_mid"), outline=rgba("ink_plum"))
                d.line([bx + off + 1, y + 1, bx + off + 5, y + 1], fill=rgba("stone_lit"))
        put(8 + v, 1, t)
    # Organic varied slate/stone underground fills for Bamboo/Ruins/Shrine (zero repetitive wavy stripes!).
    for v in range(4):
        t = Image.new("RGBA", (16, 16), rgba("ink_plum"))
        d = ImageDraw.Draw(t)
        rng_r = np.random.default_rng(1500 + v * 31)
        # Quiet deep charcoal-indigo rock base with subtle carved stone courses or boulders.
        d.rectangle([0, 0, 15, 15], fill=rgba("ink_indigo"))
        if v == 0:
            # Large staggered deep slate ashlar blocks.
            for ry, h in [(0, 7), (8, 8)]:
                off = 0 if ry == 0 else 5
                for bx in (-4, 4, 12):
                    x0, x1 = max(0, bx + off), min(15, bx + off + 6)
                    if x0 <= x1:
                        d.rectangle([x0, ry, x1, ry + h - 2], fill=rgba("stone_shadow"))
                        d.line([x0, ry, x1, ry], fill=rgba("far_plum"))
        elif v == 1:
            # Smooth dark slate with faint moss vein & pebbles.
            d.rectangle([1, 1, 14, 14], fill=rgba("soil_deep"))
            d.rectangle([0, 0, 15, 15], fill=rgba("ink_plum"))
            for _ in range(18):
                px = int(rng_r.integers(0, 16))
                py = int(rng_r.integers(0, 16))
                d.point((px, py), fill=rgba("stone_shadow"))
            d.line([3, 0, 5, 6, 4, 13], fill=rgba("mid_pine"))
            d.point((4, 6), fill=rgba("mid_moss"))
        elif v == 2:
            # Embedded recessed granite boulder.
            d.rectangle([0, 0, 15, 15], fill=rgba("ink_plum"))
            d.ellipse([2, 3, 13, 12], fill=rgba("stone_shadow"), outline=rgba("ink_indigo"))
            d.ellipse([3, 4, 10, 8], fill=rgba("far_plum"))
            d.line([4, 4, 8, 4], fill=rgba("stone_mid"))
        else:
            # Quiet dappled indigo shadow rock (lets glowing flowers, lanterns & hero pop!).
            d.rectangle([0, 0, 15, 15], fill=rgba("ink_indigo"))
            for _ in range(14):
                px = int(rng_r.integers(0, 15))
                py = int(rng_r.integers(0, 15))
                d.rectangle([px, py, px + 1, py], fill=rgba("ink_plum" if rng_r.random() < 0.6 else "stone_shadow"))
            d.point((10, 4), fill=rgba("far_plum"))
        put(10 + v, 1, t)
    for v in range(2):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(t)
        for vx, vlen in [(3, 12 + v * 2), (8, 9), (12, 14 - v * 3)]:
            d.line([vx, 0, vx, vlen], fill=rgba("grass_deep"))
            d.point((vx + 1, vlen // 2), fill=rgba("grass_mid"))
            d.point((vx, vlen), fill=rgba("grass_lit"))
        put(14 + v, 1, t)

    # Row 2: Wood bridge (0..3), stepping stone (4), bouncy red mushroom idle/squash (5..6), crumbling bridge intact/cracking (7..8), floating moss island L/M/R (9..11), moving timber raft L/M/R (12..14), iron wind-bell (15).
    for v in range(4):
        b = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(b)
        d.rectangle([0, 2, 15, 7], fill=rgba("wood_mid"), outline=rgba("ink_earth"))
        d.line([1, 3, 14, 3], fill=rgba("soil_lit"))
        d.line([4, 2, 4, 7], fill=rgba("wood_dark"))
        d.line([11, 2, 11, 7], fill=rgba("wood_dark"))
        if v % 2 == 0:
            d.point((2, 4), fill=rgba("gold_amber"))
            d.point((13, 4), fill=rgba("gold_amber"))
        put(v, 2, b)

    st = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    sd = ImageDraw.Draw(st)
    sd.ellipse([1, 9, 14, 15], fill=rgba("stone_shadow"), outline=rgba("ink_deep"))
    sd.ellipse([2, 8, 13, 13], fill=rgba("stone_mid"))
    sd.line([4, 9, 10, 9], fill=rgba("stone_lit"))
    put(4, 2, st)

    for si, sq in enumerate((0, 3)):
        m = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        md = ImageDraw.Draw(m)
        md.rectangle([6, 8 + sq, 9, 15], fill=rgba("cream_paper"), outline=rgba("ink_deep"))
        md.pieslice([1, 1 + sq, 14, 12 + sq], 180, 360, fill=rgba("poppy_red"), outline=rgba("ink_deep"))
        md.point((4, 4 + sq), fill=rgba("cloud_lit"))
        md.point((8, 3 + sq), fill=rgba("cloud_lit"))
        md.point((11, 5 + sq), fill=rgba("cream_paper"))
        put(5 + si, 2, m)

    # Crumbling mossy plank bridge (intact & cracking warning!).
    for ci in range(2):
        cb = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        cd = ImageDraw.Draw(cb)
        cd.rectangle([0, 2, 15, 8], fill=rgba("wood_dark" if ci else "wood_mid"), outline=rgba("ink_deep"))
        cd.line([1, 3, 14, 3], fill=rgba("soil_pebble" if ci else "soil_lit"))
        cd.line([5, 2, 5, 8], fill=rgba("ink_earth"))
        cd.line([10, 2, 10, 8], fill=rgba("ink_earth"))
        # Tiny moss tufts flagging crumbly character.
        cd.line([2, 2, 6, 2], fill=rgba("grass_mid"))
        cd.point((12, 8), fill=rgba("grass_shadow"))
        if ci == 1:
            cd.line([7, 2, 9, 5, 6, 8], fill=rgba("ink_deep"))
            cd.point((8, 4), fill=rgba("poppy_coral"))
            cd.point((3, 9), fill=rgba("soil_mid"))
            cd.point((11, 10), fill=rgba("soil_dark"))
        put(7 + ci, 2, cb)

    # Floating moss island ledge L/M/R.
    for pi in range(3):
        fl = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fl)
        x0 = 2 if pi == 0 else 0
        x1 = 13 if pi == 2 else 15
        fd.rectangle([x0, 2, x1, 9], fill=rgba("soil_dark"), outline=rgba("ink_deep"))
        fd.rectangle([x0, 1, x1, 5], fill=rgba("grass_shadow"))
        fd.line([x0 + 1, 2, x1 - 1, 2], fill=rgba("grass_lit"))
        fd.line([x0 + 2, 1, x1 - 2, 1], fill=rgba("grass_gold"))
        fd.polygon([(x0 + 1, 9), (8, 14 if pi == 1 else 12), (x1 - 1, 9)], fill=rgba("soil_deep"))
        fd.point((4, 10), fill=rgba("stone_shadow"))
        put(9 + pi, 2, fl)

    # Moving timber log raft L/M/R.
    for pi in range(3):
        rf = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        rd = ImageDraw.Draw(rf)
        x0 = 2 if pi == 0 else 0
        x1 = 13 if pi == 2 else 15
        rd.rectangle([x0, 4, x1, 11], fill=rgba("wood_mid"), outline=rgba("ink_deep"))
        rd.line([x0 + 1, 5, x1 - 1, 5], fill=rgba("soil_pebble"))
        rd.line([x0 + 1, 9, x1 - 1, 9], fill=rgba("wood_dark"))
        if pi == 1:
            rd.rectangle([3, 4, 5, 11], fill=rgba("gold_amber"))
            rd.rectangle([10, 4, 12, 11], fill=rgba("gold_amber"))
        put(12 + pi, 2, rf)

    # Hanging wind-bell chime.
    bell = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bell)
    bd.line([8, 0, 8, 4], fill=rgba("ink_deep"))
    bd.ellipse([5, 3, 11, 8], fill=rgba("water_bright"), outline=rgba("ink_deep"))
    bd.point((6, 4), fill=rgba("water_foam"))
    bd.line([8, 8, 8, 11], fill=rgba("ink_earth"))
    bd.rectangle([7, 11, 9, 14], fill=rgba("poppy_coral"))
    put(15, 2, bell)

    # Row 3: Animated water surface (0..3), deep water (4), wildflowers (5..8), BRAMBLE THORNS (9..10), rose spike bud (11), waterfall crest (12..13), waterfall sheet (14..15).
    for frame in range(4):
        w = Image.new("RGBA", (16, 16), rgba("water_mid"))
        wd = ImageDraw.Draw(w)
        for x in range(16):
            crest = int(math.sin((x + frame * 4) * 0.45) * 1.4) + 2
            wd.line([x, 0, x, crest], fill=(0, 0, 0, 0))
            wd.point((x, crest), fill=rgba("water_foam"))
            wd.point((x, crest + 1), fill=rgba("water_bright"))
        for y in range(7, 15, 4):
            wx = (frame * 3 + y) % 12
            wd.line([wx, y, wx + 3, y], fill=rgba("water_bright"))
        put(frame, 3, w)

    dw = Image.new("RGBA", (16, 16), rgba("water_deep"))
    dwd = ImageDraw.Draw(dw)
    for px, py in [(3, 4), (10, 8), (6, 13)]:
        dwd.line([px, py, px + 2, py], fill=rgba("water_mid"))
    put(4, 3, dw)

    for fi, (pa, pb, ce) in enumerate([
        ("poppy_red", "poppy_coral", "ink_deep"),
        ("cloud_lit", "cream_paper", "gold_glow"),
        ("gold_glow", "gold_amber", "wood_dark"),
        ("sakura_mid", "sakura_lit", "gold_glow"),
    ]):
        fl = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fl)
        fd.line([8, 15, 7, 10, 8, 6], fill=rgba("grass_shadow"))
        fd.point((6, 12), fill=rgba("grass_lit"))
        fd.point((10, 11), fill=rgba("grass_mid"))
        fd.ellipse([4, 2, 11, 8], fill=rgba(pa), outline=rgba("ink_deep"))
        fd.point((6, 3), fill=rgba(pb))
        fd.rectangle([7, 4, 8, 5], fill=rgba(ce))
        put(5 + fi, 3, fl)

    # BRAMBLE THORNS (2 animated glint frames - crisp dark-plum vine + crimson thorns!).
    for ti in range(2):
        th = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        td = ImageDraw.Draw(th)
        # Tangled thorny briar mound at base.
        td.ellipse([0, 7, 15, 16], fill=rgba("ink_earth"))
        td.line([1, 14, 5, 7, 10, 13, 14, 8], fill=rgba("ink_plum"), width=2)
        td.line([2, 12, 8, 9, 13, 13], fill=rgba("sakura_shadow"), width=1)
        # Razor-sharp upward rose spikes with bright crimson-coral warning tips!
        spikes = [(2, 11, 3, 2), (6, 10, 7, 1), (10, 11, 11, 3), (13, 12, 14, 4)]
        for bx, by, tx, ty in spikes:
            td.polygon([(bx - 2, by), (tx, ty), (bx + 2, by)], fill=rgba("ink_deep"))
            td.polygon([(bx - 1, by - 1), (tx, ty + 1), (bx + 1, by - 1)], fill=rgba("poppy_red" if ti == 0 else "poppy_coral"))
            td.point((tx, ty + 1), fill=rgba("gold_glow" if (ti == 1 and tx == 7) else "sky_cream"))
        put(9 + ti, 3, th)

    # Tall thorn rosebud bush.
    tb = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    tbd = ImageDraw.Draw(tb)
    tbd.line([3, 15, 6, 4], fill=rgba("ink_deep"), width=2)
    tbd.line([12, 15, 10, 3], fill=rgba("ink_deep"), width=2)
    tbd.polygon([(4, 9), (1, 5), (6, 7)], fill=rgba("poppy_red"))
    tbd.polygon([(11, 8), (15, 4), (10, 6)], fill=rgba("poppy_red"))
    tbd.ellipse([4, 1, 8, 5], fill=rgba("sakura_shadow"), outline=rgba("ink_deep"))
    tbd.ellipse([8, 0, 12, 4], fill=rgba("poppy_coral"), outline=rgba("ink_deep"))
    put(11, 3, tb)

    # Waterfall crest & scrolling vertical curtain (2f each).
    for wi in range(2):
        wc = Image.new("RGBA", (16, 16), rgba("water_mid"))
        wcd = ImageDraw.Draw(wc)
        wcd.rectangle([0, 0, 15, 3], fill=rgba("water_foam"))
        for sx in (2, 7, 12):
            wcd.line([sx, 2, sx, 15], fill=rgba("water_bright"))
            wcd.point((sx, 4 + wi * 5), fill=rgba("water_foam"))
        put(12 + wi, 3, wc)

        wf = Image.new("RGBA", (16, 16), rgba("water_mid"))
        wfd = ImageDraw.Draw(wf)
        for sx in (2, 6, 10, 14):
            wfd.line([sx, 0, sx, 15], fill=rgba("water_bright"))
            y_foam = (sx * 3 + wi * 8) % 14
            wfd.line([sx, y_foam, sx, min(15, y_foam + 3)], fill=rgba("water_foam"))
        put(14 + wi, 3, wf)

    # Row 4: Bamboo grass lip (0..3), jade temple stone (4..5), bamboo stalk (6..7), deep jade pond (8..9), lotus lilypad idle/dipped (10..11), pink lotus flower (12), cattail reed (13), twilight moss lip (14..15).
    for v in range(4):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_grass_top(t, 20 + v, bamboo_grass, bamboo_soil, cap_left=(v == 0), cap_right=(v == 3))
        put(v, 4, t)
    for v in range(2):
        j = Image.new("RGBA", (16, 16), rgba("mid_pine"))
        jd = ImageDraw.Draw(j)
        jd.rectangle([0, 0, 15, 15], outline=rgba("ink_indigo"))
        jd.rectangle([2, 2, 13, 13], outline=rgba("mid_moss"))
        jd.line([2, 2, 13, 2], fill=rgba("grass_lit"))
        if v == 1:
            jd.rectangle([6, 6, 9, 9], fill=rgba("gold_amber"))
        put(4 + v, 4, j)
    for v in range(2):
        bm = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        bd = ImageDraw.Draw(bm)
        bd.rectangle([6, 0, 9, 15], fill=rgba("mid_moss"), outline=rgba("ink_indigo"))
        bd.line([7, 0, 7, 15], fill=rgba("grass_lit"))
        bd.line([5, 5 + v * 4, 10, 5 + v * 4], fill=rgba("grass_gold"))
        bd.polygon([(9, 4 + v * 4), (14, 1 + v * 4), (13, 5 + v * 4)], fill=rgba("grass_mid"))
        put(6 + v, 4, bm)
    for v in range(2):
        jw = Image.new("RGBA", (16, 16), rgba("mid_pine"))
        jwd = ImageDraw.Draw(jw)
        for x in range(16):
            cr = int(math.sin((x + v * 4) * 0.5) * 1.2) + 2
            jwd.line([x, 0, x, cr], fill=(0, 0, 0, 0))
            jwd.point((x, cr), fill=rgba("water_foam"))
            jwd.point((x, cr + 1), fill=rgba("mid_moss"))
        put(8 + v, 4, jw)
    for li, dip in enumerate((0, 3)):
        lp = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        lpd = ImageDraw.Draw(lp)
        lpd.ellipse([1, 8 + dip, 14, 14 + dip], fill=rgba("grass_mid"), outline=rgba("ink_indigo"))
        lpd.line([3, 10 + dip, 11, 10 + dip], fill=rgba("grass_lit"))
        lpd.polygon([(8, 11 + dip), (14, 9 + dip), (14, 12 + dip)], fill=(0, 0, 0, 0))
        lpd.point((5, 9 + dip), fill=rgba("grass_gold"))
        put(10 + li, 4, lp)
    lotus = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lotus)
    ld.ellipse([1, 10, 14, 15], fill=rgba("grass_shadow"), outline=rgba("ink_indigo"))
    ld.polygon([(3, 11), (5, 5), (8, 10)], fill=rgba("sakura_mid"))
    ld.polygon([(13, 11), (11, 5), (8, 10)], fill=rgba("sakura_mid"))
    ld.polygon([(6, 10), (8, 3), (10, 10)], fill=rgba("sakura_lit"))
    ld.point((8, 7), fill=rgba("gold_glow"))
    put(12, 4, lotus)
    reed = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    rd = ImageDraw.Draw(reed)
    rd.line([7, 15, 7, 2], fill=rgba("grass_shadow"))
    rd.line([11, 15, 13, 6], fill=rgba("grass_mid"))
    rd.rectangle([6, 3, 8, 8], fill=rgba("wood_dark"), outline=rgba("ink_deep"))
    put(13, 4, reed)
    for v in range(2):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_grass_top(t, 40 + v, moon_grass, bamboo_soil, cap_left=(v == 0), cap_right=(v == 1))
        put(14 + v, 4, t)

    # Row 5: Wisteria sunset turf (0..3), Moonlit silver-moss turf (4..7), glowing night flower (8..9), hanging paper lantern (10..11), wooden bench (12..13), fallen petals carpet (14..15).
    for v in range(4):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_grass_top(t, 60 + v, sunset_grass, meadow_soil, cap_left=(v == 0), cap_right=(v == 3))
        put(v, 5, t)
    for v in range(4):
        t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        _draw_grass_top(t, 80 + v, moon_grass, bamboo_soil, cap_left=(v == 0), cap_right=(v == 3))
        put(4 + v, 5, t)
    for ni in range(2):
        nf = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        nd = ImageDraw.Draw(nf)
        nd.line([8, 15, 7, 10, 8, 6], fill=rgba("far_sage"))
        c_outer = "water_bright" if ni == 0 else "sakura_lit"
        c_inner = "water_foam" if ni == 0 else "gold_glow"
        nd.ellipse([4, 2, 11, 8], fill=rgba(c_outer), outline=rgba("ink_indigo"))
        nd.rectangle([6, 4, 9, 6], fill=rgba(c_inner))
        put(8 + ni, 5, nf)
    for li in range(2):
        hl = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        hd = ImageDraw.Draw(hl)
        hd.line([8, 0, 8, 4], fill=rgba("ink_deep"))
        hd.rectangle([5, 4, 11, 5], fill=rgba("wood_dark"))
        hd.ellipse([4, 5, 12, 13], fill=rgba("poppy_coral" if li == 0 else "gold_amber"), outline=rgba("ink_deep"))
        hd.rectangle([6, 7, 10, 11], fill=rgba("gold_glow" if li == 0 else "cloud_lit"))
        hd.rectangle([5, 12, 11, 13], fill=rgba("wood_dark"))
        hd.line([8, 13, 8, 15], fill=rgba("poppy_red"))
        put(10 + li, 5, hl)
    for bi in range(2):
        bn = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        bnd = ImageDraw.Draw(bn)
        bnd.rectangle([0, 7, 15, 9], fill=rgba("wood_mid"), outline=rgba("ink_deep"))
        bnd.line([1, 7, 14, 7], fill=rgba("soil_lit"))
        bnd.rectangle([0, 4, 15, 6], fill=rgba("wood_dark"), outline=rgba("ink_deep"))
        lx = 2 if bi == 0 else 12
        bnd.rectangle([lx, 9, lx + 2, 15], fill=rgba("wood_dark"))
        put(12 + bi, 5, bn)
    for pi in range(2):
        pc = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        pcd = ImageDraw.Draw(pc)
        for px, py, col in [(2, 14, "sakura_mid"), (5, 13, "sakura_lit"), (9, 14, "cloud_lit"), (13, 13, "sakura_mid")]:
            pcd.rectangle([px, py - pi, px + 2, py - pi + 1], fill=rgba(col))
        put(14 + pi, 5, pc)

    sheet.save(OUT_DIR / "tiles_world.png")
    return sheet


# Step 3: Build 8 pre-baked nearest-neighbor rotated windmill blade frames (zero diagonal mixels!).
def build_windmill_blades_8() -> Image.Image:
    base_path = PROJECT_ROOT / "assets" / "phase0" / "windmill_blades.png"
    base = Image.open(base_path).convert("RGBA")
    strip = Image.new("RGBA", (88 * 8, 88), (0, 0, 0, 0))
    for i in range(8):
        angle = i * (90.0 / 8.0)  # 4-way symmetric -> seamless infinite rotation!
        rot = base.rotate(-angle, resample=Image.NEAREST, expand=False)
        strip.paste(rot, (i * 88, 0))
    strip.save(OUT_DIR / "windmill_blades_8.png")
    return strip


# Step 4: Build biome landmark props (wishing tree, shrine arch, weeping willow, bamboo, ruin arch).
def build_landmarks() -> None:
    # 1. Grand Moonlit Wishing Sakura Tree (160x148) with hanging wish ribbons & glowing lanterns.
    wt = Image.new("RGBA", (160, 148), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wt)
    # Massive spreading root base & knotted ancient trunk.
    trunk = [
        (46, 144), (62, 132), (68, 102), (64, 70), (92, 68),
        (90, 104), (98, 132), (116, 144), (88, 141), (70, 144),
    ]
    wd.polygon(trunk, fill=rgba("wood_dark"))
    wd.polygon([(72, 142), (74, 74), (86, 74), (89, 141)], fill=rgba("wood_mid"))
    wd.line([79, 76, 80, 126], fill=rgba("soil_lit"))
    wd.line([68, 78, 30, 56], fill=rgba("wood_dark"), width=7)
    wd.line([90, 76, 130, 54], fill=rgba("wood_dark"), width=7)
    wd.line([78, 70, 78, 42], fill=rgba("wood_dark"), width=6)

    rng = np.random.default_rng(1209)
    clusters = [
        (30, 52, 18), (52, 36, 20), (80, 26, 24), (108, 36, 20), (130, 52, 18),
        (46, 58, 16), (72, 48, 22), (96, 50, 19), (116, 58, 15),
        (18, 56, 11), (142, 56, 11), (62, 22, 15), (98, 22, 15),
    ]
    for cx, cy, rad in clusters:
        wd.ellipse([cx - rad, cy - rad + 3, cx + rad, cy + rad + 3], fill=rgba("ink_plum"))
    for cx, cy, rad in clusters:
        for ai in range(0, 360, 36):
            ang = math.radians(ai + int(rng.integers(-10, 10)))
            lx = int(cx + math.cos(ang) * rad * 0.78)
            ly = int(cy + math.sin(ang) * rad * 0.70)
            lr = int(rng.integers(5, 9))
            wd.ellipse([lx - lr, ly - lr + 1, lx + lr, ly + lr + 1], fill=rgba("sakura_shadow"))
    for cx, cy, rad in clusters:
        wd.ellipse([cx - rad + 3, cy - rad, cx + rad - 3, cy + rad - 5], fill=rgba("sakura_mid"))
    # Organic scalloped sunlit highlight tufts (zero flat polka-dot circles).
    for cx, cy, rad in [(36, 40, 12), (58, 24, 14), (80, 16, 17), (102, 26, 13), (124, 42, 11), (68, 40, 12)]:
        for _ in range(7):
            ox = int(rng.integers(-rad // 2, rad // 2 + 1))
            oy = int(rng.integers(-rad // 2, rad // 3 + 1))
            sr = int(rng.integers(4, max(6, rad // 2 + 2)))
            wd.ellipse([cx + ox - sr, cy + oy - sr, cx + ox + sr, cy + oy + sr - 1], fill=rgba("sakura_lit"))
        for _ in range(9):
            px = int(cx + rng.integers(-rad + 2, rad - 1))
            py = int(cy + rng.integers(-rad + 2, rad - 2))
            wd.point((px, py), fill=rgba("cloud_lit"))
            if rng.random() < 0.4:
                wd.point((px + 1, py), fill=rgba("cream_paper"))
    # Subtle Bayer dither transition along lower sakura mid/shadow boundary.
    wt_arr = np.array(wt, dtype=np.uint8)
    s_mid = np.array(PAL["sakura_mid"], dtype=np.uint8)
    s_lit = np.array(PAL["sakura_lit"], dtype=np.uint8)
    s_shd = np.array(PAL["sakura_shadow"], dtype=np.uint8)
    bayer_wt = np.tile(BAYER_4X4, (math.ceil(148 / 4), math.ceil(160 / 4)))[:148, :160]
    is_lit = (wt_arr[:, :, 3] > 0) & np.all(wt_arr[:, :, :3] == s_lit, axis=2)
    near_mid = np.zeros_like(is_lit)
    near_mid[:-2, :] = np.all(wt_arr[2:, :, :3] == s_mid, axis=2)
    wt_arr[is_lit & near_mid & (bayer_wt > 0.50), :3] = s_mid
    is_mid = (wt_arr[:, :, 3] > 0) & np.all(wt_arr[:, :, :3] == s_mid, axis=2)
    near_shd = np.zeros_like(is_mid)
    near_shd[:-2, :] = np.all(wt_arr[2:, :, :3] == s_shd, axis=2)
    wt_arr[is_mid & near_shd & (bayer_wt > 0.50), :3] = s_shd
    wt = Image.fromarray(wt_arr)
    wd = ImageDraw.Draw(wt)
    # Tied crimson wish tags & tiny glowing gold paper lanterns hanging under boughs!
    for hx, hy in [(24, 68), (44, 72), (62, 74), (100, 72), (120, 70), (138, 66)]:
        wd.line([hx, hy - 8, hx, hy], fill=rgba("ink_deep"))
        if hx in (24, 62, 120):
            wd.rectangle([hx - 3, hy, hx + 3, hy + 6], fill=rgba("gold_amber"), outline=rgba("ink_deep"))
            wd.rectangle([hx - 2, hy + 1, hx + 2, hy + 5], fill=rgba("gold_glow"))
            wd.point((hx, hy + 3), fill=rgba("cloud_lit"))
        else:
            wd.rectangle([hx - 1, hy, hx + 1, hy + 8], fill=rgba("poppy_red"))
            wd.point((hx, hy + 7), fill=rgba("gold_glow"))
    wt = add_pixel_outline(wt, "ink_plum")
    wt.save(OUT_DIR / "wishing_tree.png")

    # 2. Grand Shrine Archway (112x104) with braided shimenawa rope & bell.
    sh = Image.new("RGBA", (112, 104), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rectangle([18, 86, 32, 101], fill=rgba("stone_shadow"))
    sd.rectangle([80, 86, 94, 101], fill=rgba("stone_shadow"))
    sd.rectangle([22, 18, 29, 88], fill=rgba("poppy_red"))
    sd.rectangle([83, 18, 90, 88], fill=rgba("poppy_red"))
    sd.line([27, 18, 27, 86], fill=rgba("poppy_coral"))
    sd.line([88, 18, 88, 86], fill=rgba("poppy_coral"))
    sd.rectangle([12, 28, 100, 34], fill=rgba("poppy_red"))
    # Braided golden rope + zigzag paper shide hanging beneath crossbeam.
    sd.line([29, 34, 56, 40, 83, 34], fill=rgba("gold_amber"), width=2)
    for sx in (38, 56, 74):
        sd.rectangle([sx - 1, 39, sx + 1, 45], fill=rgba("cream_paper"))
        sd.rectangle([sx, 43, sx + 2, 48], fill=rgba("cream_paper"))
    sd.ellipse([52, 34, 60, 42], fill=rgba("gold_glow"), outline=rgba("ink_deep"))
    sd.rectangle([50, 14, 62, 28], fill=rgba("ink_plum"))
    sd.rectangle([54, 18, 58, 24], fill=rgba("gold_glow"))
    sd.polygon([(6, 10), (56, 16), (106, 10), (108, 17), (56, 21), (4, 17)], fill=rgba("poppy_coral"))
    sd.polygon([(3, 6), (56, 12), (109, 6), (106, 11), (56, 16), (6, 11)], fill=rgba("ink_plum"))
    sh = add_pixel_outline(sh, "ink_deep")
    sh.save(OUT_DIR / "shrine_arch.png")

    # 3. Organic Weeping Wisteria / Willow Tree (112x128) for Biome 4 Lotus Pond.
    wl = Image.new("RGBA", (112, 128), (0, 0, 0, 0))
    wld = ImageDraw.Draw(wl)
    wld.polygon([(44, 124), (50, 82), (48, 46), (62, 46), (62, 82), (72, 124)], fill=rgba("wood_dark"))
    wld.polygon([(53, 122), (54, 50), (60, 50), (61, 122)], fill=rgba("wood_mid"))
    wld.line([51, 56, 26, 42], fill=rgba("wood_dark"), width=4)
    wld.line([60, 54, 86, 42], fill=rgba("wood_dark"), width=4)
    rng_w = np.random.default_rng(404)
    w_clusters = [(24, 42, 13), (40, 30, 15), (56, 22, 17), (72, 30, 15), (88, 42, 13), (48, 44, 14), (66, 44, 14)]
    for cx, cy, rad in w_clusters:
        wld.ellipse([cx - rad, cy - rad + 2, cx + rad, cy + rad + 2], fill=rgba("ink_plum"))
    for cx, cy, rad in w_clusters:
        for ai in range(0, 360, 40):
            ang = math.radians(ai + int(rng_w.integers(-12, 12)))
            lx = int(cx + math.cos(ang) * rad * 0.78)
            ly = int(cy + math.sin(ang) * rad * 0.70)
            lr = int(rng_w.integers(4, 7))
            wld.ellipse([lx - lr, ly - lr, lx + lr, ly + lr], fill=rgba("far_plum"))
    for cx, cy, rad in w_clusters:
        wld.ellipse([cx - rad + 2, cy - rad, cx + rad - 2, cy + rad - 4], fill=rgba("sky_mauve"))
        for _ in range(4):
            ox = int(rng_w.integers(-rad // 2, rad // 2 + 1))
            oy = int(rng_w.integers(-rad // 2, rad // 3 + 1))
            wld.ellipse([cx + ox - 4, cy + oy - 3, cx + ox + 4, cy + oy + 3], fill=rgba("sakura_shadow"))
    for cx, cy, rad in [(30, 34, 9), (48, 22, 11), (62, 20, 11), (80, 34, 8)]:
        for _ in range(4):
            ox = int(rng_w.integers(-5, 6))
            oy = int(rng_w.integers(-4, 5))
            wld.ellipse([cx + ox - 4, cy + oy - 3, cx + ox + 4, cy + oy + 3], fill=rgba("sakura_lit"))
            wld.point((cx + ox, cy + oy - 1), fill=rgba("cloud_lit"))
    # Gently swaying hanging lavender/sakura wisteria vines trailing down toward pond!
    for dx in range(13, 99, 6):
        drop = int(rng_w.integers(24, 68))
        y0 = 42 + int(abs(dx - 56) * 0.22)
        sway = -1 if dx < 56 else 1
        for y in range(y0, y0 + drop, 4):
            frac = (y - y0) / max(drop, 1)
            vx = dx + int(round(math.sin(frac * 3.1 + dx * 0.3) * 1.4 + frac * sway * 2.5))
            r = 2 if frac < 0.62 else 1
            col = "sakura_mid" if ((y + dx) % 3 == 0) else "cloud_shadow" if frac > 0.35 else "sky_mauve"
            wld.ellipse([vx - r, y - 1, vx + r, y + 2], fill=rgba(col))
            if (y // 4) % 2 == 0 and frac < 0.8:
                wld.point((vx, y), fill=rgba("sakura_lit"))
    wl = add_pixel_outline(wl, "ink_plum")
    wl.save(OUT_DIR / "willow_tree.png")

    # 4. Layered Bamboo Cluster (64x136) with slender drooping leaf fans.
    bm = Image.new("RGBA", (64, 136), (0, 0, 0, 0))
    bmd = ImageDraw.Draw(bm)
    stalks = [(14, 134, 10, 12, "mid_pine"), (28, 134, 30, 4, "mid_moss"), (42, 134, 39, 18, "mid_pine"), (52, 134, 54, 28, "grass_shadow")]
    for x0, y0, x1, y1, col in stalks:
        bmd.line([x0, y0, x1, y1], fill=rgba(col), width=4)
        bmd.line([x0 - 1, y0, x1 - 1, y1], fill=rgba("grass_lit" if col == "mid_moss" else "mid_moss"), width=1)
        for seg in range(1, 7):
            frac = seg / 7.0
            sx = int(x0 + (x1 - x0) * frac)
            sy = int(y0 + (y1 - y0) * frac)
            bmd.line([sx - 3, sy, sx + 3, sy], fill=rgba("grass_gold"))
            if seg in (2, 4, 5):
                side = 1 if (seg % 2 == 0) else -1
                # Slender arched bamboo twig + 3 narrow drooping leaf blades.
                bmd.line([sx, sy, sx + side * 6, sy - 3], fill=rgba("grass_shadow"))
                for lx_off, ly_off, lcol in [(11, -6, "grass_lit"), (13, -1, "grass_mid"), (9, 4, "grass_shadow")]:
                    tx, ty = sx + side * lx_off, sy + ly_off
                    bmd.line([sx + side * 3, sy - 2, tx, ty], fill=rgba(lcol), width=2)
                    bmd.point((tx, ty), fill=rgba("grass_gold" if lcol == "grass_lit" else lcol))
    bm = add_pixel_outline(bm, "ink_indigo")
    bm.save(OUT_DIR / "bamboo_cluster.png")

    # 5. Mossy Cracked Ruin Archway (96x88) - carve arch AFTER mortar lines!
    ra = Image.new("RGBA", (96, 88), (0, 0, 0, 0))
    rad = ImageDraw.Draw(ra)
    rad.rectangle([8, 20, 88, 84], fill=rgba("stone_shadow"))
    # Stone courses & vertical joints first.
    for row_i, row_y in enumerate(range(20, 84, 8)):
        rad.line([8, row_y, 88, row_y], fill=rgba("ink_plum"))
        off = 8 if (row_i % 2) else 0
        for vx in range(14 + off, 86, 16):
            rad.line([vx, row_y, vx, min(84, row_y + 8)], fill=rgba("ink_plum"))
            rad.point((vx + 1, row_y + 1), fill=rgba("stone_mid"))
    # Now cleanly carve central open archway void (true transparent cutout!).
    rad.pieslice([26, 26, 70, 68], 180, 360, fill=(0, 0, 0, 0))
    rad.rectangle([26, 46, 70, 86], fill=(0, 0, 0, 0))
    # Inner carved stone keystone bevel rim framing the arch void.
    rad.arc([25, 25, 71, 69], 180, 360, fill=rgba("stone_lit"), width=2)
    rad.rectangle([4, 14, 92, 22], fill=rgba("stone_mid"), outline=rgba("ink_plum"))
    rad.line([6, 15, 90, 15], fill=rgba("stone_lit"))
    # Trailing moss draped across lintel & plinth bases.
    for mx, ml in [(16, 18), (28, 12), (44, 16), (62, 10), (78, 20)]:
        rad.line([mx, 14, mx, 14 + ml], fill=rgba("grass_shadow"), width=2)
        rad.point((mx, 14), fill=rgba("grass_lit"))
        rad.point((mx, 14 + ml), fill=rgba("grass_mid"))
    rad.rectangle([10, 76, 25, 84], fill=rgba("grass_deep"))
    rad.rectangle([71, 76, 86, 84], fill=rgba("grass_deep"))
    rad.line([10, 76, 25, 76], fill=rgba("grass_mid"))
    rad.line([71, 76, 86, 76], fill=rgba("grass_mid"))
    ra = add_pixel_outline(ra, "ink_deep")
    ra.save(OUT_DIR / "ruin_arch.png")


# Step 5: Build tiny animated creatures & heart-petal HUD icons.
def build_creatures_and_hud() -> None:
    # Leaping calico/gold koi (16x16 x 4f).
    koi = Image.new("RGBA", (64, 16), (0, 0, 0, 0))
    for i in range(4):
        k = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        kd = ImageDraw.Draw(k)
        wag = -1 if i % 2 == 0 else 1
        kd.ellipse([4, 5, 13, 10], fill=rgba("cloud_lit"))
        kd.rectangle([7, 5, 10, 8], fill=rgba("poppy_coral"))
        kd.polygon([(4, 7), (1, 4 + wag), (1, 10 + wag)], fill=rgba("gold_amber"))
        kd.point((11, 7), fill=rgba("ink_deep"))
        k = add_pixel_outline(k, "ink_indigo")
        koi.paste(k, (i * 16, 0))
    koi.save(OUT_DIR / "koi_sheet.png")

    # Flapping pixel swallow (12x12 x 4f).
    birds = Image.new("RGBA", (48, 12), (0, 0, 0, 0))
    for i in range(4):
        b = Image.new("RGBA", (12, 12), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b)
        wy = 3 if i == 0 else 5 if i in (1, 3) else 8
        bd.line([2, wy, 5, 6, 9, wy], fill=rgba("ink_plum"), width=2)
        bd.point((6, 5), fill=rgba("cream_paper"))
        birds.paste(b, (i * 12, 0))
    birds.save(OUT_DIR / "bird_sheet.png")

    # 3-state heart-petal resolve HUD icons (full / dim / empty, 12x12 each).
    hearts = Image.new("RGBA", (36, 12), (0, 0, 0, 0))
    pattern = [
        "..##..##..",
        ".########.",
        ".########.",
        ".########.",
        "..######..",
        "...####...",
        "....##....",
    ]
    fills = [("poppy_red", "sakura_lit"), ("sakura_shadow", "cloud_shadow"), ("ink_plum", "far_plum")]
    for idx, (main_c, hi_c) in enumerate(fills):
        h = Image.new("RGBA", (12, 12), (0, 0, 0, 0))
        hd = ImageDraw.Draw(h)
        for ry, row in enumerate(pattern):
            for rx, ch in enumerate(row):
                if ch == "#":
                    hd.point((rx + 1, ry + 2), fill=rgba(main_c))
        hd.point((3, 3), fill=rgba(hi_c))
        hd.point((4, 3), fill=rgba(hi_c))
        h = add_pixel_outline(h, "ink_deep")
        hearts.paste(h, (idx * 12, 0))
    hearts.save(OUT_DIR / "heart_hud.png")


def main() -> None:
    print("[world] Building Phase 1 6-biome assets (assets/phase0/ untouched)...")
    build_tileset()
    bayer_sky(["sky_indigo", "sky_mauve", "sky_rose", "sky_coral", "sky_peach"], (348.0, 146.0), "sun", 28, 201).save(
        OUT_DIR / "sky_sunset.png"
    )
    bayer_sky(["sky_navy", "sky_indigo", "sky_twilight", "sky_mauve", "sky_coral"], None, "none", 54, 255).save(
        OUT_DIR / "sky_twilight.png"
    )
    bayer_sky(["ink_indigo", "sky_navy", "sky_indigo", "sky_twilight", "sky_dusk_blue"], (378.0, 62.0), "moon", 88, 399).save(
        OUT_DIR / "sky_moonlit.png"
    )
    build_windmill_blades_8()
    build_landmarks()
    build_creatures_and_hud()
    files = sorted(OUT_DIR.glob("*.png"))
    total_kb = sum(p.stat().st_size for p in files) / 1024.0
    print(f"[world] Wrote {len(files)} PNG assets ({total_kb:.1f} KB total) to {OUT_DIR}")


if __name__ == "__main__":
    main()
