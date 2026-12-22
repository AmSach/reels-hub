"""
Village Market & Expressive Villagers Asset Builder for Poppy's Garden.

Reads the locked 48-color palette from data/palette.json and writes strictly to
assets/world/ so assets/phase0/ stays 100% untouched.

Outputs:
  - market_stalls.png   (384x80, 4x 96x80 stalls: Florist, Bakery, Lantern Shop, Chai & Spice)
  - market_arch.png     (128x112, festive bazaar wooden welcome gate w/ hanging lanterns & pennants)
  - villagers_sheet.png (384x96, 8 distinct villagers x 2 animation frames (idle, talk/wave), 48x48 each)
        Row 0: Dadi (Grandma), Florist Maya, Baker Kabir, Lantern-Maker Jiya
        Row 1: Chai-Wallah Raju, Violinist Dev, Bookbinder Tara, Uncle (tea drinker)
  - collect_poppy.png   (20x24, unmistakable glowing scarlet poppy pickup!)
  - collect_crystal.png (20x24, unmistakable faceted twilight dew crystal pickup!)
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


def draw_awning(d: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, col_a: str, col_b: str, stripes: int = 6) -> None:
    d.polygon([(x0 + 8, y0), (x1 - 8, y0), (x1, y1), (x0, y1)], fill=rgba(col_b))
    span = x1 - x0
    top_span = span - 16
    for i in range(stripes):
        tx0 = x0 + 8 + int(i * top_span / stripes)
        tx1 = x0 + 8 + int((i + 1) * top_span / stripes)
        bx0 = x0 + int(i * span / stripes)
        bx1 = x0 + int((i + 1) * span / stripes)
        col = col_a if i % 2 == 0 else col_b
        d.polygon([(tx0, y0), (tx1, y0), (bx1, y1), (bx0, y1)], fill=rgba(col))
        d.ellipse([bx0, y1 - 3, bx1, y1 + 4], fill=rgba(col))
    d.line([x0 + 8, y0, x1 - 8, y0], fill=rgba("wood_dark"), width=2)


def build_market_stalls() -> None:
    sheet = Image.new("RGBA", (384, 80), (0, 0, 0, 0))
    kinds = [
        ("grass_mid", "cream_paper", "florist"),
        ("gold_amber", "cream_paper", "bakery"),
        ("poppy_red", "gold_glow", "lanterns"),
        ("sky_indigo", "gold_amber", "chai"),
    ]
    for idx, (col_a, col_b, kind) in enumerate(kinds):
        im = Image.new("RGBA", (96, 80), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        # Warm glowing booth back wall.
        d.rectangle([12, 24, 84, 54], fill=rgba("sky_cream", 95))
        # Timber frame posts + scalloped awning + wooden base counter.
        d.rectangle([10, 24, 15, 77], fill=rgba("wood_dark"))
        d.rectangle([81, 24, 86, 77], fill=rgba("wood_dark"))
        d.rectangle([8, 52, 88, 77], fill=rgba("wood_mid"))
        d.rectangle([12, 55, 84, 73], fill=rgba("wood_dark"))
        d.rectangle([6, 48, 90, 53], fill=rgba("soil_lit"))
        d.line([6, 48, 90, 48], fill=rgba("cream_paper"))
        draw_awning(d, 4, 8, 92, 24, col_a, col_b, stripes=8)

        # Tiny unique bazaar signboard hanging under awning edge!
        if kind == "florist":
            # Buckets overflowing w/ scarlet poppies, sakura pink & white daisies!
            for bx, fcol in [(20, "poppy_red"), (36, "sakura_lit"), (52, "gold_glow"), (68, "cream_paper")]:
                d.rectangle([bx - 5, 39, bx + 5, 48], fill=rgba("stone_mid"))
                d.ellipse([bx - 7, 31, bx + 7, 41], fill=rgba("grass_mid"))
                for ox, oy in [(-3, 0), (3, -1), (0, -3)]:
                    d.ellipse([bx + ox - 3, 33 + oy - 2, bx + ox + 3, 33 + oy + 2], fill=rgba(fcol))
                    d.point((bx + ox, 33 + oy), fill=rgba("gold_glow" if fcol != "gold_glow" else "poppy_red"))
            # Side hanging flower basket.
            d.line([8, 28, 8, 36], fill=rgba("ink_deep"))
            d.ellipse([2, 34, 14, 42], fill=rgba("sakura_mid"))
            d.point((6, 36), fill=rgba("sakura_lit"))
            d.point((10, 38), fill=rgba("poppy_red"))
            # Cloth banner under counter.
            d.rectangle([20, 57, 76, 70], fill=rgba("grass_shadow"))
            d.ellipse([42, 59, 54, 68], fill=rgba("poppy_red"))
            d.point((48, 63), fill=rgba("gold_glow"))
        elif kind == "bakery":
            # Golden bread loaves, croissants & frosted sakura cake!
            for lx in (18, 34):
                d.ellipse([lx, 39, lx + 14, 48], fill=rgba("gold_amber"))
                d.line([lx + 3, 41, lx + 5, 43], fill=rgba("cream_paper"))
                d.line([lx + 8, 41, lx + 10, 43], fill=rgba("cream_paper"))
            # Tiered cute cake dome.
            d.rectangle([56, 40, 72, 48], fill=rgba("cream_paper"))
            d.rectangle([56, 38, 72, 42], fill=rgba("sakura_lit"))
            d.point((64, 36), fill=rgba("poppy_red"))
            # Back shelf w/ bread baskets.
            d.rectangle([18, 30, 78, 33], fill=rgba("wood_dark"))
            for bx in (24, 44, 64):
                d.ellipse([bx, 24, bx + 12, 31], fill=rgba("soil_lit"))
            # Apron cloth sign.
            for nx in (18, 38, 58):
                d.rectangle([nx, 57, nx + 16, 71], fill=rgba("gold_amber"))
                d.line([nx + 3, 64, nx + 13, 64], fill=rgba("cream_paper"))
        elif kind == "lanterns":
            # Overhead hanging glowing paper lanterns inside workshop!
            for lx, lcol in [(22, "poppy_red"), (38, "gold_glow"), (54, "sakura_lit"), (70, "water_bright")]:
                d.line([lx, 24, lx, 31], fill=rgba("ink_deep"))
                d.ellipse([lx - 5, 30, lx + 5, 41], fill=rgba(lcol))
                d.point((lx - 1, 34), fill=rgba("cloud_lit"))
            # Ink brush & folded red lantern papers on counter.
            d.rectangle([20, 42, 36, 48], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
            d.rectangle([48, 40, 62, 48], fill=rgba("poppy_coral"))
            d.rectangle([68, 38, 74, 48], fill=rgba("ink_indigo"))
            # Decorative gold lattice panel below counter.
            d.rectangle([20, 57, 76, 70], fill=rgba("ink_plum"))
            for gx in range(28, 76, 12):
                d.line([gx, 57, gx, 70], fill=rgba("gold_amber"))
            d.line([20, 63, 76, 63], fill=rgba("gold_amber"))
        else:
            # Chai & Spice stall: copper samovar, spice jars, marigold garland!
            d.ellipse([18, 31, 34, 48], fill=rgba("gold_amber"))
            d.rectangle([22, 27, 30, 32], fill=rgba("wood_mid"))
            d.line([33, 38, 39, 36], fill=rgba("gold_glow"), width=2)
            for jx, jcol in [(46, "poppy_red"), (56, "gold_glow"), (66, "sakura_mid")]:
                d.rectangle([jx, 39, jx + 7, 48], fill=rgba(jcol), outline=rgba("ink_deep"))
                d.rectangle([jx, 37, jx + 7, 40], fill=rgba("wood_dark"))
            # Hanging marigold flower garland under roof!
            for mx in range(14, 84, 6):
                d.ellipse([mx - 2, 24, mx + 2, 29], fill=rgba("gold_amber" if (mx // 6) % 2 else "gold_glow"))
            for nx in (20, 40, 60):
                d.rectangle([nx, 57, nx + 16, 71], fill=rgba("sky_indigo"))
                d.point((nx + 8, 63), fill=rgba("gold_glow"))

        sheet.paste(add_outline(im, "ink_deep"), (idx * 96, 0))
    sheet.save(OUT_DIR / "market_stalls.png")


def build_market_arch() -> None:
    im = Image.new("RGBA", (128, 112), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Sturdy crimson & cedar bazaar welcome pillars.
    d.rectangle([10, 26, 20, 110], fill=rgba("poppy_red"))
    d.rectangle([108, 26, 118, 110], fill=rgba("poppy_red"))
    d.rectangle([12, 26, 16, 110], fill=rgba("poppy_coral"))
    d.rectangle([110, 26, 114, 110], fill=rgba("poppy_coral"))
    d.rectangle([6, 98, 24, 110], fill=rgba("stone_mid"))
    d.rectangle([104, 98, 122, 110], fill=rgba("stone_mid"))
    # Upper curved wooden marquee beam + gold trim.
    d.rectangle([4, 14, 124, 30], fill=rgba("wood_dark"))
    d.rectangle([6, 16, 122, 28], fill=rgba("poppy_red"))
    d.line([4, 14, 124, 14], fill=rgba("gold_glow"), width=2)
    d.rectangle([38, 10, 90, 32], fill=rgba("cream_paper"), outline=rgba("wood_dark"), width=2)
    # Tiny stylized heart & blossom emblem centered on wooden marquee!
    d.ellipse([54, 16, 62, 24], fill=rgba("poppy_red"))
    d.ellipse([66, 16, 74, 24], fill=rgba("poppy_red"))
    d.polygon([(55, 22), (73, 22), (64, 29)], fill=rgba("poppy_red"))
    d.point((64, 19), fill=rgba("gold_glow"))
    # Hanging colorful lanterns & pennant flags below beam!
    for i, lx in enumerate([26, 44, 84, 102]):
        col = "gold_glow" if i % 2 == 0 else "sakura_lit"
        d.line([lx, 30, lx, 38], fill=rgba("ink_deep"))
        d.ellipse([lx - 5, 37, lx + 5, 48], fill=rgba(col), outline=rgba("ink_earth"))
        d.point((lx - 1, 41), fill=rgba("cloud_lit"))
    d.line([18, 34, 110, 34], fill=rgba("ink_earth"), width=1)
    for i, px in enumerate(range(24, 102, 10)):
        pcol = ["gold_glow", "sakura_lit", "water_bright", "poppy_coral"][i % 4]
        d.polygon([(px, 34), (px + 8, 34), (px + 4, 42)], fill=rgba(pcol))
    add_outline(im, "ink_deep").save(OUT_DIR / "market_arch.png")


def build_villagers_sheet() -> None:
    """8 distinct expressive villagers x 2 frames (idle, cheerful talk/wave), 48x48 each."""
    specs = [
        # (hair_col, hair_style, coat_col, accent_col, prop)
        ("stone_lit", "bun", "sky_mauve", "cream_paper", "glasses"),     # 0: Dadi (Gossip Grandma)
        ("wood_dark", "long", "grass_mid", "sakura_lit", "bouquet"),     # 1: Florist Maya
        ("ink_deep", "short", "cream_paper", "gold_amber", "bread"),     # 2: Baker Kabir
        ("ink_plum", "bob", "poppy_coral", "gold_glow", "lantern"),      # 3: Lantern-Maker Jiya
        ("wood_mid", "turban", "sky_indigo", "gold_amber", "kettle"),    # 4: Chai-Wallah Raju
        ("wood_dark", "messy", "water_deep", "cream_paper", "violin"),   # 5: Violinist Dev
        ("ink_earth", "braid", "mid_pine", "sakura_mid", "book"),        # 6: Bookbinder Tara
        ("stone_mid", "bald", "wood_mid", "cream_paper", "cup"),         # 7: Tea Uncle
    ]
    sheet = Image.new("RGBA", (384, 96), (0, 0, 0, 0))
    for i, (hcol, hstyle, ccol, acol, prop) in enumerate(specs):
        col = i % 4
        row = i // 4
        for frame in range(2):
            im = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            cx = 24
            bob = -1 if frame == 1 else 0
            hy = 15 + bob
            sy = 22 + bob
            hip_y = 33 + bob
            fy = 43

            # Legs / shoes.
            d.line([cx - 3, hip_y, cx - 3, fy - 2], fill=rgba("ink_indigo"), width=3)
            d.line([cx + 3, hip_y, cx + 3, fy - 2], fill=rgba("stone_shadow"), width=3)
            d.ellipse([cx - 6, fy - 3, cx, fy], fill=rgba("wood_dark"))
            d.ellipse([cx + 1, fy - 3, cx + 7, fy], fill=rgba("wood_dark"))

            # Tunic / robe / coat.
            d.polygon([(cx - 6, sy), (cx + 6, sy), (cx + 8, hip_y + 4), (cx - 8, hip_y + 4)], fill=rgba(ccol))
            d.line([cx - 5, sy + 2, cx + 5, sy + 2], fill=rgba(acol), width=2)
            d.line([cx - 7, hip_y + 3, cx + 7, hip_y + 3], fill=rgba(acol), width=2)

            # Arms & signature props!
            if frame == 1 and prop not in ("violin",):
                d.line([cx + 4, sy + 2, cx + 10, hy - 1], fill=rgba(ccol), width=3)
                d.ellipse([cx + 9, hy - 3, cx + 12, hy], fill=rgba("sky_peach"))
            else:
                d.line([cx + 4, sy + 2, cx + 7, hip_y], fill=rgba(ccol), width=3)
                d.point((cx + 7, hip_y), fill=rgba("sky_peach"))

            if prop == "bouquet":
                d.ellipse([cx + 8, sy - 2, cx + 15, sy + 5], fill=rgba("poppy_red"))
                d.ellipse([cx + 11, sy - 4, cx + 17, sy + 2], fill=rgba("sakura_lit"))
            elif prop == "bread":
                d.ellipse([cx + 8, sy + 2, cx + 16, sy + 8], fill=rgba("gold_amber"))
                d.point((cx + 11, sy + 4), fill=rgba("cream_paper"))
            elif prop == "lantern":
                d.ellipse([cx + 9, sy + 1, cx + 16, sy + 9], fill=rgba("gold_glow"), outline=rgba("ink_deep"))
                d.point((cx + 12, sy + 4), fill=rgba("cloud_lit"))
            elif prop == "kettle":
                d.ellipse([cx + 8, sy + 3, cx + 15, sy + 9], fill=rgba("gold_amber"))
            elif prop == "violin":
                tilt = -2 if frame == 1 else 0
                d.ellipse([cx + 4, sy + tilt, cx + 12, sy + 6 + tilt], fill=rgba("wood_mid"))
                d.line([cx + 8, sy + 3 + tilt, cx + 16, sy - 3 + tilt], fill=rgba("wood_dark"), width=2)
                d.line([cx + 4, sy + 6 + tilt, cx + 14, sy + 1 + tilt], fill=rgba("cream_paper"), width=1)
            elif prop == "book":
                d.rectangle([cx + 7, sy + 1, cx + 14, sy + 9], fill=rgba("poppy_red"), outline=rgba("ink_deep"))
                d.line([cx + 9, sy + 3, cx + 12, sy + 3], fill=rgba("gold_glow"))
            elif prop == "cup":
                d.rectangle([cx + 8, sy + 3, cx + 13, sy + 8], fill=rgba("cream_paper"), outline=rgba("ink_earth"))

            # Warm head + expressive eyes!
            d.ellipse([cx - 6, hy - 6, cx + 7, hy + 6], fill=rgba("sky_peach"))
            d.ellipse([cx - 5, hy - 5, cx + 5, hy + 3], fill=rgba("cream_paper"))
            ex = cx + 2
            if prop == "glasses":
                d.rectangle([ex - 1, hy - 2, ex + 3, hy + 1], outline=rgba("ink_deep"))
                d.point((ex + 1, hy - 1), fill=rgba("ink_deep"))
            elif frame == 1:
                d.line([ex - 1, hy, ex + 1, hy - 1, ex + 3, hy], fill=rgba("ink_deep"))
            else:
                d.rectangle([ex, hy - 2, ex + 1, hy + 1], fill=rgba("ink_deep"))
                d.point((ex + 1, hy - 2), fill=rgba("cloud_lit"))
            d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
            d.line([ex + 1, hy + 3, ex + 3, hy + 3], fill=rgba("ink_earth"))

            # Distinct hairstyle silhouettes!
            if hstyle == "bun":
                d.pieslice([cx - 8, hy - 8, cx + 8, hy + 2], 170, 360, fill=rgba(hcol))
                d.ellipse([cx - 10, hy - 10, cx - 3, hy - 3], fill=rgba(hcol))
            elif hstyle == "turban":
                d.ellipse([cx - 9, hy - 11, cx + 9, hy - 1], fill=rgba(acol))
                d.line([cx - 7, hy - 6, cx + 7, hy - 4], fill=rgba("cream_paper"), width=2)
                d.point((cx + 2, hy - 8), fill=rgba("poppy_red"))
            elif hstyle == "bald":
                d.line([cx - 7, hy - 2, cx - 5, hy + 3], fill=rgba(hcol), width=2)
                d.point((cx - 1, hy - 6), fill=rgba("cloud_lit"))
            elif hstyle == "long":
                d.ellipse([cx - 9, hy - 6, cx - 3, hy + 10], fill=rgba(hcol))
                d.pieslice([cx - 8, hy - 8, cx + 8, hy + 2], 165, 360, fill=rgba(hcol))
            else:
                d.pieslice([cx - 8, hy - 9, cx + 8, hy + 2], 165, 360, fill=rgba(hcol))
                d.polygon([(cx - 8, hy - 2), (cx - 2, hy - 5), (cx - 6, hy + 4)], fill=rgba(hcol))

            sheet.paste(add_outline(im, "ink_deep"), ((col * 2 + frame) * 48, row * 48))
    sheet.save(OUT_DIR / "villagers_sheet.png")


def build_collectibles() -> None:
    # Unmistakable glowing Scarlet Poppy pickup (20x24)!
    pop = Image.new("RGBA", (20, 24), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pop)
    pd.line([10, 11, 10, 21], fill=rgba("grass_shadow"), width=2)
    pd.polygon([(10, 18), (4, 15), (7, 20)], fill=rgba("grass_lit"))
    pd.polygon([(10, 16), (16, 13), (13, 18)], fill=rgba("grass_mid"))
    pd.ellipse([3, 3, 11, 11], fill=rgba("poppy_red"))
    pd.ellipse([9, 3, 17, 11], fill=rgba("poppy_red"))
    pd.ellipse([6, 2, 14, 9], fill=rgba("poppy_coral"))
    pd.ellipse([6, 6, 14, 13], fill=rgba("poppy_red"))
    pd.ellipse([8, 5, 12, 9], fill=rgba("ink_deep"))
    pd.point((9, 6), fill=rgba("gold_glow"))
    pd.point((11, 6), fill=rgba("gold_glow"))
    pd.point((10, 8), fill=rgba("gold_amber"))
    pd.point((5, 5), fill=rgba("sakura_lit"))
    add_outline(pop, "ink_deep").save(OUT_DIR / "collect_poppy.png")

    # Unmistakable faceted Twilight Dew Crystal pickup (20x24)!
    cr = Image.new("RGBA", (20, 24), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cr)
    cd.polygon([(10, 2), (16, 10), (10, 21), (4, 10)], fill=rgba("water_bright"))
    cd.polygon([(10, 2), (10, 21), (4, 10)], fill=rgba("water_foam"))
    cd.polygon([(10, 7), (14, 10), (10, 17)], fill=rgba("sky_periwinkle"))
    cd.point((8, 6), fill=rgba("cloud_lit"))
    cd.point((7, 10), fill=rgba("cloud_lit"))
    add_outline(cr, "ink_indigo").save(OUT_DIR / "collect_crystal.png")


def main() -> None:
    print("[market] Generating village stalls, arch, 8 villagers & glowing collectibles...")
    build_market_stalls()
    build_market_arch()
    build_villagers_sheet()
    build_collectibles()
    print(f"[market] Wrote 5 new PNGs to {OUT_DIR}")


if __name__ == "__main__":
    main()
