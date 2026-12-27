"""Build 8-Biome Handcrafted 16-Bit Mechanical Landmarks Sheet (448x128, 8x2 of 56x64).

Strictly locked to Her Garden's 48-color data/palette.json + crisp 1px #1b1224 outline.
Bottom-grounded at y = 62 inside each 56x64 cell.

Cols:
  0: meadow_sluice       (Row 0: lowered gatehouse, Row 1: raised gatehouse)
  1: aqueduct_wheel      (Row 0 & Row 1: 2-frame stone aqueduct arch + 8-bucket oak wheel)
  2: cider_press         (Row 0: open A-frame screw press, Row 1: pressed + carboy)
  3: bamboo_shishi       (Row 0: granite basin + filling tube, Row 1: tipped down splash)
  4: lotus_spillway      (Row 0: grounded cedar & tile rain spillway, Row 1: monsoon cascade)
  5: glasshouse_manifold (Row 0: louvers shut, Row 1: louvers open + firefly chamber)
  6: ruin_moat_tower     (Row 0: 6-course ashlar rune tower + moss cap, Row 1: winch pedestal)
  7: pier_clock_brazier  (Row 0: ornate wrought-iron harbour clock, Row 1: claw-foot brazier)
"""

from __future__ import annotations

import json
import math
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
CELL_W = 56
CELL_H = 64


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


def draw_sluice(d: ImageDraw.ImageDraw, raised: bool) -> None:
    # Stone pier + oak mortised frame
    d.rectangle(box(10, 26, 46, 62), fill=rgba("stone_shadow"))
    d.rectangle(box(12, 28, 44, 60), fill=rgba("stone_mid"))
    d.rectangle(box(12, 28, 44, 31), fill=rgba("stone_lit"))
    d.rectangle(box(14, 14, 20, 62), fill=rgba("wood_dark"))
    d.rectangle(box(36, 14, 42, 62), fill=rgba("wood_dark"))
    d.rectangle(box(12, 12, 44, 18), fill=rgba("wood_mid"))
    # Moss tufts
    d.ellipse(box(9, 24, 17, 29), fill=rgba("mid_pine"))
    d.ellipse(box(39, 25, 47, 30), fill=rgba("grass_lit"))
    # Floodgate plank
    gy = 24 if raised else 40
    d.rectangle(box(20, gy, 36, gy + 20), fill=rgba("wood_mid"))
    d.line([(20, gy + 6), (36, gy + 6)], fill=rgba("wood_dark"), width=2)
    d.line([(20, gy + 13), (36, gy + 13)], fill=rgba("wood_dark"), width=2)
    d.rectangle(box(26, 18, 30, gy), fill=rgba("gold_amber"))


def draw_aqueduct(d: ImageDraw.ImageDraw, frame: int) -> None:
    # Stone aqueduct arch & cedar flume
    d.rectangle(box(4, 10, 52, 62), fill=rgba("stone_shadow"))
    d.rectangle(box(6, 12, 50, 60), fill=rgba("stone_mid"))
    d.ellipse(box(16, 36, 40, 66), fill=(0, 0, 0, 0))
    d.rectangle(box(2, 6, 54, 14), fill=rgba("wood_dark"))
    d.rectangle(box(4, 8, 52, 12), fill=rgba("water_bright"))
    # 8-bucket overshot oak wheel
    cx, cy, rad = 28, 38, 17
    d.ellipse(box(cx - rad, cy - rad, cx + rad, cy + rad), outline=rgba("wood_dark"), width=4)
    d.ellipse(box(cx - rad + 2, cy - rad + 2, cx + rad - 2, cy + rad - 2), outline=rgba("wood_mid"), width=2)
    rot = 0.0 if frame == 0 else math.pi * 0.25
    for si in range(4):
        ang = rot + si * math.pi * 0.25
        dx = int(math.cos(ang) * rad)
        dy = int(math.sin(ang) * rad)
        d.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=rgba("wood_dark"), width=2)
    d.ellipse(box(cx - 4, cy - 4, cx + 4, cy + 4), fill=rgba("gold_amber"))
    # Water stream & splash
    d.line([(40, 12), (44, 28), (42, 58)], fill=rgba("water_foam"), width=3)
    if frame == 1:
        d.rectangle(box(36, 57, 48, 62), fill=rgba("water_foam"))


