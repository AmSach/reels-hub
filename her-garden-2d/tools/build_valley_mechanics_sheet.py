"""Build High-Density 16-Bit Pixel-Art Biome Props Sheet (512x128, 8x2 of 64x64 cells).

Matches village_houses.png, market_stalls.png, glasshouse_arch.png, wishing_well.png & windmill.png:
  - Locked 48-color data/palette.json + 1px #1b1224 (ink_deep) outline
  - Multi-course cobble bevels, shingle rows, iron hoops/rivets, wood-grain highlights,
    inner glass glow layers, scalloped moss/vines, and separately outlined sub-assemblies.
  - Bottom-grounded at y = 60 inside each 64x64 cell.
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
PREVIEW_PATH = Path(r"C:\Users\amans\.gemini\antigravity\brain\4ad5df6f-92cc-4d0b-9c93-d4a52639ca19\preview_valley_mechanics_4x.png")
CELL_W = 64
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


def paste_outlined(canvas: Image.Image, sub: Image.Image, x: int = 0, y: int = 0) -> None:
    canvas.alpha_composite(add_outline(sub), (x, y))


def draw_cobble_base(d: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, courses: int = 3) -> None:
    d.rectangle(box(x0, y0, x1, y1), fill=rgba("stone_shadow"))
    h = max(3, (y1 - y0) // courses)
    for row in range(courses):
        ry = y0 + row * h
        off = (row % 2) * 4
        for bx in range(x0 + 1 + off, x1 - 4, 9):
            bx1 = min(x1 - 1, bx + 7)
            d.rectangle(box(bx, ry + 1, bx1, min(y1 - 1, ry + h - 1)), fill=rgba("stone_mid"))
            d.line([(bx, ry + 1), (bx1, ry + 1)], fill=rgba("stone_lit"))


def draw_shingle_roof(d: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, c_dark: str = "poppy_red", c_lit: str = "poppy_coral") -> None:
    mx = (x0 + x1) // 2
    d.polygon([(x0, y1), (mx, y0), (x1, y1)], fill=rgba(c_dark))
    d.polygon([(x0 + 3, y1 - 1), (mx, y0 + 2), (x1 - 3, y1 - 1)], fill=rgba(c_lit))
    for ry in range(y0 + 4, y1, 4):
        frac = (ry - y0) / max(1, y1 - y0)
        lx = int(mx - (mx - x0) * frac) + 2
        rx = int(mx + (x1 - mx) * frac) - 2
        if rx > lx:
            d.line([(lx, ry), (rx, ry)], fill=rgba("ink_earth"))
            for sx in range(lx + 2, rx - 1, 6):
                d.point((sx, ry + 1), fill=rgba("sakura_lit"))
    d.line([(x0, y1), (x1, y1)], fill=rgba("wood_dark"), width=2)


def draw_scalloped_moss(d: ImageDraw.ImageDraw, x0: int, y: int, x1: int) -> None:
    for mx in range(x0, x1 - 3, 5):
        d.ellipse(box(mx, y - 2, mx + 5, y + 3), fill=rgba("mid_pine"))
        d.ellipse(box(mx + 1, y - 2, mx + 4, y + 1), fill=rgba("grass_lit"))


def draw_sluice(cell: Image.Image, open_state: bool) -> None:
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 10, 40, 54, 60, courses=3)
    # Dark arched culvert
    d.pieslice(box(22, 42, 42, 62), 180, 360, fill=rgba("ink_deep"))
    d.rectangle(box(22, 52, 42, 60), fill=rgba("water_deep"))
    d.line([(24, 57), (40, 57)], fill=rgba("water_bright"), width=2)
    d.line([(26, 59), (38, 59)], fill=rgba("water_foam"))
    # Mortised twin cedar posts + grain + bolts
    for px in (14, 45):
        d.rectangle(box(px, 16, px + 5, 42), fill=rgba("wood_dark"))
        d.line([(px + 2, 17), (px + 2, 41)], fill=rgba("wood_mid"))
        d.point((px + 2, 22), fill=rgba("stone_lit"))
        d.point((px + 2, 36), fill=rgba("stone_lit"))
    # Shingled terracotta hood
    draw_shingle_roof(d, 10, 6, 54, 18)
    # Banded oak floodgate planks
    gy = 24 if open_state else 36
    d.rectangle(box(20, gy, 44, gy + 16), fill=rgba("wood_mid"))
    for sx in (26, 32, 38):
        d.line([(sx, gy), (sx, gy + 16)], fill=rgba("wood_dark"))
    for ry in (gy + 4, gy + 11):
        d.rectangle(box(20, ry, 44, ry + 2), fill=rgba("ink_indigo"))
        d.point((22, ry + 1), fill=rgba("stone_lit"))
        d.point((42, ry + 1), fill=rgba("stone_lit"))
    d.rectangle(box(30, 14, 34, gy), fill=rgba("gold_amber"))
    draw_scalloped_moss(d, 10, 40, 20)
    draw_scalloped_moss(d, 44, 40, 54)
    # Separately outlined 16x16 8-spoke crimson & brass hand-wheel
    wheel = Image.new("RGBA", (18, 18), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wheel)
    wd.ellipse(box(1, 1, 16, 16), outline=rgba("poppy_red"), width=3)
    wd.line([(8, 2), (8, 15)], fill=rgba("gold_amber"), width=2)
    wd.line([(2, 8), (15, 8)], fill=rgba("gold_amber"), width=2)
    wd.ellipse(box(6, 6, 11, 11), fill=rgba("gold_glow"))
    paste_outlined(cell, wheel, 23, 2)


def draw_windmill_vane(cell: Image.Image, frame: int) -> None:
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 12, 46, 52, 60, courses=2)
    draw_scalloped_moss(d, 12, 46, 22)
    # Tapered plaster & X-braced timber body
    d.polygon([(20, 46), (24, 18), (40, 18), (44, 46)], fill=rgba("cream_paper"))
    d.line([(23, 20), (41, 44)], fill=rgba("wood_dark"), width=2)
    d.line([(41, 20), (23, 44)], fill=rgba("wood_dark"), width=2)
    d.rectangle(box(20, 44, 44, 47), fill=rgba("wood_dark"))
    # Recessed gear-box window with two intermeshed brass spur gears
    d.rectangle(box(26, 28, 38, 40), fill=rgba("ink_deep"))
    d.ellipse(box(27, 29, 34, 36), fill=rgba("gold_amber"))
    d.ellipse(box(31, 33, 37, 39), fill=rgba("gold_glow"))
    # 3-tone terracotta dome cap
    d.pieslice(box(19, 6, 45, 28), 180, 360, fill=rgba("poppy_red"))
    d.pieslice(box(22, 9, 40, 24), 180, 360, fill=rgba("poppy_coral"))
    d.rectangle(box(19, 17, 45, 19), fill=rgba("wood_dark"))
    d.rectangle(box(30, 3, 34, 7), fill=rgba("gold_glow"))
    # Separately outlined 30x30 4-sail wooden spar & lattice cloth rotor
    rotor = Image.new("RGBA", (34, 34), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rotor)
    cx, cy = 17, 17
    base_ang = 0.0 if frame == 0 else math.pi * 0.25
    for si in range(4):
        ang = base_ang + si * math.pi * 0.5
        dx, dy = math.cos(ang), math.sin(ang)
        px, py = -dy, dx
        rd.line([(cx, cy), (cx + dx * 14, cy + dy * 14)], fill=rgba("wood_dark"), width=2)
        sail = [
            (cx + dx * 4, cy + dy * 4),
            (cx + dx * 14, cy + dy * 14),
            (cx + dx * 14 + px * 5, cy + dy * 14 + py * 5),
            (cx + dx * 4 + px * 4, cy + dy * 4 + py * 4),
        ]
        rd.polygon(sail, fill=rgba("cream_paper"), outline=rgba("wood_mid"))
    rd.ellipse(box(cx - 3, cy - 3, cx + 3, cy + 3), fill=rgba("gold_amber"))
    paste_outlined(cell, rotor, 15, 2)


def draw_cider_press(cell: Image.Image, pressed: bool) -> None:
    d = ImageDraw.Draw(cell)
    # Stone pads + heavy mortised cedar A-frame
    d.rectangle(box(8, 54, 16, 60), fill=rgba("stone_shadow"))
    d.rectangle(box(38, 54, 46, 60), fill=rgba("stone_shadow"))
    d.rectangle(box(10, 18, 15, 56), fill=rgba("wood_dark"))
    d.rectangle(box(39, 18, 44, 56), fill=rgba("wood_dark"))
    d.line([(12, 19), (12, 55)], fill=rgba("wood_mid"))
    d.line([(41, 19), (41, 55)], fill=rgba("wood_mid"))
    draw_shingle_roof(d, 6, 8, 48, 20, "poppy_coral", "gold_amber")
    # Shaded oak stave tub + iron hoops + rivets
    d.rectangle(box(16, 36, 38, 54), fill=rgba("wood_dark"))
    d.rectangle(box(20, 36, 34, 54), fill=rgba("wood_mid"))
    d.rectangle(box(24, 36, 30, 54), fill=rgba("soil_lit"))
    for hy in (39, 49):
        d.rectangle(box(16, hy, 38, hy + 2), fill=rgba("ink_indigo"))
        d.point((18, hy + 1), fill=rgba("stone_lit"))
        d.point((36, hy + 1), fill=rgba("stone_lit"))
    # 5 shaded orchard apples
    for ax, ay, col in [(19, 34, "poppy_red"), (24, 32, "poppy_coral"), (29, 33, "gold_glow"), (34, 34, "poppy_red"), (26, 35, "poppy_red")]:
        d.ellipse(box(ax - 2, ay - 2, ax + 2, ay + 2), fill=rgba(col))
        d.point((ax - 1, ay - 1), fill=rgba("cream_paper"))
    # Threaded acme screw + T-bar
    sy = 30 if pressed else 23
    d.rectangle(box(25, 16, 29, sy + 4), fill=rgba("gold_amber"))
    d.rectangle(box(19, 14, 35, 16), fill=rgba("gold_glow"))
    d.rectangle(box(18, sy + 3, 36, sy + 6), fill=rgba("wood_dark"))
    # Separately outlined blown-glass demijohn carboy
    carboy = Image.new("RGBA", (18, 24), (0, 0, 0, 0))
    cd = ImageDraw.Draw(carboy)
    cd.rectangle(box(6, 2, 11, 6), fill=rgba("wood_mid"))
    cd.ellipse(box(2, 6, 15, 22), fill=rgba("water_bright"))
    if pressed:
        cd.ellipse(box(3, 10, 14, 21), fill=rgba("gold_amber"))
        cd.ellipse(box(4, 12, 12, 20), fill=rgba("gold_glow"))
    cd.line([(5, 9), (4, 16)], fill=rgba("water_foam"))
    paste_outlined(cell, carboy, 44, 37)
    if pressed:
        d.line([(38, 51), (48, 51)], fill=rgba("gold_glow"), width=2)


def draw_tsukubai(cell: Image.Image, tipped: bool) -> None:
    d = ImageDraw.Draw(cell)
    # Cluster of mossy river boulders cradling water basin
    for bx, by, rx, ry in [(16, 52, 10, 7), (46, 52, 9, 7), (31, 51, 18, 9)]:
        d.ellipse(box(bx - rx, by - ry, bx + rx, by + ry), fill=rgba("stone_shadow"))
        d.ellipse(box(bx - rx + 2, by - ry + 1, bx + rx - 2, by + ry - 2), fill=rgba("stone_mid"))
    d.ellipse(box(18, 46, 44, 54), fill=rgba("water_deep"))
    d.ellipse(box(21, 47, 41, 52), fill=rgba("water_bright"))
    d.line([(24, 49), (34, 49)], fill=rgba("water_foam"))
    draw_scalloped_moss(d, 10, 48, 22)
    # Bamboo water-feed standpipe with node joints
    d.rectangle(box(14, 22, 19, 48), fill=rgba("mid_pine"))
    d.rectangle(box(14, 22, 25, 26), fill=rgba("grass_lit"))
    for ny in (30, 39):
        d.line([(14, ny), (19, ny)], fill=rgba("grass_deep"))
    d.rectangle(box(29, 34, 33, 49), fill=rgba("wood_dark"))
    # Separately outlined bamboo rocker tube
    tube = Image.new("RGBA", (32, 22), (0, 0, 0, 0))
    td = ImageDraw.Draw(tube)
    if tipped:
        td.line([(4, 6), (26, 16)], fill=rgba("grass_lit"), width=5)
        td.line([(26, 16), (28, 21)], fill=rgba("water_foam"), width=2)
    else:
        td.line([(4, 15), (26, 5)], fill=rgba("grass_lit"), width=5)
        td.line([(10, 2), (11, 10)], fill=rgba("water_foam"), width=2)
    paste_outlined(cell, tube, 16, 23)


def draw_lotus_toro(cell: Image.Image, wet: bool) -> None:
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 18, 50, 48, 60, courses=2)
    d.rectangle(box(26, 30, 40, 50), fill=rgba("stone_mid"))
    d.line([(28, 31), (28, 49)], fill=rgba("stone_lit"))
    # Recessed firebox with warm candle
    d.rectangle(box(25, 20, 41, 30), fill=rgba("ink_indigo"))
    d.rectangle(box(29, 22, 37, 28), fill=rgba("gold_amber"))
    d.rectangle(box(31, 23, 35, 27), fill=rgba("gold_glow"))
    # Swept-eave pagoda stone roof + hoju finial
    d.polygon([(14, 21), (33, 10), (52, 21)], fill=rgba("stone_mid"))
    d.line([(16, 20), (33, 11)], fill=rgba("stone_lit"))
    d.ellipse(box(30, 5, 36, 11), fill=rgba("stone_lit"))
    draw_scalloped_moss(d, 18, 20, 28)
    # Separately outlined split-bamboo flume
    flume = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
    fd = ImageDraw.Draw(flume)
    fd.line([(20, 6), (4, 14)], fill=rgba("grass_lit"), width=4)
    if wet:
        fd.line([(4, 14), (2, 23)], fill=rgba("water_bright"), width=3)
        fd.line([(5, 14), (3, 22)], fill=rgba("water_foam"), width=1)
    paste_outlined(cell, flume, 8, 29)


def draw_glasshouse_bell(cell: Image.Image, open_state: bool) -> None:
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 14, 48, 50, 60, courses=2)
    # Multi-layered glowing conservatory glass bell
    dy = 12 if open_state else 16
    d.pieslice(box(18, dy, 46, dy + 24), 180, 360, fill=rgba("water_deep"))
    d.rectangle(box(18, dy + 12, 46, 48), fill=rgba("sky_mauve"))
    d.ellipse(box(23, dy + 14, 41, 46), fill=rgba("gold_glow" if open_state else "gold_amber"))
    d.ellipse(box(26, dy + 18, 38, 44), fill=rgba("sky_cream"))
    # Wrought-iron arch ribs & mullions
    d.arc(box(18, dy, 46, dy + 24), 180, 360, fill=rgba("ink_indigo"), width=2)
    d.rectangle(box(18, dy + 12, 46, 48), outline=rgba("ink_indigo"), width=2)
    d.line([(32, dy + 1), (32, 48)], fill=rgba("ink_indigo"), width=2)
    d.line([(18, dy + 22), (46, dy + 22)], fill=rgba("ink_indigo"), width=2)
    d.ellipse(box(30, dy - 4, 34, dy), fill=rgba("gold_glow"))
    # Separately outlined spoked brass valve wheel
    valve = Image.new("RGBA", (14, 14), (0, 0, 0, 0))
    vd = ImageDraw.Draw(valve)
    vd.ellipse(box(1, 1, 12, 12), outline=rgba("poppy_red"), width=2)
    vd.ellipse(box(5, 5, 8, 8), fill=rgba("gold_glow"))
    paste_outlined(cell, valve, 7, 35)


def draw_ruin_pillar(cell: Image.Image, is_lever: bool) -> None:
    d = ImageDraw.Draw(cell)
    if is_lever:
        draw_cobble_base(d, 18, 44, 46, 60, courses=2)
        d.rectangle(box(22, 32, 42, 44), fill=rgba("stone_mid"))
        gear = Image.new("RGBA", (18, 18), (0, 0, 0, 0))
        gd = ImageDraw.Draw(gear)
        gd.ellipse(box(2, 2, 15, 15), fill=rgba("gold_amber"))
        gd.ellipse(box(5, 5, 12, 12), fill=rgba("gold_glow"))
        paste_outlined(cell, gear, 23, 18)
        return
    # 5-course ashlar temple ruin column + recessed sun medallion + hanging moss vines
    draw_cobble_base(d, 14, 10, 50, 60, courses=5)
    d.pieslice(box(24, 24, 40, 40), 180, 360, fill=rgba("ink_deep"))
    d.rectangle(box(24, 32, 40, 46), fill=rgba("ink_deep"))
    d.ellipse(box(27, 30, 37, 40), fill=rgba("gold_amber"))
    d.ellipse(box(29, 32, 35, 38), fill=rgba("gold_glow"))
    # Side iron chain rings
    d.ellipse(box(10, 30, 15, 36), outline=rgba("stone_lit"), width=2)
    d.ellipse(box(49, 30, 54, 36), outline=rgba("stone_lit"), width=2)
    # Lush overhanging moss cap + 4 dangling vines
    d.rectangle(box(12, 5, 52, 13), fill=rgba("mid_pine"))
    draw_scalloped_moss(d, 12, 7, 52)
    for vx, vlen in [(18, 10), (26, 7), (38, 12), (46, 8)]:
        d.line([(vx, 12), (vx, 12 + vlen)], fill=rgba("grass_lit"), width=2)


def draw_pier_props(cell: Image.Image, is_hibachi: bool) -> None:
    d = ImageDraw.Draw(cell)
    if is_hibachi:
        # Stone hearth pad + 3 claw legs + riveted iron fire-bowl + logs + coals
        d.rectangle(box(14, 55, 50, 60), fill=rgba("stone_shadow"))
        d.rectangle(box(16, 40, 48, 52), fill=rgba("ink_indigo"))
        d.rectangle(box(18, 42, 46, 50), fill=rgba("stone_shadow"))
        d.line([(20, 52), (16, 58)], fill=rgba("ink_indigo"), width=3)
        d.line([(32, 52), (32, 58)], fill=rgba("ink_indigo"), width=3)
        d.line([(44, 52), (48, 58)], fill=rgba("ink_indigo"), width=3)
        d.ellipse(box(19, 35, 45, 43), fill=rgba("poppy_red"))
        d.ellipse(box(23, 36, 41, 41), fill=rgba("gold_amber"))
        d.ellipse(box(27, 37, 37, 40), fill=rgba("gold_glow"))
        return
    # Ornate double-bracket cedar & brass harbour clock-lantern post
    d.rectangle(box(22, 52, 42, 60), fill=rgba("stone_shadow"))
    d.rectangle(box(29, 24, 35, 54), fill=rgba("wood_dark"))
    d.line([(32, 25), (32, 53)], fill=rgba("wood_mid"))
    # Pitched shingle clock hood + brass spire
    draw_shingle_roof(d, 18, 6, 46, 16, "wood_dark", "poppy_coral")
    d.line([(32, 2), (32, 6)], fill=rgba("gold_glow"), width=2)
    # 19x19 brass bezel & cream dial centered at (32, 22)
    d.ellipse(box(22, 12, 42, 32), fill=rgba("gold_amber"))
    d.ellipse(box(24, 14, 40, 30), fill=rgba("cream_paper"))
    for tx, ty in [(32, 15), (32, 29), (25, 22), (39, 22)]:
        d.point((tx, ty), fill=rgba("ink_earth"))
    # Scrolled iron side arm + hanging glowing paper lantern
    d.line([(35, 34), (47, 34)], fill=rgba("ink_indigo"), width=2)
    d.line([(46, 34), (46, 38)], fill=rgba("ink_deep"))
    d.ellipse(box(42, 38, 50, 47), fill=rgba("gold_amber"))
    d.ellipse(box(44, 40, 48, 45), fill=rgba("gold_glow"))
    d.line([(46, 47), (46, 51)], fill=rgba("poppy_red"))


def main() -> None:
    sheet = Image.new("RGBA", (CELL_W * 8, CELL_H * 2), (0, 0, 0, 0))
    for row in range(2):
        for col in range(8):
            cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
            if col == 0:
                draw_sluice(cell, row == 1)
            elif col == 1:
                draw_windmill_vane(cell, row)
            elif col == 2:
                draw_cider_press(cell, row == 1)
            elif col == 3:
                draw_tsukubai(cell, row == 1)
            elif col == 4:
                draw_lotus_toro(cell, row == 1)
            elif col == 5:
                draw_glasshouse_bell(cell, row == 1)
            elif col == 6:
                draw_ruin_pillar(cell, row == 1)
            else:
                draw_pier_props(cell, row == 1)
            sheet.paste(add_outline(cell), (col * CELL_W, row * CELL_H))
    sheet.save(OUT_PATH)
    preview = Image.new("RGBA", (sheet.width * 4, sheet.height * 4), rgba("ink_plum"))
    preview.alpha_composite(sheet.resize((sheet.width * 4, sheet.height * 4), Image.Resampling.NEAREST))
    preview.save(PREVIEW_PATH)
    print(f"SAVED: {OUT_PATH} ({sheet.size[0]}x{sheet.size[1]})")


if __name__ == "__main__":
    main()
