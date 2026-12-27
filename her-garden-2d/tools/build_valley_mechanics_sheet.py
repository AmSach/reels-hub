"""Build 8-Biome Cozy Ghibli Mechanical Props Sheet (384x96, 8x2 of 48x48 cells).

Matches world_props.png, wishing_well.png, tea_stall.png, stone_lantern.png & windmill.png:
  - Locked 48-color data/palette.json + 1px #1b1224 (ink_deep) outline
  - Compact pastoral scale (24x32 to 34x42), bottom-grounded at y = 46

Cols:
  0: meadow_sluice       (Row 0: closed mossy stone & cedar sluice, Row 1: open)
  1: windmill_vane_post  (Row 0 & Row 1: 2-frame miniature Ghibli windmill vane post)
  2: orchard_cider_press (Row 0: rustic cedar apple press, Row 1: pressed + golden jar)
  3: bamboo_tsukubai     (Row 0: mossy river-stone tsukubai + bamboo shishi, Row 1: tipped)
  4: lotus_toro_spout    (Row 0: mossy toro-stone bamboo fountain, Row 1: rain trickle)
  5: glasshouse_bell     (Row 0: wrought-iron firefly bell dome, Row 1: lifted + glowing)
  6: ruin_moss_pillar    (Row 0: moss-capped temple ruin column, Row 1: mossy echo lever)
  7: pier_clock_hibachi  (Row 0: cedar & brass lantern-clock post, Row 1: cedar hibachi)
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, Tuple

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PAL_RAW = json.loads((ROOT / "data" / "palette.json").read_text(encoding="utf-8"))["colors"]
PAL: Dict[str, Tuple[int, int, int]] = {
    k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16)) for k, v in PAL_RAW.items()
}
OUT_PATH = ROOT / "assets" / "world" / "valley_mechanics_sheet.png"
CELL_W = 48
CELL_H = 48


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    r, g, b = PAL[name]
    return (r, g, b, alpha)


def box(x0: int, y0: int, x1: int, y1: int) -> list[int]:
    return [min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)]


def add_outline(img: Image.Image) -> Image.Image:
    pixels = np.array(img, dtype=np.uint8)
    opaque = pixels[:, :, 3] > 128
    border = np.zeros_like(opaque)
    border[1:, :] |= opaque[:-1, :]
    border[:-1, :] |= opaque[1:, :]
    border[:, 1:] |= opaque[:, :-1]
    border[:, :-1] |= opaque[:, 1:]
    border &= ~opaque
    or_, og, ob = PAL["ink_deep"]
    pixels[border] = (or_, og, ob, 255)
    return Image.fromarray(pixels)


def draw_sluice(d: ImageDraw.ImageDraw, open_state: bool) -> None:
    # Compact 26x30 mossy stone & cedar brook sluice post
    d.rectangle(box(12, 34, 36, 46), fill=rgba("stone_shadow"))
    for bx in (13, 21, 29):
        d.rectangle(box(bx, 36, bx + 6, 40), fill=rgba("stone_mid"))
        d.line([(bx, 36), (bx + 5, 36)], fill=rgba("stone_lit"))
    d.rectangle(box(12, 33, 18, 36), fill=rgba("grass_lit"))
    d.rectangle(box(17, 20, 20, 36), fill=rgba("wood_dark"))
    d.rectangle(box(28, 20, 31, 36), fill=rgba("wood_dark"))
    d.rectangle(box(16, 18, 32, 22), fill=rgba("wood_mid"))
    d.line([(16, 18), (32, 18)], fill=rgba("cream_paper"))
    # Delicate 4-spoke wooden turn-wheel
    wy = 12 if open_state else 14
    d.ellipse(box(19, wy - 5, 29, wy + 5), outline=rgba("wood_mid"), width=2)
    d.line([(24, wy - 5), (24, wy + 5)], fill=rgba("gold_amber"), width=1)
    d.line([(19, wy), (29, wy)], fill=rgba("gold_amber"), width=1)


def draw_windmill_vane(d: ImageDraw.ImageDraw, frame: int) -> None:
    # Miniature Ghibli windmill vane post matching windmill.png
    d.rectangle(box(14, 36, 34, 46), fill=rgba("stone_shadow"))
    d.rectangle(box(16, 38, 32, 44), fill=rgba("stone_mid"))
    d.rectangle(box(15, 35, 20, 38), fill=rgba("grass_lit"))
    d.rectangle(box(22, 14, 26, 38), fill=rgba("wood_dark"))
    d.line([(24, 15), (24, 37)], fill=rgba("wood_mid"))
    # Terracotta cap
    d.pieslice(box(18, 8, 30, 18), 180, 360, fill=rgba("poppy_red"))
    d.rectangle(box(18, 13, 30, 15), fill=rgba("wood_dark"))
    # 4 cream_paper lattice mini-sails
    cx, cy = 24, 16
    if frame == 0:
        for dx, dy in [(0, -9), (9, 0), (0, 9), (-9, 0)]:
            d.line([(cx, cy), (cx + dx, cy + dy)], fill=rgba("wood_dark"), width=1)
            d.rectangle(box(cx + dx - 2, cy + dy - 2, cx + dx + 2, cy + dy + 2), fill=rgba("cream_paper"))
    else:
        for dx, dy in [(6, -6), (6, 6), (-6, 6), (-6, -6)]:
            d.line([(cx, cy), (cx + dx, cy + dy)], fill=rgba("wood_dark"), width=1)
            d.rectangle(box(cx + dx - 2, cy + dy - 2, cx + dx + 2, cy + dy + 2), fill=rgba("cream_paper"))
    d.ellipse(box(cx - 2, cy - 2, cx + 2, cy + 2), fill=rgba("gold_amber"))


def draw_cider_press(d: ImageDraw.ImageDraw, pressed: bool) -> None:
    # Rustic cedar & oak basket apple press
    d.rectangle(box(10, 18, 13, 46), fill=rgba("wood_dark"))
    d.rectangle(box(31, 18, 34, 46), fill=rgba("wood_dark"))
    d.rectangle(box(8, 16, 36, 20), fill=rgba("wood_mid"))
    d.line([(8, 16), (36, 16)], fill=rgba("cream_paper"))
    d.rectangle(box(14, 30, 30, 44), fill=rgba("wood_mid"))
    for sx in (18, 22, 26):
        d.line([(sx, 30), (sx, 44)], fill=rgba("wood_dark"))
    for ax, ay in [(17, 29), (22, 28), (27, 29)]:
        d.ellipse(box(ax - 2, ay - 2, ax + 2, ay + 2), fill=rgba("poppy_red"))
        d.point((ax - 1, ay - 1), fill=rgba("cream_paper"))
    sy = 24 if pressed else 20
    d.rectangle(box(21, 12, 23, sy + 5), fill=rgba("gold_amber"))
    d.rectangle(box(16, 12, 28, 14), fill=rgba("gold_glow"))
    # Mason jar
    d.rectangle(box(35, 36, 42, 46), fill=rgba("water_bright"))
    d.rectangle(box(36, 34, 41, 36), fill=rgba("wood_dark"))
    if pressed:
        d.rectangle(box(36, 38, 41, 45), fill=rgba("gold_glow"))


def draw_tsukubai(d: ImageDraw.ImageDraw, tipped: bool) -> None:
    # Mossy river-stone tsukubai & thin segmented bamboo shishi-odoshi
    d.ellipse(box(12, 36, 36, 46), fill=rgba("stone_shadow"))
    d.ellipse(box(14, 37, 34, 43), fill=rgba("stone_mid"))
    d.ellipse(box(16, 38, 32, 42), fill=rgba("water_bright"))
    d.rectangle(box(12, 35, 17, 38), fill=rgba("grass_lit"))
    d.rectangle(box(14, 24, 17, 40), fill=rgba("mid_pine"))
    d.rectangle(box(14, 24, 22, 26), fill=rgba("grass_lit"))
    d.rectangle(box(23, 30, 26, 40), fill=rgba("wood_dark"))
    if tipped:
        d.line([(18, 28), (32, 35)], fill=rgba("grass_lit"), width=3)
        d.line([(32, 35), (33, 40)], fill=rgba("water_foam"), width=2)
    else:
        d.line([(18, 35), (32, 28)], fill=rgba("grass_lit"), width=3)
        d.line([(21, 26), (22, 32)], fill=rgba("water_foam"), width=1)


def draw_lotus_toro(d: ImageDraw.ImageDraw, wet: bool) -> None:
    # Mossy toro-stone & bamboo garden fountain matching stone_lantern.png
    d.rectangle(box(18, 40, 32, 46), fill=rgba("stone_shadow"))
    d.rectangle(box(21, 24, 29, 40), fill=rgba("stone_mid"))
    d.line([(22, 25), (22, 39)], fill=rgba("stone_lit"))
    d.polygon([(14, 24), (25, 16), (36, 24)], fill=rgba("stone_mid"))
    d.point((18, 22), fill=rgba("grass_lit"))
    d.line([(24, 29), (11, 34)], fill=rgba("grass_lit"), width=3)
    if wet:
        d.line([(11, 34), (9, 45)], fill=rgba("water_foam"), width=2)


def draw_glasshouse_bell(d: ImageDraw.ImageDraw, open_state: bool) -> None:
    # Conservatory wrought-iron & firefly glass bell pedestal
    d.rectangle(box(16, 38, 32, 46), fill=rgba("stone_shadow"))
    d.rectangle(box(18, 39, 30, 44), fill=rgba("stone_mid"))
    d.line([(16, 38), (32, 38)], fill=rgba("stone_lit"))
    dy = 14 if open_state else 18
    d.pieslice(box(17, dy, 31, dy + 16), 180, 360, fill=rgba("water_bright"))
    d.rectangle(box(17, dy + 8, 31, 38), fill=rgba("water_bright"))
    d.rectangle(box(17, dy + 8, 31, 38), outline=rgba("ink_indigo"), width=1)
    for fx, fy in [(21, dy + 10), (26, dy + 13), (23, dy + 16)]:
        d.rectangle(box(fx, fy, fx + 1, fy + 1), fill=rgba("gold_glow" if open_state else "gold_amber"))


def draw_ruin_pillar(d: ImageDraw.ImageDraw, is_lever: bool) -> None:
    if is_lever:
        d.rectangle(box(17, 36, 31, 46), fill=rgba("stone_shadow"))
        d.rectangle(box(19, 28, 29, 36), fill=rgba("stone_mid"))
        d.ellipse(box(18, 22, 30, 29), fill=rgba("gold_amber"))
        d.ellipse(box(20, 23, 28, 27), fill=rgba("gold_glow"))
        return
    # Weathered moss-capped temple ruin column
    d.rectangle(box(10, 8, 38, 46), fill=rgba("stone_shadow"))
    for row in range(4):
        ry = 12 + row * 8
        d.rectangle(box(12, ry, 36, ry + 6), fill=rgba("stone_mid"))
        d.line([(12, ry), (35, ry)], fill=rgba("stone_lit"))
    d.ellipse(box(20, 22, 28, 30), outline=rgba("gold_amber"), width=2)
    d.rectangle(box(9, 4, 39, 11), fill=rgba("mid_pine"))
    d.rectangle(box(11, 4, 37, 8), fill=rgba("grass_lit"))


def draw_pier_props(d: ImageDraw.ImageDraw, is_hibachi: bool) -> None:
    if is_hibachi:
        d.rectangle(box(15, 36, 33, 46), fill=rgba("wood_dark"))
        d.rectangle(box(17, 38, 31, 44), fill=rgba("wood_mid"))
        d.ellipse(box(18, 33, 30, 38), fill=rgba("poppy_red"))
        d.ellipse(box(21, 34, 27, 37), fill=rgba("gold_glow"))
        return
    # Dark-cedar & brass Forever Pier lantern-clock post
    d.rectangle(box(22, 22, 26, 46), fill=rgba("wood_dark"))
    d.line([(24, 23), (24, 45)], fill=rgba("wood_mid"))
    d.polygon([(14, 12), (24, 5), (34, 12)], fill=rgba("wood_dark"))
    d.ellipse(box(16, 11, 32, 27), fill=rgba("gold_amber"))
    d.ellipse(box(18, 13, 30, 25), fill=rgba("cream_paper"))


def main() -> None:
    sheet = Image.new("RGBA", (CELL_W * 8, CELL_H * 2), (0, 0, 0, 0))
    for row in range(2):
        for col in range(8):
            cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)
            if col == 0:
                draw_sluice(d, row == 1)
            elif col == 1:
                draw_windmill_vane(d, row)
            elif col == 2:
                draw_cider_press(d, row == 1)
            elif col == 3:
                draw_tsukubai(d, row == 1)
            elif col == 4:
                draw_lotus_toro(d, row == 1)
            elif col == 5:
                draw_glasshouse_bell(d, row == 1)
            elif col == 6:
                draw_ruin_pillar(d, row == 1)
            else:
                draw_pier_props(d, row == 1)
            sheet.paste(add_outline(cell), (col * CELL_W, row * CELL_H))
    sheet.save(OUT_PATH)
    print(f"SAVED: {OUT_PATH} ({sheet.size[0]}x{sheet.size[1]})")


if __name__ == "__main__":
    main()