def draw_cider_press(d: ImageDraw.ImageDraw, pressed: bool) -> None:
    # Twin-post oak A-frame
    d.rectangle(box(8, 12, 14, 62), fill=rgba("wood_dark"))
    d.rectangle(box(34, 12, 40, 62), fill=rgba("wood_dark"))
    d.rectangle(box(6, 10, 42, 16), fill=rgba("wood_mid"))
    # Slatted press basket
    d.rectangle(box(14, 34, 34, 54), fill=rgba("wood_mid"))
    for sx in (18, 24, 30):
        d.line([(sx, 34), (sx, 54)], fill=rgba("wood_dark"), width=2)
    # Heaped apples
    for ax, ay, col in [(17, 32, "poppy_red"), (23, 31, "gold_glow"), (29, 32, "poppy_red")]:
        d.ellipse(box(ax - 3, ay - 3, ax + 3, ay + 3), fill=rgba(col))
    # Brass acme screw + T-handle
    sy = 26 if pressed else 19
    d.rectangle(box(22, 6, 26, sy + 8), fill=rgba("gold_amber"))
    d.rectangle(box(15, 6, 33, 9), fill=rgba("gold_glow"))
    d.rectangle(box(15, sy + 6, 33, sy + 10), fill=rgba("wood_dark"))
    # Copper spout & glass carboy
    d.rectangle(box(34, 48, 42, 51), fill=rgba("gold_amber"))
    d.rectangle(box(40, 44, 52, 62), fill=rgba("ink_indigo"))
    d.rectangle(box(42, 46, 50, 60), fill=rgba("gold_glow" if pressed else "stone_mid"))
    if pressed:
        d.line([(39, 51), (44, 56)], fill=rgba("gold_glow"), width=2)


def draw_shishi(d: ImageDraw.ImageDraw, tipped: bool) -> None:
    # Layered granite basin
    d.ellipse(box(8, 44, 48, 62), fill=rgba("stone_shadow"))
    d.ellipse(box(11, 46, 45, 58), fill=rgba("stone_mid"))
    d.ellipse(box(14, 48, 42, 55), fill=rgba("water_bright"))
    # Standpipe
    d.rectangle(box(10, 20, 15, 54), fill=rgba("mid_pine"))
    d.rectangle(box(10, 20, 24, 24), fill=rgba("grass_lit"))
    # Rocker tube
    d.rectangle(box(24, 34, 29, 52), fill=rgba("wood_dark"))
    if tipped:
        d.line([(16, 30), (42, 44)], fill=rgba("grass_lit"), width=7)
        d.line([(40, 44), (44, 52)], fill=rgba("water_foam"), width=3)
    else:
        d.line([(16, 42), (42, 28)], fill=rgba("grass_lit"), width=7)
        d.line([(23, 24), (25, 34)], fill=rgba("water_foam"), width=2)


def draw_lotus_spillway(d: ImageDraw.ImageDraw, wet: bool) -> None:
    # Two sturdy cedar posts grounded at y=62
    d.rectangle(box(26, 14, 32, 62), fill=rgba("wood_dark"))
    d.rectangle(box(42, 18, 48, 62), fill=rgba("wood_dark"))
    d.line([(30, 36), (44, 26)], fill=rgba("wood_mid"), width=3)
    # Curved slate tile rain hood
    d.polygon([(20, 16), (37, 6), (52, 16)], fill=rgba("sky_indigo"))
    d.polygon([(23, 16), (37, 9), (49, 16)], fill=rgba("stone_lit"))
    # Angled split-bamboo flume
    d.line([(46, 24), (10, 38)], fill=rgba("mid_pine"), width=6)
    d.line([(46, 23), (10, 37)], fill=rgba("grass_lit"), width=3)
    if wet:
        d.line([(10, 38), (6, 60)], fill=rgba("water_bright"), width=4)
        d.line([(11, 38), (7, 58)], fill=rgba("water_foam"), width=2)


def draw_glasshouse_manifold(d: ImageDraw.ImageDraw, open_state: bool) -> None:
    # Stone plinth + riveted copper boiler
    d.rectangle(box(12, 52, 44, 62), fill=rgba("stone_shadow"))
    d.rectangle(box(14, 24, 42, 54), fill=rgba("wood_mid"))
    d.rectangle(box(16, 26, 40, 52), fill=rgba("gold_amber"))
    # Firefly sight-chamber
    d.rectangle(box(21, 30, 35, 44), fill=rgba("ink_indigo"))
    if open_state:
        d.rectangle(box(23, 32, 33, 42), fill=rgba("gold_glow"))
    # Hinged glass louver crown
    ly = 12 if open_state else 18
    d.polygon([(12, 24), (28, ly), (44, 24)], fill=rgba("water_foam" if open_state else "stone_lit"))
    # Spoked valve wheel
    d.ellipse(box(6, 32, 20, 46), outline=rgba("poppy_red"), width=3)
    d.ellipse(box(11, 37, 15, 41), fill=rgba("gold_glow"))


