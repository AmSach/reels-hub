"""Rebuild ALL 3 Festival Sprite Sheets (124 Frames) From the Original Game Rigs!

Directly reuses and extends:
  - tools/build_poppy_sheet.py (exact 48x48 Poppy anatomy, layered bob, cream pleated
    dress w/ cloud_mid shadow fold, sakura hem, poppy sash, collar trim, red mary-janes,
    and expressive sparkling pixel eyes!)
  - tools/build_companion_action_sheet.py (exact 48x48 R. anatomy, teal utility coat
    w/ ink_indigo shadow fold + water_bright rim highlight, cream Henley, amber scarf,
    crossbody leather satchel w/ brass buckle, dark boots w/ stone_mid cuffs, and layered
    walnut hair!)
  - tools/build_dog_boss_sheet.py (exact Barkus wolf-hound coat colors: soil_deep,
    soil_mid, soil_lit, crimson studded collar, tapered snout, bushy tail, muscular paws!)

Outputs in her-garden-2d/assets/world/:
  1. couple_duet_sheet.png        (640x336, 10 cols x 6 rows of 64x56 cells = 60 frames)
  2. festival_actors_sheet.png    (384x144,  8 cols x 3 rows of 48x48 cells = 24 frames)
  3. poppy_interact_ext_sheet.png (480x192, 10 cols x 4 rows of 48x48 cells = 40 frames)
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
from typing import Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import build_companion_action_sheet as hero_rig  # noqa: E402
import build_poppy_sheet as poppy_rig  # noqa: E402

PAL_PATH = ROOT / "data" / "palette.json"
OUT_DIR = ROOT / "assets" / "world"
PREVIEW_DIR = Path(r"C:\Users\amans\.gemini\antigravity\brain\3d67798a-c06b-43cc-8ba8-2458a3096641\scratch")

PAL_RAW = json.loads(PAL_PATH.read_text(encoding="utf-8"))
HEX_MAP = {k: v for k, v in PAL_RAW["colors"].items()}


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    hx = HEX_MAP[name].lstrip("#")
    return (int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16), alpha)


def box(x0: int, y0: int, x1: int, y1: int) -> list[int]:
    return [min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)]


def add_outline(img: Image.Image, outline_name: str = "ink_deep") -> Image.Image:
    # Step 1: Stamp crisp 1px 4-neighbor #1b1224 ink outline matching every original sheet.
    pixels = np.array(img, dtype=np.uint8)
    opaque = pixels[:, :, 3] > 96
    dilated = opaque.copy()
    dilated[1:, :] |= opaque[:-1, :]
    dilated[:-1, :] |= opaque[1:, :]
    dilated[:, 1:] |= opaque[:, :-1]
    dilated[:, :-1] |= opaque[:, 1:]
    border = dilated & (~opaque)
    or_, og, ob, _ = rgba(outline_name)
    pixels[border] = (or_, og, ob, 255)
    return Image.fromarray(pixels)


POPPY_MASK_CELL: Optional[Image.Image] = None


def paste_sprite(
    canvas: Image.Image,
    sprite: Image.Image,
    anchor_cx: int,
    anchor_feet_y: int,
    facing: int = 1,
    rotate_deg: float = 0.0,
    pivot: Tuple[int, int] = (24, 43),
    is_poppy: bool = False,
) -> None:
    # Step 1: Composite an outlined 48x48 character sprite (feet centered at x=24, y=43) cleanly onto canvas.
    piece = sprite if facing >= 0 else sprite.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    pivot_x, pivot_y = pivot
    if abs(rotate_deg) > 0.1:
        piece = piece.rotate(rotate_deg, resample=Image.Resampling.NEAREST, expand=False, center=(pivot_x, pivot_y))
    canvas.alpha_composite(piece, (anchor_cx - pivot_x, anchor_feet_y - pivot_y))
    # Step 2: Record exact Poppy silhouette pixels into POPPY_MASK_CELL so wardrobe.js never dyes R.'s hair.
    if is_poppy and POPPY_MASK_CELL is not None:
        alpha_band = piece.getchannel("A")
        solid_mask = alpha_band.point(lambda val: 255 if val >= 128 else 0)
        POPPY_MASK_CELL.paste(255, (anchor_cx - pivot_x, anchor_feet_y - pivot_y), solid_mask)


def render_poppy_orig(
    face: str = "soft_smile",
    arm_pose: str = "down",
    skirt_flare: int = 1,
    crouch: int = 0,
    lean: int = 0,
    left_leg: int = -2,
    right_leg: int = 2,
    left_lift: int = 0,
    right_lift: int = 0,
    scarf_color: str = "poppy_red",
    scarf_trim: str = "sakura_lit",
    scarf_len: int = 14,
    spin_back: bool = False,
    sit_mode: bool = False,
    prop: Optional[str] = None,
    hair_sway: int = 0,
) -> Image.Image:
    # Step 1: Render a 48x48 Poppy matching build_poppy_sheet.py line-for-line in shading & proportions.
    frame = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(frame)

    cx = 24 + lean
    feet_y = 43
    bob = crouch
    hip_y = 31 + bob
    shoulder_y = 19 + bob
    head_y = 12 + bob

    # Flowing poppy scarf tucked cleanly inside cell bounds when inside a duet.
    mid_len = max(5, scarf_len // 2)
    scarf_pts = [
        (cx - 3, shoulder_y + 1),
        (cx - mid_len, shoulder_y + 2 + (1 if crouch > 0 else 0)),
        (cx - scarf_len, shoulder_y + 4 + (1 if crouch > 0 else 0)),
    ]
    for si in range(len(scarf_pts) - 1):
        d.line([scarf_pts[si], scarf_pts[si + 1]], fill=rgba(scarf_color), width=3)
    d.line([scarf_pts[0], scarf_pts[1]], fill=rgba(scarf_trim), width=1)

    # Back chestnut bob curtain with two-tone wood_dark + wood_mid warmth.
    d.ellipse(box(cx - 9 + hair_sway, head_y - 7, cx + 6, head_y + 11), fill=rgba("wood_dark"))
    d.ellipse(box(cx - 8 + hair_sway, head_y - 5, cx + 4, head_y + 9), fill=rgba("wood_mid"))

    # Legs & red mary-janes matching build_poppy_sheet.py.
    if sit_mode:
        d.rectangle(box(cx + 1, hip_y + 2, cx + 8, hip_y + 6), fill=rgba("sky_peach"))
        d.ellipse(box(cx + 5, hip_y + 4, cx + 12, hip_y + 8), fill=rgba("poppy_red"))
        d.point((cx + 10, hip_y + 5), fill=rgba("sakura_lit"))
    else:
        for leg_off, lift, back_shade in ((left_leg, left_lift, True), (right_leg, right_lift, False)):
            fx = cx + leg_off
            fy = feet_y - lift
            skin = rgba("soil_pebble") if back_shade else rgba("sky_peach")
            d.line([(cx + leg_off // 3, hip_y), (fx, fy - 2)], fill=skin, width=3)
            d.ellipse(box(fx - 3, fy - 3, fx + 4, fy), fill=rgba("sakura_shadow" if back_shade else "poppy_red"))
            d.point((fx + 2, fy - 2), fill=rgba("sakura_lit"))

    # Cream pleated dress + cloud_mid shadow fold + sakura hem + rose waist sash + cream collar!
    hem_w = 8 + skirt_flare
    d.polygon(
        [(cx - 5, shoulder_y + 1), (cx + 5, shoulder_y + 1), (cx + hem_w, hip_y + 6), (cx - hem_w, hip_y + 6)],
        fill=rgba("cream_paper"),
    )
    d.polygon(
        [(cx - 5, shoulder_y + 1), (cx - 1, shoulder_y + 1), (cx - 2, hip_y + 6), (cx - hem_w, hip_y + 6)],
        fill=rgba("cloud_mid"),
    )
    d.line([(cx - hem_w + 1, hip_y + 4), (cx + hem_w - 1, hip_y + 4)], fill=rgba("sakura_mid"), width=2)
    d.line([(cx - 5, shoulder_y + 3), (cx + 5, shoulder_y + 3)], fill=rgba("poppy_red"), width=2)
    d.line([(cx - 3, shoulder_y + 1), (cx + 3, shoulder_y + 1)], fill=rgba("cloud_lit"))

    # Expressive arms with crisp cream sleeve shoulder cap + warm peach hand.
    if arm_pose == "up_both":
        d.line([(cx - 4, shoulder_y + 1), (cx - 9, head_y - 4)], fill=rgba("sky_peach"), width=2)
        d.line([(cx + 4, shoulder_y + 1), (cx + 9, head_y - 4)], fill=rgba("sky_peach"), width=2)
        d.point((cx - 9, head_y - 4), fill=rgba("cloud_lit"))
        d.point((cx + 9, head_y - 4), fill=rgba("cloud_lit"))
    elif arm_pose == "reach":
        d.line([(cx + 3, shoulder_y + 2), (cx + 11, shoulder_y + 1)], fill=rgba("sky_peach"), width=2)
        d.ellipse(box(cx + 10, shoulder_y - 1, cx + 13, shoulder_y + 2), fill=rgba("sky_peach"))
    elif arm_pose == "hold_hand":
        d.line([(cx + 3, shoulder_y + 2), (cx + 9, shoulder_y + 5)], fill=rgba("sky_peach"), width=2)
        d.ellipse(box(cx + 8, shoulder_y + 4, cx + 11, shoulder_y + 7), fill=rgba("sky_peach"))
    elif arm_pose == "highfive":
        d.line([(cx + 3, shoulder_y + 1), (cx + 11, head_y - 3)], fill=rgba("sky_peach"), width=2)
        d.ellipse(box(cx + 10, head_y - 5, cx + 13, head_y - 2), fill=rgba("cloud_lit"))
    elif arm_pose == "wide":
        d.line([(cx - 4, shoulder_y + 2), (cx - 11, shoulder_y + 1)], fill=rgba("sky_peach"), width=2)
        d.line([(cx + 4, shoulder_y + 2), (cx + 11, shoulder_y + 1)], fill=rgba("sky_peach"), width=2)
    elif arm_pose == "pull_back":
        d.line([(cx + 3, shoulder_y + 2), (cx + 11, shoulder_y + 2)], fill=rgba("sky_peach"), width=2)
    elif arm_pose == "heart":
        d.line([(cx + 2, shoulder_y + 2), (cx + 6, shoulder_y + 4)], fill=rgba("sky_peach"), width=2)
        d.ellipse(box(cx + 4, shoulder_y + 3, cx + 7, shoulder_y + 6), fill=rgba("cloud_lit"))
    else:
        d.line([(cx + 2, shoulder_y + 2), (cx + 4, hip_y - 1)], fill=rgba("sky_peach"), width=2)

    if prop == "gold_glow":
        d.ellipse(box(cx + 8, head_y - 8, cx + 14, head_y - 2), fill=rgba("gold_glow"))
    elif prop == "hen":
        d.ellipse(box(cx + 6, shoulder_y + 1, cx + 16, shoulder_y + 9), fill=rgba("cloud_lit"))
        d.polygon([(cx + 10, shoulder_y + 1), (cx + 14, shoulder_y - 5), (cx + 16, shoulder_y + 3)], fill=rgba("cream_paper"))
        d.point((cx + 15, shoulder_y - 1), fill=rgba("poppy_red"))
    elif prop == "snowball_low":
        d.ellipse(box(cx + 9, hip_y - 2, cx + 15, hip_y + 4), fill=rgba("cloud_lit"))
        d.point((cx + 11, hip_y - 1), fill=rgba("water_foam"))
    elif prop == "snowball_high":
        d.ellipse(box(cx - 12, head_y - 4, cx - 6, head_y + 2), fill=rgba("cloud_lit"))
        d.point((cx - 10, head_y - 3), fill=rgba("water_foam"))

    # Head & expressive pixel face matching build_poppy_sheet.py.
    if spin_back:
        d.ellipse(box(cx - 8, head_y - 8, cx + 8, head_y + 6), fill=rgba("wood_dark"))
        d.ellipse(box(cx - 6, head_y - 7, cx + 6, head_y + 2), fill=rgba("wood_mid"))
        d.line([(cx - 4, head_y - 5), (cx + 3, head_y - 5)], fill=rgba("soil_lit"))
        d.ellipse(box(cx - 5, head_y - 4, cx - 1, head_y), fill=rgba("poppy_red"))
        d.ellipse(box(cx + 1, head_y - 4, cx + 5, head_y), fill=rgba("sakura_mid"))
        d.line([(cx - 2, head_y), (cx - 4, head_y + 5)], fill=rgba("poppy_red"), width=2)
        d.line([(cx + 2, head_y), (cx + 4, head_y + 5)], fill=rgba("poppy_red"), width=2)
        d.point((cx, head_y - 2), fill=rgba("gold_glow"))
    else:
        d.ellipse(box(cx - 6, head_y - 7, cx + 7, head_y + 6), fill=rgba("cream_paper"))
        d.ellipse(box(cx - 5, head_y - 6, cx + 6, head_y + 5), fill=rgba("sky_peach"))
        d.ellipse(box(cx - 5, head_y - 6, cx + 5, head_y + 3), fill=rgba("cloud_lit"))
        ex = cx + 1
        if face == "happy":
            d.line([(ex - 1, head_y), (ex, head_y - 1), (ex + 2, head_y)], fill=rgba("ink_deep"))
            d.line([(ex + 1, head_y + 2), (ex + 3, head_y + 2)], fill=rgba("sakura_mid"))
            d.rectangle(box(ex + 2, head_y + 3, ex + 4, head_y + 4), fill=rgba("poppy_coral"))
        elif face == "blush":
            d.rectangle(box(ex, head_y - 2, ex + 1, head_y + 1), fill=rgba("ink_deep"))
            d.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            # Soft rosy cheek dots strictly below the eye (never overlapping the iris!).
            d.point((ex - 1, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex + 2, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex + 3, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex + 3, head_y + 3), fill=rgba("ink_earth"))
        elif face == "sparkle":
            d.rectangle(box(ex - 1, head_y - 2, ex + 2, head_y + 1), fill=rgba("ink_deep"))
            d.point((ex, head_y - 1), fill=rgba("gold_glow"))
            d.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            d.line([(ex - 2, head_y + 2), (ex + 2, head_y + 2)], fill=rgba("sakura_mid"))
        elif face == "determined":
            d.rectangle(box(ex, head_y - 2, ex + 2, head_y + 1), fill=rgba("ink_deep"))
            d.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            d.line([(ex - 1, head_y - 3), (ex + 2, head_y - 2)], fill=rgba("wood_dark"))
        else:
            d.rectangle(box(ex, head_y - 2, ex + 1, head_y + 1), fill=rgba("ink_deep"))
            d.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            d.point((ex + 1, head_y + 2), fill=rgba("sakura_mid"))
            d.point((ex + 2, head_y + 2), fill=rgba("sakura_mid"))
            d.line([(ex + 2, head_y + 3), (ex + 4, head_y + 2)], fill=rgba("ink_earth"))

        # Signature layered chestnut bangs + sunlit highlight + rose ribbon bow.
        d.pieslice(box(cx - 8, head_y - 9, cx + 8, head_y + 4), 165, 360, fill=rgba("wood_dark"))
        d.polygon([(cx - 8, head_y - 2), (cx - 2, head_y - 4), (cx - 5, head_y + 4), (cx - 9, head_y + 3)], fill=rgba("wood_dark"))
        d.line([(cx - 4, head_y - 6), (cx + 3, head_y - 6)], fill=rgba("soil_lit"))
        d.ellipse(box(cx - 9, head_y - 9, cx - 4, head_y - 5), fill=rgba("poppy_red"))
        d.ellipse(box(cx - 4, head_y - 10, cx, head_y - 6), fill=rgba("sakura_mid"))
        d.point((cx - 4, head_y - 7), fill=rgba("gold_glow"))

    return add_outline(frame, "ink_deep")


def render_hero_orig(
    face: str = "smile",
    arm_pose: str = "down",
    coat_flare: int = 2,
    kneel_mode: str = "none",
    scarf_len: int = 12,
    sit_mode: bool = False,
    lean: int = 0,
    left_foot: Optional[Tuple[int, int]] = None,
    right_foot: Optional[Tuple[int, int]] = None,
    prop: Optional[str] = None,
) -> Image.Image:
    # Step 1: Render a 48x48 R. matching build_companion_action_sheet.py line-for-line!
    im = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    is_kneel = kneel_mode in ("promposal", "hero_kneel")
    drop = 6 if kneel_mode == "promposal" else (5 if is_kneel else (4 if sit_mode else 0))
    hx = 24 + lean + (2 if kneel_mode == "promposal" else 0)
    hy = 14 + drop
    sx = 24 + lean + (1 if kneel_mode == "promposal" else 0)
    sy = 21 + drop
    px = 23 + lean
    py = 32 + drop

    # Amber-ochre flowing scarf matching build_companion_action_sheet.py (clamped cleanly inside frame).
    tail_x = max(3, sx - scarf_len)
    mid_x = (sx - 3 + tail_x) // 2
    pts = [(sx - 3, sy + 2), (mid_x, sy + 4 + (1 if is_kneel else 0)), (tail_x, sy + 6 + (2 if is_kneel else 0))]
    d.line(pts, fill=rgba("gold_amber"), width=4)
    d.line(pts[1:], fill=rgba("gold_glow"), width=1)
    d.line(pts[:2], fill=rgba("wood_mid"), width=1)

    # Back espresso-walnut hair curtain.
    d.ellipse(box(hx - 8, hy - 6, hx + 6, hy + 5), fill=rgba("wood_dark"))

    # Legs & cuffed dark boots matching hero_rig.draw_leg!
    if kneel_mode == "promposal":
        # True unmistakable side-profile ONE-KNEE PROMPOSAL:
        # Back thigh straight down to resting knee on ground (x=19, y=42), boot tucked behind (x=10, y=42).
        d.line([(px - 2, py), (px - 3, 41)], fill=rgba("ink_indigo"), width=5)
        d.ellipse(box(px - 6, 39, px, 43), fill=rgba("ink_indigo"))
        d.line([(px - 3, 41), (px - 11, 41)], fill=rgba("ink_indigo"), width=4)
        d.ellipse(box(px - 14, 38, px - 9, 43), fill=rgba("ink_earth"))
        d.point((px - 12, 39), fill=rgba("soil_lit"))
        # Front thigh forward to raised bent knee (x=31, y=35), shin vertical to planted boot (x=31, y=43).
        d.line([(px + 1, py), (px + 9, py - 1)], fill=rgba("stone_shadow"), width=5)
        d.ellipse(box(px + 6, py - 3, px + 12, py + 2), fill=rgba("stone_shadow"))
        hero_rig.draw_leg(d, (px + 9, py), (px + 9, 43), "stone_shadow", "wood_dark")
    elif is_kneel:
        hero_rig.draw_leg(d, (px - 2, py), (px - 8, 43), "ink_indigo", "ink_earth")
        d.ellipse(box(px - 4, 39, px + 1, 43), fill=rgba("ink_indigo"))
        hero_rig.draw_leg(d, (px + 2, py), (px + 10, 43), "stone_shadow", "wood_dark")
        d.ellipse(box(px + 5, py - 2, px + 11, py + 4), fill=rgba("stone_shadow"))
    elif sit_mode:
        d.rectangle(box(px + 1, py + 1, px + 9, py + 6), fill=rgba("stone_shadow"))
        d.ellipse(box(px + 7, py + 3, px + 13, py + 8), fill=rgba("wood_dark"))
        d.point((px + 10, py + 4), fill=rgba("soil_lit"))
    else:
        lf = left_foot if left_foot else (px - 4, 43)
        rf = right_foot if right_foot else (px + 4, 43)
        hero_rig.draw_leg(d, (px - 2, py), lf, "ink_indigo", "ink_earth")
        hero_rig.draw_leg(d, (px + 2, py), rf, "stone_shadow", "wood_dark")

    # Teal utility coat + ink_indigo shadow fold + cream Henley + water_bright rim + amber collar!
    flare_l = coat_flare + (3 if kneel_mode == "promposal" else 0)
    flare_r = coat_flare
    d.polygon(
        [(sx - 6, sy + 1), (sx + 6, sy + 1), (px + 6 + flare_r, py + 4), (px - 6 - flare_l, py + 4)],
        fill=rgba("mid_pine"),
    )
    d.polygon(
        [(sx - 6, sy + 1), (sx - 2, sy + 1), (px - 2, py + 4), (px - 6 - flare_l, py + 4)],
        fill=rgba("ink_indigo"),
    )
    d.polygon(
        [(sx - 1, sy + 1), (sx + 4, sy + 1), (px + 3, py + 3), (px - 1, py + 3)],
        fill=rgba("cream_paper"),
    )
    d.line([(sx + 4, sy + 2), (px + 4 + flare_r // 2, py + 3)], fill=rgba("water_bright"), width=1)
    d.line([(sx - 5, sy + 3), (sx + 5, sy + 3)], fill=rgba("gold_amber"), width=2)
    d.line([(sx - 4, sy + 2), (sx + 4, sy + 2)], fill=rgba("gold_glow"), width=1)

    # Leather crossbody satchel strap + brass buckle!
    d.line([(sx - 4, sy + 2), (px + 5, py + 1)], fill=rgba("wood_mid"), width=2)
    d.rectangle(box(px - 7, py - 1, px - 2, py + 4), fill=rgba("wood_dark"))
    d.rectangle(box(px - 6, py, px - 3, py + 3), fill=rgba("soil_lit"))
    d.point((px - 5, py + 1), fill=rgba("gold_glow"))

    # Expressive teal coat arms & warm peach hands.
    if arm_pose == "offer":
        d.line([(sx + 3, sy + 2), (sx + 12, sy)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx + 11, sy - 2, sx + 14, sy + 1), fill=rgba("sky_peach"))
    elif arm_pose == "hold_hand":
        d.line([(sx + 3, sy + 2), (sx + 10, sy + 5)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx + 9, sy + 4, sx + 12, sy + 7), fill=rgba("sky_peach"))
    elif arm_pose == "offer_both":
        d.line([(sx + 1, sy + 3), (sx + 12, sy + 2)], fill=rgba("ink_indigo"), width=3)
        d.line([(sx + 3, sy + 1), (sx + 13, sy - 1)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx + 12, sy - 2, sx + 15, sy + 2), fill=rgba("sky_peach"))
    elif arm_pose == "up":
        d.line([(sx + 3, sy + 1), (sx + 10, hy - 4)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx + 9, hy - 6, sx + 12, hy - 3), fill=rgba("sky_peach"))
    elif arm_pose == "wide":
        d.line([(sx - 4, sy + 2), (sx - 12, sy + 1)], fill=rgba("ink_indigo"), width=3)
        d.line([(sx + 4, sy + 2), (sx + 12, sy + 1)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx - 13, sy, sx - 10, sy + 3), fill=rgba("sky_peach"))
        d.ellipse(box(sx + 11, sy, sx + 14, sy + 3), fill=rgba("sky_peach"))
    elif arm_pose == "brow_shade":
        d.line([(sx + 3, sy + 2), (sx + 8, hy - 2)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx + 6, hy - 4, sx + 10, hy - 1), fill=rgba("sky_peach"))
    elif arm_pose == "behind_back":
        d.line([(sx - 2, sy + 2), (sx - 7, py)], fill=rgba("ink_indigo"), width=3)
        tx = max(2, sx - 14)
        d.rectangle(box(tx, py - 2, tx + 6, py + 3), fill=rgba("cream_paper"))
        d.rectangle(box(tx + 4, py - 2, tx + 6, py), fill=rgba("gold_glow"))
        d.point((tx + 2, py + 1), fill=rgba("poppy_red"))
    else:
        d.line([(sx + 3, sy + 2), (sx + 6, py)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(sx + 5, py - 1, sx + 8, py + 2), fill=rgba("sky_peach"))

    if prop == "bouquet_ticket":
        # Glowing gold-cornered Festival Ticket + scarlet poppy bouquet lifted cleanly out front!
        d.rectangle(box(sx + 11, sy - 4, sx + 18, sy + 1), fill=rgba("cream_paper"))
        d.rectangle(box(sx + 12, sy - 3, sx + 17, sy - 2), fill=rgba("gold_glow"))
        d.point((sx + 14, sy), fill=rgba("poppy_red"))
        d.ellipse(box(sx + 11, sy - 9, sx + 16, sy - 4), fill=rgba("poppy_red"))
        d.ellipse(box(sx + 14, sy - 8, sx + 19, sy - 3), fill=rgba("sakura_lit"))
        d.point((sx + 14, sy - 6), fill=rgba("gold_glow"))
    elif prop == "tray":
        d.line([(sx + 10, sy - 1), (sx + 20, sy - 1)], fill=rgba("gold_amber"), width=2)
        d.rectangle(box(sx + 12, sy - 5, sx + 16, sy - 2), fill=rgba("cream_paper"))

    # Expressive face matching build_companion_action_sheet.py!
    d.ellipse(box(hx - 6, hy - 6, hx + 7, hy + 6), fill=rgba("cream_paper"))
    d.ellipse(box(hx - 5, hy - 5, hx + 6, hy + 5), fill=rgba("sky_peach"))
    d.ellipse(box(hx - 5, hy - 5, hx + 5, hy + 3), fill=rgba("cloud_lit"))
    ex = hx + 1
    if face == "blush":
        d.rectangle(box(ex + 1, hy - 2, ex + 2, hy + 1), fill=rgba("ink_deep"))
        d.point((ex + 2, hy - 2), fill=rgba("cloud_lit"))
        # Soft rosy cheek pixels strictly below the eye (never cutting across the iris!).
        d.point((ex, hy + 2), fill=rgba("sakura_mid"))
        d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
        d.point((ex + 3, hy + 2), fill=rgba("sakura_mid"))
        d.point((ex + 2, hy + 3), fill=rgba("ink_earth"))
    elif face == "care":
        d.line([(ex + 1, hy), (ex + 2, hy - 1), (ex + 3, hy)], fill=rgba("ink_deep"))
        d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
        d.point((ex + 4, hy + 2), fill=rgba("sakura_mid"))
        d.line([(ex + 2, hy + 4), (ex + 4, hy + 3)], fill=rgba("ink_earth"))
    else:
        d.rectangle(box(ex + 1, hy - 2, ex + 2, hy + 1), fill=rgba("ink_deep"))
        d.point((ex + 2, hy - 2), fill=rgba("cloud_lit"))
        d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
        d.line([(ex + 2, hy + 3), (ex + 4, hy + 2)], fill=rgba("ink_earth"))

    # Layered espresso-walnut spiky hair matching build_companion_action_sheet.py!
    d.pieslice(box(hx - 8, hy - 9, hx + 8, hy + 2), 165, 360, fill=rgba("wood_dark"))
    d.ellipse(box(hx - 7, hy - 9, hx + 5, hy - 2), fill=rgba("ink_earth"))
    d.polygon([(hx - 8, hy - 2), (hx - 1, hy - 5), (hx - 6, hy + 4)], fill=rgba("wood_dark"))
    d.polygon([(hx - 1, hy - 5), (hx + 3, hy - 1), (hx + 1, hy - 6)], fill=rgba("wood_dark"))
    d.polygon([(hx + 2, hy - 5), (hx + 7, hy - 1), (hx + 5, hy - 6)], fill=rgba("wood_dark"))
    d.line([(hx - 4, hy - 8), (hx + 2, hy - 8)], fill=rgba("wood_mid"))
    d.line([(hx - 4, hy - 6), (hx + 2, hy - 6)], fill=rgba("soil_lit"))
    d.point((hx - 1, hy - 7), fill=rgba("sky_peach"))

    return add_outline(im, "ink_deep")


def draw_red_umbrella_canopy(cell: Image.Image, ux: int, uy: int, tilt: int = 0) -> None:
    # Step 1: Stamp an authentic ribbed crimson umbrella canopy matching red_umbrella.png palette!
    umb = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(umb)
    d.line([(ux, uy + 2), (ux - tilt, uy + 26)], fill=rgba("wood_dark"), width=2)
    d.pieslice(box(ux - 22, uy - 7, ux + 22, uy + 13), 180, 360, fill=rgba("poppy_red"))
    d.pieslice(box(ux - 14, uy - 7, ux + 6, uy + 13), 180, 360, fill=rgba("poppy_coral"))
    d.line([(ux - 21, uy + 3), (ux + 21, uy + 3)], fill=rgba("ink_earth"), width=2)
    d.line([(ux, uy - 7), (ux - 8, uy + 3)], fill=rgba("ink_earth"), width=1)
    d.line([(ux, uy - 7), (ux + 8, uy + 3)], fill=rgba("ink_earth"), width=1)
    d.ellipse(box(ux - 1, uy - 9, ux + 1, uy - 6), fill=rgba("gold_glow"))
    cell.alpha_composite(add_outline(umb))


def draw_barkus_friendly(col: int) -> Image.Image:
    # Step 1: Build Barkus matching build_dog_boss_sheet.py colors (soil_deep/mid/lit coat + crimson studded collar)!
    dog = Image.new("RGBA", (64, 56), (0, 0, 0, 0))
    d = ImageDraw.Draw(dog)

    if col == 9:
        # Curled peaceful sleeping wolf-hound beside pier lantern post (zero bowling-ball grey ovals!).
        # Shaggy curled back body
        d.ellipse(box(12, 33, 50, 51), fill=rgba("soil_deep"))
        d.ellipse(box(15, 34, 46, 46), fill=rgba("soil_mid"))
        d.arc(box(17, 34, 43, 44), 195, 335, fill=rgba("soil_lit"), width=2)
        # Bushy dark tail wrapped around front flank
        d.polygon([(46, 38), (55, 42), (53, 49), (40, 50), (38, 45)], fill=rgba("soil_deep"))
        d.line([(46, 40), (52, 44)], fill=rgba("soil_lit"), width=2)
        # Resting paws
        d.ellipse(box(15, 46, 26, 51), fill=rgba("soil_lit"))
        d.ellipse(box(24, 46, 34, 51), fill=rgba("soil_mid"))
        # Crimson studded collar peaking behind sleeping head
        d.line([(20, 35), (27, 43)], fill=rgba("poppy_red"), width=3)
        d.point((22, 38), fill=rgba("gold_glow"))
        # Head tucked warm onto paws with tapered snout + closed sleeping eye!
        d.ellipse(box(11, 35, 25, 47), fill=rgba("soil_deep"))
        d.ellipse(box(13, 36, 23, 44), fill=rgba("soil_mid"))
        d.polygon([(14, 41), (6, 44), (9, 48), (18, 47)], fill=rgba("soil_lit"))
        d.ellipse(box(5, 43, 9, 47), fill=rgba("ink_deep"))
        # Droopy wolf ear resting flat
        d.polygon([(19, 36), (26, 38), (24, 44), (18, 42)], fill=rgba("wood_dark"))
        # Gentle closed eye smile line
        d.line([(13, 40), (17, 41)], fill=rgba("ink_deep"), width=1)
        return add_outline(dog)

    # 4-legged shaggy mountain shepherd/wolf-hound (cols 6, 7, 8) - zero heart-hat or nose-ball!
    tail_pts = [(16, 36), (11, 30), (8, 24)] if col == 8 else ([(16, 37), (10, 34), (7, 30)] if col == 7 else [(16, 38), (11, 42), (9, 46)])
    d.line(tail_pts, fill=rgba("soil_deep"), width=4)
    d.line(tail_pts[:2], fill=rgba("soil_lit"), width=1)

    # Far legs (dark espresso)
    d.line([(20, 38), (19, 48)], fill=rgba("ink_earth"), width=4)
    d.ellipse(box(16, 46, 22, 50), fill=rgba("soil_mid"))
    d.line([(35, 38), (36, 48)], fill=rgba("ink_earth"), width=4)
    d.ellipse(box(33, 46, 39, 50), fill=rgba("soil_mid"))

    # Horizontal/seated canine torso with dark dorsal saddle + warm chestnut flank
    d.ellipse(box(15, 31, 41, 44), fill=rgba("soil_deep"))
    d.ellipse(box(18, 33, 39, 42), fill=rgba("soil_mid"))
    # Fluffy cream/tan mountain-shepherd chest ruff
    d.polygon([(32, 29), (43, 32), (43, 42), (33, 42)], fill=rgba("soil_lit"))
    d.polygon([(35, 32), (42, 34), (40, 41)], fill=rgba("cream_paper"))

    # Near legs + tan paws on ground (y=47..50)
    d.line([(22, 38), (21, 48)], fill=rgba("soil_dark"), width=4)
    d.ellipse(box(18, 46, 24, 50), fill=rgba("soil_lit"))
    d.line([(37, 37), (39, 48)], fill=rgba("soil_dark"), width=4)
    d.ellipse(box(36, 46, 43, 50), fill=rgba("soil_lit"))

    # Crimson studded collar
    d.line([(33, 29), (42, 33)], fill=rgba("poppy_red"), width=3)
    d.point((35, 30), fill=rgba("gold_glow"))
    d.point((39, 32), fill=rgba("gold_glow"))

    # Shepherd head, pointed ears & tapered dark-muzzled snout
    hx_b = 41 + (2 if col == 7 else 0)
    hy_b = 24 + (3 if col == 6 else (2 if col == 7 else 0))
    d.ellipse(box(hx_b - 7, hy_b - 6, hx_b + 6, hy_b + 5), fill=rgba("soil_deep"))
    d.ellipse(box(hx_b - 5, hy_b - 4, hx_b + 4, hy_b + 3), fill=rgba("soil_mid"))
    d.polygon([(hx_b + 3, hy_b - 2), (hx_b + 12, hy_b + 1), (hx_b + 11, hy_b + 4), (hx_b + 2, hy_b + 4)], fill=rgba("soil_lit"))
    d.ellipse(box(hx_b + 10, hy_b + 1, hx_b + 13, hy_b + 3), fill=rgba("ink_deep"))
    if col == 6:
        d.polygon([(hx_b - 5, hy_b - 3), (hx_b - 11, hy_b + 4), (hx_b - 4, hy_b + 3)], fill=rgba("wood_dark"))
    else:
        d.polygon([(hx_b - 6, hy_b - 4), (hx_b - 4, hy_b - 12), (hx_b, hy_b - 5)], fill=rgba("wood_dark"))
        d.polygon([(hx_b - 1, hy_b - 5), (hx_b + 2, hy_b - 11), (hx_b + 4, hy_b - 4)], fill=rgba("soil_mid"))
    if col == 8:
        d.line([(hx_b + 1, hy_b - 1), (hx_b + 3, hy_b - 2), (hx_b + 5, hy_b - 1)], fill=rgba("ink_deep"))
    else:
        d.rectangle(box(hx_b + 1, hy_b - 2, hx_b + 2, hy_b), fill=rgba("ink_deep"))
        d.point((hx_b + 2, hy_b - 2), fill=rgba("cloud_lit"))

    # Macaron resting on the snow in front of his paws (col=7) - never glued to his nose!
    if col == 7:
        d.ellipse(box(49, 46, 56, 50), fill=rgba("gold_glow"))
        d.line([(49, 48), (56, 48)], fill=rgba("sakura_lit"))

    return add_outline(dog)


def draw_poppy_prone_crawl(col: int) -> Image.Image:
    # Step 1: Cute RIGHT-facing prone elbow-slide crawl matching Poppy's exact colors, bob & bow!
    # Right-facing matches ctx.scale(state.pFacing, 1): facing -1 mirrors her naturally WEST toward R.!
    cell = Image.new("RGBA", (64, 56), (0, 0, 0, 0))
    d = ImageDraw.Draw(cell)
    stride = 3 if col == 5 else 0
    # Trailing bent mary-jane shoes & ankle socks on the left (alternating crawl kick!)
    left_boot_y = 44 if col == 4 else 41
    right_boot_y = 41 if col == 4 else 45
    d.ellipse(box(9 + stride // 2, left_boot_y, 16 + stride // 2, left_boot_y + 4), fill=rgba("wood_dark"))
    d.ellipse(box(12 + stride // 2, left_boot_y + 1, 18 + stride // 2, left_boot_y + 4), fill=rgba("poppy_red"))
    d.ellipse(box(11, right_boot_y, 19, right_boot_y + 5), fill=rgba("poppy_red"))
    d.point((13, right_boot_y + 1), fill=rgba("sakura_lit"))
    d.rectangle(box(17, 43, 21, 47), fill=rgba("cloud_lit"))
    # Gently draped pleated cream skirt & crimson waist ribbon resting low along the ice
    d.polygon(
        [(18, 41), (34, 39), (38, 44), (36, 49), (17, 49)],
        fill=rgba("cream_paper"),
    )
    d.line([(18, 47), (35, 47)], fill=rgba("cloud_mid"), width=2)
    d.line([(19, 41), (19, 48)], fill=rgba("sakura_mid"), width=2)
    d.line([(33, 40), (33, 48)], fill=rgba("poppy_red"), width=2)
    # Warm crimson knit scarf draped across her shoulders and fluttering back
    d.line([(34, 39), (26, 37), (19, 39)], fill=rgba("poppy_red"), width=3)
    d.line([(33, 39), (27, 37)], fill=rgba("gold_glow"), width=1)
    # Back forearm planted cleanly ON the ice under her chest
    d.line([(36, 44), (44 + stride, 48)], fill=rgba("cloud_mid"), width=3)
    d.ellipse(box(43 + stride, 47, 47 + stride, 49), fill=rgba("sky_peach"))
    # Front forearm & hand reaching forward ON the ice surface (strictly below chin, zero nose-arm!)
    d.line([(36, 43), (45 + stride, 46), (51 + stride, 48)], fill=rgba("cream_paper"), width=3)
    d.ellipse(box(49 + stride, 46, 53 + stride, 49), fill=rgba("sky_peach"))
    d.point((51 + stride, 47), fill=rgba("cloud_lit"))
    # Determined upright tilted head facing right (bob, fringe, crisp dark eye, blush & bow!)
    hx = 40 + (stride // 2)
    hy = 36
    d.ellipse(box(hx - 7, hy - 6, hx + 6, hy + 6), fill=rgba("wood_dark"))
    d.ellipse(box(hx - 4, hy - 4, hx + 6, hy + 5), fill=rgba("sky_peach"))
    d.ellipse(box(hx - 3, hy - 3, hx + 5, hy + 3), fill=rgba("cloud_lit"))
    d.pieslice(box(hx - 8, hy - 8, hx + 7, hy + 3), 180, 360, fill=rgba("wood_dark"))
    d.polygon([(hx - 7, hy - 1), (hx - 3, hy - 3), (hx - 5, hy + 5)], fill=rgba("wood_dark"))
    d.line([(hx - 4, hy - 6), (hx + 2, hy - 6)], fill=rgba("soil_lit"), width=1)
    # Crisp eye, tiny cheek dot, small determined smile
    d.rectangle(box(hx + 2, hy - 1, hx + 3, hy + 1), fill=rgba("ink_deep"))
    d.point((hx + 3, hy - 1), fill=rgba("cloud_lit"))
    d.point((hx + 1, hy + 2), fill=rgba("sakura_mid"))
    d.point((hx + 3, hy + 3), fill=rgba("ink_earth"))
    # Signature poppy crimson + sakura hair bow on crown
    d.ellipse(box(hx - 5, hy - 9, hx, hy - 5), fill=rgba("poppy_red"))
    d.ellipse(box(hx - 1, hy - 9, hx + 3, hy - 6), fill=rgba("sakura_mid"))
    d.point((hx - 1, hy - 7), fill=rgba("gold_glow"))
    return add_outline(cell)


def build_couple_duet_sheet() -> Image.Image:
    # Step 1: Rebuild ALL 60 couple/chapter frames (640x336, 10x6 of 64x56) + exact Poppy pixel mask!
    global POPPY_MASK_CELL
    cw, ch = 64, 56
    sheet = Image.new("RGBA", (cw * 10, ch * 6), (0, 0, 0, 0))
    poppy_mask_sheet = Image.new("L", (cw * 10, ch * 6), 0)

    for row in range(6):
        for col in range(10):
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            POPPY_MASK_CELL = Image.new("L", (cw, ch), 0)
            fy = 50

            if row == 0:
                # Row 0: Expressive Monsoon Rain Dance Waltz, Twirl, Leap & TRUE Romantic Dip!
                shift = -3 if col == 0 else (3 if col == 1 else 0)
                if col <= 1:
                    # Sweeping stepped waltz lunges left/right under tilted umbrella!
                    tilt_dir = -7 if col == 0 else 7
                    h_pose = render_hero_orig(
                        face="care",
                        arm_pose="hold_hand",
                        coat_flare=5,
                        scarf_len=10,
                        lean=1 if col == 1 else -1,
                        left_foot=(17 + shift, 43),
                        right_foot=(29 + shift, 41 if col == 0 else 43),
                    )
                    p_pose = render_poppy_orig(
                        face="happy",
                        arm_pose="hold_hand",
                        skirt_flare=6,
                        scarf_len=10,
                        left_leg=-5 if col == 0 else -1,
                        right_leg=2 if col == 0 else 6,
                        left_lift=3 if col == 1 else 0,
                        right_lift=3 if col == 0 else 0,
                    )
                    paste_sprite(cell, h_pose, 18 + shift, fy, facing=1, rotate_deg=tilt_dir * 0.8)
                    paste_sprite(cell, p_pose, 45 + shift, fy - 1, facing=-1, rotate_deg=tilt_dir, is_poppy=True)
                    draw_red_umbrella_canopy(cell, 32 + shift, 8, tilt=-3 if col == 0 else 3)
                elif col <= 5:
                    # Joyful swirling umbrella twirl with kicked heel & wide flaring skirt!
                    lift = 2 if col in (3, 4) else 0
                    h_pose = render_hero_orig(face="blush" if col >= 4 else "care", arm_pose="up", coat_flare=5, scarf_len=10, lean=1)
                    p_pose = render_poppy_orig(
                        face="sparkle" if col in (2, 4) else "happy",
                        arm_pose="wide",
                        skirt_flare=8,
                        scarf_len=11,
                        left_leg=-4 if col % 2 == 0 else -2,
                        right_leg=5 if col % 2 == 0 else 2,
                        right_lift=4 if col in (3, 4) else 1,
                        spin_back=(col in (3, 5)),
                    )
                    paste_sprite(cell, h_pose, 18, fy, facing=1, rotate_deg=-4 if col % 2 == 0 else 4)
                    paste_sprite(cell, p_pose, 46, fy - lift, facing=-1, rotate_deg=6 if col % 2 == 0 else -6, is_poppy=True)
                    draw_red_umbrella_canopy(cell, 32, 7 + (0 if col % 2 == 0 else 1), tilt=-2 if col % 2 == 0 else 2)
                elif col <= 7:
                    # Bouncy joyful puddle-hop together!
                    hop = 3 if col == 6 else 1
                    h_pose = render_hero_orig(face="blush", arm_pose="hold_hand", coat_flare=5, scarf_len=10, left_foot=(19, 41), right_foot=(27, 42))
                    p_pose = render_poppy_orig(face="sparkle", arm_pose="up_both" if col == 6 else "hold_hand", skirt_flare=7, scarf_len=10, left_leg=-3, right_leg=4, right_lift=4 if col == 6 else 2)
                    paste_sprite(cell, h_pose, 19, fy - hop + 1, facing=1, rotate_deg=5)
                    paste_sprite(cell, p_pose, 45, fy - hop, facing=-1, rotate_deg=-5, is_poppy=True)
                    draw_red_umbrella_canopy(cell, 32, 7, tilt=1)
                else:
                    # TRUE ROMANTIC WALTZ DIP (kept fully inside 64x56 cell so hem & shoes never clip!):
                    dip_deg = -18 if col == 8 else -24
                    dip_y = fy - 3 if col == 8 else fy - 4
                    h_pose = render_hero_orig(
                        face="blush",
                        arm_pose="offer_both",
                        coat_flare=6,
                        scarf_len=10,
                        lean=2,
                        left_foot=(16, 43),
                        right_foot=(30, 42),
                    )
                    p_pose = render_poppy_orig(
                        face="blush",
                        arm_pose="up_both" if col == 9 else "reach",
                        skirt_flare=8,
                        scarf_len=10,
                        crouch=2,
                        left_leg=-4,
                        right_leg=5,
                        left_lift=3,
                    )
                    paste_sprite(cell, h_pose, 19, fy - 1, facing=1, rotate_deg=9)
                    paste_sprite(cell, p_pose, 41, dip_y, facing=-1, rotate_deg=dip_deg, pivot=(24, 30), is_poppy=True)
                    draw_red_umbrella_canopy(cell, 30, 7, tilt=-3)

            elif row == 1:
                # Row 1: Fog Forest Reunion Run-Into-Hug, 360 Lift-Spin & Scarf Wrap!
                if col <= 1:
                    gap = 16 - col * 3
                    paste_sprite(cell, hero_rig.draw_pose("sprint_0" if col == 0 else "sprint_1"), 32 - gap, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="happy", arm_pose="reach", skirt_flare=4, scarf_len=8), 32 + gap, fy, facing=-1, is_poppy=True)
                elif col <= 7:
                    lift = 5 if 4 <= col <= 7 else 0
                    swap = (col % 2 == 1) and (4 <= col <= 7)
                    if swap:
                        paste_sprite(cell, render_poppy_orig(face="blush", arm_pose="hold_hand", skirt_flare=6, scarf_len=8, spin_back=(col == 5)), 26, fy - lift, facing=1, is_poppy=True)
                        paste_sprite(cell, render_hero_orig(face="blush", arm_pose="offer", coat_flare=4, scarf_len=8), 39, fy, facing=-1)
                    else:
                        paste_sprite(cell, render_hero_orig(face="blush", arm_pose="offer", coat_flare=4, scarf_len=8), 25, fy, facing=1)
                        paste_sprite(cell, render_poppy_orig(face="blush", arm_pose="hold_hand", skirt_flare=6, scarf_len=8), 38, fy - lift, facing=-1, is_poppy=True)
                else:
                    # Scarf wrap under her chin with clear breathing room!
                    paste_sprite(cell, render_hero_orig(face="blush", arm_pose="offer", scarf_len=8), 18, fy, facing=1)
                    paste_sprite(
                        cell,
                        render_poppy_orig(
                            face="blush",
                            arm_pose="heart",
                            scarf_color="gold_glow" if col == 9 else "poppy_red",
                            scarf_len=9,
                        ),
                        46,
                        fy,
                        facing=-1,
                        is_poppy=True,
                    )
                    d = ImageDraw.Draw(cell)
                    d.line([(27, 30), (39, 30)], fill=rgba("poppy_red"), width=3)
                    d.line([(28, 30), (38, 30)], fill=rgba("gold_glow"), width=1)

            elif row == 2:
                # Row 2: Frozen Mirror Lake Hand-in-Hand Skate Duet & Prone Belly-Crawl Rescue!
                if col <= 3:
                    # Expressive paired figure-skating: cross-over glides, back-leg arabesque spiral & outward spin!
                    d = ImageDraw.Draw(cell)
                    if col <= 1:
                        glide = col * 2
                        h_lean = 8 if col == 0 else -5
                        p_lean = 10 if col == 0 else -6
                        h_skate = render_hero_orig(
                            face="care",
                            arm_pose="hold_hand",
                            coat_flare=5,
                            scarf_len=10,
                            lean=1,
                            left_foot=(16, 41 if col == 1 else 43),
                            right_foot=(29, 43 if col == 1 else 41),
                        )
                        p_skate = render_poppy_orig(
                            face="sparkle" if col == 1 else "happy",
                            arm_pose="hold_hand",
                            skirt_flare=6,
                            scarf_len=10,
                            left_leg=-7 if col == 0 else -3,
                            right_leg=3 if col == 0 else 7,
                            left_lift=4 if col == 0 else 0,
                            right_lift=0 if col == 0 else 4,
                        )
                        paste_sprite(cell, h_skate, 17 + glide, fy - 1, facing=1, rotate_deg=h_lean)
                        paste_sprite(cell, p_skate, 45 + glide, fy - 1, facing=1, rotate_deg=p_lean, is_poppy=True)
                        d.line([(25 + glide, 33), (38 + glide, 33)], fill=rgba("sky_peach"), width=2)
                        d.point((31 + glide, 32), fill=rgba("gold_glow"))
                    elif col == 2:
                        # TRUE PAIRED ARABESQUE SPIRAL: R. glides low & braced while Poppy leans forward with rear skate kicked back!
                        h_skate = render_hero_orig(
                            face="blush",
                            arm_pose="offer",
                            coat_flare=5,
                            scarf_len=10,
                            crouch=0,
                            left_foot=(15, 43),
                            right_foot=(28, 43),
                        ) if False else render_hero_orig(
                            face="blush",
                            arm_pose="offer",
                            coat_flare=5,
                            scarf_len=10,
                            kneel_mode="hero_kneel",
                        )
                        p_skate = render_poppy_orig(
                            face="sparkle",
                            arm_pose="wide",
                            skirt_flare=8,
                            scarf_len=11,
                            left_leg=-10,
                            left_lift=10,
                            right_leg=2,
                        )
                        paste_sprite(cell, h_skate, 16, fy, facing=1, rotate_deg=4)
                        paste_sprite(cell, p_skate, 45, fy - 3, facing=1, rotate_deg=20, is_poppy=True)
                        d.line([(26, 30), (38, 28)], fill=rgba("sky_peach"), width=2)
                        d.point((32, 27), fill=rgba("gold_glow"))
                    else:
                        # SYNCHRONIZED OUTWARD HAND-HOLD SPIN: leaning apart at full arm span with flared skirt/coat!
                        h_skate = render_hero_orig(
                            face="blush",
                            arm_pose="reach" if False else "offer",
                            coat_flare=6,
                            scarf_len=11,
                            left_foot=(18, 43),
                            right_foot=(27, 42),
                        )
                        p_skate = render_poppy_orig(
                            face="blush",
                            arm_pose="reach",
                            skirt_flare=9,
                            scarf_len=11,
                            left_leg=-4,
                            right_leg=6,
                            right_lift=4,
                        )
                        paste_sprite(cell, h_skate, 14, fy - 1, facing=1, rotate_deg=-10)
                        paste_sprite(cell, p_skate, 49, fy - 1, facing=-1, rotate_deg=12, is_poppy=True)
                        d.line([(23, 31), (40, 31)], fill=rgba("sky_peach"), width=2)
                        d.point((31, 30), fill=rgba("gold_glow"))
                    d.line([(9, fy + 1), (25, fy + 1)], fill=rgba("water_foam"), width=1)
                    d.line([(36, fy + 1), (54, fy + 1)], fill=rgba("water_foam"), width=1)
                    d.line([(13, fy + 3), (22, fy + 3)], fill=rgba("gold_glow"), width=1)
                    d.line([(40, fy + 3), (50, fy + 3)], fill=rgba("gold_glow"), width=1)
                elif col in (4, 5):
                    cell = draw_poppy_prone_crawl(col)
                    solid_crawl = cell.getchannel("A").point(lambda val: 255 if val >= 128 else 0)
                    POPPY_MASK_CELL.paste(255, (0, 0), solid_crawl)
                elif col in (6, 7):
                    # R. unmistakably chest-deep inside the ice water reaching upward for Poppy's scarf!
                    d = ImageDraw.Draw(cell)
                    d.ellipse(box(12, 38, 52, 51), fill=rgba("water_deep"))
                    paste_sprite(
                        cell,
                        render_hero_orig(face="blush", arm_pose="up" if col == 7 else "wide", scarf_len=9),
                        32,
                        52,
                        facing=1,
                    )
                    # Foreground jagged ice rim & churning splash wave cleanly across waist only!
                    d.rectangle(box(10, 44, 54, 55), fill=rgba("water_mid"))
                    d.polygon([(8, 43), (20, 39), (24, 46), (8, 46)], fill=rgba("water_foam"))
                    d.polygon([(40, 46), (44, 39), (56, 43), (56, 46)], fill=rgba("water_foam"))
                    d.line([(16, 45), (48, 45)], fill=rgba("cloud_lit"), width=1)
                else:
                    # Snowbank warm scarf-wrap (softly draped knitted loop around R.'s collar, zero stiff plank!)
                    paste_sprite(cell, render_hero_orig(face="blush", kneel_mode="hero_kneel", arm_pose="hold_hand", scarf_len=8), 20, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="blush", arm_pose="reach", crouch=2, scarf_len=8), 45, fy, facing=-1, is_poppy=True)
                    d = ImageDraw.Draw(cell)
                    d.arc(box(15, 29, 38, 39), 12, 175, fill=rgba("poppy_red"), width=3)
                    d.arc(box(16, 30, 37, 38), 20, 165, fill=rgba("gold_glow"), width=1)
                    d.line([(23, 35), (27, 42)], fill=rgba("poppy_red"), width=3)
                    d.line([(24, 36), (26, 41)], fill=rgba("gold_glow"), width=1)

            elif row == 3:
                # Row 3: Clocktower Co-Op Boost, Balcony Dangle, Kite Tug & Cider Cart Apple Bonk!
                if col <= 1:
                    paste_sprite(cell, render_hero_orig(kneel_mode="hero_kneel" if col == 0 else "none", arm_pose="up" if col == 1 else "offer", scarf_len=8), 20, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="happy", arm_pose="up_both" if col == 1 else "reach", skirt_flare=4 if col == 1 else 1, scarf_len=8), 44, fy - (10 if col == 1 else 2), facing=-1, is_poppy=True)
                elif col == 2:
                    paste_sprite(cell, render_hero_orig(kneel_mode="hero_kneel", arm_pose="offer", scarf_len=8), 20, fy - 6, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="blush", arm_pose="up_both", skirt_flare=4, scarf_len=8), 45, fy + 2, facing=-1, is_poppy=True)
                elif col == 3:
                    d = ImageDraw.Draw(cell)
                    d.line([(34, 2), (34, 53)], fill=rgba("gold_amber"), width=2)
                    paste_sprite(cell, render_hero_orig(arm_pose="up", scarf_len=9), 28, fy - 4, facing=1)
                elif col == 4:
                    paste_sprite(cell, render_hero_orig(face="blush", sit_mode=True, scarf_len=8), 20, fy - 2, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="blush", sit_mode=True, scarf_len=8), 44, fy - 2, facing=1, is_poppy=True)
                elif col in (5, 6):
                    paste_sprite(cell, render_hero_orig(face="care", arm_pose="up", scarf_len=8), 18, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="happy", arm_pose="up_both", crouch=4 if col == 6 else 0, scarf_len=8), 46, fy, facing=1, is_poppy=True)
                else:
                    lean_dir = -2 if col == 7 else (2 if col == 8 else 0)
                    d = ImageDraw.Draw(cell)
                    d.rectangle(box(12, 38, 52, 49), fill=rgba("wood_mid"))
                    d.line([(13, 41), (51, 41)], fill=rgba("soil_lit"), width=1)
                    paste_sprite(cell, render_hero_orig(face="care", arm_pose="wide" if col == 9 else "up", scarf_len=8), 20 + lean_dir, 46, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="happy", arm_pose="up_both" if col == 9 else "hold_hand", lean=lean_dir, scarf_len=8), 44 + lean_dir, 46, facing=1, is_poppy=True)
                    if col == 9:
                        d.ellipse(box(16, 4, 24, 11), fill=rgba("poppy_red"))
                        d.point((20, 3), fill=rgba("grass_lit"))
                        d.line([(13, 3), (15, 5)], fill=rgba("gold_glow"))
                        d.line([(27, 3), (25, 5)], fill=rgba("gold_glow"))

            elif row == 4:
                # Row 4: Behind-Back Ticket, Petal Brush, TRUE ONE-KNEE PROMPOSAL (5..7) & Joyful Yes!
                if col in (0, 1):
                    paste_sprite(cell, render_hero_orig(face="blush" if col == 1 else "smile", arm_pose="behind_back", scarf_len=10), 32, fy, facing=1)
                elif col in (2, 3):
                    paste_sprite(cell, render_hero_orig(face="blush", arm_pose="offer", scarf_len=8), 19, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="blush", arm_pose="heart", scarf_len=8), 46, fy, facing=-1, is_poppy=True)
                    d = ImageDraw.Draw(cell)
                    # Tiny delicate bamboo leaf tucked at her hair edge (no big pink blob across her face!).
                    leaf_shift = 0 if col == 2 else 2
                    d.point((39 - leaf_shift, 12), fill=rgba("ink_deep"))
                    d.line([(39 - leaf_shift, 11), (42 - leaf_shift, 10)], fill=rgba("gold_glow"))
                    d.point((40 - leaf_shift, 12), fill=rgba("gold_glow"))
                elif col in (4, 5, 6, 7):
                    kneel_now = col >= 5
                    paste_sprite(
                        cell,
                        render_hero_orig(
                            face="blush",
                            kneel_mode="promposal" if kneel_now else "none",
                            arm_pose="offer_both" if col >= 6 else "down",
                            coat_flare=3 if kneel_now else 2,
                            scarf_len=9,
                            prop="bouquet_ticket" if col >= 6 else None,
                        ),
                        19,
                        fy,
                        facing=1,
                    )
                    paste_sprite(
                        cell,
                        render_poppy_orig(
                            face="sparkle" if col == 7 else "blush",
                            arm_pose="up_both" if col == 7 else "heart",
                            skirt_flare=3 if col == 7 else 1,
                            scarf_len=8,
                        ),
                        47,
                        fy,
                        facing=-1,
                        is_poppy=True,
                    )
                else:
                    # Clean spaced "Yes!" celebration (zero merged faces!)
                    paste_sprite(cell, render_hero_orig(face="blush", arm_pose="up" if col == 9 else "offer", coat_flare=3, scarf_len=8), 20, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="sparkle" if col == 9 else "happy", arm_pose="up_both" if col == 9 else "reach", skirt_flare=5, scarf_len=8), 44, fy - (2 if col == 8 else 0), facing=-1 if col == 8 else 1, is_poppy=True)

            else:
                # Row 5: Night Market Lantern Painting, Candy-Apple Bench & Authentic Shaggy Barkus!
                if col <= 2:
                    paste_sprite(cell, render_hero_orig(face="care", kneel_mode="hero_kneel", arm_pose="offer", scarf_len=8), 16, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="happy", crouch=4, arm_pose="reach", scarf_len=8), 48, fy, facing=-1, is_poppy=True)
                    d = ImageDraw.Draw(cell)
                    d.rectangle(box(27, 34, 37, 46), fill=rgba("cream_paper"), outline=rgba("ink_deep"))
                    d.rectangle(box(28, 33, 36, 35), fill=rgba("wood_dark"))
                    d.ellipse(box(30, 38, 34, 42), fill=rgba("poppy_red" if col > 0 else "gold_glow"))
                elif col <= 5:
                    d = ImageDraw.Draw(cell)
                    d.rectangle(box(12, 43, 52, 47), fill=rgba("wood_mid"), outline=rgba("ink_deep"))
                    lean_in = 2 if col == 4 else 0
                    paste_sprite(cell, render_hero_orig(face="blush", sit_mode=True, scarf_len=8), 18 + lean_in, fy, facing=1)
                    paste_sprite(cell, render_poppy_orig(face="happy" if col == 5 else "blush", sit_mode=True, scarf_len=8), 46 - lean_in, fy, facing=-1, is_poppy=True)
                    d.line([(32, 31), (32, 37)], fill=rgba("wood_mid"), width=1)
                    d.ellipse(box(29, 35, 35, 41), fill=rgba("poppy_red"))
                    d.point((31, 36), fill=rgba("cloud_lit"))
                else:
                    cell = draw_barkus_friendly(col)

            sheet.paste(cell, (col * cw, row * ch))
            poppy_mask_sheet.paste(POPPY_MASK_CELL, (col * cw, row * ch))

    POPPY_MASK_CELL = None
    sheet.save(OUT_DIR / "couple_duet_sheet.png")
    poppy_mask_sheet.save(OUT_DIR / "couple_duet_poppy_mask.png")
    return sheet


def build_festival_actors_sheet() -> Image.Image:
    # Step 1: Build crisp 384x144 (8x3 of 48x48) Goose, Gold Rooster, Crow, Kites & 4 Painted Lanterns.
    cw, ch = 48, 48
    sheet = Image.new("RGBA", (cw * 8, ch * 3), (0, 0, 0, 0))
    for row in range(3):
        for col in range(8):
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)
            if row == 0:
                step = (col % 2) * 2
                d.line([(21 - step, 36), (20 - step, 43)], fill=rgba("gold_amber"), width=2)
                d.line([(26 + step, 36), (27 + step, 43)], fill=rgba("gold_amber"), width=2)
                d.ellipse(box(14, 26, 32, 38), fill=rgba("cloud_lit"))
                d.ellipse(box(16, 28, 30, 37), fill=rgba("cream_paper"))
                if col in (4, 5):
                    d.line([(29, 29), (36, 33), (40, 36)], fill=rgba("cloud_lit"), width=4)
                    d.ellipse(box(38, 33, 44, 38), fill=rgba("cloud_lit"))
                    d.polygon([(43, 35), (47, 37), (43, 38)], fill=rgba("gold_amber"))
                    d.polygon([(15, 27), (26, 20), (28, 29)], fill=rgba("cloud_lit"))
                elif col >= 6:
                    d.polygon([(8, 17), (22, 27), (14, 31)], fill=rgba("cloud_lit"))
                    d.polygon([(34, 16), (24, 27), (31, 31)], fill=rgba("cloud_lit"))
                    d.line([(28, 28), (38, 22)], fill=rgba("cloud_lit"), width=4)
                    d.ellipse(box(36, 18, 42, 24), fill=rgba("cloud_lit"))
                    d.polygon([(41, 19), (47, 18), (42, 21)], fill=rgba("poppy_coral"))
                    d.polygon([(41, 22), (47, 24), (42, 23)], fill=rgba("gold_amber"))
                else:
                    d.line([(28, 28), (31, 16)], fill=rgba("cloud_lit"), width=4)
                    d.ellipse(box(28, 12, 35, 18), fill=rgba("cloud_lit"))
                    d.polygon([(34, 14), (40, 16), (34, 17)], fill=rgba("gold_amber"))
                    d.point((32, 14), fill=rgba("ink_deep"))
                d.line([(27, 25), (31, 26)], fill=rgba("poppy_red"), width=2)
            elif row == 1:
                if col <= 3:
                    flap = 5 if col == 2 else 0
                    d.line([(21, 36), (20, 42)], fill=rgba("gold_amber"), width=2)
                    d.line([(26, 36), (27, 42)], fill=rgba("gold_amber"), width=2)
                    d.arc(box(8, 18 - flap, 22, 36), 110, 290, fill=rgba("mid_pine"), width=3)
                    d.arc(box(10, 20 - flap, 22, 34), 120, 280, fill=rgba("gold_glow"), width=2)
                    d.ellipse(box(17, 24 - flap // 2, 33, 37 - flap // 2), fill=rgba("gold_amber"))
                    d.ellipse(box(20, 25 - flap // 2, 31, 34 - flap // 2), fill=rgba("gold_glow"))
                    d.ellipse(box(27, 17 - flap, 35, 25 - flap), fill=rgba("gold_glow"))
                    d.polygon([(28, 17 - flap), (29, 12 - flap), (31, 16 - flap), (33, 12 - flap), (34, 17 - flap)], fill=rgba("poppy_red"))
                    d.polygon([(34, 20 - flap), (39, 22 - flap), (34, 23 - flap)], fill=rgba("poppy_coral"))
                    d.point((32, 19 - flap), fill=rgba("ink_deep"))
                else:
                    wing_up = col % 2 == 0
                    d.ellipse(box(16, 22, 31, 31), fill=rgba("ink_indigo"))
                    d.ellipse(box(28, 18, 36, 26), fill=rgba("ink_plum"))
                    if wing_up:
                        d.polygon([(18, 24), (11, 11), (26, 21)], fill=rgba("sky_navy"))
                    else:
                        d.polygon([(18, 26), (12, 37), (26, 28)], fill=rgba("sky_navy"))
                    if col == 6:
                        d.polygon([(35, 19), (43, 16), (35, 22)], fill=rgba("gold_amber"))
                        d.polygon([(35, 22), (42, 25), (35, 24)], fill=rgba("gold_amber"))
                        d.line([(38, 11), (41, 8)], fill=rgba("gold_glow"))
                        d.line([(41, 14), (45, 13)], fill=rgba("gold_glow"))
                    else:
                        d.polygon([(35, 21), (42, 23), (35, 24)], fill=rgba("gold_amber"))
                    d.point((33, 20), fill=rgba("gold_glow"))
                    if col == 7:
                        d.rectangle(box(20, 32, 31, 39), fill=rgba("cream_paper"))
                        d.point((25, 35), fill=rgba("poppy_red"))
            else:
                if col <= 3:
                    is_poppy = col <= 1
                    sway = 2 if col % 2 == 1 else -2
                    body_col = "poppy_red" if is_poppy else "mid_pine"
                    trim_col = "gold_glow" if is_poppy else "water_foam"
                    d.polygon([(24, 6), (37, 19), (24, 33), (11, 19)], fill=rgba(body_col))
                    d.line([(24, 7), (24, 32)], fill=rgba(trim_col), width=1)
                    d.line([(12, 19), (36, 19)], fill=rgba(trim_col), width=1)
                    d.line([(24, 33), (24 + sway, 39), (24 - sway, 45)], fill=rgba("sakura_lit" if is_poppy else "gold_glow"), width=2)
                else:
                    d.rectangle(box(18, 8, 30, 11), fill=rgba("wood_dark"))
                    d.ellipse(box(13, 10, 35, 35), fill=rgba("cream_paper"))
                    d.ellipse(box(16, 12, 32, 33), fill=rgba("sky_cream"))
                    d.rectangle(box(18, 33, 30, 36), fill=rgba("wood_dark"))
                    d.line([(24, 36), (24, 44)], fill=rgba("poppy_red"), width=2)
                    if col == 4:
                        for px, py in ((21, 19), (27, 23), (22, 27)):
                            d.ellipse(box(px - 2, py - 2, px + 2, py + 2), fill=rgba("poppy_red"))
                            d.point((px, py), fill=rgba("sakura_lit"))
                    elif col == 5:
                        d.ellipse(box(19, 16, 29, 27), fill=rgba("sky_indigo"))
                        d.ellipse(box(22, 16, 31, 25), fill=rgba("sky_cream"))
                    elif col == 6:
                        for ang_i in range(7):
                            ang = ang_i * 0.9
                            r = 2 + ang_i * 0.9
                            fx = int(24 + math.cos(ang) * r)
                            fy = int(22 + math.sin(ang) * r)
                            d.rectangle(box(fx, fy, fx + 1, fy + 1), fill=rgba("gold_amber"))
                    else:
                        pts = [(19, 18), (24, 15), (29, 20), (26, 27), (20, 26)]
                        d.line(pts + [pts[0]], fill=rgba("sky_indigo"), width=1)
                        for px, py in pts:
                            d.rectangle(box(px - 1, py - 1, px + 1, py + 1), fill=rgba("gold_amber"))
            sheet.paste(add_outline(cell), (col * cw, row * ch))
    sheet.save(OUT_DIR / "festival_actors_sheet.png")
    return sheet


def build_poppy_interact_ext_sheet() -> Image.Image:
    # Step 1: Rebuild ALL 40 everyday movement & co-op frames (480x192) from the exact original 48x48 rigs!
    cw, ch = 48, 48
    sheet = Image.new("RGBA", (cw * 10, ch * 4), (0, 0, 0, 0))

    for row in range(4):
        for col in range(10):
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            if row == 0:
                if col in (0, 1):
                    spr = render_poppy_orig(face="happy", arm_pose="wide", skirt_flare=6, lean=-2)
                    cell = spr if col == 0 else spr.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                elif col in (2, 3):
                    cell = render_poppy_orig(face="determined", arm_pose="pull_back", skirt_flare=5, lean=3, crouch=2)
                elif col in (4, 5, 6):
                    # Crisp airborne somersault pivoting around body center (24, 26) so Poppy stays unclipped!
                    d = ImageDraw.Draw(cell)
                    d.arc(box(6, 6, 42, 42), col * 70, col * 70 + 220, fill=rgba("poppy_red"), width=3)
                    spr = render_poppy_orig(face="happy", arm_pose="wide", skirt_flare=4, crouch=2, spin_back=(col == 5))
                    spr_small = spr.resize((36, 36), Image.Resampling.NEAREST)
                    spr_rot = spr_small.rotate((col - 4) * 115, resample=Image.Resampling.NEAREST, expand=False)
                    cell.alpha_composite(spr_rot, (6, 6))
                elif col in (7, 8):
                    cell = render_poppy_orig(face="determined", arm_pose="reach", crouch=2)
                    if col == 8:
                        shifted = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
                        shifted.alpha_composite(cell, (0, -3))
                        cell = shifted
                else:
                    cell = render_poppy_orig(face="blush", arm_pose="wide", skirt_flare=3)

            elif row == 1:
                if col == 0:
                    cell = render_poppy_orig(face="determined", arm_pose="reach", crouch=4)
                elif col == 1:
                    cell = render_poppy_orig(face="sparkle", arm_pose="up_both", skirt_flare=3, prop="gold_glow")
                elif col in (2, 3):
                    cell = render_poppy_orig(face="happy", arm_pose="reach", lean=1 if col == 2 else -1)
                    d = ImageDraw.Draw(cell)
                    d.rectangle(box(35, 20, 40, 26), fill=rgba("gold_glow"), outline=rgba("ink_deep"))
                elif col in (4, 5):
                    cell = render_poppy_orig(face="happy", arm_pose="reach", crouch=5)
                elif col in (6, 7):
                    cell = render_poppy_orig(face="determined", arm_pose="up_both" if col == 7 else "reach", lean=2)
                    if col == 7:
                        shifted = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
                        shifted.alpha_composite(cell, (0, -2))
                        cell = shifted
                else:
                    cell = render_poppy_orig(spin_back=True, crouch=(col - 8) * 2)

            elif row == 2:
                if col == 0:
                    cell = render_poppy_orig(face="determined", arm_pose="wide", lean=-3)
                elif col in (1, 2):
                    cell = render_poppy_orig(face="happy", arm_pose="reach", lean=2, skirt_flare=4)
                    if col == 1:
                        d = ImageDraw.Draw(cell)
                        d.arc(box(12, 16, 44, 34), 290, 65, fill=rgba("cloud_lit"), width=3)
                elif col in (3, 4):
                    cell = render_poppy_orig(face="happy", arm_pose="reach", prop="hen")
                elif col in (5, 6):
                    cell = render_poppy_orig(face="determined", arm_pose="pull_back", lean=-3, crouch=2)
                elif col == 7:
                    cell = render_poppy_orig(face="determined", arm_pose="reach", crouch=4, prop="snowball_low")
                elif col == 8:
                    cell = render_poppy_orig(face="determined", arm_pose="up_both", lean=-2, prop="snowball_high")
                else:
                    spr = render_poppy_orig(face="happy", arm_pose="highfive", skirt_flare=4)
                    cell.alpha_composite(spr, (0, -3))

            else:
                if col in (0, 1):
                    spr = render_hero_orig(face="care", arm_pose="up" if col == 0 else "down", coat_flare=3, scarf_len=10)
                    cell.alpha_composite(spr, (0, -4 if col == 0 else -1))
                elif col == 2:
                    cell = render_hero_orig(face="care", arm_pose="wide", coat_flare=5, scarf_len=10).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                elif col == 3:
                    cell = render_hero_orig(face="care", arm_pose="brow_shade", scarf_len=10)
                elif col == 4:
                    spr = render_hero_orig(face="blush", arm_pose="up", scarf_len=10)
                    cell.alpha_composite(spr, (0, -2))
                elif col in (5, 6):
                    cell = render_hero_orig(face="care", arm_pose="offer", coat_flare=3, scarf_len=9, prop="tray")
                elif col in (7, 8):
                    cell = render_hero_orig(face="care", kneel_mode="hero_kneel" if col == 8 else "none", arm_pose="wide", coat_flare=4, scarf_len=10)
                else:
                    spr = render_hero_orig(face="blush", arm_pose="up", coat_flare=3, scarf_len=9).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                    cell.alpha_composite(spr, (0, -3))

            sheet.paste(cell, (col * cw, row * ch))

    sheet.save(OUT_DIR / "poppy_interact_ext_sheet.png")
    return sheet


def save_preview(img: Image.Image, name: str, scale: int = 2) -> None:
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    bg = Image.new("RGBA", img.size, (34, 24, 48, 255))
    bg.alpha_composite(img)
    big = bg.resize((img.width * scale, img.height * scale), Image.Resampling.NEAREST)
    big.save(PREVIEW_DIR / name)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    s1 = build_couple_duet_sheet()
    s2 = build_festival_actors_sheet()
    s3 = build_poppy_interact_ext_sheet()
    save_preview(s1, "preview_couple_duet.png", 2)
    save_preview(s2, "preview_festival_actors.png", 3)
    save_preview(s3, "preview_poppy_interact_ext.png", 3)
    print(f"BUILT_ORIGINAL_RIG_SHEETS: couple={s1.size} actors={s2.size} interact={s3.size}")


if __name__ == "__main__":
    main()
