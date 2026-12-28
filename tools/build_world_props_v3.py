"""
World v3 Interactive Props & New Biome Landmarks Builder for Poppy's Garden.

Reads the locked 48-color palette from data/palette.json and writes strictly to
assets/world/ so assets/phase0/ stays 100% preserved.

Outputs:
  - apple_tree.png      (96x108, cozy golden-autumn orchard tree w/ shakeable fruit)
  - glasshouse_arch.png (128x112, warm twilight botanical conservatory w/ glowing glass)
  - tea_stall.png       (72x64, cedar tea cart w/ striped awning, hanging lantern, kettle)
  - wishing_well.png    (40x48, mossy stone well w/ timber shingle roof & rope bucket)
  - world_props.png     (256x64, 16x 32x32/32x32 crisp interactive prop atlas:
        Row 0: [signpost, spyglass, gramophone, firefly_jar_full, firefly_jar_empty,
                postcard, apple, echo_pedestal_idle]
        Row 1: [echo_pedestal_lit, fence_mid, fence_end, pinwheel_0, pinwheel_1,
                cairn_stone, wish_ribbon, pier_lamp])
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, Tuple

import numpy as np
from PIL import Image, ImageDraw

PROJECT_ROOT = Path(__file__).resolve().parent.parent
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "world"
OUT_DIR.mkdir(parents=True, exist_ok=True)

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


def build_apple_tree() -> None:
    im = Image.new("RGBA", (96, 108), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Gnarled sturdy trunk + visible upper branch forks!
    d.polygon([(40, 106), (56, 106), (52, 60), (44, 60)], fill=rgba("wood_dark"))
    d.polygon([(44, 106), (51, 106), (50, 60), (45, 60)], fill=rgba("wood_mid"))
    d.line([46, 62, 46, 102], fill=rgba("soil_lit"), width=1)
    d.line([47, 66, 26, 46], fill=rgba("wood_dark"), width=5)
    d.line([49, 64, 70, 46], fill=rgba("wood_dark"), width=5)
    d.line([48, 60, 48, 42], fill=rgba("wood_dark"), width=4)
    # Deep scalloped foliage clusters (organic leaf crown, zero mushroom dome!).
    clusters = [
        # Back shadow clusters
        (22, 49, 13, 12, "ink_earth"), (38, 52, 16, 12, "ink_earth"),
        (58, 51, 16, 12, "ink_earth"), (74, 48, 13, 11, "ink_earth"),
        (26, 33, 15, 13, "wood_dark"), (48, 28, 20, 16, "wood_dark"),
        (68, 33, 15, 13, "wood_dark"), (36, 19, 13, 10, "wood_dark"),
        (58, 20, 13, 10, "wood_dark"),
        # Mid autumn coral-amber foliage lobes
        (22, 44, 12, 10, "poppy_coral"), (39, 46, 15, 11, "poppy_coral"),
        (58, 45, 15, 11, "poppy_coral"), (74, 44, 11, 9, "poppy_coral"),
        (27, 30, 14, 11, "gold_amber"), (49, 25, 18, 14, "gold_amber"),
        (68, 30, 13, 10, "poppy_coral"), (36, 17, 11, 8, "gold_amber"),
        (58, 18, 11, 8, "gold_amber"), (48, 12, 10, 7, "gold_amber"),
        # Crisp sunlit top leaf puffs
        (26, 25, 9, 6, "gold_glow"), (41, 14, 9, 6, "gold_glow"),
        (55, 15, 9, 6, "gold_glow"), (49, 21, 11, 7, "gold_glow"),
        (65, 25, 8, 5, "gold_glow"), (47, 10, 6, 4, "sky_cream"),
        # Tiny scalloped leafy highlights & autumn tufts
        (16, 40, 5, 4, "gold_amber"), (80, 39, 5, 4, "gold_amber"),
        (33, 39, 6, 4, "gold_amber"), (61, 36, 6, 4, "gold_glow"),
    ]
    for cx, cy, rx, ry, col in clusters:
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=rgba(col))
    # Subtle hanging ripe red apples peeking out of leaves!
    for ax, ay in [(22, 41), (36, 32), (52, 39), (66, 35), (72, 46), (43, 24)]:
        d.ellipse([ax - 3, ay - 3, ax + 3, ay + 3], fill=rgba("poppy_red"))
        d.point((ax - 1, ay - 1), fill=rgba("cream_paper"))
        d.point((ax + 1, ay - 3), fill=rgba("grass_lit"))
    # Ground grass blades around roots.
    for gx in (35, 39, 55, 59):
        d.line([gx, 106, gx + (1 if gx < 48 else -1), 101], fill=rgba("grass_lit"), width=2)
    add_outline(im, "ink_deep").save(OUT_DIR / "apple_tree.png")


def build_glasshouse_arch() -> None:
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Stone base plinth.
    d.rectangle([10, 92, 118, 110], fill=rgba("stone_shadow"))
    d.rectangle([12, 94, 116, 108], fill=rgba("stone_mid"))
    d.line([10, 92, 118, 92], fill=rgba("stone_lit"), width=2)
    # Warm glowing conservatory glass panes behind wrought-iron ribs!
    d.rectangle([16, 44, 112, 92], fill=rgba("water_deep"))
    d.pieslice([16, 10, 112, 82], 180, 360, fill=rgba("sky_indigo"))
    d.rectangle([22, 48, 106, 90], fill=rgba("sky_mauve", 180))
    d.pieslice([24, 18, 104, 78], 180, 360, fill=rgba("sky_coral", 185))
    d.ellipse([40, 44, 88, 92], fill=rgba("gold_glow", 210))
    d.ellipse([48, 52, 80, 90], fill=rgba("sky_cream", 220))
    d.ellipse([26, 68, 42, 90], fill=rgba("mid_pine"))
    d.ellipse([86, 66, 104, 90], fill=rgba("grass_shadow"))
    for vx in (30, 46, 82, 98):
        d.line([vx, 28, vx, 56], fill=rgba("sakura_mid"), width=2)
        d.point((vx, 58), fill=rgba("sakura_lit"))
    d.arc([16, 10, 112, 82], 180, 360, fill=rgba("ink_indigo"), width=3)
    d.rectangle([16, 44, 112, 92], outline=rgba("ink_indigo"), width=3)
    for mx in (32, 48, 64, 80, 96):
        top_y = 14 if mx == 64 else (20 if mx in (48, 80) else 34)
        d.line([mx, top_y, mx, 92], fill=rgba("ink_indigo"), width=2)
    d.line([16, 46, 112, 46], fill=rgba("ink_indigo"), width=2)
    d.line([16, 68, 112, 68], fill=rgba("ink_indigo"), width=2)
    d.rectangle([50, 62, 78, 92], fill=rgba("ink_deep"))
    d.pieslice([50, 48, 78, 76], 180, 360, fill=rgba("ink_deep"))
    d.ellipse([53, 52, 75, 92], fill=rgba("gold_amber", 110))
    d.line([64, 2, 64, 12], fill=rgba("gold_amber"), width=2)
    d.ellipse([61, 1, 67, 6], fill=rgba("gold_glow"))
    for fx, fy in [(22, 46), (40, 48), (58, 48), (72, 48), (90, 48), (106, 46)]:
        d.ellipse([fx - 1, fy - 1, fx + 2, fy + 2], fill=rgba("gold_glow"))
    add_outline(im, "ink_deep").save(OUT_DIR / "glasshouse_arch.png")


def build_tea_stall() -> None:
    im = Image.new("RGBA", (72, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Warm sunlit cream-paper back glow inside booth so teapot silhouette pops!
    d.rectangle([12, 18, 60, 40], fill=rgba("sky_cream", 85))
    # Wooden posts & lower counter.
    d.rectangle([10, 18, 14, 62], fill=rgba("wood_dark"))
    d.rectangle([58, 18, 62, 62], fill=rgba("wood_dark"))
    d.rectangle([8, 40, 64, 62], fill=rgba("wood_mid"))
    d.rectangle([10, 42, 62, 58], fill=rgba("wood_dark"))
    d.rectangle([6, 37, 66, 41], fill=rgba("soil_lit"))
    d.line([6, 37, 66, 37], fill=rgba("cream_paper"))
    # Cast-iron teapot & two ceramic cups clearly lit against warm backdrop!
    d.ellipse([18, 29, 30, 37], fill=rgba("ink_indigo"))
    d.arc([20, 25, 28, 33], 180, 360, fill=rgba("ink_deep"), width=1)
    d.line([28, 32, 33, 30], fill=rgba("ink_indigo"), width=2)
    d.point((22, 31), fill=rgba("water_foam"))
    d.rectangle([38, 32, 43, 37], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
    d.rectangle([46, 32, 51, 37], fill=rgba("sakura_lit"), outline=rgba("ink_earth"))
    # Proper sloped striped canopy roof with scalloped trim valence!
    d.polygon([(12, 6), (60, 6), (70, 19), (2, 19)], fill=rgba("cream_paper"))
    for i in range(6):
        tx0 = 12 + i * 8
        bx0 = 2 + int(i * 68 / 6)
        bx1 = 2 + int((i + 1) * 68 / 6)
        col = "poppy_red" if i % 2 == 0 else "cream_paper"
        d.polygon([(tx0, 6), (tx0 + 8, 6), (bx1, 19), (bx0, 19)], fill=rgba(col))
        # Rounded scalloped fabric drop edge.
        d.ellipse([bx0, 16, bx1, 23], fill=rgba(col))
    d.line([12, 6, 60, 6], fill=rgba("wood_dark"), width=2)
    # Cute hanging warm paper lantern on right beam.
    d.line([58, 21, 58, 25], fill=rgba("ink_deep"))
    d.ellipse([54, 24, 62, 33], fill=rgba("gold_amber"))
    d.ellipse([56, 26, 60, 31], fill=rgba("gold_glow"))
    d.point((58, 28), fill=rgba("cloud_lit"))
    # Hanging noren cloth flap under counter.
    for nx in (18, 32, 46):
        d.rectangle([nx, 44, nx + 10, 56], fill=rgba("sky_indigo"))
        d.point((nx + 5, 50), fill=rgba("cream_paper"))
    add_outline(im, "ink_deep").save(OUT_DIR / "tea_stall.png")


def build_wishing_well() -> None:
    im = Image.new("RGBA", (40, 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Side timber posts holding roof.
    d.rectangle([6, 16, 9, 36], fill=rgba("wood_dark"))
    d.rectangle([31, 16, 34, 36], fill=rgba("wood_dark"))
    # Roller winch bar & dangling rope!
    d.rectangle([8, 22, 32, 25], fill=rgba("soil_lit"))
    d.line([20, 25, 20, 31], fill=rgba("cream_paper"), width=1)
    d.rectangle([17, 29, 23, 33], fill=rgba("wood_mid"))
    # Shingled wooden A-frame roof.
    d.polygon([(2, 18), (20, 4), (38, 18)], fill=rgba("wood_dark"))
    d.polygon([(6, 16), (20, 6), (34, 16)], fill=rgba("poppy_coral"))
    d.line([4, 18, 36, 18], fill=rgba("soil_lit"), width=2)
    # Curved mossy stone base cylinder.
    d.rectangle([5, 32, 35, 46], fill=rgba("stone_shadow"))
    for row_i, ry in enumerate((33, 39)):
        off = 4 if row_i else 0
        for bx in range(5 + off, 33, 9):
            d.rectangle([bx, ry, min(33, bx + 7), min(45, ry + 5)], fill=rgba("stone_mid"))
            d.line([bx, ry, min(32, bx + 6), ry], fill=rgba("stone_lit"))
    # Dark reflective water shimmer peaking over stone rim + moss patch.
    d.ellipse([6, 30, 34, 35], fill=rgba("water_deep"), outline=rgba("stone_lit"))
    d.line([12, 32, 18, 32], fill=rgba("water_foam"))
    d.rectangle([5, 31, 11, 34], fill=rgba("grass_lit"))
    add_outline(im, "ink_deep").save(OUT_DIR / "wishing_well.png")


def build_world_props_atlas() -> None:
    """8x2 atlas of 32x32 crisp interactive prop cells (256x64 total)."""
    sheet = Image.new("RGBA", (256, 64), (0, 0, 0, 0))

    def cell(col: int, row: int, draw_fn) -> None:
        im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        draw_fn(d)
        sheet.paste(add_outline(im, "ink_deep"), (col * 32, row * 32))

    # (0,0) Wooden signpost pointing east.
    def signpost(d):
        d.rectangle([14, 8, 17, 30], fill=rgba("wood_dark"))
        d.polygon([(5, 10), (24, 10), (28, 14), (24, 18), (5, 18)], fill=rgba("soil_lit"))
        d.line([6, 11, 23, 11], fill=rgba("cream_paper"))
        d.line([8, 14, 21, 14], fill=rgba("ink_earth"))
        d.polygon([(6, 20), (22, 20), (22, 25), (6, 25)], fill=rgba("wood_mid"))
    cell(0, 0, signpost)

    # (1,0) Brass lookout spyglass/telescope on tripod!
    def spyglass(d):
        d.line([16, 16, 9, 30], fill=rgba("wood_dark"), width=2)
        d.line([16, 16, 23, 30], fill=rgba("wood_dark"), width=2)
        d.line([16, 16, 16, 29], fill=rgba("wood_mid"), width=2)
        d.line([9, 18, 25, 9], fill=rgba("gold_amber"), width=5)
        d.line([10, 17, 23, 9], fill=rgba("gold_glow"), width=2)
        d.ellipse([23, 6, 27, 11], fill=rgba("water_bright"))
    cell(1, 0, spyglass)

    # (2,0) Vintage music-box gramophone!
    def gramophone(d):
        d.rectangle([7, 21, 24, 29], fill=rgba("wood_dark"))
        d.rectangle([9, 22, 22, 27], fill=rgba("wood_mid"))
        d.rectangle([13, 18, 18, 21], fill=rgba("ink_deep"))
        d.line([16, 18, 21, 11], fill=rgba("gold_amber"), width=2)
        d.polygon([(18, 7), (27, 4), (27, 17), (19, 13)], fill=rgba("gold_glow"))
        d.ellipse([23, 5, 28, 16], fill=rgba("gold_amber"))
        d.ellipse([24, 7, 27, 14], fill=rgba("ink_earth"))
    cell(2, 0, gramophone)

    # (3,0) Firefly mason jar (full, glowing!).
    def jar_full(d):
        d.rectangle([10, 10, 21, 28], fill=rgba("water_bright", 190))
        d.rectangle([11, 8, 20, 11], fill=rgba("wood_dark"))
        d.line([12, 12, 12, 25], fill=rgba("water_foam"))
        for fx, fy in [(14, 15), (18, 18), (15, 22), (17, 24)]:
            d.rectangle([fx, fy, fx + 1, fy + 1], fill=rgba("gold_glow"))
        d.point((14, 15), fill=rgba("cloud_lit"))
    cell(3, 0, jar_full)

    # (4,0) Firefly mason jar (opened/empty!).
    def jar_empty(d):
        d.rectangle([10, 12, 21, 28], fill=rgba("water_deep", 140))
        d.rectangle([10, 12, 21, 28], outline=rgba("water_foam"))
        d.line([12, 14, 12, 25], fill=rgba("water_foam"))
        d.rectangle([21, 6, 28, 9], fill=rgba("wood_dark"))
    cell(4, 0, jar_empty)

    # (5,0) Lost cream postcard w/ red stamp.
    def postcard(d):
        d.rectangle([6, 10, 25, 23], fill=rgba("cream_paper"))
        d.rectangle([19, 12, 23, 16], fill=rgba("poppy_red"))
        d.line([9, 14, 16, 14], fill=rgba("ink_earth"))
        d.line([9, 18, 18, 18], fill=rgba("stone_shadow"))
        d.line([9, 20, 15, 20], fill=rgba("stone_shadow"))
    cell(5, 0, postcard)

    # (6,0) Crisp ripe red orchard apple!
    def apple(d):
        d.line([16, 10, 17, 14], fill=rgba("wood_dark"), width=2)
        d.ellipse([17, 10, 22, 13], fill=rgba("grass_lit"))
        d.ellipse([10, 13, 22, 25], fill=rgba("poppy_red"))
        d.ellipse([12, 14, 17, 20], fill=rgba("poppy_coral"))
        d.point((13, 16), fill=rgba("cream_paper"))
    cell(6, 0, apple)

    # (7,0) Brass Ruin Echo Pedestal (idle).
    def ped_idle(d):
        d.rectangle([9, 24, 22, 29], fill=rgba("stone_shadow"))
        d.rectangle([11, 14, 20, 24], fill=rgba("stone_mid"))
        d.ellipse([10, 7, 21, 15], fill=rgba("wood_mid"))
        d.ellipse([12, 8, 19, 13], fill=rgba("stone_shadow"))
    cell(7, 0, ped_idle)

    # (0,1) Brass Ruin Echo Pedestal (lit!).
    def ped_lit(d):
        d.rectangle([9, 24, 22, 29], fill=rgba("stone_shadow"))
        d.rectangle([11, 14, 20, 24], fill=rgba("stone_mid"))
        d.ellipse([10, 7, 21, 15], fill=rgba("gold_amber"))
        d.ellipse([12, 8, 19, 13], fill=rgba("gold_glow"))
        d.point((15, 10), fill=rgba("cloud_lit"))
    cell(0, 1, ped_lit)

    # (1,1) Wooden pasture fence mid segment.
    def fence_mid(d):
        d.rectangle([0, 17, 31, 20], fill=rgba("soil_lit"))
        d.rectangle([0, 24, 31, 27], fill=rgba("wood_mid"))
        d.rectangle([14, 13, 18, 30], fill=rgba("wood_dark"))
        d.line([0, 17, 31, 17], fill=rgba("cream_paper"))
    cell(1, 1, fence_mid)

    # (2,1) Wooden fence end post w/ vine flower.
    def fence_end(d):
        d.rectangle([12, 13, 18, 30], fill=rgba("wood_dark"))
        d.rectangle([13, 14, 17, 17], fill=rgba("soil_lit"))
        d.ellipse([10, 18, 14, 22], fill=rgba("grass_lit"))
        d.point((11, 19), fill=rgba("sakura_lit"))
    cell(2, 1, fence_end)

    # (3,1) Spinning garden pinwheel frame 0 (+ shape).
    def pw0(d):
        d.line([16, 14, 16, 30], fill=rgba("wood_dark"), width=2)
        d.polygon([(16, 14), (12, 6), (20, 6)], fill=rgba("poppy_red"))
        d.polygon([(16, 14), (24, 10), (24, 18)], fill=rgba("gold_glow"))
        d.polygon([(16, 14), (20, 22), (12, 22)], fill=rgba("water_bright"))
        d.polygon([(16, 14), (8, 18), (8, 10)], fill=rgba("sakura_lit"))
        d.ellipse([14, 12, 18, 16], fill=rgba("cream_paper"))
    cell(3, 1, pw0)

    # (4,1) Spinning garden pinwheel frame 1 (X shape).
    def pw1(d):
        d.line([16, 14, 16, 30], fill=rgba("wood_dark"), width=2)
        d.polygon([(16, 14), (7, 8), (11, 4)], fill=rgba("poppy_red"))
        d.polygon([(16, 14), (22, 5), (26, 9)], fill=rgba("gold_glow"))
        d.polygon([(16, 14), (25, 20), (21, 24)], fill=rgba("water_bright"))
        d.polygon([(16, 14), (10, 23), (6, 19)], fill=rgba("sakura_lit"))
        d.ellipse([14, 12, 18, 16], fill=rgba("cream_paper"))
    cell(4, 1, pw1)

    # (5,1) Flat smooth stackable river stone.
    def cairn_stone(d):
        d.ellipse([8, 22, 24, 29], fill=rgba("stone_shadow"))
        d.ellipse([9, 21, 23, 27], fill=rgba("stone_mid"))
        d.line([11, 22, 20, 22], fill=rgba("stone_lit"))
    cell(5, 1, cairn_stone)

    # (6,1) Golden Wish Ribbon pickup.
    def wish_ribbon(d):
        d.line([12, 10, 20, 10], fill=rgba("poppy_red"), width=2)
        d.line([12, 10, 10, 25], fill=rgba("gold_glow"), width=3)
        d.line([20, 10, 22, 24], fill=rgba("sakura_lit"), width=3)
        d.ellipse([13, 8, 19, 13], fill=rgba("gold_glow"))
        d.point((16, 10), fill=rgba("cloud_lit"))
    cell(6, 1, wish_ribbon)

    # (7,1) Moonlit Forever Pier timber string-lamp post!
    def pier_lamp(d):
        d.rectangle([14, 8, 17, 30], fill=rgba("wood_dark"))
        d.line([16, 9, 24, 9], fill=rgba("wood_mid"), width=2)
        d.line([23, 10, 23, 13], fill=rgba("ink_deep"))
        d.ellipse([19, 12, 27, 21], fill=rgba("gold_amber"))
        d.ellipse([21, 14, 25, 19], fill=rgba("gold_glow"))
        d.point((23, 16), fill=rgba("cloud_lit"))
    cell(7, 1, pier_lamp)

    sheet.save(OUT_DIR / "world_props.png")


def main() -> None:
    print("[world_v3] Building lush biome landmarks & interactive prop atlas...")
    build_apple_tree()
    build_glasshouse_arch()
    build_tea_stall()
    build_wishing_well()
    build_world_props_atlas()
    print(f"[world_v3] Wrote 5 new PNGs to {OUT_DIR}")


if __name__ == "__main__":
    main()
