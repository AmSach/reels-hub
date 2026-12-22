"""
Builds 3 distinct charming Ghibli-style village cottage facades for Poppy's Garden.
Output: her-garden-2d/assets/world/village_houses.png (384x112, 3 cells of 128x112)
  Cell 0: Terracotta-roof Plaster Cottage w/ stone base, flower box, warm lit mullion windows, chimney
  Cell 1: Timber-frame Village Tea House w/ blue-slate eaves, noren doorway curtains, hanging lanterns
  Cell 2: Two-story Bakery & Post House w/ dormer gable window, hanging sign, brick chimney, ivy vine
Uses locked 48-color palette from data/palette.json.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, Tuple

import numpy as np
from PIL import Image, ImageDraw

PROJECT_ROOT = Path("E:/creative-code-reels/her-garden-2d")
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "world"

PAL: Dict[str, Tuple[int, int, int]] = {
    k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16))
    for k, v in json.loads(PALETTE_PATH.read_text(encoding="utf-8"))["colors"].items()
}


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


def draw_window(d: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, flower_box: bool = False) -> None:
    d.rectangle([x - 1, y - 1, x + w, y + h], fill=rgba("wood_dark"))
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgba("gold_amber"))
    d.rectangle([x + 1, y + 1, x + w - 2, y + h - 3], fill=rgba("gold_glow"))
    d.point((x + 2, y + 2), fill=rgba("cloud_lit"))
    d.line([x + w // 2, y, x + w // 2, y + h - 1], fill=rgba("wood_dark"))
    d.line([x, y + h // 2, x + w - 1, y + h // 2], fill=rgba("wood_dark"))
    if flower_box:
        d.rectangle([x - 2, y + h, x + w + 1, y + h + 4], fill=rgba("wood_mid"))
        for fx, fc in ((x, "poppy_red"), (x + 4, "sakura_lit"), (x + 8, "gold_glow"), (x + 12, "poppy_coral")):
            if fx < x + w - 1:
                d.rectangle([fx, y + h - 2, fx + 2, y + h], fill=rgba("grass_mid"))
                d.point((fx + 1, y + h - 2), fill=rgba(fc))


def build_cottage_0() -> Image.Image:
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Stone chimney.
    d.rectangle([86, 18, 98, 52], fill=rgba("stone_shadow"))
    d.rectangle([88, 18, 96, 50], fill=rgba("stone_mid"))
    d.rectangle([84, 16, 100, 20], fill=rgba("stone_lit"))
    # Main warm cream plaster wall + timber beams + cobblestone plinth.
    d.rectangle([16, 50, 110, 109], fill=rgba("cream_paper"))
    d.rectangle([16, 50, 28, 109], fill=rgba("sky_peach"))
    d.rectangle([16, 94, 110, 109], fill=rgba("stone_shadow"))
    for bx in range(18, 108, 12):
        d.rectangle([bx, 96, bx + 9, 103], fill=rgba("stone_mid"))
        d.line([bx, 96, bx + 8, 96], fill=rgba("stone_lit"))
    # Timber vertical & horizontal framing.
    for tx in (16, 52, 80, 108):
        d.rectangle([tx, 50, tx + 3, 96], fill=rgba("wood_dark"))
    d.rectangle([16, 70, 110, 73], fill=rgba("wood_dark"))
    # Terracotta shingled pitched roof.
    d.polygon([(6, 54), (32, 26), (96, 26), (120, 54)], fill=rgba("poppy_red"))
    d.polygon([(12, 52), (34, 28), (94, 28), (114, 52)], fill=rgba("poppy_coral"))
    for ry in range(32, 53, 6):
        d.line([34 - (ry - 26), ry, 94 + (ry - 26), ry], fill=rgba("ink_earth"))
        for rx in range(24, 104, 10):
            if rx > 32 - (ry - 26) and rx < 96 + (ry - 26):
                d.point((rx, ry + 2), fill=rgba("sakura_lit"))
    d.rectangle([30, 24, 98, 28], fill=rgba("wood_dark"))
    # Arched wooden door + brass knob.
    d.rectangle([57, 78, 75, 108], fill=rgba("wood_dark"))
    d.rectangle([59, 80, 73, 108], fill=rgba("wood_mid"))
    d.point((70, 94), fill=rgba("gold_glow"))
    # Warm mullion windows w/ flower boxes.
    draw_window(d, 26, 76, 16, 14, flower_box=True)
    draw_window(d, 86, 76, 16, 14, flower_box=True)
    draw_window(d, 56, 54, 18, 12, flower_box=False)
    # Climbing green ivy edge.
    for iy in range(54, 92, 5):
        d.ellipse([104, iy, 109, iy + 4], fill=rgba("grass_shadow"))
        d.point((105, iy + 1), fill=rgba("grass_lit"))
    return add_outline(im, "ink_deep")


def build_teahouse_1() -> Image.Image:
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Ground & upper plaster storeys.
    d.rectangle([14, 62, 112, 109], fill=rgba("sky_cream"))
    d.rectangle([14, 96, 112, 109], fill=rgba("wood_dark"))
    d.rectangle([22, 34, 104, 60], fill=rgba("cream_paper"))
    # Timber posts.
    for tx in (14, 42, 82, 110):
        d.rectangle([tx, 62, tx + 3, 109], fill=rgba("wood_dark"))
    for tx in (22, 62, 102):
        d.rectangle([tx, 34, tx + 3, 60], fill=rgba("wood_dark"))
    # Upper curved blue-slate tiled roof.
    d.polygon([(10, 38), (34, 18), (92, 18), (116, 38)], fill=rgba("water_deep"))
    d.polygon([(16, 36), (36, 20), (90, 20), (110, 36)], fill=rgba("sky_indigo"))
    for ry in range(23, 37, 5):
        d.line([28, ry, 98, ry], fill=rgba("water_mid"))
    d.rectangle([32, 16, 94, 20], fill=rgba("gold_amber"))
    # Lower veranda eave awning.
    d.polygon([(4, 64), (16, 54), (112, 54), (124, 64)], fill=rgba("water_deep"))
    d.line([6, 62, 122, 62], fill=rgba("water_bright"))
    # Glowing shoji sliding doors & indigo noren curtains!
    draw_window(d, 22, 72, 16, 22, False)
    draw_window(d, 88, 72, 18, 22, False)
    d.rectangle([47, 74, 80, 108], fill=rgba("ink_earth"))
    d.rectangle([49, 76, 78, 108], fill=rgba("gold_amber"))
    d.rectangle([51, 78, 76, 96], fill=rgba("gold_glow"))
    for nx in (48, 59, 70):
        d.rectangle([nx, 72, nx + 9, 86], fill=rgba("mid_pine"))
        d.line([nx + 2, 82, nx + 6, 82], fill=rgba("cream_paper"))
    # Upper shoji balcony windows.
    draw_window(d, 34, 40, 20, 12, False)
    draw_window(d, 72, 40, 20, 12, False)
    # Two hanging warm paper lanterns under lower eave.
    for lx in (18, 106):
        d.line([lx, 63, lx, 67], fill=rgba("ink_deep"))
        d.ellipse([lx - 4, 67, lx + 4, 77], fill=rgba("poppy_coral"))
        d.ellipse([lx - 2, 69, lx + 2, 75], fill=rgba("gold_glow"))
    return add_outline(im, "ink_deep")


def build_bakery_2() -> Image.Image:
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Tall brick chimney.
    d.rectangle([24, 10, 38, 48], fill=rgba("poppy_red"))
    d.rectangle([26, 10, 34, 46], fill=rgba("wood_mid"))
    d.rectangle([22, 8, 40, 12], fill=rgba("stone_lit"))
    # Two-story warm sandstone house.
    d.rectangle([14, 42, 112, 109], fill=rgba("cream_paper"))
    d.rectangle([14, 92, 112, 109], fill=rgba("soil_lit"))
    # Cross timber framing.
    for tx in (14, 48, 76, 110):
        d.rectangle([tx, 42, tx + 3, 94], fill=rgba("wood_dark"))
    d.rectangle([14, 68, 112, 71], fill=rgba("wood_dark"))
    # Warm golden-ochre gable roof + center dormer!
    d.polygon([(6, 46), (28, 22), (98, 22), (120, 46)], fill=rgba("wood_dark"))
    d.polygon([(12, 44), (30, 24), (96, 24), (114, 44)], fill=rgba("gold_amber"))
    for ry in range(28, 44, 5):
        d.line([26, ry, 100, ry], fill=rgba("wood_mid"))
    # Cute pitched dormer peak window.
    d.polygon([(48, 38), (64, 12), (80, 38)], fill=rgba("wood_dark"))
    d.polygon([(52, 38), (64, 16), (76, 38)], fill=rgba("cream_paper"))
    draw_window(d, 57, 24, 14, 12, False)
    # Upper windows + lower shop window + red striped tiny awning.
    draw_window(d, 24, 49, 18, 14, True)
    draw_window(d, 84, 49, 18, 14, True)
    draw_window(d, 24, 78, 20, 14, False)
    for ax in range(20, 48, 6):
        d.rectangle([ax, 74, ax + 3, 78], fill=rgba("poppy_red" if ((ax // 6) % 2 == 0) else "cream_paper"))
    # Warm double bakery door + round wreath!
    d.rectangle([55, 76, 73, 108], fill=rgba("wood_dark"))
    d.rectangle([57, 78, 71, 108], fill=rgba("wood_mid"))
    d.ellipse([61, 83, 67, 89], fill=rgba("grass_lit"), outline=rgba("grass_shadow"))
    d.point((64, 84), fill=rgba("poppy_red"))
    # Small brass swinging sign bracket!
    d.line([80, 72, 92, 72], fill=rgba("ink_deep"), width=2)
    d.rectangle([82, 74, 93, 83], fill=rgba("gold_glow"), outline=rgba("wood_dark"))
    d.point((87, 78), fill=rgba("poppy_red"))
    return add_outline(im, "ink_deep")


def main() -> None:
    sheet = Image.new("RGBA", (384, 112), (0, 0, 0, 0))
    sheet.paste(build_cottage_0(), (0, 0))
    sheet.paste(build_teahouse_1(), (128, 0))
    sheet.paste(build_bakery_2(), (256, 0))
    out_path = OUT_DIR / "village_houses.png"
    sheet.save(out_path)
    print(f"Wrote {out_path} ({sheet.size[0]}x{sheet.size[1]})")
    if len(sys.argv) > 1:
        bg = Image.new("RGBA", (sheet.size[0], sheet.size[1]), (42, 46, 78, 255))
        bg.alpha_composite(sheet)
        preview = bg.resize((sheet.size[0] * 3, sheet.size[1] * 3), Image.NEAREST)
        preview.save(sys.argv[1])
        print(f"Wrote preview {sys.argv[1]}")


if __name__ == "__main__":
    main()
