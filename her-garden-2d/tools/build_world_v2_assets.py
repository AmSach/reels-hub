"""
World v2 Asset Builder for Poppy's Garden (480x270 16-bit Hi-Bit Edition).

Uses the locked 48-color palette from data/palette.json and writes strictly to
assets/world/ so assets/phase0/ remains 100% preserved.

Outputs:
  - companion_sheet.png   (384x48, 8x 48x48: idle, walk0, walk1, wave, crouch, rain_umbrella, nervous_rub, bouquet)
  - giant_cat.png         (192x48, 4x 48x48: sleep_in, sleep_out, yawn_wake, happy_aside)
  - red_umbrella.png      (48x40, red lacquer dome umbrella)
  - wind_bell.png         (48x24, 3x 16x24: idle, swing, glowing rung)
  - windbreak_wall.png    (24x32, carved mossy stone windbreak pillar)
  - frog_sheet.png        (48x16, 3x 16x16: sit, blink, leap)
  - butterfly_sheet.png   (48x12, 4x 12x12: gold up/down, sakura up/down)
  - polaroid_pickup.png   (20x16, retro pixel camera pickup)
  - photo_placeholder.png (240x160, dithered twilight frame for future real photos)
"""

from __future__ import annotations

import json
import math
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


def build_companion_sheet() -> None:
    """8-frame 48x48 expressive pixel sprite of the rare guiding companion NPC."""
    poses = [
        "idle",
        "walk0",
        "walk1",
        "wave",
        "crouch",
        "rain_umbrella",
        "nervous_rub",
        "bouquet",
    ]
    sheet = Image.new("RGBA", (48 * len(poses), 48), (0, 0, 0, 0))
    for idx, pose in enumerate(poses):
        im = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        bob = 6 if pose == "crouch" else (-1 if pose in ("walk1", "wave") else 0)
        lean = 1 if pose in ("walk0", "walk1", "crouch", "bouquet") else 0
        cx = 24 + lean
        feet_y = 43
        hip_y = 31 + bob
        sh_y = 20 + bob
        head_y = 13 + bob

        # Warm flowing amber-ochre scarf tail tucked behind shoulders (harmonizes w/ Poppy's red scarf!).
        sway_x = -2 if pose == "walk0" else (1 if pose == "walk1" else 0)
        sway_y = 1 if pose == "crouch" else (-1 if pose == "walk1" else 0)
        d.line(
            [(cx - 4, sh_y + 2), (cx - 8 + sway_x, sh_y + 5 + sway_y), (cx - 11 + sway_x, sh_y + 11 + sway_y)],
            fill=rgba("gold_amber"),
            width=4,
        )
        d.line(
            [(cx - 6 + sway_x, sh_y + 5 + sway_y), (cx - 10 + sway_x, sh_y + 11 + sway_y)],
            fill=rgba("gold_glow"),
            width=1,
        )
        d.line(
            [(cx - 4, sh_y + 3), (cx - 8 + sway_x, sh_y + 8 + sway_y)],
            fill=rgba("wood_mid"),
            width=1,
        )

        # Back dark walnut hair curtain + ear silhouette.
        d.ellipse([cx - 8, head_y - 6, cx + 6, head_y + 5], fill=rgba("wood_dark"))

        # Legs: charcoal cuffed trousers + warm leather lace-up boots w/ clear dynamic gait.
        leg_l, leg_r = (-3, 3)
        lift_l, lift_r = (0, 0)
        if pose == "walk0":
            leg_l, leg_r = (-7, 6)
            lift_l, lift_r = (2, 0)
        elif pose == "walk1":
            leg_l, leg_r = (6, -7)
            lift_l, lift_r = (0, 2)
        elif pose == "crouch":
            leg_l, leg_r = (-5, 6)
            lift_l, lift_r = (1, 0)
        elif pose == "bouquet":
            leg_l, leg_r = (-4, 5)
        for off, lift, shade, boot_col in (
            (leg_l, lift_l, "ink_indigo", "ink_earth"),
            (leg_r, lift_r, "stone_shadow", "wood_dark"),
        ):
            fy = feet_y - lift
            d.line([cx + off // 3, hip_y, cx + off, fy - 2], fill=rgba(shade), width=4)
            # Cuffed trouser ankle edge.
            d.line([cx + off - 2, fy - 4, cx + off + 2, fy - 4], fill=rgba("stone_mid"))
            # Leather boot + sole highlight.
            d.ellipse([cx + off - 3, fy - 3, cx + off + 4, fy], fill=rgba(boot_col))
            d.line([cx + off - 2, fy, cx + off + 3, fy], fill=rgba("ink_deep"))
            d.point((cx + off + 2, fy - 2), fill=rgba("soil_lit"))

        # Utility overshirt/coat (deep teal-slate matching mid_pine/sky_indigo) + cream Henley tee.
        d.polygon(
            [(cx - 6, sh_y + 1), (cx + 6, sh_y + 1), (cx + 8, hip_y + 4), (cx - 8, hip_y + 4)],
            fill=rgba("mid_pine"),
        )
        # Shaded back side of coat + soft rim light on front edge.
        d.polygon(
            [(cx - 6, sh_y + 1), (cx - 2, sh_y + 1), (cx - 3, hip_y + 4), (cx - 8, hip_y + 4)],
            fill=rgba("ink_indigo"),
        )
        d.polygon(
            [(cx - 1, sh_y + 1), (cx + 4, sh_y + 1), (cx + 3, hip_y + 3), (cx - 1, hip_y + 3)],
            fill=rgba("cream_paper"),
        )
        d.line([cx + 4, sh_y + 2, cx + 6, hip_y + 3], fill=rgba("water_bright"), width=1)
        d.line([cx - 5, sh_y + 4, cx + 5, sh_y + 4], fill=rgba("gold_amber"), width=2)
        d.line([cx - 4, sh_y + 3, cx + 4, sh_y + 3], fill=rgba("gold_glow"), width=1)
        # Tiny coat buttons + rolled cuff pocket.
        d.point((cx + 4, sh_y + 8), fill=rgba("wood_dark"))
        d.point((cx + 4, sh_y + 11), fill=rgba("wood_dark"))
        # Crossbody tan leather satchel strap & tiny brass buckle!
        d.line([cx - 4, sh_y + 2, cx + 5, hip_y + 1], fill=rgba("wood_mid"), width=2)
        d.rectangle([cx - 7, hip_y - 1, cx - 2, hip_y + 4], fill=rgba("wood_dark"))
        d.rectangle([cx - 6, hip_y, cx - 3, hip_y + 3], fill=rgba("soil_lit"))
        d.point((cx - 5, hip_y + 1), fill=rgba("gold_glow"))

        # Expressive arms & held storytelling props per cameo pose!
        if pose == "wave":
            d.line([cx + 4, sh_y + 2, cx + 11, head_y - 3], fill=rgba("mid_pine"), width=3)
            d.line([cx + 9, head_y - 2, cx + 11, head_y - 3], fill=rgba("cream_paper"), width=2)
            d.ellipse([cx + 10, head_y - 6, cx + 13, head_y - 3], fill=rgba("sky_peach"))
            d.point((cx + 12, head_y - 5), fill=rgba("cloud_lit"))
        elif pose == "crouch":
            # Guiding arm pointing clearly east toward the stone windbreak wall.
            d.line([cx + 4, sh_y + 2, cx + 13, sh_y + 3], fill=rgba("mid_pine"), width=3)
            d.line([cx + 11, sh_y + 3, cx + 14, sh_y + 3], fill=rgba("sky_peach"), width=2)
            d.point((cx + 15, sh_y + 3), fill=rgba("cloud_lit"))
        elif pose == "rain_umbrella":
            # Hand lifting wooden umbrella shaft (rendered beside him in rain scene!).
            d.line([cx + 4, sh_y + 2, cx + 9, sh_y - 2], fill=rgba("mid_pine"), width=3)
            d.ellipse([cx + 8, sh_y - 4, cx + 11, sh_y - 1], fill=rgba("sky_peach"))
            d.line([cx + 9, sh_y - 10, cx + 9, sh_y + 1], fill=rgba("wood_dark"), width=2)
        elif pose == "nervous_rub":
            # Hand shyly scratching back of neck/hair before asking!
            d.line([cx - 3, sh_y + 2, cx - 9, head_y + 1], fill=rgba("mid_pine"), width=3)
            d.ellipse([cx - 9, head_y - 2, cx - 6, head_y + 1], fill=rgba("sky_peach"))
            # Small subtle sweatdrop beside temple for human warmth.
            d.point((cx + 8, head_y - 3), fill=rgba("water_bright"))
            d.point((cx + 8, head_y - 2), fill=rgba("water_foam"))
        elif pose == "bouquet":
            # Two hands gently presenting a lush kraft-wrapped wildflower & poppy bouquet!
            d.line([cx + 4, sh_y + 2, cx + 10, sh_y + 2], fill=rgba("mid_pine"), width=3)
            d.line([cx + 2, sh_y + 4, cx + 9, sh_y + 4], fill=rgba("ink_indigo"), width=2)
            # Kraft paper wrap cone.
            d.polygon([(cx + 9, sh_y + 7), (cx + 14, sh_y + 7), (cx + 16, sh_y - 2), (cx + 7, sh_y - 2)], fill=rgba("soil_lit"))
            d.line([cx + 9, sh_y + 4, cx + 14, sh_y + 4], fill=rgba("poppy_red"), width=2)
            # Stems & layered blooms (red poppy, sakura pink, cream daisy, golden center!).
            d.line([cx + 10, sh_y - 1, cx + 10, sh_y - 5], fill=rgba("grass_lit"), width=2)
            d.line([cx + 13, sh_y - 1, cx + 14, sh_y - 6], fill=rgba("grass_shadow"), width=2)
            d.ellipse([cx + 6, sh_y - 9, cx + 12, sh_y - 3], fill=rgba("poppy_red"))
            d.ellipse([cx + 10, sh_y - 10, cx + 16, sh_y - 4], fill=rgba("sakura_lit"))
            d.ellipse([cx + 12, sh_y - 7, cx + 17, sh_y - 2], fill=rgba("cream_paper"))
            d.point((cx + 9, sh_y - 6), fill=rgba("gold_glow"))
            d.point((cx + 13, sh_y - 7), fill=rgba("gold_amber"))
            # Tiny tucked cream envelope peeking from bouquet ribbon!
            d.rectangle([cx + 11, sh_y - 2, cx + 16, sh_y + 2], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
            d.point((cx + 13, sh_y), fill=rgba("poppy_red"))
        elif pose == "walk0":
            d.line([cx + 4, sh_y + 2, cx + 8, hip_y], fill=rgba("mid_pine"), width=3)
            d.point((cx + 8, hip_y), fill=rgba("sky_peach"))
        elif pose == "walk1":
            d.line([cx + 3, sh_y + 2, cx - 1, hip_y + 1], fill=rgba("mid_pine"), width=3)
            d.point((cx - 1, hip_y + 1), fill=rgba("sky_peach"))
        else:
            # Relaxed hand near coat pocket!
            d.line([cx + 3, sh_y + 2, cx + 5, hip_y], fill=rgba("mid_pine"), width=3)
            d.point((cx + 5, hip_y), fill=rgba("sky_peach"))

        # Expressive warm face (matching Poppy's gentle 16-bit clarity!).
        d.ellipse([cx - 6, head_y - 6, cx + 7, head_y + 6], fill=rgba("cream_paper"))
        d.ellipse([cx - 5, head_y - 5, cx + 6, head_y + 5], fill=rgba("sky_peach"))
        d.ellipse([cx - 5, head_y - 5, cx + 5, head_y + 3], fill=rgba("cloud_lit"))
        ex = cx + 1
        if pose in ("wave", "bouquet"):
            # Warm upturned crescent eyes on joyful wave/bouquet moments (clean blush cheeks!).
            d.line([ex + 1, head_y, ex + 2, head_y - 1, ex + 3, head_y], fill=rgba("ink_deep"))
            d.point((ex + 1, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex + 4, head_y + 2), fill=rgba("sakura_mid"))
            d.line([ex + 2, head_y + 4, ex + 4, head_y + 3], fill=rgba("ink_earth"))
        elif pose == "nervous_rub":
            d.rectangle([ex + 1, head_y - 1, ex + 2, head_y + 1], fill=rgba("ink_deep"))
            d.point((ex + 2, head_y - 1), fill=rgba("cloud_lit"))
            d.point((ex, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex + 4, head_y + 2), fill=rgba("sakura_mid"))
            d.line([ex + 2, head_y + 4, ex + 3, head_y + 4], fill=rgba("ink_earth"))
        elif pose == "crouch":
            d.rectangle([ex + 1, head_y - 1, ex + 2, head_y + 1], fill=rgba("ink_deep"))
            d.point((ex + 2, head_y - 1), fill=rgba("cloud_lit"))
            d.line([ex, head_y - 3, ex + 3, head_y - 2], fill=rgba("wood_dark"))
            d.line([ex + 2, head_y + 3, ex + 4, head_y + 3], fill=rgba("ink_earth"))
        else:
            d.rectangle([ex + 1, head_y - 2, ex + 2, head_y + 1], fill=rgba("ink_deep"))
            d.point((ex + 2, head_y - 2), fill=rgba("cloud_lit"))
            d.point((ex + 1, head_y + 2), fill=rgba("sakura_mid"))
            d.line([ex + 2, head_y + 3, ex + 4, head_y + 2], fill=rgba("ink_earth"))

        # Lush layered espresso-walnut messy hair with side bangs & warm sunlight glint!
        d.pieslice([cx - 8, head_y - 9, cx + 8, head_y + 2], 165, 360, fill=rgba("wood_dark"))
        d.ellipse([cx - 7, head_y - 9, cx + 5, head_y - 2], fill=rgba("ink_earth"))
        d.polygon([(cx - 8, head_y - 2), (cx - 1, head_y - 5), (cx - 6, head_y + 4)], fill=rgba("wood_dark"))
        d.polygon([(cx - 1, head_y - 5), (cx + 3, head_y - 1), (cx + 1, head_y - 6)], fill=rgba("wood_dark"))
        d.polygon([(cx + 2, head_y - 5), (cx + 7, head_y - 1), (cx + 5, head_y - 6)], fill=rgba("wood_dark"))
        d.line([cx - 4, head_y - 8, cx + 2, head_y - 8], fill=rgba("wood_mid"))
        d.line([cx - 4, head_y - 6, cx + 2, head_y - 6], fill=rgba("soil_lit"))
        d.point((cx - 1, head_y - 7), fill=rgba("sky_peach"))

        sheet.paste(add_outline(im, "ink_deep"), (idx * 48, 0))
    sheet.save(OUT_DIR / "companion_sheet.png")


def build_giant_cat() -> None:
    """4-frame 48x48 sleepy calico shrine cat blocking the Bamboo bonus alcove."""
    sheet = Image.new("RGBA", (192, 48), (0, 0, 0, 0))
    for i in range(4):
        im = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        breath = 1 if i == 1 else 0
        awake = i >= 2
        happy = i == 3

        # Big cozy curled body cushion.
        d.ellipse([5, 22 - breath, 42, 44], fill=rgba("cream_paper"))
        d.ellipse([8, 24 - breath, 39, 41], fill=rgba("cloud_lit"))
        # Warm calico amber & dark plum back patches.
        d.ellipse([18, 23 - breath, 34, 34 - breath], fill=rgba("gold_amber"))
        d.ellipse([28, 26 - breath, 39, 36 - breath], fill=rgba("wood_dark"))
        # Tail curling playfully around right edge.
        tail_y = 26 if happy else 33
        d.line([39, 37, 44, tail_y], fill=rgba("gold_amber"), width=4)
        d.ellipse([42, tail_y - 2, 45, tail_y + 2], fill=rgba("cream_paper"))

        # Round sleepy head on left!
        hy = 24 if awake else 27 - breath
        d.ellipse([6, hy - 7, 25, hy + 11], fill=rgba("cream_paper"))
        d.ellipse([8, hy - 5, 23, hy + 9], fill=rgba("cloud_lit"))
        # Cat ears.
        d.polygon([(8, hy - 5), (10, hy - 14), (15, hy - 6)], fill=rgba("gold_amber"))
        d.polygon([(17, hy - 6), (22, hy - 14), (24, hy - 5)], fill=rgba("wood_dark"))
        d.point((10, hy - 9), fill=rgba("sakura_lit"))
        d.point((21, hy - 9), fill=rgba("sakura_lit"))
        # Red shrine collar bell!
        d.line([10, hy + 9, 22, hy + 9], fill=rgba("poppy_red"), width=2)
        d.ellipse([14, hy + 9, 18, hy + 13], fill=rgba("gold_glow"), outline=rgba("ink_deep"))

        # Expressive face.
        if happy:
            d.line([10, hy + 1, 12, hy - 1, 14, hy + 1], fill=rgba("ink_deep"))
            d.line([17, hy + 1, 19, hy - 1, 21, hy + 1], fill=rgba("ink_deep"))
        elif awake:
            d.rectangle([11, hy - 1, 13, hy + 2], fill=rgba("ink_deep"))
            d.rectangle([18, hy - 1, 20, hy + 2], fill=rgba("ink_deep"))
            d.point((12, hy - 1), fill=rgba("cloud_lit"))
            d.point((19, hy - 1), fill=rgba("cloud_lit"))
            d.ellipse([14, hy + 3, 17, hy + 6], fill=rgba("poppy_coral"))
        else:
            d.line([10, hy + 1, 13, hy + 2], fill=rgba("ink_deep"))
            d.line([18, hy + 2, 21, hy + 1], fill=rgba("ink_deep"))
        d.point((15, hy + 2), fill=rgba("sakura_mid"))
        d.line([6, hy + 2, 9, hy + 2], fill=rgba("stone_shadow"))
        d.line([22, hy + 2, 25, hy + 2], fill=rgba("stone_shadow"))
        sheet.paste(add_outline(im, "ink_deep"), (i * 48, 0))
    sheet.save(OUT_DIR / "giant_cat.png")


def build_umbrella_and_props() -> None:
    # Red lacquer dome umbrella (48x40).
    umb = Image.new("RGBA", (48, 40), (0, 0, 0, 0))
    ud = ImageDraw.Draw(umb)
    ud.line([24, 14, 24, 38], fill=rgba("wood_dark"), width=2)
    ud.line([24, 37, 27, 38, 28, 35], fill=rgba("wood_mid"))
    ud.pieslice([3, 3, 45, 31], 180, 360, fill=rgba("poppy_red"))
    ud.pieslice([7, 5, 34, 27], 180, 360, fill=rgba("poppy_coral"))
    ud.pieslice([13, 6, 25, 19], 180, 360, fill=rgba("sakura_lit"))
    for rx in (11, 24, 37):
        ud.line([24, 3, rx, 17], fill=rgba("ink_earth"))
    ud.line([3, 17, 45, 17], fill=rgba("cream_paper"))
    ud.ellipse([22, 1, 26, 4], fill=rgba("gold_glow"))
    add_outline(umb, "ink_deep").save(OUT_DIR / "red_umbrella.png")

    # Hanging iron wind-bell (3x 16x24: idle, swing, glowing rung).
    bells = Image.new("RGBA", (48, 24), (0, 0, 0, 0))
    for i in range(3):
        b = Image.new("RGBA", (16, 24), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b)
        sway = -2 if i == 1 else (2 if i == 2 else 0)
        bd.line([8, 0, 8 + sway // 2, 5], fill=rgba("ink_deep"))
        dome_col = "gold_glow" if i == 2 else "water_bright"
        hi_col = "cloud_lit" if i == 2 else "water_foam"
        bd.ellipse([4 + sway // 2, 4, 12 + sway // 2, 12], fill=rgba(dome_col), outline=rgba("ink_deep"))
        bd.point((6 + sway // 2, 6), fill=rgba(hi_col))
        bd.line([8 + sway // 2, 12, 8 + sway, 16], fill=rgba("ink_earth"))
        bd.rectangle([6 + sway, 15, 10 + sway, 22], fill=rgba("poppy_red" if i != 2 else "sakura_lit"), outline=rgba("ink_deep"))
        bells.paste(b, (i * 16, 0))
    bells.save(OUT_DIR / "wind_bell.png")

    # Sturdy mossy windbreak stone pillar (24x32).
    wb = Image.new("RGBA", (24, 32), (0, 0, 0, 0))
    wbd = ImageDraw.Draw(wb)
    wbd.rectangle([2, 6, 21, 30], fill=rgba("stone_shadow"))
    for row_i, ry in enumerate((7, 15, 23)):
        off = 4 if (row_i % 2) else 0
        for bx in range(2 + off, 20, 10):
            wbd.rectangle([bx, ry, min(20, bx + 8), min(29, ry + 6)], fill=rgba("stone_mid"))
            wbd.line([bx, ry, min(19, bx + 7), ry], fill=rgba("stone_lit"))
    # Mossy cap cushion flagging safe crouch zone.
    wbd.rectangle([1, 2, 22, 6], fill=rgba("grass_shadow"))
    wbd.line([2, 2, 21, 2], fill=rgba("grass_lit"))
    wbd.line([5, 3, 12, 3], fill=rgba("grass_gold"))
    add_outline(wb, "ink_deep").save(OUT_DIR / "windbreak_wall.png")

    # Lilypad frogs (3x 16x16: sit, blink, leap).
    frogs = Image.new("RGBA", (48, 16), (0, 0, 0, 0))
    for i in range(3):
        f = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        fd = ImageDraw.Draw(f)
        if i == 2:
            fd.ellipse([3, 4, 12, 10], fill=rgba("grass_lit"))
            fd.line([2, 9, 5, 13], fill=rgba("grass_mid"), width=2)
            fd.line([11, 9, 14, 13], fill=rgba("grass_mid"), width=2)
            fd.point((10, 5), fill=rgba("ink_deep"))
        else:
            fd.ellipse([3, 7, 13, 14], fill=rgba("grass_mid"))
            fd.ellipse([4, 8, 12, 12], fill=rgba("grass_lit"))
            fd.point((6, 6), fill=rgba("grass_gold"))
            fd.point((10, 6), fill=rgba("grass_gold"))
            if i == 1:
                fd.point((6, 7), fill=rgba("ink_deep"))
                fd.point((10, 7), fill=rgba("ink_deep"))
            else:
                fd.point((6, 7), fill=rgba("cloud_lit"))
                fd.point((10, 7), fill=rgba("cloud_lit"))
                fd.point((6, 8), fill=rgba("ink_deep"))
                fd.point((10, 8), fill=rgba("ink_deep"))
        frogs.paste(add_outline(f, "ink_indigo"), (i * 16, 0))
    frogs.save(OUT_DIR / "frog_sheet.png")

    # Fluttering pixel butterflies (4x 12x12: gold up/down, sakura up/down).
    bfly = Image.new("RGBA", (48, 12), (0, 0, 0, 0))
    for i in range(4):
        im = Image.new("RGBA", (12, 12), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        col = "gold_glow" if i < 2 else "sakura_lit"
        trim = "poppy_coral" if i < 2 else "sky_periwinkle"
        up = (i % 2) == 0
        if up:
            d.polygon([(5, 6), (2, 2), (5, 3)], fill=rgba(col))
            d.polygon([(6, 6), (9, 2), (6, 3)], fill=rgba(col))
            d.point((3, 3), fill=rgba(trim))
            d.point((8, 3), fill=rgba(trim))
        else:
            d.polygon([(5, 6), (1, 6), (4, 9)], fill=rgba(col))
            d.polygon([(6, 6), (10, 6), (7, 9)], fill=rgba(col))
            d.point((2, 7), fill=rgba(trim))
            d.point((9, 7), fill=rgba(trim))
        d.line([5, 5, 5, 8], fill=rgba("ink_deep"))
        bfly.paste(im, (i * 12, 0))
    bfly.save(OUT_DIR / "butterfly_sheet.png")

    # Retro Polaroid camera pickup (20x16).
    cam = Image.new("RGBA", (20, 16), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cam)
    cd.rectangle([2, 4, 17, 13], fill=rgba("cream_paper"))
    cd.rectangle([2, 4, 17, 7], fill=rgba("stone_shadow"))
    cd.rectangle([13, 2, 16, 4], fill=rgba("poppy_red"))
    cd.ellipse([7, 6, 13, 12], fill=rgba("ink_indigo"))
    cd.ellipse([8, 7, 12, 11], fill=rgba("water_bright"))
    cd.point((9, 8), fill=rgba("water_foam"))
    cd.rectangle([4, 8, 5, 9], fill=rgba("gold_glow"))
    add_outline(cam, "ink_deep").save(OUT_DIR / "polaroid_pickup.png")

    # Atmospheric pixel placeholder for Polaroid shrine frames (until real photos supplied).
    yy, xx = np.mgrid[0:160, 0:240].astype(np.float32)
    bayer = (
        np.tile(
            np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32) / 16.0,
            (40, 60),
        )
    )
    ramp = [PAL["sky_indigo"], PAL["sky_mauve"], PAL["sky_coral"], PAL["sky_peach"], PAL["sky_cream"]]
    grad = np.clip(yy / 120.0, 0.0, 1.0) * (len(ramp) - 1)
    idx = np.floor(grad).astype(np.int32)
    frac = grad - idx
    chosen = np.where(frac > bayer * 0.9, np.minimum(idx + 1, len(ramp) - 1), idx)
    rgb = np.array(ramp, dtype=np.uint8)[chosen]
    card = Image.fromarray(np.concatenate([rgb, np.full((160, 240, 1), 255, dtype=np.uint8)], axis=2))
    pd = ImageDraw.Draw(card)
    # Soft distant rolling hill silhouette.
    pts = [(0, 160)] + [(x, int(116 + math.sin(x * 0.03) * 12)) for x in range(0, 241, 8)] + [(240, 160)]
    pd.polygon(pts, fill=rgba("far_plum"))
    pd.ellipse([172, 34, 206, 68], fill=rgba("sky_cream"))
    card.save(OUT_DIR / "photo_placeholder.png")


def main() -> None:
    print("[world_v2] Generating living-world sprites...")
    build_companion_sheet()
    build_giant_cat()
    build_umbrella_and_props()
    print(f"[world_v2] Wrote 9 new sprites to {OUT_DIR}")


if __name__ == "__main__":
    main()