def draw_ruin_moat(d: ImageDraw.ImageDraw, is_winch: bool) -> None:
    if is_winch:
        d.rectangle(box(12, 22, 44, 62), fill=rgba("stone_shadow"))
        d.rectangle(box(14, 24, 42, 60), fill=rgba("ink_indigo"))
        d.polygon([(28, 30), (35, 40), (28, 50), (21, 40)], fill=rgba("gold_glow"))
        return
    # 6-course ashlar rune tower + draped moss cap
    d.rectangle(box(10, 4, 46, 62), fill=rgba("ink_indigo"))
    for row in range(6):
        ry = 10 + row * 9
        d.rectangle(box(12, ry, 44, ry + 7), fill=rgba("stone_shadow" if row % 2 == 0 else "stone_mid"))
        d.line([(28, ry), (28, ry + 7)], fill=rgba("ink_deep"), width=1)
    # Glowing carved diamond rune
    d.polygon([(28, 22), (35, 32), (28, 42), (21, 32)], fill=rgba("water_foam"))
    d.polygon([(28, 26), (32, 32), (28, 38), (24, 32)], fill=rgba("gold_glow"))
    # Iron chain rings
    d.ellipse(box(6, 26, 12, 34), outline=rgba("stone_lit"), width=2)
    d.ellipse(box(44, 26, 50, 34), outline=rgba("stone_lit"), width=2)
    # Moss cap
    d.rectangle(box(9, 3, 47, 10), fill=rgba("mid_pine"))
    d.rectangle(box(11, 3, 45, 7), fill=rgba("grass_lit"))


def draw_pier_props(d: ImageDraw.ImageDraw, is_brazier: bool) -> None:
    if is_brazier:
        d.rectangle(box(12, 42, 44, 52), fill=rgba("ink_indigo"))
        d.rectangle(box(14, 44, 42, 50), fill=rgba("stone_shadow"))
        d.line([(16, 52), (12, 62)], fill=rgba("ink_indigo"), width=3)
        d.line([(28, 52), (28, 62)], fill=rgba("ink_indigo"), width=3)
        d.line([(40, 52), (44, 62)], fill=rgba("ink_indigo"), width=3)
        d.ellipse(box(16, 38, 40, 46), fill=rgba("poppy_red"))
        d.ellipse(box(20, 39, 36, 44), fill=rgba("gold_glow"))
        return
    # Ornate wrought-iron & brass harbour clock post
    d.rectangle(box(18, 54, 38, 62), fill=rgba("stone_shadow"))
    d.rectangle(box(25, 22, 31, 54), fill=rgba("ink_indigo"))
    d.rectangle(box(21, 34, 35, 38), fill=rgba("gold_amber"))
    # 22x22 brass bezel & cream dial
    d.ellipse(box(17, 6, 39, 28), fill=rgba("gold_amber"))
    d.ellipse(box(19, 8, 37, 26), fill=rgba("cream_paper"))
    for tx, ty in [(28, 10), (28, 24), (21, 17), (35, 17)]:
        d.point((tx, ty), fill=rgba("ink_deep"))
    # Lantern finial
    d.rectangle(box(25, 1, 31, 6), fill=rgba("gold_glow"))


def main() -> None:
    sheet = Image.new("RGBA", (CELL_W * 8, CELL_H * 2), (0, 0, 0, 0))
    for row in range(2):
        for col in range(8):
            cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)
            if col == 0:
                draw_sluice(d, row == 1)
            elif col == 1:
                draw_aqueduct(d, row)
            elif col == 2:
                draw_cider_press(d, row == 1)
            elif col == 3:
                draw_shishi(d, row == 1)
            elif col == 4:
                draw_lotus_spillway(d, row == 1)
            elif col == 5:
                draw_glasshouse_manifold(d, row == 1)
            elif col == 6:
                draw_ruin_moat(d, row == 1)
            else:
                draw_pier_props(d, row == 1)
            sheet.paste(add_outline(cell), (col * CELL_W, row * CELL_H))
    sheet.save(OUT_PATH)
    print(f"SAVED: {OUT_PATH} ({sheet.size[0]}x{sheet.size[1]})")


if __name__ == "__main__":
    main()
