"""Build Valley-Native 16-Bit Pixel-Art Biome Props Sheet (512x128, 8x2 of 64x64 cells).

Matches wishing_well.png (40x48) & world_props.png (32x32) 1:1 pixel grammar:
  - Locked 48-color data/palette.json + 1px #1b1224 (ink_deep) outline
  - Compact 18x28 to 30x44 footprints so props never tower over Poppy or clip neighbors
  - Clean 2-course beveled stone blocks, single rectangular moss patches, crisp pixel-stepped
    blades/tubes, and warm brass/wood hardware (zero loud red bullseye wheels or target discs).
  - Bottom-grounded at y = 60 inside each 64x64 cell.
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


def draw_cobble_base(d: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, courses: int = 2) -> None:
    d.rectangle(box(x0, y0, x1, y1), fill=rgba("stone_shadow"))
    h = max(3, (y1 - y0) // courses)
    for row in range(courses):
        ry = y0 + row * h
        off = (row % 2) * 3
        for bx in range(x0 + 1 + off, x1 - 3, 8):
            bx1 = min(x1 - 1, bx + 6)
            d.rectangle(box(bx, ry + 1, bx1, min(y1 - 1, ry + h - 1)), fill=rgba("stone_mid"))
            d.line([(bx, ry + 1), (bx1, ry + 1)], fill=rgba("stone_lit"))


def draw_moss_patch(d: ImageDraw.ImageDraw, x0: int, y0: int, w: int = 6, h: int = 3) -> None:
    d.rectangle(box(x0, y0, x0 + w, y0 + h), fill=rgba("mid_pine"))
    d.line([(x0, y0), (x0 + w - 1, y0)], fill=rgba("grass_lit"))


def draw_sluice(cell: Image.Image, open_state: bool) -> None:
    """Col 0: 28x34 compact stone-and-timber brook headgate (x=18..46, y=26..60)."""
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 18, 44, 46, 60, courses=2)
    # Arched water culvert opening
    d.pieslice(box(25, 45, 39, 59), 180, 360, fill=rgba("ink_deep"))
    d.rectangle(box(25, 52, 39, 60), fill=rgba("water_deep"))
    d.line([(26, 56), (38, 56)], fill=rgba("water_bright"))
    d.line([(28, 58), (36, 58)], fill=rgba("water_foam"))
    # Twin cedar posts + crossbeam
    for px in (20, 41):
        d.rectangle(box(px, 28, px + 3, 45), fill=rgba("wood_dark"))
        d.line([(px + 1, 29), (px + 1, 44)], fill=rgba("wood_mid"))
    d.rectangle(box(17, 26, 47, 29), fill=rgba("wood_mid"))
    d.line([(17, 26), (47, 26)], fill=rgba("soil_lit"))
    # Slatted oak floodgate
    gy = 31 if open_state else 38
    d.rectangle(box(24, gy, 40, gy + 11), fill=rgba("wood_mid"))
    for sx in (28, 32, 36):
        d.line([(sx, gy), (sx, gy + 11)], fill=rgba("wood_dark"))
    d.rectangle(box(24, gy + 5, 40, gy + 6), fill=rgba("ink_indigo"))
    # Compact 5x5 brass side crank on right post
    d.rectangle(box(42, 32, 46, 36), fill=rgba("gold_amber"))
    d.point((44, 34), fill=rgba("gold_glow"))
    draw_moss_patch(d, 18, 43, 6, 3)


def draw_windmill_vane(cell: Image.Image, frame: int) -> None:
    """Col 1: 26x40 miniature windmill vane post (x=19..45, y=20..60)."""
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 20, 50, 44, 60, courses=2)
    draw_moss_patch(d, 20, 49, 5, 3)
    # Tapered cream plaster & dark timber body
    d.polygon([(25, 50), (27, 30), (37, 30), (39, 50)], fill=rgba("cream_paper"))
    d.line([(26, 49), (38, 49)], fill=rgba("wood_dark"))
    d.line([(27, 31), (37, 48)], fill=rgba("wood_dark"))
    d.line([(37, 31), (27, 48)], fill=rgba("wood_dark"))
    # Small 6x6 dark gear window + 2 brass gear pixels
    d.rectangle(box(29, 38, 35, 44), fill=rgba("ink_deep"))
    d.point((31, 40), fill=rgba("gold_amber"))
    d.point((33, 42), fill=rgba("gold_glow"))
    # Terracotta dome cap
    d.pieslice(box(24, 23, 40, 35), 180, 360, fill=rgba("poppy_red"))
    d.pieslice(box(26, 25, 38, 33), 180, 360, fill=rgba("poppy_coral"))
    d.rectangle(box(24, 29, 40, 30), fill=rgba("wood_dark"))
    # Crisp pixel-stepped 4-blade wooden rotor (arm radius 11px)
    rotor = Image.new("RGBA", (27, 27), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rotor)
    cx, cy = 13, 13
    if frame == 0:
        # Cardinal + arms
        rd.line([(cx, cy - 11), (cx, cy + 11)], fill=rgba("wood_dark"))
        rd.line([(cx - 11, cy), (cx + 11, cy)], fill=rgba("wood_dark"))
        rd.rectangle(box(cx + 1, cy - 10, cx + 3, cy - 4), fill=rgba("cream_paper"))
        rd.rectangle(box(cx - 3, cy + 4, cx - 1, cy + 10), fill=rgba("cream_paper"))
        rd.rectangle(box(cx + 4, cy + 1, cx + 10, cy + 3), fill=rgba("cream_paper"))
        rd.rectangle(box(cx - 10, cy - 3, cx - 4, cy - 1), fill=rgba("cream_paper"))
    else:
        # Crisp 45-deg stepped X arms
        rd.line([(cx - 8, cy - 8), (cx + 8, cy + 8)], fill=rgba("wood_dark"))
        rd.line([(cx - 8, cy + 8), (cx + 8, cy - 8)], fill=rgba("wood_dark"))
        for d_off in range(3, 8):
            rd.point((cx + d_off + 1, cy - d_off), fill=rgba("cream_paper"))
            rd.point((cx + d_off + 2, cy - d_off), fill=rgba("cream_paper"))
            rd.point((cx - d_off - 1, cy + d_off), fill=rgba("cream_paper"))
            rd.point((cx - d_off - 2, cy + d_off), fill=rgba("cream_paper"))
            rd.point((cx + d_off, cy + d_off + 1), fill=rgba("cream_paper"))
            rd.point((cx + d_off, cy + d_off + 2), fill=rgba("cream_paper"))
            rd.point((cx - d_off, cy - d_off - 1), fill=rgba("cream_paper"))
            rd.point((cx - d_off, cy - d_off - 2), fill=rgba("cream_paper"))
    rd.rectangle(box(cx - 1, cy - 1, cx + 1, cy + 1), fill=rgba("gold_amber"))
    paste_outlined(cell, rotor, 19, 12)


def draw_cider_press(cell: Image.Image, pressed: bool) -> None:
    """Col 2: 30x34 open-beam cedar & oak-stave cider press + stoneware crock (x=17..49, y=26..60)."""
    d = ImageDraw.Draw(cell)
    # Stone foot pads
    d.rectangle(box(17, 56, 22, 60), fill=rgba("stone_shadow"))
    d.rectangle(box(36, 56, 41, 60), fill=rgba("stone_shadow"))
    # Cedar uprights + heavy crossbeam
    for px in (18, 37):
        d.rectangle(box(px, 28, px + 3, 57), fill=rgba("wood_dark"))
        d.line([(px + 1, 29), (px + 1, 56)], fill=rgba("wood_mid"))
    d.rectangle(box(16, 28, 42, 32), fill=rgba("wood_mid"))
    d.line([(16, 28), (42, 28)], fill=rgba("soil_lit"))
    # Vertical-stave oak barrel
    d.rectangle(box(22, 41, 36, 56), fill=rgba("wood_dark"))
    d.rectangle(box(25, 41, 33, 56), fill=rgba("wood_mid"))
    for hy in (44, 52):
        d.rectangle(box(22, hy, 36, hy + 1), fill=rgba("ink_indigo"))
        d.point((24, hy), fill=rgba("stone_lit"))
        d.point((34, hy), fill=rgba("stone_lit"))
    # 3 crisp apples
    for ax, col in [(24, "poppy_red"), (29, "gold_glow"), (34, "poppy_coral")]:
        d.rectangle(box(ax - 1, 38, ax + 1, 40), fill=rgba(col))
    # Brass acme screw + T-bar
    sy = 33 if pressed else 26
    d.rectangle(box(28, 25, 30, sy + 3), fill=rgba("gold_amber"))
    d.rectangle(box(24, 24, 34, 25), fill=rgba("gold_glow"))
    d.rectangle(box(23, sy + 2, 35, sy + 4), fill=rgba("wood_dark"))
    # Petite 9x13 glazed stoneware cider crock
    crock = Image.new("RGBA", (11, 15), (0, 0, 0, 0))
    cd = ImageDraw.Draw(crock)
    cd.rectangle(box(3, 1, 7, 3), fill=rgba("wood_mid"))
    cd.rectangle(box(1, 4, 9, 9), fill=rgba("cream_paper"))
    cd.rectangle(box(1, 9, 9, 13), fill=rgba("wood_mid"))
    if pressed:
        cd.rectangle(box(2, 5, 8, 8), fill=rgba("gold_amber"))
        cd.point((4, 6), fill=rgba("gold_glow"))
    paste_outlined(cell, crock, 40, 46)
    if pressed:
        d.line([(36, 53), (41, 53)], fill=rgba("gold_glow"))


def draw_tsukubai(cell: Image.Image, tipped: bool) -> None:
    """Col 3: 28x28 mossy stone water basin + bamboo shishi-odoshi (x=18..46, y=32..60)."""
    d = ImageDraw.Draw(cell)
    d.ellipse(box(19, 48, 45, 60), fill=rgba("stone_shadow"))
    d.ellipse(box(21, 49, 43, 58), fill=rgba("stone_mid"))
    d.ellipse(box(24, 51, 40, 56), fill=rgba("water_deep"))
    d.line([(26, 53), (36, 53)], fill=rgba("water_bright"))
    d.point((29, 52), fill=rgba("water_foam"))
    draw_moss_patch(d, 19, 48, 5, 3)
    # Bamboo feed standpipe with node joints
    d.rectangle(box(20, 33, 24, 49), fill=rgba("mid_pine"))
    d.rectangle(box(20, 33, 26, 35), fill=rgba("grass_lit"))
    d.line([(20, 40), (24, 40)], fill=rgba("grass_deep"))
    d.rectangle(box(31, 40, 33, 50), fill=rgba("wood_dark"))
    # Clean pixel-stepped bamboo rocker tube
    tube = Image.new("RGBA", (22, 16), (0, 0, 0, 0))
    td = ImageDraw.Draw(tube)
    if tipped:
        td.line([(2, 4), (17, 11)], fill=rgba("grass_lit"), width=3)
        td.line([(17, 11), (18, 15)], fill=rgba("water_foam"))
    else:
        td.line([(2, 11), (17, 4)], fill=rgba("grass_lit"), width=3)
        td.line([(6, 1), (6, 6)], fill=rgba("water_foam"))
    paste_outlined(cell, tube, 23, 34)


def draw_lotus_toro(cell: Image.Image, wet: bool) -> None:
    """Col 4: 24x40 toro-stone lantern + split bamboo rain spout (x=14..44, y=20..60)."""
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 22, 53, 42, 60, courses=1)
    d.line([(22, 53), (42, 53)], fill=rgba("ink_deep"))
    # Shaft
    d.rectangle(box(27, 38, 37, 52), fill=rgba("stone_mid"))
    d.line([(28, 39), (28, 51)], fill=rgba("stone_lit"))
    d.line([(27, 38), (37, 38)], fill=rgba("ink_deep"))
    # Firebox
    d.rectangle(box(25, 29, 39, 37), fill=rgba("ink_indigo"))
    d.rectangle(box(29, 31, 35, 36), fill=rgba("gold_amber"))
    d.rectangle(box(31, 32, 33, 35), fill=rgba("gold_glow"))
    # Swept pagoda stone cap + finial
    d.polygon([(20, 29), (32, 22), (44, 29)], fill=rgba("stone_mid"))
    d.line([(22, 28), (32, 23)], fill=rgba("stone_lit"))
    d.rectangle(box(30, 19, 34, 22), fill=rgba("stone_lit"))
    draw_moss_patch(d, 23, 27, 4, 2)
    # Split-bamboo rain spout
    flume = Image.new("RGBA", (15, 18), (0, 0, 0, 0))
    fd = ImageDraw.Draw(flume)
    fd.line([(12, 3), (3, 9)], fill=rgba("grass_lit"), width=3)
    if wet:
        fd.line([(3, 9), (2, 16)], fill=rgba("water_bright"), width=2)
        fd.point((2, 13), fill=rgba("water_foam"))
    paste_outlined(cell, flume, 14, 37)


def draw_glasshouse_bell(cell: Image.Image, open_state: bool) -> None:
    """Col 5: 22x34 wrought-iron conservatory cloche with pixel fireflies (x=21..43, y=26..60)."""
    d = ImageDraw.Draw(cell)
    draw_cobble_base(d, 21, 50, 43, 60, courses=2)
    dy = 26 if open_state else 29
    # Soft glass body matching firefly_jar
    d.pieslice(box(23, dy, 41, dy + 14), 180, 360, fill=rgba("water_deep"))
    d.rectangle(box(23, dy + 7, 41, 50), fill=rgba("water_deep"))
    d.rectangle(box(25, dy + 8, 39, 49), fill=rgba("water_bright") if open_state else rgba("sky_mauve"))
    # Crisp wrought-iron arch & mullions
    d.arc(box(23, dy, 41, dy + 14), 180, 360, fill=rgba("ink_indigo"))
    d.rectangle(box(23, dy + 7, 41, 50), outline=rgba("ink_indigo"))
    d.line([(32, dy + 1), (32, 50)], fill=rgba("ink_indigo"))
    d.line([(23, dy + 14), (41, dy + 14)], fill=rgba("ink_indigo"))
    # 5 crisp pixel fireflies inside
    for fx, fy, col in [(27, dy + 9, "gold_glow"), (36, dy + 11, "sky_cream"), (29, dy + 17, "gold_glow"), (35, dy + 19, "gold_amber"), (28, dy + 20, "sky_cream")]:
        d.point((fx, fy), fill=rgba(col))
    d.rectangle(box(31, dy - 2, 33, dy), fill=rgba("gold_amber"))
    # Tiny brass side latch
    d.rectangle(box(41, 45, 43, 49), fill=rgba("gold_amber"))


def draw_ruin_pillar(cell: Image.Image, is_lever: bool) -> None:
    """Col 6: Row 0 = 22x46 Moat Stepping Pillar (x=21..43, y=14..60); Row 1 = 18x28 Ruin Echo Lever (x=23..41, y=32..60)."""
    d = ImageDraw.Draw(cell)
    if is_lever:
        # Hexagonal dark-slate stone pedestal + angled brass-tipped lever
        d.rectangle(box(23, 44, 41, 60), fill=rgba("ink_indigo"))
        d.rectangle(box(25, 45, 39, 58), fill=rgba("stone_shadow"))
        d.line([(25, 45), (39, 45)], fill=rgba("stone_mid"))
        lever = Image.new("RGBA", (14, 16), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lever)
        ld.line([(3, 13), (10, 4)], fill=rgba("wood_mid"), width=2)
        ld.rectangle(box(9, 2, 12, 5), fill=rgba("gold_glow"))
        paste_outlined(cell, lever, 27, 30)
        return
    # 4-course dark-slate ruin stone column
    d.rectangle(box(21, 18, 43, 60), fill=rgba("ink_indigo"))
    for ry in (19, 29, 39, 49):
        d.rectangle(box(22, ry, 42, ry + 8), fill=rgba("stone_shadow"))
        d.line([(22, ry), (42, ry)], fill=rgba("stone_mid"))
    # Subtle 2x10 recessed amber rune slot
    d.rectangle(box(30, 27, 34, 39), fill=rgba("ink_deep"))
    d.rectangle(box(31, 28, 33, 38), fill=rgba("gold_amber"))
    d.line([(32, 30), (32, 36)], fill=rgba("gold_glow"))
    # Flat walkable mossy cap
    d.rectangle(box(20, 14, 44, 18), fill=rgba("mid_pine"))
    d.line([(20, 14), (44, 14)], fill=rgba("grass_lit"))
    d.line([(25, 18), (25, 21)], fill=rgba("grass_lit"))
    d.line([(38, 18), (38, 20)], fill=rgba("grass_lit"))


def draw_pier_props(cell: Image.Image, is_hibachi: bool) -> None:
    """Col 7: Row 0 = 20x44 Pier Harbour Clock Post (x=22..42, y=16..60); Row 1 = 20x18 Pier Hibachi (x=22..42, y=42..60)."""
    d = ImageDraw.Draw(cell)
    if is_hibachi:
        d.rectangle(box(23, 46, 41, 54), fill=rgba("ink_indigo"))
        d.rectangle(box(25, 48, 39, 52), fill=rgba("stone_shadow"))
        d.line([(26, 54), (24, 59)], fill=rgba("ink_indigo"), width=2)
        d.line([(32, 54), (32, 59)], fill=rgba("ink_indigo"), width=2)
        d.line([(38, 54), (40, 59)], fill=rgba("ink_indigo"), width=2)
        d.ellipse(box(25, 43, 39, 47), fill=rgba("poppy_red"))
        d.ellipse(box(28, 44, 36, 46), fill=rgba("gold_amber"))
        d.line([(30, 45), (34, 45)], fill=rgba("gold_glow"))
        return
    # Slim cedar post + stone base
    d.rectangle(box(25, 54, 39, 60), fill=rgba("stone_shadow"))
    d.line([(25, 54), (39, 54)], fill=rgba("stone_mid"))
    d.rectangle(box(30, 33, 34, 54), fill=rgba("wood_dark"))
    d.line([(31, 34), (31, 53)], fill=rgba("wood_mid"))
    # Compact 15x15 brass-rimmed cream clock dial centered at (32, 26)
    d.ellipse(box(25, 19, 39, 33), fill=rgba("gold_amber"))
    d.ellipse(box(26, 20, 38, 32), fill=rgba("cream_paper"))
    for tx, ty in [(32, 21), (32, 31), (27, 26), (37, 26)]:
        d.point((tx, ty), fill=rgba("ink_earth"))
    # Petite terracotta cap
    d.polygon([(23, 19), (32, 14), (41, 19)], fill=rgba("poppy_coral"))
    d.line([(23, 19), (41, 19)], fill=rgba("wood_dark"))
    # Tiny warm hanging side lantern
    d.line([(34, 36), (39, 36)], fill=rgba("ink_indigo"))
    d.rectangle(box(37, 38, 41, 43), fill=rgba("gold_amber"))
    d.rectangle(box(38, 39, 40, 42), fill=rgba("gold_glow"))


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
