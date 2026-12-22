"""
Builds an art-matched meadow near-terrace parallax layer replacing the plain beige
Phase 0 cottage in live gameplay (leaves assets/phase0/ strictly untouched!).
Output: her-garden-2d/assets/world/bg_meadow_near.png (480x270, seamless horizontal wrap)
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, Tuple

import numpy as np
from PIL import Image, ImageDraw

PROJECT_ROOT = Path("E:/creative-code-reels/her-garden-2d")
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_PATH = PROJECT_ROOT / "assets" / "world" / "bg_meadow_near.png"
HOUSES_PATH = PROJECT_ROOT / "assets" / "world" / "village_houses.png"

W, H = 480, 270
BAYER_4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)

PAL: Dict[str, Tuple[int, int, int]] = {
    k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16))
    for k, v in json.loads(PALETTE_PATH.read_text(encoding="utf-8"))["colors"].items()
}


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    r, g, b = PAL[name]
    return (r, g, b, alpha)


def hill_height(x: int) -> int:
    t = (x % W) / W * math.tau
    # Gentle seamless rolling meadow hills matching the valley terrace line.
    return int(round(202 - 14 * math.sin(t) - 6 * math.sin(t * 2.0 + 0.8) - 3 * math.cos(t * 3.0)))


def build_meadow_near() -> Image.Image:
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = im.load()

    # Step 1: Rolling Bayer-dithered green meadow hills with sunlit crest rim & wildflower specks.
    grass_lit = PAL["grass_mid"]
    grass_mid = PAL["grass_shadow"]
    grass_deep = PAL["grass_deep"]
    for x in range(W):
        top = hill_height(x)
        for y in range(top, H):
            depth = y - top
            thr = BAYER_4[y & 3][x & 3] / 16.0
            if depth < 2:
                col = grass_lit
            elif depth < 12:
                t = (depth - 2) / 10.0
                col = grass_lit if thr > t else grass_mid
            elif depth < 28:
                t = (depth - 12) / 16.0
                col = grass_mid if thr > t else grass_deep
            else:
                col = grass_deep
            px[x, y] = (col[0], col[1], col[2], 255)

    d = ImageDraw.Draw(im)

    # Step 2: Mossy low stone garden wall seamlessly anchored into the meadow hill on the left (x=0..186).
    for wx in range(0, 186, 8):
        wh = 16
        wy_bot = hill_height(wx + 4) + 2
        wy_top = wy_bot - wh
        d.rectangle([wx, wy_top, wx + 7, wy_bot], fill=rgba("stone_shadow"))
        d.rectangle([wx + 1, wy_top + 2, wx + 6, wy_bot - 1], fill=rgba("stone_mid"))
        d.line([wx, wy_top, wx + 7, wy_top], fill=rgba("stone_lit"))
        if wx % 24 == 0:
            # Tiny trailing moss tufts softening the stone wall top.
            d.rectangle([wx + 1, wy_top, wx + 4, wy_top + 2], fill=rgba("grass_mid"))
            d.point((wx + 2, wy_top - 1), fill=rgba("grass_lit"))

    # Step 3: Cohesive Ghibli terracotta-and-timber cottage pasted directly from village_houses.png (Cell 0)
    # scaled softly to fit the mid-distance hill so art style, windows, roof tiles, and ink match 100%!
    houses = Image.open(HOUSES_PATH).convert("RGBA")
    cottage_raw = houses.crop((0, 0, 128, 112))
    cottage_scaled = cottage_raw.resize((88, 77), Image.NEAREST)
    # Gentle cool atmospheric tint (tiny blend toward valley dusk plum so it sits comfortably behind foreground grass).
    arr = np.array(cottage_scaled, dtype=np.float32)
    mask = arr[:, :, 3] > 20
    arr[mask, 0] = arr[mask, 0] * 0.88 + 42 * 0.12
    arr[mask, 1] = arr[mask, 1] * 0.88 + 38 * 0.12
    arr[mask, 2] = arr[mask, 2] * 0.90 + 58 * 0.10
    cottage_tinted = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

    cx = 76
    cy = hill_height(cx + 44) - 73
    # Cozy cobblestone terrace apron anchoring the cottage solidly into the sloped hill (zero floating stilts!).
    d.rectangle([cx + 4, cy + 70, cx + 84, hill_height(cx + 44) + 12], fill=rgba("stone_shadow"))
    d.rectangle([cx + 6, cy + 72, cx + 82, hill_height(cx + 44) + 8], fill=rgba("stone_mid"))
    im.alpha_composite(cottage_tinted, (cx, cy))

    # Step 4: Soft garden hedges, tiny flower bushes & winding distant lantern post beside the cottage!
    def draw_bush(bx: int, by: int, rad: int, flower_col: str | None = None) -> None:
        d.ellipse([bx - rad, by - rad + 2, bx + rad, by + rad // 2], fill=rgba("grass_deep"))
        d.ellipse([bx - rad + 1, by - rad, bx + rad - 1, by + rad // 2 - 2], fill=rgba("grass_shadow"))
        d.ellipse([bx - rad + 3, by - rad + 1, bx + rad - 4, by - 2], fill=rgba("grass_mid"))
        if flower_col:
            for fx, fy in ((bx - 3, by - 4), (bx + 2, by - 6), (bx + 5, by - 2)):
                d.rectangle([fx, fy, fx + 1, fy + 1], fill=rgba(flower_col))

    draw_bush(cx + 2, cy + 74, 10, "poppy_red")
    draw_bush(cx + 84, cy + 74, 11, "sakura_lit")
    draw_bush(cx + 96, hill_height(cx + 96) + 2, 8, "gold_glow")

    # Distant cedar garden lamp post with warm glow beside the right hedge.
    lx = cx + 104
    ly = hill_height(lx)
    d.rectangle([lx, ly - 18, lx + 1, ly + 1], fill=rgba("ink_earth"))
    d.rectangle([lx - 2, ly - 22, lx + 3, ly - 17], fill=rgba("gold_amber"))
    d.rectangle([lx - 1, ly - 21, lx + 2, ly - 18], fill=rgba("gold_glow"))
    d.line([lx - 3, ly - 22, lx + 4, ly - 22], fill=rgba("ink_deep"))

    # Step 5: Delicate distant meadow wildflowers along the rolling crest right of the cottage (x=210..476).
    for fx in range(208, W - 4, 17):
        fy = hill_height(fx)
        fc = ("poppy_red", "sakura_lit", "gold_glow", "cloud_lit")[(fx // 17) % 4]
        d.point((fx, fy - 1), fill=rgba("grass_lit"))
        d.point((fx, fy - 2), fill=rgba(fc))
        d.point((fx + 1, fy - 2), fill=rgba(fc))

    # Step 6: Tiny cozy stone stepping fence along the far eastern slope (x=360..438) for visual balance.
    for px_f in range(360, 442, 12):
        py_f = hill_height(px_f)
        d.rectangle([px_f, py_f - 8, px_f + 2, py_f + 1], fill=rgba("wood_dark"))
        d.point((px_f, py_f - 8), fill=rgba("wood_mid"))
        if px_f + 12 < 442:
            ny = hill_height(px_f + 12)
            d.line([px_f + 2, py_f - 5, px_f + 12, ny - 5], fill=rgba("wood_mid"))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    im.save(OUT_PATH)
    print(f"Wrote {OUT_PATH} ({W}x{H})")
    return im


if __name__ == "__main__":
    build_meadow_near()
