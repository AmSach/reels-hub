"""
Builds natural village depth assets for Poppy's Garden (480x270 16-bit Hi-Bit):
  1) village_houses_ext.png (256x128, 2 cells of 128x128) - breaks up 3-house repetition!
     Cell 0: Narrow tall 3-story timber-gable Clock/Lantern Apothecary (breaks roofline cleanly!)
     Cell 1: Cozy sage-green Bookshop & Greenhouse Bay Window cottage w/ hanging sign
  2) village_backrow.png (512x112, 4 cells of 128x112) - atmospheric background depth between houses!
     Cell 0: Receding narrow cobblestone stair-alley climbing uphill w/ fairy lanterns, handrails & glowing arch
     Cell 1: Muted terracotta hillside cottage on stone retaining terrace w/ dormer, mullions & chimney
     Cell 2: Muted slate-blue gable 2-story hillside house w/ balcony, mullions & stone slope wall
     Cell 3: Mossy garden side-lane w/ wooden fence, glowing stone lantern, trailing vines & distant pines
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


def draw_lit_win(
    d: ImageDraw.ImageDraw,
    x: int,
    y: int,
    w: int,
    h: int,
    frame: str = "wood_dark",
    glass_a: str = "gold_amber",
    glass_b: str = "gold_glow",
) -> None:
    d.rectangle([x - 1, y - 1, x + w, y + h], fill=rgba(frame))
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgba(glass_a))
    d.rectangle([x + 1, y + 1, x + w - 2, y + h - 2], fill=rgba(glass_b))
    d.line([x + w // 2, y, x + w // 2, y + h - 1], fill=rgba(frame))
    d.line([x, y + h // 2, x + w - 1, y + h // 2], fill=rgba(frame))


def draw_muted_win(d: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, alpha: int = 205) -> None:
    """Soft distant lit mullion window without harsh black ink so it recedes behind foreground buildings."""
    d.rectangle([x - 1, y - 1, x + w, y + h], fill=(64, 52, 74, alpha))
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=(224, 174, 108, alpha))
    d.rectangle([x + 1, y + 1, x + w - 2, y + h - 2], fill=(248, 214, 146, alpha))
    d.line([x + w // 2, y, x + w // 2, y + h - 1], fill=(82, 64, 86, alpha))
    d.line([x, y + h // 2, x + w - 1, y + h // 2], fill=(82, 64, 86, alpha))


def build_tall_apothecary() -> Image.Image:
    """Narrower tall 3-story steep-slate tower house (creates striking vertical skyline rhythm)."""
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Stone plinth + tall narrow cream/ochre plaster tower body (x=30..98).
    d.rectangle([30, 42, 98, 125], fill=rgba("cream_paper"))
    d.rectangle([30, 42, 40, 125], fill=rgba("sky_peach"))
    d.rectangle([28, 108, 100, 125], fill=rgba("stone_shadow"))
    for bx in range(30, 96, 12):
        d.rectangle([bx, 110, bx + 9, 117], fill=rgba("stone_mid"))
        d.line([bx, 110, bx + 8, 110], fill=rgba("stone_lit"))
    # Exposed dark walnut structural beams.
    for tx in (30, 63, 95):
        d.rectangle([tx, 42, tx + 3, 110], fill=rgba("wood_dark"))
    for ty in (66, 90):
        d.rectangle([28, ty, 100, ty + 3], fill=rgba("wood_dark"))
    # Steep peaked slate gable roof + brass finial + crisp blue edge highlights.
    d.polygon([(18, 46), (64, 6), (110, 46)], fill=rgba("water_deep"))
    d.polygon([(24, 44), (64, 10), (104, 44)], fill=rgba("sky_indigo"))
    for ry in range(18, 45, 6):
        span = int((ry - 10) * 1.1)
        d.line([64 - span, ry, 64 + span, ry], fill=rgba("water_mid"))
    d.line([(20, 45), (64, 8)], fill=rgba("water_bright"))
    d.rectangle([62, 2, 66, 9], fill=rgba("gold_glow"))
    # Round warm attic brass clock window with soft ivory dial face.
    d.ellipse([54, 22, 74, 42], fill=rgba("wood_dark"))
    d.ellipse([56, 24, 72, 40], fill=rgba("gold_amber"))
    d.ellipse([58, 26, 70, 38], fill=rgba("cream_paper"))
    d.line([64, 32, 64, 27], fill=rgba("ink_deep"))
    d.line([64, 32, 68, 34], fill=rgba("ink_deep"))
    # Second floor narrow wooden balcony railing + glowing French windows.
    draw_lit_win(d, 40, 47, 16, 18)
    draw_lit_win(d, 72, 47, 16, 18)
    d.rectangle([26, 62, 102, 65], fill=rgba("wood_mid"))
    for rx in range(28, 102, 6):
        d.line([rx, 57, rx, 62], fill=rgba("wood_dark"))
    d.line([26, 57, 102, 57], fill=rgba("wood_dark"))
    # Mid floor hanging herb baskets & warm lantern.
    draw_lit_win(d, 40, 72, 18, 14)
    draw_lit_win(d, 70, 72, 18, 14)
    d.rectangle([38, 86, 60, 89], fill=rgba("grass_shadow"))
    for fx in (40, 45, 50, 55):
        d.point((fx, 85), fill=rgba("sakura_lit" if fx % 2 == 0 else "gold_glow"))
    # Arched timber doorway + stone stoop + bracketed brass wall lantern.
    d.rectangle([50, 122, 78, 125], fill=rgba("stone_lit"))
    d.rectangle([54, 96, 74, 123], fill=rgba("wood_dark"))
    d.rectangle([56, 98, 72, 123], fill=rgba("wood_mid"))
    d.point((69, 111), fill=rgba("gold_glow"))
    d.line([(47, 94), (54, 94)], fill=rgba("ink_deep"))
    d.line([(47, 94), (47, 99)], fill=rgba("ink_deep"))
    d.ellipse([44, 98, 50, 106], fill=rgba("poppy_coral"))
    d.ellipse([45, 100, 49, 104], fill=rgba("gold_glow"))
    return add_outline(im, "ink_deep")


def build_sage_bookshop() -> Image.Image:
    """Cozy wide-eave sage-plaster Bookshop & Arched Display Window storefront."""
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Soft mossy-sage plaster walls (fresh hue contrasting red/gold/blue cottages).
    d.rectangle([18, 60, 110, 125], fill=rgba("grass_mid"))
    d.rectangle([20, 62, 108, 125], fill=(116, 142, 124, 255))
    d.rectangle([18, 112, 110, 125], fill=rgba("stone_shadow"))
    # Warm stone brick chimney on right.
    d.rectangle([92, 24, 104, 62], fill=rgba("stone_mid"))
    d.rectangle([90, 22, 106, 26], fill=rgba("stone_lit"))
    # Low cozy cedar shingled roof w/ overhang eaves & warm highlight ticks.
    d.polygon([(8, 64), (28, 42), (100, 42), (120, 64)], fill=rgba("wood_dark"))
    d.polygon([(14, 62), (30, 44), (98, 44), (114, 62)], fill=rgba("wood_mid"))
    d.rectangle([28, 40, 100, 44], fill=rgba("wood_dark"))
    for ry in range(48, 63, 5):
        d.line([24, ry, 104, ry], fill=rgba("ink_earth"))
        for rx in range(28, 102, 12):
            d.point((rx + (ry % 5), ry + 1), fill=rgba("soil_lit"))
    # Horizontal timber belt rail above stone plinth matching cottage linework.
    d.rectangle([18, 109, 110, 112], fill=rgba("wood_dark"))
    d.rectangle([18, 60, 21, 112], fill=rgba("wood_dark"))
    d.rectangle([107, 60, 110, 112], fill=rgba("wood_dark"))
    # Tiny side gable dormer peeking up left.
    d.polygon([(30, 52), (44, 34), (58, 52)], fill=rgba("wood_dark"))
    d.polygon([(34, 52), (44, 38), (54, 52)], fill=rgba("cream_paper"))
    draw_lit_win(d, 39, 43, 10, 9)
    # Cozy brass hanging bookshop sign right beside doorway awning.
    d.line([(68, 68), (76, 68)], fill=rgba("ink_deep"))
    d.rectangle([68, 70, 76, 76], fill=rgba("wood_dark"))
    d.rectangle([69, 71, 75, 75], fill=rgba("gold_amber"))
    d.point((72, 73), fill=rgba("cream_paper"))
    # Big glowing bookshop bay window packed with tiny colorful book silhouettes.
    d.rectangle([26, 80, 66, 112], fill=rgba("wood_dark"))
    d.rectangle([28, 82, 64, 110], fill=rgba("gold_amber"))
    d.rectangle([30, 84, 62, 108], fill=rgba("gold_glow"))
    for bx, bc in ((32, "poppy_red"), (37, "water_deep"), (42, "grass_shadow"), (47, "sakura_mid"), (52, "wood_dark"), (57, "water_mid")):
        d.rectangle([bx, 98, bx + 4, 108], fill=rgba(bc))
    # Striped teal-and-cream shop awning above bay window.
    for ax in range(22, 70, 6):
        d.rectangle([ax, 76, ax + 5, 81], fill=rgba("mid_pine" if (ax // 6) % 2 == 0 else "cream_paper"))
    d.line([22, 81, 70, 81], fill=rgba("ink_deep"))
    # Warm paneled door (x=76..96, center x=86 aligned to Tea & Letter Shop door!).
    d.rectangle([76, 84, 96, 125], fill=rgba("wood_dark"))
    d.rectangle([78, 86, 94, 125], fill=rgba("soil_lit"))
    d.rectangle([82, 91, 90, 99], fill=rgba("gold_glow"))
    d.point((91, 108), fill=rgba("gold_glow"))
    # Small brass hanging lamp right over shop door.
    d.rectangle([83, 76, 89, 81], fill=rgba("gold_amber"))
    d.rectangle([84, 77, 88, 80], fill=rgba("gold_glow"))
    # Hanging ivy & wooden flower pots.
    for iy in range(62, 104, 6):
        d.ellipse([104, iy, 110, iy + 5], fill=rgba("grass_shadow"))
        d.point((106, iy + 1), fill=rgba("grass_lit"))
    for px in (22, 68, 100):
        d.rectangle([px, 118, px + 6, 125], fill=rgba("wood_mid"))
        d.ellipse([px - 1, 113, px + 7, 119], fill=rgba("grass_shadow"))
        d.point((px + 2, 114), fill=rgba("poppy_coral"))
    return add_outline(im, "ink_deep")


def build_alley_steps() -> Image.Image:
    """Rich receding cobblestone stair-alley climbing between side facades toward misty sky & distant pines."""
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Soft distant evergreen treetops peeking over the top of the stone archway!
    for px, py, pw in ((48, 34, 10), (60, 26, 14), (74, 32, 12)):
        d.polygon([(px, py), (px - pw // 2, 50), (px + pw // 2, 50)], fill=(54, 62, 86, 200))
    # Shadowed perspective side plaster walls with timber corner trim & brick courses.
    d.polygon([(0, 112), (0, 30), (42, 46), (42, 112)], fill=(76, 62, 84, 240))
    d.polygon([(128, 112), (128, 28), (86, 46), (86, 112)], fill=(66, 56, 80, 240))
    for wy in range(44, 108, 12):
        d.line([(0, wy), (40, wy + 5)], fill=(62, 50, 72, 175))
        d.line([(128, wy - 2), (88, wy + 4)], fill=(54, 46, 68, 175))
    # Vertical corner beams flanking the alley opening.
    d.rectangle([40, 46, 43, 112], fill=(48, 38, 56, 245))
    d.rectangle([85, 46, 88, 112], fill=(46, 36, 54, 245))
    # Sloped dark shingle eaves overhanging left and right into the alley.
    d.polygon([(0, 24), (45, 42), (45, 49), (0, 34)], fill=(44, 36, 56, 248))
    d.polygon([(128, 22), (83, 42), (83, 49), (128, 32)], fill=(42, 34, 54, 248))
    d.line([(0, 26), (44, 44)], fill=(88, 72, 100, 200))
    d.line([(128, 24), (84, 44)], fill=(84, 70, 96, 200))
    # Receding stone stairway climbing smoothly into lavender-blue distance mist!
    steps = 11
    for i in range(steps):
        t = i / steps
        y = int(112 - i * 5.8)
        half_w = int(26 - i * 1.15)
        shade = (int(66 + t * 28), int(60 + t * 28), int(84 + t * 40), 240)
        edge = (int(104 + t * 28), int(98 + t * 30), int(124 + t * 36), 240)
        d.rectangle([64 - half_w, y - 5, 64 + half_w, y], fill=shade)
        d.line([64 - half_w, y - 5, 64 + half_w, y - 5], fill=edge)
        # Subtle stone slab joints on lower steps.
        if i < 6:
            d.line([64 - (i * 2 % 9), y - 5, 64 - (i * 2 % 9), y - 1], fill=(48, 44, 64, 190))
            d.line([64 + 8 - (i % 4), y - 5, 64 + 8 - (i % 4), y - 1], fill=(48, 44, 64, 190))
    # Delicate dark iron handrails climbing up both sides of the stairs.
    d.line([(40, 100), (52, 56)], fill=(40, 34, 52, 230), width=1)
    d.line([(88, 100), (76, 56)], fill=(40, 34, 52, 230), width=1)
    for post_t in (0.15, 0.48, 0.80):
        px_l = int(40 + post_t * 12)
        px_r = int(88 - post_t * 12)
        py_t = int(100 - post_t * 44)
        d.line([(px_l, py_t), (px_l, py_t + 10)], fill=(40, 34, 52, 220))
        d.line([(px_r, py_t), (px_r, py_t + 10)], fill=(40, 34, 52, 220))
    # Glowing arched stone doorway/shrine gate at top of stairs!
    d.pieslice([51, 36, 77, 60], 180, 360, fill=(48, 42, 66, 240))
    d.rectangle([52, 46, 76, 56], fill=(48, 42, 66, 240))
    d.ellipse([55, 39, 73, 55], fill=(242, 196, 122, 95))
    d.rectangle([58, 44, 70, 56], fill=(246, 210, 140, 215))
    # Side facade warm mullion windows peeking onto the stair-alley.
    draw_muted_win(d, 14, 58, 12, 14, 190)
    draw_muted_win(d, 100, 54, 12, 14, 185)
    # Strung fairy lanterns with warm soft glow halos!
    d.line([(16, 42), (64, 56), (112, 40)], fill=(38, 30, 50, 235), width=1)
    for lx, ly in ((34, 48), (52, 54), (72, 54), (92, 47)):
        d.ellipse([lx - 5, ly - 2, lx + 5, ly + 8], fill=(248, 206, 122, 68))
        d.ellipse([lx - 2, ly, lx + 2, ly + 5], fill=rgba("gold_glow", 238))
    # Small mossy potted ferns lining the base of the stair walls.
    for fx in (34, 90):
        d.rectangle([fx, 104, fx + 5, 111], fill=(74, 56, 60, 235))
        d.ellipse([fx - 2, 98, fx + 7, 106], fill=(56, 82, 72, 220))
    return im


def build_hillside_house(
    roof_rgb: Tuple[int, int, int],
    roof_hi: Tuple[int, int, int],
    wall_rgb: Tuple[int, int, int],
    alt_gable: bool,
) -> Image.Image:
    """Detailed muted atmospheric Ghibli hillside cottage perched on a stone retaining terrace."""
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Stone chimney rising cleanly behind roof + soft wisp hint.
    chim_x = 84 if not alt_gable else 36
    d.rectangle([chim_x, 18, chim_x + 10, 44], fill=(92, 84, 106, 225))
    d.rectangle([chim_x - 2, 16, chim_x + 12, 20], fill=(116, 108, 130, 225))
    # Soft masonry terrace base dropping past bottom edge so house sits solidly on a hill slope!
    d.rectangle([20, 90, 108, 111], fill=(66, 60, 86, 225))
    for bx in range(24, 102, 14):
        d.rectangle([bx, 94, bx + 10, 100], fill=(82, 76, 102, 220))
        d.line([bx, 94, bx + 10, 94], fill=(104, 98, 124, 210))
    # Plaster body with subtle left sunlit edge + half-timber frame lines.
    top_y = 48 if alt_gable else 52
    d.rectangle([24, top_y, 104, 92], fill=(*wall_rgb, 228))
    d.rectangle([24, top_y, 34, 92], fill=(min(255, wall_rgb[0] + 18), min(255, wall_rgb[1] + 14), min(255, wall_rgb[2] + 10), 228))
    for tx in (24, 62, 102):
        d.rectangle([tx, top_y, tx + 2, 92], fill=(66, 54, 72, 215))
    d.rectangle([24, 70, 104, 72], fill=(66, 54, 72, 215))
    # Shingled pitched roof with subtle horizontal courses & ridge trim.
    if alt_gable:
        d.polygon([(14, 52), (64, 18), (114, 52)], fill=(*roof_rgb, 236))
        for ry in range(26, 51, 6):
            span = int((ry - 18) * 1.42)
            d.line([(64 - span, ry), (64 + span, ry)], fill=(*roof_hi, 175))
        # Tiny attic gable dormer window.
        draw_muted_win(d, 58, 34, 12, 10, 215)
        # Upper narrow balcony railing.
        d.rectangle([34, 67, 94, 70], fill=(64, 52, 70, 225))
        for rx in range(36, 94, 6):
            d.line([(rx, 63), (rx, 67)], fill=(64, 52, 70, 210))
    else:
        d.polygon([(14, 56), (34, 30), (94, 30), (114, 56)], fill=(*roof_rgb, 236))
        for ry in range(35, 55, 5):
            span = int((ry - 30) * 0.72)
            d.line([(34 - span, ry), (94 + span, ry)], fill=(*roof_hi, 170))
        d.rectangle([32, 28, 96, 31], fill=(56, 44, 62, 230))
        # Cozy mini roof dormer.
        d.polygon([(52, 46), (64, 32), (76, 46)], fill=(58, 46, 66, 230))
        draw_muted_win(d, 59, 39, 10, 8, 210)
    # Warm distant mullion windows & arched doorway.
    draw_muted_win(d, 36, 76, 12, 11, 210)
    draw_muted_win(d, 78, 76, 12, 11, 210)
    draw_muted_win(d, 40, 56, 10, 9, 200)
    draw_muted_win(d, 78, 56, 10, 9, 200)
    d.rectangle([58, 78, 70, 94], fill=(62, 48, 66, 228))
    # Trailing hillside ivy softening wall corners.
    for iy in range(60, 92, 6):
        d.ellipse([20, iy, 26, iy + 5], fill=(64, 86, 82, 205))
    return im


def build_mossy_lane() -> Image.Image:
    """Narrow mossy side-lane w/ low timber garden fence, glowing stone lantern & distant evergreen crowns."""
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Distant misty conifer tops behind garden wall.
    for cx, cy, cw in ((38, 42, 18), (62, 34, 22), (88, 46, 18)):
        d.polygon([(cx, cy), (cx - cw // 2, 74), (cx + cw // 2, 74)], fill=(54, 72, 82, 195))
    # Low weathered stone courtyard wall & wooden slatted gate (opaque so zero ghost bleed).
    d.rectangle([10, 74, 118, 111], fill=(74, 68, 88, 255))
    d.rectangle([10, 72, 118, 76], fill=(104, 98, 120, 255))
    for fx in range(14, 114, 12):
        d.rectangle([fx, 82, fx + 9, 89], fill=(88, 82, 104, 255))
    # Recessed wooden garden arch & narrow stepping stones climbing inward.
    d.rectangle([48, 56, 80, 111], fill=(56, 46, 62, 255))
    d.rectangle([44, 52, 84, 58], fill=(46, 38, 54, 255))
    d.rectangle([52, 60, 76, 111], fill=(68, 66, 92, 255))
    for i in range(6):
        sy = 108 - i * 7
        hw = 10 - i
        d.rectangle([64 - hw, sy - 3, 64 + hw, sy], fill=(102 + i * 4, 96 + i * 4, 120 + i * 5, 255))
    # Glowing stone garden lantern (toro) beside the path!
    d.rectangle([34, 80, 42, 111], fill=(86, 82, 100, 235))
    d.polygon([(30, 82), (38, 74), (46, 82)], fill=(70, 66, 86, 238))
    d.ellipse([32, 78, 44, 92], fill=(246, 206, 126, 78))
    d.rectangle([36, 82, 40, 88], fill=rgba("gold_glow", 238))
    # Draping wisteria/ivy strands softening the gate top.
    for vx in (46, 52, 74, 80):
        d.line([(vx, 58), (vx, 68 + (vx % 5))], fill=(72, 96, 82, 210))
        d.point((vx, 66 + (vx % 3)), fill=rgba("sakura_lit", 200))
    return im


def main() -> None:
    ext = Image.new("RGBA", (256, 128), (0, 0, 0, 0))
    ext.paste(build_tall_apothecary(), (0, 0))
    ext.paste(build_sage_bookshop(), (128, 0))
    ext_path = OUT_DIR / "village_houses_ext.png"
    ext.save(ext_path)
    print(f"Wrote {ext_path}")

    back = Image.new("RGBA", (512, 112), (0, 0, 0, 0))
    back.paste(build_alley_steps(), (0, 0))
    back.paste(build_hillside_house((142, 76, 88), (170, 102, 110), (154, 138, 152), False), (128, 0))
    back.paste(build_hillside_house((68, 78, 118), (98, 110, 152), (138, 134, 160), True), (256, 0))
    back.paste(build_mossy_lane(), (384, 0))
    back_path = OUT_DIR / "village_backrow.png"
    back.save(back_path)
    print(f"Wrote {back_path}")

    if len(sys.argv) > 1:
        sheet = Image.new("RGBA", (512, 260), (42, 46, 78, 255))
        sheet.alpha_composite(ext, (0, 0))
        sheet.alpha_composite(back, (0, 140))
        sheet.save(sys.argv[1])
        print(f"Wrote preview {sys.argv[1]}")


if __name__ == "__main__":
    main()
