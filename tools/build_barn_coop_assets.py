"""Build handcrafted pixel-art assets for the Village Barn Chicken Coop Race.

Locked 48-color palette (her-garden-2d/data/palette.json) and crisp 1px
#1b1224 ink_deep outlines matching companion_sheet.png and world props.

Outputs:
  - assets/world/chicken_sheet.png   (384x24: 16 frames of 24x24, 4 types x 4 poses)
      0..3:   White Clucker    (steady)   [strut0, strut1, flap_air, held_wiggle]
      4..7:   Amber Sprinter   (fast)     [strut0, strut1, flap_air, held_wiggle]
      8..11:  Speckled Hopper  (jumper)   [strut0, strut1, flap_air, held_wiggle]
      12..15: Golden Rooster   (2pt star) [strut0, strut1, flap_air, held_wiggle]
  - assets/world/barn_house.png      (112x88: warm rustic village timber barn)
  - assets/world/coop_pen.png        (120x48: 2 frames of 60x48 [closed, burst open])
  - assets/world/hay_bale.png        (32x20: bound golden straw bale)
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PAL_RAW = json.loads((ROOT / "data" / "palette.json").read_text(encoding="utf-8"))
HEX_MAP = {k: v for k, v in PAL_RAW["colors"].items()}
OUT_DIR = ROOT / "assets" / "world"
PREVIEW_DIR = Path(r"C:\Users\amans\.gemini\antigravity\brain\3d67798a-c06b-43cc-8ba8-2458a3096641\scratch")


def rgba(name: str, alpha: int = 255) -> tuple[int, int, int, int]:
    hx = HEX_MAP[name].lstrip("#")
    return (int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16), alpha)


def add_outline(img: Image.Image, outline_name: str = "ink_deep") -> Image.Image:
    pixels = np.array(img)
    alpha = pixels[:, :, 3] > 0
    dilated = alpha.copy()
    dilated[1:, :] |= alpha[:-1, :]
    dilated[:-1, :] |= alpha[1:, :]
    dilated[:, 1:] |= alpha[:, :-1]
    dilated[:, :-1] |= alpha[:, 1:]
    border = dilated & (~alpha)
    out_r, out_g, out_b, _ = rgba(outline_name)
    pixels[border] = (out_r, out_g, out_b, 255)
    return Image.fromarray(pixels)


def draw_chicken(kind: str, pose: str) -> Image.Image:
    im = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    styles = {
        "white":   ("cream_paper", "cloud_lit", "cloud_shadow", "poppy_red", "cloud_mid"),
        "amber":   ("gold_amber", "gold_glow", "soil_mid", "poppy_red", "poppy_coral"),
        "speckle": ("stone_lit", "cream_paper", "stone_shadow", "poppy_coral", "soil_pebble"),
        "rooster": ("gold_glow", "sky_cream", "gold_amber", "poppy_red", "mid_pine"),
    }
    body, lit, shade, comb, tail = styles[kind]

    bob = -1 if pose == "strut1" else -2 if pose == "flap_air" else 0
    tilt_x = 1 if (kind == "amber" and pose in ("strut0", "strut1")) else 0

    # Legs
    if pose == "flap_air":
        d.line([(10, 17 + bob), (8, 20 + bob)], fill=rgba("gold_amber"), width=1)
        d.line([(13, 17 + bob), (15, 20 + bob)], fill=rgba("gold_amber"), width=1)
    elif pose == "held_wiggle":
        d.line([(9, 17), (7, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(14, 17), (16, 21)], fill=rgba("gold_amber"), width=1)
    elif pose == "strut0":
        d.line([(9, 18), (7, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(13, 18), (15, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(6, 21), (8, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(14, 21), (16, 21)], fill=rgba("gold_amber"), width=1)
    else:
        d.line([(10, 18), (12, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(12, 18), (9, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(8, 21), (10, 21)], fill=rgba("gold_amber"), width=1)
        d.line([(11, 21), (13, 21)], fill=rgba("gold_amber"), width=1)

    # Tail plume (rooster gets tall sweeping emerald-pine arch!)
    if kind == "rooster":
        d.pieslice([1, 5 + bob, 11, 18 + bob], 140, 310, fill=rgba(tail))
        d.arc([2, 6 + bob, 10, 17 + bob], 150, 290, fill=rgba("grass_lit"), width=1)
    else:
        d.polygon([(4, 11 + bob), (8, 12 + bob), (7, 16 + bob), (3, 14 + bob)], fill=rgba(tail))

    # Plump body oval + shading + sunlit highlight
    d.ellipse([6 + tilt_x, 10 + bob, 18 + tilt_x, 19 + bob], fill=rgba(body))
    d.ellipse([6 + tilt_x, 14 + bob, 17 + tilt_x, 19 + bob], fill=rgba(shade))
    d.ellipse([8 + tilt_x, 10 + bob, 16 + tilt_x, 15 + bob], fill=rgba(lit))

    if kind == "speckle":
        for sx, sy in ((9, 13), (12, 15), (14, 12), (11, 16)):
            d.point((sx + tilt_x, sy + bob), fill=rgba("wood_dark"))

    # Head & neck
    hx = 15 + tilt_x
    hy = 8 + bob
    d.ellipse([hx - 3, hy - 3, hx + 4, hy + 4], fill=rgba(body))
    d.ellipse([hx - 2, hy - 3, hx + 3, hy + 1], fill=rgba(lit))

    # Comb & wattle
    if kind == "rooster":
        d.ellipse([hx - 3, hy - 6, hx, hy - 3], fill=rgba(comb))
        d.ellipse([hx - 1, hy - 7, hx + 2, hy - 3], fill=rgba(comb))
        d.ellipse([hx + 1, hy - 5, hx + 4, hy - 2], fill=rgba(comb))
    else:
        d.ellipse([hx - 1, hy - 5, hx + 3, hy - 2], fill=rgba(comb))
    d.ellipse([hx + 2, hy + 1, hx + 4, hy + 3], fill=rgba(comb))

    # Beak & expressive eye
    d.polygon([(hx + 3, hy - 1), (hx + 7, hy), (hx + 3, hy + 2)], fill=rgba("gold_amber"))
    d.point((hx + 1, hy - 1), fill=rgba("ink_deep"))
    d.point((hx + 2, hy - 1), fill=rgba("cloud_lit"))

    # Wings (wide fluttering arcs on flap_air / held_wiggle!)
    if pose in ("flap_air", "held_wiggle"):
        wing_y = 6 + bob if pose == "flap_air" else 7
        d.polygon([(8, 12 + bob), (12, wing_y), (15, 11 + bob), (12, 15 + bob)], fill=rgba(shade))
        d.line([(9, 12 + bob), (12, wing_y + 1)], fill=rgba(lit), width=1)
    else:
        d.arc([8 + tilt_x, 12 + bob, 15 + tilt_x, 17 + bob], 0, 180, fill=rgba(shade), width=1)

    return add_outline(im, "ink_deep")


def build_barn_house() -> Image.Image:
    im = Image.new("RGBA", (112, 88), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    # Rustic timber gable walls (deep warm barn crimson + cedar shading)
    d.rectangle([10, 34, 102, 86], fill=rgba("soil_dark"))
    d.rectangle([12, 36, 99, 85], fill=rgba("soil_mid"))
    for vx in range(18, 98, 8):
        d.line([(vx, 36), (vx, 85)], fill=rgba("soil_dark"), width=1)
    # Shadow band beneath eaves
    d.rectangle([10, 34, 102, 41], fill=rgba("wood_dark"))

    # Stepped gambrel barn roof (ink_plum + stone_mid + sunlit cream ridge)
    d.polygon([(4, 38), (22, 16), (56, 6), (90, 16), (108, 38)], fill=rgba("wood_dark"))
    d.polygon([(8, 36), (24, 18), (56, 9), (88, 18), (104, 36)], fill=rgba("poppy_red"))
    d.polygon([(8, 36), (24, 18), (56, 9), (56, 36)], fill=rgba("soil_dark"))
    for ry in range(16, 36, 5):
        d.line([(16, ry), (96, ry)], fill=rgba("wood_dark"), width=1)
    d.line([(24, 17), (56, 8), (88, 17)], fill=rgba("cream_paper"), width=2)

    # Hayloft arch window filled with glowing golden straw
    d.rectangle([45, 22, 67, 36], fill=rgba("wood_dark"))
    d.rectangle([47, 24, 65, 34], fill=rgba("gold_amber"))
    d.rectangle([49, 26, 63, 32], fill=rgba("gold_glow"))
    d.line([(47, 29), (65, 29)], fill=rgba("wood_dark"), width=1)
    d.line([(56, 24), (56, 34)], fill=rgba("wood_dark"), width=1)

    # Big cross-braced double barn doors
    d.rectangle([32, 49, 80, 86], fill=rgba("cream_paper"))
    d.rectangle([35, 52, 77, 85], fill=rgba("soil_dark"))
    d.rectangle([36, 53, 55, 84], fill=rgba("poppy_coral"))
    d.rectangle([57, 53, 76, 84], fill=rgba("soil_mid"))
    for dx0 in (36, 57):
        d.line([(dx0, 53), (dx0 + 19, 84)], fill=rgba("cream_paper"), width=2)
        d.line([(dx0 + 19, 53), (dx0, 84)], fill=rgba("cream_paper"), width=2)
    # Center iron latch
    d.rectangle([54, 68, 58, 72], fill=rgba("gold_glow"))

    # Cozy hanging brass barn lantern
    d.rectangle([20, 44, 26, 52], fill=rgba("gold_amber"))
    d.rectangle([21, 45, 25, 51], fill=rgba("gold_glow"))
    d.rectangle([22, 46, 24, 49], fill=rgba("cloud_lit"))
    d.line([(23, 40), (23, 44)], fill=rgba("ink_deep"), width=1)

    return add_outline(im, "ink_deep")


def build_coop_pen() -> Image.Image:
    sheet = Image.new("RGBA", (120, 48), (0, 0, 0, 0))
    for frame in range(2):
        im = Image.new("RGBA", (60, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        opened = frame == 1

        # Coop timber frame & interior shadow
        d.rectangle([6, 18, 54, 46], fill=rgba("wood_dark"))
        d.rectangle([9, 21, 51, 45], fill=rgba("ink_plum") if opened else rgba("soil_dark"))

        # Wooden vertical slats (front door intact or flung wide open!)
        if not opened:
            for sx in range(12, 50, 6):
                d.rectangle([sx, 21, sx + 2, 45], fill=rgba("wood_mid"))
                d.point((sx, 22), fill=rgba("soil_lit"))
            # Diagonal latch bar + golden padlock
            d.rectangle([10, 31, 50, 34], fill=rgba("soil_lit"))
            d.rectangle([27, 30, 33, 37], fill=rgba("gold_amber"))
            d.rectangle([28, 32, 32, 36], fill=rgba("gold_glow"))
        else:
            # Flung-open busted door hanging crooked on the right side!
            d.polygon([(46, 21), (58, 25), (56, 46), (44, 44)], fill=rgba("wood_mid"))
            d.polygon([(47, 22), (56, 25), (55, 44), (46, 43)], fill=rgba("soil_lit"))
            # Popped broken latch flying slightly left
            d.rectangle([18, 35, 22, 39], fill=rgba("gold_amber"))

        # Cozy peaked cedar shingle roof
        d.polygon([(2, 20), (30, 6), (58, 20)], fill=rgba("wood_dark"))
        d.polygon([(6, 18), (30, 9), (54, 18)], fill=rgba("soil_mid"))
        d.line([(6, 18), (30, 9), (54, 18)], fill=rgba("cream_paper"), width=2)
        d.line([(16, 14), (44, 14)], fill=rgba("wood_dark"), width=1)

        sheet.paste(add_outline(im, "ink_deep"), (frame * 60, 0))
    return sheet


def build_hay_bale() -> Image.Image:
    im = Image.new("RGBA", (32, 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([3, 5, 29, 18], fill=rgba("gold_amber"))
    d.rectangle([4, 6, 28, 12], fill=rgba("gold_glow"))
    d.rectangle([4, 13, 28, 17], fill=rgba("soil_lit"))
    for hx in range(5, 28, 4):
        d.line([(hx, 6), (hx + 1, 17)], fill=rgba("wood_mid"), width=1)
    # Two dark hemp binding straps
    d.rectangle([9, 5, 11, 18], fill=rgba("wood_dark"))
    d.rectangle([21, 5, 23, 18], fill=rgba("wood_dark"))
    return add_outline(im, "ink_deep")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

    chick_sheet = Image.new("RGBA", (24 * 16, 24), (0, 0, 0, 0))
    idx = 0
    for kind in ("white", "amber", "speckle", "rooster"):
        for pose in ("strut0", "strut1", "flap_air", "held_wiggle"):
            chick_sheet.paste(draw_chicken(kind, pose), (idx * 24, 0))
            idx += 1
    chick_path = OUT_DIR / "chicken_sheet.png"
    chick_sheet.save(chick_path)

    barn = build_barn_house()
    barn_path = OUT_DIR / "barn_house.png"
    barn.save(barn_path)

    coop = build_coop_pen()
    coop_path = OUT_DIR / "coop_pen.png"
    coop.save(coop_path)

    hay = build_hay_bale()
    hay_path = OUT_DIR / "hay_bale.png"
    hay.save(hay_path)

    # 3x contact sheet preview
    prev = Image.new("RGBA", (540, 260), (44, 34, 62, 255))
    prev.alpha_composite(barn.resize((224, 176), Image.NEAREST), (8, 8))
    prev.alpha_composite(coop.resize((240, 96), Image.NEAREST), (250, 12))
    prev.alpha_composite(hay.resize((96, 60), Image.NEAREST), (256, 122))
    for i in range(16):
        c = chick_sheet.crop((i * 24, 0, (i + 1) * 24, 24)).resize((32, 32), Image.NEAREST)
        prev.alpha_composite(c, (8 + (i % 8) * 34, 192 + (i // 8) * 34))
    prev.save(PREVIEW_DIR / "barn_coop_preview.png")

    print("SAVED barn coop assets OK:", chick_path.stat().st_size, barn_path.stat().st_size, coop_path.stat().st_size, hay_path.stat().st_size)


if __name__ == "__main__":
    main()
