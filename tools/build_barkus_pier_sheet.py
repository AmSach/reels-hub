"""Build 8-Frame On-Model Forever Pier Barkus Sheet (512x56, 8 cols of 64x56).

Strictly reuses Her Garden's canonical Barkus wolf-hound palette & rig from
tools/build_festival_animations.py:
  - soil_deep, soil_mid, soil_lit coat + cream_paper chest ruff
  - poppy_red collar with gold_glow studs
  - 1px 4-neighbor #1b1224 (ink_deep) outline

Cols (facing RIGHT natively):
  0: wag_a               (standing happy-pant, tail up-left)
  1: wag_b               (standing happy-pant, tail up-right)
  2: play_bow            (front paws stretched flat, chest low, tail high)
  3: belly_rub_kick      (rolled on back, 4 tan paws kicking up, happy grin)
  4: leap_catch          (upward diagonal leap catching a treat)
  5: gallop_extend       (airborne running bound)
  6: gallop_gather_stick (gathered stride carrying golden pier stick)
  7: curled_snooze       (curled nose-to-tail sleeping beside brazier)
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import build_festival_animations as fest  # noqa: E402

OUT_PATH = fest.OUT_DIR / "barkus_pier_sheet.png"
CELL_W = 64
CELL_H = 56


def draw_barkus_head(d: ImageDraw.ImageDraw, hx: int, hy: int, mouth_open: bool = False, happy_eye: bool = False, ear_up: bool = True, stick: bool = False) -> None:
    d.ellipse(fest.box(hx - 7, hy - 6, hx + 6, hy + 5), fill=fest.rgba("soil_deep"))
    d.ellipse(fest.box(hx - 5, hy - 4, hx + 4, hy + 3), fill=fest.rgba("soil_mid"))
    d.polygon([(hx + 3, hy - 2), (hx + 12, hy + 1), (hx + 11, hy + 4), (hx + 2, hy + 4)], fill=fest.rgba("soil_lit"))
    if mouth_open:
        d.polygon([(hx + 4, hy + 3), (hx + 10, hy + 6), (hx + 5, hy + 6)], fill=fest.rgba("ink_deep"))
        d.point((hx + 7, hy + 5), fill=fest.rgba("poppy_coral"))
    if stick:
        d.line([(hx + 7, hy + 3), (hx + 16, hy + 5)], fill=fest.rgba("gold_glow"), width=2)
    d.ellipse(fest.box(hx + 10, hy + 1, hx + 13, hy + 3), fill=fest.rgba("ink_deep"))
    if ear_up:
        d.polygon([(hx - 6, hy - 4), (hx - 4, hy - 12), (hx, hy - 5)], fill=fest.rgba("wood_dark"))
        d.polygon([(hx - 1, hy - 5), (hx + 2, hy - 11), (hx + 4, hy - 4)], fill=fest.rgba("soil_mid"))
    else:
        d.polygon([(hx - 5, hy - 3), (hx - 11, hy + 4), (hx - 4, hy + 3)], fill=fest.rgba("wood_dark"))
    if happy_eye:
        d.line([(hx + 1, hy - 1), (hx + 3, hy - 2), (hx + 5, hy - 1)], fill=fest.rgba("ink_deep"))
    else:
        d.rectangle(fest.box(hx + 1, hy - 2, hx + 2, hy), fill=fest.rgba("ink_deep"))
        d.point((hx + 2, hy - 2), fill=fest.rgba("cloud_lit"))


def draw_frame(col: int) -> Image.Image:
    if col == 7:
        return fest.draw_barkus_friendly(9)

    dog = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    d = ImageDraw.Draw(dog)

    if col == 3:
        # Belly-rub kick: rolled on back, cream belly up, 4 paws kicking!
        d.ellipse(fest.box(14, 34, 48, 49), fill=fest.rgba("soil_deep"))
        d.ellipse(fest.box(18, 32, 44, 44), fill=fest.rgba("soil_lit"))
        d.ellipse(fest.box(22, 33, 40, 41), fill=fest.rgba("cream_paper"))
        # 4 paws kicking up
        for px, py in [(20, 23), (27, 21), (36, 22), (42, 25)]:
            d.line([(px, 34), (px, py)], fill=fest.rgba("soil_mid"), width=3)
            d.ellipse(fest.box(px - 2, py - 2, px + 2, py + 1), fill=fest.rgba("soil_lit"))
        # Collar & happy head
        d.line([(39, 34), (44, 42)], fill=fest.rgba("poppy_red"), width=3)
        d.point((41, 37), fill=fest.rgba("gold_glow"))
        draw_barkus_head(d, 47, 36, mouth_open=True, happy_eye=True, ear_up=False)
        return fest.add_outline(dog)

    if col == 2:
        # Play-bow: front paws flat, chest low, rump & tail high
        d.line([(16, 28), (10, 19), (8, 12)], fill=fest.rgba("soil_deep"), width=4)
        d.line([(16, 28), (11, 21)], fill=fest.rgba("soil_lit"), width=1)
        d.line([(20, 32), (18, 48)], fill=fest.rgba("ink_earth"), width=4)
        d.ellipse(fest.box(15, 46, 21, 50), fill=fest.rgba("soil_lit"))
        d.polygon([(16, 25), (38, 35), (36, 44), (16, 36)], fill=fest.rgba("soil_deep"))
        d.polygon([(19, 28), (36, 36), (34, 43), (19, 35)], fill=fest.rgba("soil_mid"))
        d.polygon([(33, 35), (43, 38), (42, 46), (33, 44)], fill=fest.rgba("cream_paper"))
        d.line([(36, 43), (48, 48)], fill=fest.rgba("soil_dark"), width=4)
        d.ellipse(fest.box(46, 46, 52, 50), fill=fest.rgba("soil_lit"))
        d.line([(34, 34), (41, 39)], fill=fest.rgba("poppy_red"), width=3)
        d.point((37, 36), fill=fest.rgba("gold_glow"))
        draw_barkus_head(d, 43, 33, mouth_open=True, happy_eye=True, ear_up=True)
        return fest.add_outline(dog)

    if col == 4:
        # Leap catch: upward diagonal athletic leap
        d.line([(15, 34), (8, 38), (5, 42)], fill=fest.rgba("soil_deep"), width=4)
        d.line([(18, 35), (10, 44)], fill=fest.rgba("soil_dark"), width=4)
        d.ellipse(fest.box(7, 42, 13, 46), fill=fest.rgba("soil_lit"))
        d.polygon([(15, 29), (38, 20), (41, 31), (18, 38)], fill=fest.rgba("soil_deep"))
        d.polygon([(18, 30), (36, 23), (38, 31), (20, 36)], fill=fest.rgba("soil_mid"))
        d.polygon([(33, 21), (42, 22), (40, 31), (32, 30)], fill=fest.rgba("cream_paper"))
        d.line([(38, 27), (47, 22)], fill=fest.rgba("soil_dark"), width=4)
        d.ellipse(fest.box(45, 20, 50, 24), fill=fest.rgba("soil_lit"))
        d.line([(34, 21), (41, 27)], fill=fest.rgba("poppy_red"), width=3)
        d.point((37, 24), fill=fest.rgba("gold_glow"))
        draw_barkus_head(d, 43, 17, mouth_open=True, happy_eye=False, ear_up=True)
        return fest.add_outline(dog)

    if col in (5, 6):
        # Running bound (col 5 extended, col 6 gathered with stick)
        ext = col == 5
        tail_pts = [(15, 32), (8, 30), (4, 28)] if ext else [(16, 33), (10, 27), (8, 22)]
        d.line(tail_pts, fill=fest.rgba("soil_deep"), width=4)
        d.ellipse(fest.box(16, 29, 41, 41), fill=fest.rgba("soil_deep"))
        d.ellipse(fest.box(19, 31, 39, 39), fill=fest.rgba("soil_mid"))
        d.polygon([(32, 28), (42, 31), (41, 40), (32, 40)], fill=fest.rgba("cream_paper"))
        if ext:
            d.line([(18, 37), (10, 44)], fill=fest.rgba("soil_dark"), width=4)
            d.line([(38, 36), (48, 42)], fill=fest.rgba("soil_dark"), width=4)
        else:
            d.line([(21, 37), (26, 46)], fill=fest.rgba("soil_dark"), width=4)
            d.line([(36, 37), (32, 46)], fill=fest.rgba("soil_dark"), width=4)
        d.line([(33, 28), (41, 32)], fill=fest.rgba("poppy_red"), width=3)
        d.point((37, 30), fill=fest.rgba("gold_glow"))
        draw_barkus_head(d, 42, 24, mouth_open=not ext, happy_eye=False, ear_up=True, stick=(col == 6))
        return fest.add_outline(dog)

    # Cols 0 & 1: Standing happy wag
    return fest.draw_barkus_friendly(8 if col == 0 else 7)


def main() -> None:
    sheet = Image.new("RGBA", (CELL_W * 8, CELL_H), (0, 0, 0, 0))
    for col in range(8):
        sheet.paste(draw_frame(col), (col * CELL_W, 0))
    sheet.save(OUT_PATH)
    print(f"SAVED: {OUT_PATH} ({sheet.size[0]}x{sheet.size[1]})")


if __name__ == "__main__":
    main()
