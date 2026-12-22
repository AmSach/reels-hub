"""Build handcrafted 14-frame 48x48 Heroic Action Sprite Sheet for R.

Matches build_world_v2_assets.py::build_companion_sheet() pixel-for-pixel in
palette, hair, teal coat, amber scarf, leather satchel, proportions, and 1px
#1b1224 ink_deep outline so R. transitions seamlessly from cameos into heroic
rescues, broomstick combat, injured moments, and gentle caring scenes.

Frames (672 x 48):
  0: sprint_0        (explosive forward dash stride A)
  1: sprint_1        (explosive forward dash stride B, airborne drive)
  2: skid_stop       (heel-digging braking crouch, coat & scarf flared forward)
  3: hero_kneel      (one-knee chivalrous kneel checking on Poppy)
  4: satchel_reach   (kneeling forward reaching into open First-Aid satchel)
  5: bandaid_apply   (kneeling gentle reach forward holding warm heart band-aid)
  6: guard_stance    (wide braced two-handed martial-arts broom guard)
  7: swing_coil      (torso twisted back, two-handed high overhead backswing)
  8: swing_strike    (full-extension forward lunge follow-through strike)
  9: air_vault       (airborne high knee-tuck heroic leap!)
 10: heart_smile     (standing tall, warm hand resting over heart/collar)
 11: wince_hand      (gentle hunch holding scraped right palm against chest)
 12: injured_kneel   (down heavily on one knee, head bowed, clutching hurt arm)
 13: limp_step       (slight hunch guarding hurt arm, dragging rear boot forward)
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PAL_PATH = ROOT / "data" / "palette.json"
OUT_DIR = ROOT / "assets" / "world"
PREVIEW_DIR = Path(r"C:\Users\amans\.gemini\antigravity\brain\3d67798a-c06b-43cc-8ba8-2458a3096641\scratch")

PAL_RAW = json.loads(PAL_PATH.read_text(encoding="utf-8"))
HEX_MAP = {k: v for k, v in PAL_RAW["colors"].items()}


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


POSES = [
    "sprint_0",
    "sprint_1",
    "skid_stop",
    "hero_kneel",
    "satchel_reach",
    "bandaid_apply",
    "guard_stance",
    "swing_coil",
    "swing_strike",
    "air_vault",
    "heart_smile",
    "wince_hand",
    "injured_kneel",
    "limp_step",
]


def draw_leg(d: ImageDraw.ImageDraw, hip: tuple[int, int], foot: tuple[int, int], trouser: str, boot: str) -> None:
    d.line([hip, (foot[0], foot[1] - 2)], fill=rgba(trouser), width=4)
    d.line([(foot[0] - 2, foot[1] - 4), (foot[0] + 2, foot[1] - 4)], fill=rgba("stone_mid"))
    d.ellipse([foot[0] - 3, foot[1] - 3, foot[0] + 4, foot[1]], fill=rgba(boot))
    d.line([foot[0] - 2, foot[1], foot[0] + 3, foot[1]], fill=rgba("ink_deep"))
    d.point((foot[0] + 2, foot[1] - 2), fill=rgba("soil_lit"))


def draw_pose(pose: str) -> Image.Image:
    im = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    # Pose body offsets (head_cx, head_cy, sh_cx, sh_cy, hip_cx, hip_cy, coat_flare)
    cfg = {
        "sprint_0":      (28, 15, 25, 22, 20, 32, 4),
        "sprint_1":      (29, 13, 26, 20, 21, 30, 5),
        "skid_stop":     (20, 17, 22, 23, 25, 34, 4),
        "hero_kneel":    (26, 20, 24, 26, 22, 36, 3),
        "satchel_reach": (27, 21, 25, 27, 22, 37, 3),
        "bandaid_apply": (27, 20, 25, 26, 22, 36, 3),
        "guard_stance":  (25, 15, 24, 21, 23, 32, 3),
        "swing_coil":    (22, 14, 21, 20, 22, 31, 4),
        "swing_strike":  (29, 15, 27, 21, 21, 32, 5),
        "air_vault":     (26, 11, 24, 18, 22, 28, 5),
        "heart_smile":   (24, 13, 24, 20, 24, 31, 2),
        "wince_hand":    (23, 15, 23, 22, 24, 32, 2),
        "injured_kneel": (26, 22, 23, 28, 21, 38, 3),
        "limp_step":     (26, 16, 24, 23, 22, 33, 3),
    }
    hx, hy, sx, sy, px, py, flare = cfg[pose]

    # Step 1: Dramatic trailing amber-ochre scarf whipped dynamically behind R.!
    if pose in ("sprint_0", "sprint_1"):
        pts = [(sx - 3, sy + 2), (sx - 11, sy + 1), (sx - 18, sy - 2 if pose == "sprint_1" else sy + 2)]
    elif pose == "skid_stop":
        pts = [(sx - 2, sy + 2), (sx + 6, sy + 3), (sx + 13, sy + 4)]
    elif pose in ("hero_kneel", "satchel_reach", "bandaid_apply", "injured_kneel"):
        pts = [(sx - 4, sy + 2), (sx - 10, sy + 5), (sx - 14, sy + 9)]
    elif pose == "swing_strike":
        pts = [(sx - 4, sy + 2), (sx - 12, sy), (sx - 19, sy + 1)]
    elif pose == "swing_coil":
        pts = [(sx + 2, sy + 2), (sx + 9, sy + 4), (sx + 13, sy + 8)]
    elif pose == "air_vault":
        pts = [(sx - 3, sy + 2), (sx - 10, sy + 6), (sx - 15, sy + 12)]
    else:
        pts = [(sx - 4, sy + 2), (sx - 8, sy + 6), (sx - 11, sy + 12)]

    d.line(pts, fill=rgba("gold_amber"), width=4)
    d.line(pts[1:], fill=rgba("gold_glow"), width=1)
    d.line(pts[:2], fill=rgba("wood_mid"), width=1)

    # Step 2: Back dark walnut hair curtain.
    d.ellipse([hx - 8, hy - 6, hx + 6, hy + 5], fill=rgba("wood_dark"))

    # Step 3: Legs & boots with wide range of motion!
    if pose == "sprint_0":
        draw_leg(d, (px, py), (px - 11, 41), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 1, py), (px + 12, 43), "stone_shadow", "wood_dark")
    elif pose == "sprint_1":
        draw_leg(d, (px, py), (px - 9, 39), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 11, 37), "stone_shadow", "wood_dark")
    elif pose == "skid_stop":
        draw_leg(d, (px, py), (px + 6, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px, py), (px - 9, 43), "stone_shadow", "wood_dark")
    elif pose in ("hero_kneel", "satchel_reach", "bandaid_apply"):
        # Back knee resting softly on ground, front knee planted upright!
        draw_leg(d, (px - 2, py), (px - 8, 43), "ink_indigo", "ink_earth")
        d.ellipse([px - 4, 39, px + 1, 43], fill=rgba("ink_indigo"))
        draw_leg(d, (px + 2, py), (px + 10, 43), "stone_shadow", "wood_dark")
        d.ellipse([px + 5, py - 2, px + 11, py + 4], fill=rgba("stone_shadow"))
    elif pose == "guard_stance":
        draw_leg(d, (px - 2, py), (px - 8, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 9, 43), "stone_shadow", "wood_dark")
    elif pose == "swing_coil":
        draw_leg(d, (px - 1, py), (px - 8, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 6, 43), "stone_shadow", "wood_dark")
    elif pose == "swing_strike":
        draw_leg(d, (px - 2, py), (px - 11, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 13, 43), "stone_shadow", "wood_dark")
    elif pose == "air_vault":
        draw_leg(d, (px - 2, py), (px - 7, 36), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 9, 34), "stone_shadow", "wood_dark")
    elif pose == "wince_hand":
        draw_leg(d, (px - 2, py), (px - 4, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 4, 43), "stone_shadow", "wood_dark")
    elif pose == "injured_kneel":
        # Heavy collapsed one-knee kneel, rear boot flat and front knee braced.
        draw_leg(d, (px - 3, py), (px - 10, 43), "ink_indigo", "ink_earth")
        d.ellipse([px - 5, 39, px, 43], fill=rgba("ink_indigo"))
        draw_leg(d, (px + 2, py), (px + 9, 43), "stone_shadow", "wood_dark")
        d.ellipse([px + 4, py - 2, px + 11, py + 4], fill=rgba("stone_shadow"))
    elif pose == "limp_step":
        # Guarded asymmetric limp: front boot planted short, rear boot dragging behind.
        draw_leg(d, (px - 2, py), (px - 10, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 6, 42), "stone_shadow", "wood_dark")
    else:
        draw_leg(d, (px - 2, py), (px - 4, 43), "ink_indigo", "ink_earth")
        draw_leg(d, (px + 2, py), (px + 4, 43), "stone_shadow", "wood_dark")

    # Step 4: Back arm tucked behind torso for natural depth.
    if pose == "sprint_0":
        d.line([(sx - 2, sy + 2), (sx - 10, sy + 6)], fill=rgba("ink_indigo"), width=3)
    elif pose == "sprint_1":
        d.line([(sx - 2, sy + 2), (sx - 9, sy + 4)], fill=rgba("ink_indigo"), width=3)
    elif pose == "skid_stop":
        d.line([(sx - 3, sy + 2), (sx - 10, sy + 5)], fill=rgba("ink_indigo"), width=3)

    # Step 5: Teal utility coat + cream Henley + shading + rim highlight + belt satchel!
    d.polygon(
        [
            (sx - 6, sy + 1),
            (sx + 6, sy + 1),
            (px + 6 + flare, py + 4),
            (px - 6 - flare, py + 4),
        ],
        fill=rgba("mid_pine"),
    )
    d.polygon(
        [(sx - 6, sy + 1), (sx - 2, sy + 1), (px - 2, py + 4), (px - 6 - flare, py + 4)],
        fill=rgba("ink_indigo"),
    )
    d.polygon(
        [(sx - 1, sy + 1), (sx + 4, sy + 1), (px + 3, py + 3), (px - 1, py + 3)],
        fill=rgba("cream_paper"),
    )
    d.line([(sx + 4, sy + 2), (px + 4 + flare // 2, py + 3)], fill=rgba("water_bright"), width=1)
    d.line([(sx - 5, sy + 3), (sx + 5, sy + 3)], fill=rgba("gold_amber"), width=2)
    d.line([(sx - 4, sy + 2), (sx + 4, sy + 2)], fill=rgba("gold_glow"), width=1)

    # Leather crossbody satchel (opens slightly in satchel_reach!).
    d.line([(sx - 4, sy + 2), (px + 5, py + 1)], fill=rgba("wood_mid"), width=2)
    if pose == "satchel_reach":
        d.rectangle([px - 1, py - 2, px + 8, py + 5], fill=rgba("cream_paper"))
        d.line([(px + 3, py - 1), (px + 3, py + 4)], fill=rgba("poppy_red"), width=2)
        d.line([(px + 1, py + 1), (px + 6, py + 1)], fill=rgba("poppy_red"), width=2)
    else:
        d.rectangle([px - 7, py - 1, px - 2, py + 4], fill=rgba("wood_dark"))
        d.rectangle([px - 6, py, px - 3, py + 3], fill=rgba("soil_lit"))
        d.point((px - 5, py + 1), fill=rgba("gold_glow"))

    # Step 6: Expressive front arms & hands for every heroic pose!
    if pose == "sprint_0":
        d.line([(sx + 3, sy + 2), (sx + 10, sy + 6)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 9, sy + 5, sx + 12, sy + 8], fill=rgba("sky_peach"))
    elif pose == "sprint_1":
        d.line([(sx + 3, sy + 2), (sx + 11, sy - 1)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 10, sy - 3, sx + 13, sy], fill=rgba("sky_peach"))
    elif pose == "skid_stop":
        d.line([(sx + 3, sy + 2), (sx + 10, sy + 2)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 9, sy, sx + 12, sy + 3], fill=rgba("sky_peach"))
    elif pose == "hero_kneel":
        d.line([(sx + 3, sy + 2), (sx + 9, sy + 7)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 8, sy + 6, sx + 11, sy + 9], fill=rgba("sky_peach"))
    elif pose == "satchel_reach":
        d.line([(sx + 3, sy + 2), (px + 5, py + 1)], fill=rgba("mid_pine"), width=3)
        d.ellipse([px + 3, py - 1, px + 6, py + 2], fill=rgba("sky_peach"))
    elif pose == "bandaid_apply":
        # Reaches forward gently holding the tiny peach heart band-aid!
        d.line([(sx + 3, sy + 2), (sx + 13, sy - 1)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 12, sy - 3, sx + 15, sy], fill=rgba("sky_peach"))
        d.rectangle([sx + 14, sy - 4, sx + 19, sy - 1], fill=rgba("cream_paper"))
        d.point((sx + 16, sy - 3), fill=rgba("poppy_red"))
        d.point((sx + 17, sy - 3), fill=rgba("poppy_red"))
        d.point((sx + 16, sy - 2), fill=rgba("poppy_red"))
    elif pose == "guard_stance":
        d.line([(sx + 3, sy + 2), (sx + 9, sy + 4)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 8, sy + 2, sx + 11, sy + 5], fill=rgba("sky_peach"))
    elif pose == "swing_coil":
        d.line([(sx + 1, sy + 1), (sx - 8, hy - 3)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx - 10, hy - 5, sx - 7, hy - 2], fill=rgba("sky_peach"))
    elif pose == "swing_strike":
        d.line([(sx + 4, sy + 2), (sx + 13, sy + 3)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 12, sy + 1, sx + 15, sy + 4], fill=rgba("sky_peach"))
    elif pose == "air_vault":
        d.line([(sx + 3, sy + 2), (sx + 10, sy - 4)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 9, sy - 6, sx + 12, sy - 3], fill=rgba("sky_peach"))
    elif pose == "heart_smile":
        d.line([(sx + 3, sy + 3), (sx + 2, sy + 7)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 1, sy + 5, sx + 4, sy + 8], fill=rgba("sky_peach"))
    elif pose == "wince_hand":
        d.line([(sx + 3, sy + 2), (sx + 7, sy + 6)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 6, sy + 5, sx + 9, sy + 8], fill=rgba("sakura_mid"))
        d.point((sx + 8, sy + 5), fill=rgba("poppy_red"))
    elif pose == "injured_kneel":
        # Left palm braces down on front knee while scraped right hand clutches chest.
        d.line([(sx - 2, sy + 3), (px + 7, py + 1)], fill=rgba("ink_indigo"), width=3)
        d.ellipse([px + 5, py - 1, px + 8, py + 2], fill=rgba("sky_peach"))
        d.line([(sx + 3, sy + 2), (sx + 6, sy + 5)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 4, sy + 4, sx + 8, sy + 7], fill=rgba("sakura_mid"))
        d.point((sx + 7, sy + 4), fill=rgba("poppy_red"))
    elif pose == "limp_step":
        # Bent arm holds bruised hand close to torso while limping forward.
        d.line([(sx + 3, sy + 2), (sx + 7, sy + 6)], fill=rgba("mid_pine"), width=3)
        d.ellipse([sx + 5, sy + 4, sx + 9, sy + 7], fill=rgba("sakura_mid"))
        d.point((sx + 8, sy + 5), fill=rgba("poppy_red"))

    # Step 7: Warm expressive face & eyes!
    d.ellipse([hx - 6, hy - 6, hx + 7, hy + 6], fill=rgba("cream_paper"))
    d.ellipse([hx - 5, hy - 5, hx + 6, hy + 5], fill=rgba("sky_peach"))
    d.ellipse([hx - 5, hy - 5, hx + 5, hy + 3], fill=rgba("cloud_lit"))
    ex = hx + 1
    if pose in ("sprint_0", "sprint_1", "swing_coil", "swing_strike", "guard_stance", "air_vault"):
        # Determined heroic brow + bright focused eye!
        d.rectangle([ex + 1, hy - 1, ex + 2, hy + 1], fill=rgba("ink_deep"))
        d.point((ex + 2, hy - 1), fill=rgba("cloud_lit"))
        d.line([(ex - 1, hy - 3), (ex + 3, hy - 2)], fill=rgba("wood_dark"))
        d.line([(ex + 2, hy + 3), (ex + 4, hy + 3)], fill=rgba("ink_earth"))
    elif pose in ("hero_kneel", "bandaid_apply", "heart_smile"):
        # Soft caring crescent smile + gentle blush!
        d.line([(ex + 1, hy), (ex + 2, hy - 1), (ex + 3, hy)], fill=rgba("ink_deep"))
        d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
        d.point((ex + 4, hy + 2), fill=rgba("sakura_mid"))
        d.line([(ex + 2, hy + 4), (ex + 4, hy + 3)], fill=rgba("ink_earth"))
    elif pose in ("wince_hand", "injured_kneel", "limp_step"):
        d.line([(ex + 1, hy - 1), (ex + 3, hy)], fill=rgba("ink_deep"))
        d.line([(ex + 3, hy - 1), (ex + 1, hy)], fill=rgba("ink_deep"))
        d.point((ex + 2, hy + 3), fill=rgba("ink_earth"))
        d.ellipse([hx + 7, hy - 3, hx + 9, hy], fill=rgba("water_bright"))
    else:
        d.rectangle([ex + 1, hy - 2, ex + 2, hy + 1], fill=rgba("ink_deep"))
        d.point((ex + 2, hy - 2), fill=rgba("cloud_lit"))
        d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
        d.line([(ex + 2, hy + 3), (ex + 4, hy + 2)], fill=rgba("ink_earth"))

    # Step 8: Layered espresso-walnut messy hair + sunlight glint!
    d.pieslice([hx - 8, hy - 9, hx + 8, hy + 2], 165, 360, fill=rgba("wood_dark"))
    d.ellipse([hx - 7, hy - 9, hx + 5, hy - 2], fill=rgba("ink_earth"))
    d.polygon([(hx - 8, hy - 2), (hx - 1, hy - 5), (hx - 6, hy + 4)], fill=rgba("wood_dark"))
    d.polygon([(hx - 1, hy - 5), (hx + 3, hy - 1), (hx + 1, hy - 6)], fill=rgba("wood_dark"))
    d.polygon([(hx + 2, hy - 5), (hx + 7, hy - 1), (hx + 5, hy - 6)], fill=rgba("wood_dark"))
    d.line([(hx - 4, hy - 8), (hx + 2, hy - 8)], fill=rgba("wood_mid"))
    d.line([(hx - 4, hy - 6), (hx + 2, hy - 6)], fill=rgba("soil_lit"))
    d.point((hx - 1, hy - 7), fill=rgba("sky_peach"))

    return add_outline(im, "ink_deep")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGBA", (48 * len(POSES), 48), (0, 0, 0, 0))
    for i, pose in enumerate(POSES):
        sheet.paste(draw_pose(pose), (i * 48, 0))
    out_path = OUT_DIR / "companion_action_sheet.png"
    sheet.save(out_path)

    # Save 3x zoomed contact sheet preview (7x2 grid) for visual inspection!
    cols = 7
    rows = (len(POSES) + cols - 1) // cols
    prev = Image.new("RGBA", (48 * cols * 3, 48 * rows * 3), (44, 34, 62, 255))
    for i in range(len(POSES)):
        crop = sheet.crop((i * 48, 0, (i + 1) * 48, 48)).resize((48 * 3, 48 * 3), Image.NEAREST)
        gx = (i % cols) * 48 * 3
        gy = (i // cols) * 48 * 3
        prev.alpha_composite(crop, (gx, gy))
    prev.save(PREVIEW_DIR / "companion_action_preview.png")
    print(f"SAVED {out_path} ({sheet.size[0]}x{sheet.size[1]}, {out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
