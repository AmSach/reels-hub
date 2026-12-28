"""Build Dedicated Canonical 2D Key-Pose Pixel-Art Sheets for BOTH Dances!

Strictly enforces her-garden-2d/AGENTS.md:
  - Locked 48-color data/palette.json (ZERO off-palette colors, ZERO anti-aliasing).
  - Crisp 1px 4-neighbor #1b1224 (ink_deep) outlines on every character silhouette.
  - Exact canonical Poppy (cream pleated dress w/ cloud_mid shadow fold, sakura hem,
    poppy waist sash, chestnut bob + sunlit highlight, rose/sakura bow, red mary-janes)
    and R. (teal mid_pine utility coat w/ ink_indigo fold & water_bright rim, cream Henley,
    amber collar scarf, leather crossbody satchel w/ brass buckle, espresso-walnut hair).
  - Matching *_poppy_mask.png so custom wardrobe dyes apply ONLY to Poppy!

Outputs in her-garden-2d/assets/world/:
  1. couple_rain_dance_sheet.png       (480x504, 5 cols x 6 rows of 96x84 cells = 30 poses)
  2. couple_rain_dance_poppy_mask.png  (480x504)
  3. couple_ice_skate_sheet.png        (480x504, 5 cols x 6 rows of 96x84 cells = 30 poses)
  4. couple_ice_skate_poppy_mask.png   (480x504)

Columns (true 5-key sakuga timing inside every move):
  0: Anticipation / Wind-Up crouch
  1: Smear / Explosive Snap transition (w/ crisp baked pixel motion arc)
  2: Heroic Apex Keyframe (Frame-Stop Hold!)
  3: Follow-Through / Soft cushion bounce
  4: Recovery / Passing step back toward flow

Rows (Rain Dance):
  0: closed_step    (Warm salsa sway under shared umbrella angled off-face)
  1: cross_body     (Side-swap pass across R. w/ wide flared pleated skirt)
  2: underarm       (Raised arm-arch holding hands overhead, 4-angle Poppy turn + back bow!)
  3: cuddle         (Close waist-wrap embrace, tucked knee, rosy cheek smiles)
  4: cathedral_lift (Wide braced R. lift, arched-back soaring Poppy, umbrella angled clear!)
  5: dip            (Deep lunge back-dip, arm cradling waist, kicked leg, flared dress!)

Rows (Ice Skating - crisp steel skate blades on all boots):
  0: crossover      (Paired forward leaning glide & alternating bent-knee crossover)
  1: underarm       (Ice twirl spin under R.'s lifted hand, full back-bow turn!)
  2: arabesque      (R. low one-knee glide + Poppy extended-leg spiral holding hands!)
  3: death_spiral   (Counter-weighted lean + Poppy arching low skimming the mirror ice!)
  4: whip           (Coiled push-off -> soaring stag/split throw-leap w/ ice arc -> landing!)
  5: fig8           (Low dramatic heart-carve skating dip & paired cradle!)
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PAL_PATH = ROOT / "data" / "palette.json"
OUT_DIR = ROOT / "assets" / "world"
PREVIEW_DIR = Path(
    r"C:\Users\amans\.gemini\antigravity\brain\4ad5df6f-92cc-4d0b-9c93-d4a52639ca19\scratch"
)

CELL_W = 96
CELL_H = 84
COLS = 5
ROWS = 6
GROUND_Y = 74

PAL_RAW = json.loads(PAL_PATH.read_text(encoding="utf-8"))
HEX_MAP = {k: v for k, v in PAL_RAW["colors"].items()}


def rgba(name: str, alpha: int = 255) -> Tuple[int, int, int, int]:
    hx = HEX_MAP[name].lstrip("#")
    return (int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16), alpha)


def lerp_pt(
    a: Tuple[float, float], b: Tuple[float, float], t: float
) -> Tuple[int, int]:
    return (round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t))


def add_outline(img: Image.Image, outline_name: str = "ink_deep") -> Image.Image:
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


def stamp_mask(mask_cell: Image.Image, sprite_rgba: Image.Image) -> None:
    alpha_band = sprite_rgba.getchannel("A")
    solid = alpha_band.point(lambda val: 255 if val >= 128 else 0)
    mask_cell.paste(255, (0, 0), solid)


def rot_pt(
    cx: float, cy: float, dx: float, dy: float, deg: float
) -> Tuple[int, int]:
    rad = math.radians(deg)
    c, s = math.cos(rad), math.sin(rad)
    return (round(cx + dx * c - dy * s), round(cy + dx * s + dy * c))


def draw_seg(
    d: ImageDraw.ImageDraw,
    p0: Tuple[float, float],
    p1: Tuple[float, float],
    color: str,
    width: int = 3,
    cap: bool = True,
) -> None:
    a = (round(p0[0]), round(p0[1]))
    b = (round(p1[0]), round(p1[1]))
    d.line([a, b], fill=rgba(color), width=width)
    if cap and width >= 2:
        r = max(1, width // 2)
        d.ellipse([a[0] - r, a[1] - r, a[0] + r, a[1] + r], fill=rgba(color))
        d.ellipse([b[0] - r, b[1] - r, b[0] + r, b[1] + r], fill=rgba(color))


def draw_limb_two_bone(
    d: ImageDraw.ImageDraw,
    root: Tuple[float, float],
    joint: Tuple[float, float],
    tip: Tuple[float, float],
    color: str,
    width: int = 3,
    hi_color: Optional[str] = None,
) -> None:
    draw_seg(d, root, joint, color, width)
    draw_seg(d, joint, tip, color, max(2, width - (0 if width <= 3 else 1)))
    if hi_color:
        d.line(
            [
                (round(root[0]), round(root[1] - 1)),
                (round(joint[0]), round(joint[1] - 1)),
            ],
            fill=rgba(hi_color),
            width=1,
        )


def draw_shoe(
    d: ImageDraw.ImageDraw,
    ankle: Tuple[int, int],
    facing: int,
    shoe_color: str,
    hi_color: str,
    blade: bool = False,
    heel_kick: int = 0,
) -> None:
    fx, fy = ankle
    x0 = fx - (3 if facing >= 0 else 4)
    x1 = fx + (4 if facing >= 0 else 3)
    d.ellipse([x0, fy - 2 + heel_kick, x1, fy + 2], fill=rgba(shoe_color))
    d.point((fx + facing * 2, fy - 1), fill=rgba(hi_color))
    if blade:
        # Crisp steel ice-skate runner beneath boot (water_foam edge + stone_shadow stanchions)
        by = fy + 3
        d.point((fx - 2, fy + 2), fill=rgba("stone_shadow"))
        d.point((fx + 2, fy + 2), fill=rgba("stone_shadow"))
        d.line(
            [(fx - 4, by), (fx + 4 + facing * 2, by)],
            fill=rgba("water_foam"),
            width=1,
        )
        d.point((fx + 4 + facing * 2, by - 1), fill=rgba("cloud_lit"))


def draw_pixel_hand(
    d: ImageDraw.ImageDraw, pt: Tuple[int, int], skin: str = "sky_peach"
) -> None:
    hx, hy = round(pt[0]), round(pt[1])
    d.ellipse([hx - 2, hy - 2, hx + 2, hy + 2], fill=rgba(skin))
    d.point((hx, hy - 1), fill=rgba("cloud_lit"))


def draw_pixel_head_poppy(
    d: ImageDraw.ImageDraw,
    hc: Tuple[int, int],
    facing: int = 1,
    tilt_deg: float = 0.0,
    face: str = "soft_smile",
    back_view: bool = False,
    hair_sway_x: int = 0,
    hair_sway_y: int = 0,
) -> None:
    cx, cy = round(hc[0]), round(hc[1])

    if back_view:
        # Full chestnut bob from behind + iconic double-loop red/sakura ribbon bow!
        d.ellipse(
            [cx - 8 + hair_sway_x // 2, cy - 8, cx + 8 + hair_sway_x // 2, cy + 7 + hair_sway_y],
            fill=rgba("wood_dark"),
        )
        d.ellipse(
            [cx - 6 + hair_sway_x // 2, cy - 6, cx + 6 + hair_sway_x // 2, cy + 3],
            fill=rgba("wood_mid"),
        )
        d.line(
            [(cx - 4, cy - 5), (cx + 3, cy - 5)],
            fill=rgba("soil_lit"),
            width=1,
        )
        # Signature trailing ribbon bow centered on back hair
        d.ellipse([cx - 6, cy - 5, cx - 1, cy - 1], fill=rgba("poppy_red"))
        d.ellipse([cx + 1, cy - 5, cx + 6, cy - 1], fill=rgba("sakura_mid"))
        d.line(
            [(cx - 2, cy - 1), (cx - 5 + hair_sway_x, cy + 5 + hair_sway_y)],
            fill=rgba("poppy_red"),
            width=2,
        )
        d.line(
            [(cx + 2, cy - 1), (cx + 5 + hair_sway_x, cy + 5 + hair_sway_y)],
            fill=rgba("poppy_red"),
            width=2,
        )
        d.point((cx, cy - 3), fill=rgba("gold_glow"))
        return

    # Back chestnut bob curtain sweeping naturally with velocity/dip!
    bx0 = cx - 8 - facing * 1 + min(0, hair_sway_x)
    bx1 = cx + 7 - facing * 1 + max(0, hair_sway_x)
    d.ellipse(
        [bx0, cy - 6, bx1, cy + 10 + hair_sway_y],
        fill=rgba("wood_dark"),
    )
    d.ellipse(
        [bx0 + 1, cy - 4, bx1 - 2, cy + 8 + hair_sway_y],
        fill=rgba("wood_mid"),
    )
    # Floating hair ribbon tail trailing opposite facing
    tx = cx - facing * 7 + hair_sway_x
    ty = cy - 2 + hair_sway_y
    d.line([(cx - facing * 5, cy - 5), (tx, ty)], fill=rgba("poppy_red"), width=2)
    d.point((tx, ty), fill=rgba("sakura_lit"))

    # Head shape (cream highlight rim + warm peach face)
    d.ellipse([cx - 6, cy - 7, cx + 6, cy + 5], fill=rgba("cream_paper"))
    d.ellipse([cx - 5, cy - 6, cx + 5, cy + 4], fill=rgba("sky_peach"))
    d.ellipse([cx - 5, cy - 6, cx + 4, cy + 2], fill=rgba("cloud_lit"))

    # Eyes, blush & smile oriented clearly with facing
    ex = cx + facing * 1
    ey = cy + round(math.sin(math.radians(tilt_deg)) * 1.0)
    if face == "happy":
        d.line(
            [(ex - 1, ey), (ex + facing * 1, ey - 1), (ex + facing * 2, ey)],
            fill=rgba("ink_deep"),
        )
        d.point((ex - 1, ey + 2), fill=rgba("sakura_mid"))
        d.point((ex + facing * 2, ey + 2), fill=rgba("sakura_mid"))
        d.rectangle(
            [min(ex + facing, ex + facing * 3), ey + 2, max(ex + facing, ex + facing * 3), ey + 3],
            fill=rgba("poppy_coral"),
        )
    elif face == "blush":
        d.rectangle([ex, ey - 2, ex + 1, ey + 1], fill=rgba("ink_deep"))
        d.point((ex + (1 if facing >= 0 else 0), ey - 2), fill=rgba("cloud_lit"))
        for dx in (-1, 0, 2, 3):
            d.point((ex + dx * facing, ey + 2), fill=rgba("sakura_mid"))
        d.point((ex + facing * 2, ey + 3), fill=rgba("ink_earth"))
    elif face == "sparkle":
        d.rectangle([ex - 1, ey - 2, ex + 1, ey + 1], fill=rgba("ink_deep"))
        d.point((ex, ey - 1), fill=rgba("gold_glow"))
        d.point((ex + facing, ey - 2), fill=rgba("cloud_lit"))
        d.point((ex - 1, ey + 2), fill=rgba("sakura_mid"))
        d.point((ex + facing * 2, ey + 2), fill=rgba("sakura_mid"))
    else:
        d.rectangle([ex, ey - 2, ex + 1, ey + 1], fill=rgba("ink_deep"))
        d.point((ex + (1 if facing >= 0 else 0), ey - 2), fill=rgba("cloud_lit"))
        d.point((ex + facing, ey + 2), fill=rgba("sakura_mid"))
        d.line(
            [(ex + facing, ey + 3), (ex + facing * 3, ey + 2)],
            fill=rgba("ink_earth"),
        )

    # Signature layered chestnut bangs + warm highlight + crimson/sakura bow!
    d.pieslice([cx - 8, cy - 9, cx + 8, cy + 4], 168, 360, fill=rgba("wood_dark"))
    side_lock = [
        (cx - facing * 8, cy - 2),
        (cx - facing * 2, cy - 4),
        (cx - facing * 5, cy + 4),
        (cx - facing * 9, cy + 3),
    ]
    d.polygon(side_lock, fill=rgba("wood_dark"))
    d.line([(cx - 4, cy - 6), (cx + 3, cy - 6)], fill=rgba("soil_lit"))
    # Bow anchored cleanly on crown side opposite gaze
    bow_x = cx - facing * 4
    d.ellipse([bow_x - 4, cy - 10, bow_x, cy - 6], fill=rgba("poppy_red"))
    d.ellipse([bow_x, cy - 10, bow_x + 4, cy - 6], fill=rgba("sakura_mid"))
    d.point((bow_x, cy - 8), fill=rgba("gold_glow"))


def draw_pixel_head_hero(
    d: ImageDraw.ImageDraw,
    hc: Tuple[int, int],
    facing: int = 1,
    face: str = "smile",
    back_view: bool = False,
) -> None:
    cx, cy = round(hc[0]), round(hc[1])
    if back_view:
        d.ellipse([cx - 8, cy - 8, cx + 8, cy + 5], fill=rgba("wood_dark"))
        d.ellipse([cx - 6, cy - 8, cx + 6, cy - 1], fill=rgba("ink_earth"))
        d.line([(cx - 4, cy - 6), (cx + 3, cy - 6)], fill=rgba("wood_mid"))
        return

    # Back espresso-walnut hair
    d.ellipse(
        [cx - 7 - facing * 1, cy - 6, cx + 7 - facing * 1, cy + 5],
        fill=rgba("wood_dark"),
    )
    # Face circle matching build_companion_action_sheet.py
    d.ellipse([cx - 6, cy - 6, cx + 6, cy + 5], fill=rgba("cream_paper"))
    d.ellipse([cx - 5, cy - 5, cx + 5, cy + 4], fill=rgba("sky_peach"))
    d.ellipse([cx - 5, cy - 5, cx + 4, cy + 2], fill=rgba("cloud_lit"))

    ex = cx + facing * 2
    if face == "care":
        d.line(
            [(ex - 1, cy), (ex + facing, cy - 1), (ex + facing * 2, cy)],
            fill=rgba("ink_deep"),
        )
        d.point((ex - 1, cy + 2), fill=rgba("sakura_mid"))
        d.point((ex + facing * 2, cy + 2), fill=rgba("sakura_mid"))
        d.line([(ex, cy + 3), (ex + facing * 2, cy + 2)], fill=rgba("ink_earth"))
    elif face == "blush":
        d.rectangle([ex, cy - 2, ex + 1, cy + 1], fill=rgba("ink_deep"))
        d.point((ex + (1 if facing >= 0 else 0), cy - 2), fill=rgba("cloud_lit"))
        for dx in (-1, 0, 2):
            d.point((ex + dx * facing, cy + 2), fill=rgba("sakura_mid"))
        d.point((ex + facing, cy + 3), fill=rgba("ink_earth"))
    else:
        d.rectangle([ex, cy - 2, ex + 1, cy + 1], fill=rgba("ink_deep"))
        d.point((ex + (1 if facing >= 0 else 0), cy - 2), fill=rgba("cloud_lit"))
        d.point((ex - 1, cy + 2), fill=rgba("sakura_mid"))
        d.line([(ex, cy + 3), (ex + facing * 2, cy + 2)], fill=rgba("ink_earth"))

    # Layered spiky espresso-walnut hair + sunlit wood_mid/soil_lit strands
    d.pieslice([cx - 8, cy - 9, cx + 8, cy + 2], 165, 360, fill=rgba("wood_dark"))
    d.ellipse([cx - 7, cy - 9, cx + 5, cy - 2], fill=rgba("ink_earth"))
    d.polygon(
        [(cx - facing * 8, cy - 2), (cx - facing * 1, cy - 5), (cx - facing * 6, cy + 4)],
        fill=rgba("wood_dark"),
    )
    d.polygon(
        [(cx + facing * 1, cy - 5), (cx + facing * 5, cy - 1), (cx + facing * 3, cy - 6)],
        fill=rgba("wood_dark"),
    )
    d.polygon(
        [(cx + facing * 3, cy - 5), (cx + facing * 8, cy - 1), (cx + facing * 6, cy - 6)],
        fill=rgba("wood_dark"),
    )
    d.line([(cx - 4, cy - 8), (cx + 2, cy - 8)], fill=rgba("wood_mid"))
    d.line([(cx - 3, cy - 6), (cx + 3, cy - 6)], fill=rgba("soil_lit"))


def _clamp_arm(
    shoulder: Tuple[float, float],
    elbow: Tuple[float, float],
    hand: Tuple[float, float],
    max_total_len: float = 12.0,
) -> Tuple[Tuple[float, float], Tuple[float, float]]:
    """Enforce cute canonical chibi arm proportions so limbs NEVER stretch like noodles!"""
    sx, sy = shoulder
    d1 = math.hypot(elbow[0] - sx, elbow[1] - sy)
    d2 = math.hypot(hand[0] - elbow[0], hand[1] - elbow[1])
    total = d1 + d2
    if total <= max_total_len or total < 0.001:
        return elbow, hand
    scale = max_total_len / total
    new_elbow = (sx + (elbow[0] - sx) * scale, sy + (elbow[1] - sy) * scale)
    new_hand = (
        new_elbow[0] + (hand[0] - elbow[0]) * scale,
        new_elbow[1] + (hand[1] - elbow[1]) * scale,
    )
    return new_elbow, new_hand


def render_hero_articulated(
    hip: Tuple[float, float],
    torso_deg: float = 0.0,
    facing: int = 1,
    l_knee: Tuple[float, float] = (-4, 62),
    l_foot: Tuple[float, float] = (-6, 72),
    r_knee: Tuple[float, float] = (5, 62),
    r_foot: Tuple[float, float] = (7, 72),
    back_elbow: Optional[Tuple[float, float]] = None,
    back_hand: Optional[Tuple[float, float]] = None,
    front_elbow: Optional[Tuple[float, float]] = None,
    front_hand: Optional[Tuple[float, float]] = None,
    coat_flare: int = 2,
    coat_sway_x: int = 0,
    face: str = "smile",
    skate: bool = False,
    back_view: bool = False,
    umbrella_handle_end: Optional[Tuple[float, float]] = None,
    umbrella_tilt_deg: float = 0.0,
    front_arm_behind_head: bool = False,
) -> Tuple[Image.Image, Optional[Image.Image]]:
    """Render R. on a full 96x84 cell using exact canonical palette & joint-connected arms!"""
    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    hx_hip, hy_hip = hip
    sh = rot_pt(hx_hip, hy_hip, 0, -12, torso_deg)
    head = rot_pt(hx_hip, hy_hip, facing * 0.5, -20, torso_deg)

    # Back leg (cool shadow indigo trousers)
    draw_limb_two_bone(d, (hx_hip - facing * 1, hy_hip), l_knee, l_foot, "ink_indigo", 4)
    d.line(
        [(round(l_foot[0]) - 2, round(l_foot[1]) - 3), (round(l_foot[0]) + 2, round(l_foot[1]) - 3)],
        fill=rgba("stone_mid"),
    )
    draw_shoe(d, (round(l_foot[0]), round(l_foot[1])), facing, "ink_earth", "soil_mid", blade=skate)

    # Front leg (slate trouser)
    draw_limb_two_bone(d, (hx_hip + facing * 1, hy_hip), r_knee, r_foot, "stone_shadow", 4)
    d.line(
        [(round(r_foot[0]) - 2, round(r_foot[1]) - 3), (round(r_foot[0]) + 2, round(r_foot[1]) - 3)],
        fill=rgba("stone_mid"),
    )
    draw_shoe(d, (round(r_foot[0]), round(r_foot[1])), facing, "wood_dark", "soil_lit", blade=skate)

    # Back arm (drawn behind coat torso so overlaps look authentic)
    b_sh = (sh[0] - facing * 4, sh[1] + 2)
    if back_elbow is not None and back_hand is not None:
        max_b = 14.0 if umbrella_handle_end is not None else 11.5
        ce, ch = _clamp_arm(b_sh, back_elbow, back_hand, max_b)
        draw_limb_two_bone(d, b_sh, ce, ch, "ink_indigo", 3)
        draw_pixel_hand(d, ch)
        if umbrella_handle_end is not None:
            umbrella_handle_end = ch

    # Teal utility coat torso rotated cleanly with torso_deg + natural tail sway!
    t_l = rot_pt(hx_hip, hy_hip, -6, -12, torso_deg)
    t_r = rot_pt(hx_hip, hy_hip, 6, -12, torso_deg)
    b_l = (round(hx_hip - 6 - coat_flare + coat_sway_x), round(hy_hip + 4))
    b_r = (round(hx_hip + 6 + coat_flare + coat_sway_x), round(hy_hip + 4))
    d.polygon([t_l, t_r, b_r, b_l], fill=rgba("mid_pine"))
    # Cool indigo shadow panel on back side
    mid_top = lerp_pt(t_l, t_r, 0.40 if facing >= 0 else 0.60)
    mid_bot = lerp_pt(b_l, b_r, 0.40 if facing >= 0 else 0.60)
    if facing >= 0:
        d.polygon([t_l, mid_top, mid_bot, b_l], fill=rgba("ink_indigo"))
    else:
        d.polygon([mid_top, t_r, b_r, mid_bot], fill=rgba("ink_indigo"))

    # Cream Henley shirt stripe on front
    if not back_view:
        hl_t0 = lerp_pt(t_l, t_r, 0.48 if facing >= 0 else 0.16)
        hl_t1 = lerp_pt(t_l, t_r, 0.84 if facing >= 0 else 0.52)
        hl_b0 = lerp_pt(b_l, b_r, 0.48 if facing >= 0 else 0.22)
        hl_b1 = lerp_pt(b_l, b_r, 0.78 if facing >= 0 else 0.52)
        d.polygon([hl_t0, hl_t1, hl_b1, hl_b0], fill=rgba("cream_paper"))
        # Water bright rim accent on front lapel
        rim_t = lerp_pt(t_l, t_r, 0.88 if facing >= 0 else 0.12)
        rim_b = lerp_pt(b_l, b_r, 0.88 if facing >= 0 else 0.12)
        d.line([rim_t, rim_b], fill=rgba("water_bright"), width=1)

    # Compact amber collar scarf snugly at neck (ZERO weird giant trailing stick!)
    sc_l = rot_pt(hx_hip, hy_hip, -5, -10, torso_deg)
    sc_r = rot_pt(hx_hip, hy_hip, 5, -10, torso_deg)
    d.line([sc_l, sc_r], fill=rgba("gold_amber"), width=3)
    d.line([lerp_pt(sc_l, sc_r, 0.15), lerp_pt(sc_l, sc_r, 0.85)], fill=rgba("gold_glow"), width=1)
    # Tiny tucked coat-side amber knot
    knot = (sc_l[0] - facing * 1, sc_l[1] + 2)
    d.rectangle([knot[0] - 1, knot[1], knot[0] + 1, knot[1] + 3], fill=rgba("gold_amber"))

    # Crossbody leather satchel strap + pouch + brass buckle
    sat_top = lerp_pt(t_l, t_r, 0.18 if facing >= 0 else 0.82)
    sat_bot = (round(hx_hip - facing * 4 + coat_sway_x * 0.5), round(hy_hip + 1))
    d.line([sat_top, sat_bot], fill=rgba("wood_mid"), width=2)
    px0 = sat_bot[0] - 3
    d.rectangle([px0, sat_bot[1] - 2, px0 + 5, sat_bot[1] + 3], fill=rgba("wood_dark"))
    d.rectangle([px0 + 1, sat_bot[1] - 1, px0 + 4, sat_bot[1] + 2], fill=rgba("soil_lit"))
    d.point((px0 + 2, sat_bot[1]), fill=rgba("gold_glow"))

    # Optional raised front arm layered cleanly BEHIND head so it never slashes across eyes!
    f_sh = (sh[0] + facing * 3, sh[1] + 2)
    if front_arm_behind_head and front_elbow is not None and front_hand is not None:
        ce, ch = _clamp_arm(f_sh, front_elbow, front_hand, 12.5)
        draw_limb_two_bone(d, f_sh, ce, ch, "mid_pine", 3, "water_bright")
        draw_pixel_hand(d, ch)

    # Head
    draw_pixel_head_hero(d, head, facing=facing, face=face, back_view=back_view)

    # Front arm (shoulder -> elbow -> hand, 100% attached to body & chibi-proportioned!)
    if not front_arm_behind_head and front_elbow is not None and front_hand is not None:
        max_f = 13.5 if face == "lift" else 11.5
        ce, ch = _clamp_arm(f_sh, front_elbow, front_hand, max_f)
        draw_limb_two_bone(d, f_sh, ce, ch, "mid_pine", 3, "water_bright")
        draw_pixel_hand(d, ch)

    umb_img = None
    if umbrella_handle_end is not None:
        umb_img = render_umbrella_prop(umbrella_handle_end, umbrella_tilt_deg)

    return add_outline(im, "ink_deep"), umb_img


def render_poppy_articulated(
    hip: Tuple[float, float],
    torso_deg: float = 0.0,
    facing: int = 1,
    l_knee: Tuple[float, float] = (-3, 62),
    l_foot: Tuple[float, float] = (-5, 72),
    r_knee: Tuple[float, float] = (4, 62),
    r_foot: Tuple[float, float] = (5, 72),
    back_elbow: Optional[Tuple[float, float]] = None,
    back_hand: Optional[Tuple[float, float]] = None,
    front_elbow: Optional[Tuple[float, float]] = None,
    front_hand: Optional[Tuple[float, float]] = None,
    skirt_flare_l: int = 9,
    skirt_flare_r: int = 9,
    skirt_sway_x: int = 0,
    skirt_drop: int = 10,
    face: str = "soft_smile",
    skate: bool = False,
    back_view: bool = False,
    hair_sway_x: int = 0,
    hair_sway_y: int = 0,
    front_arm_behind_head: bool = False,
) -> Image.Image:
    """Render Poppy on a full 96x84 cell w/ real pleated dress flare, legs, joints & canonical bow!"""
    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    px_hip, py_hip = hip
    sh = rot_pt(px_hip, py_hip, 0, -11, torso_deg)
    head = rot_pt(px_hip, py_hip, facing * 0.5, -19, torso_deg)

    # Back arm first so dress & head cleanly overlap (strictly chibi-proportioned!)
    b_sh = (sh[0] - facing * 3, sh[1] + 2)
    if back_elbow is not None and back_hand is not None:
        ce, ch = _clamp_arm(b_sh, back_elbow, back_hand, 10.5)
        draw_limb_two_bone(d, b_sh, ce, ch, "sky_peach", 2)
        draw_pixel_hand(d, ch)

    # Legs (warm peach / shadow pebble + canonical red mary-janes or crisp skate blades!)
    draw_limb_two_bone(d, (px_hip - facing * 1, py_hip + 1), l_knee, l_foot, "soil_pebble", 3)
    draw_shoe(d, (round(l_foot[0]), round(l_foot[1])), facing, "sakura_shadow", "sakura_lit", blade=skate)
    draw_limb_two_bone(d, (px_hip + facing * 1, py_hip + 1), r_knee, r_foot, "sky_peach", 3)
    draw_shoe(d, (round(r_foot[0]), round(r_foot[1])), facing, "poppy_red", "sakura_lit", blade=skate)

    # Flowing cream pleated dress matching canonical ankle-grazing length (ONLY 2-3px dainty ankle peeks out!).
    t_l = rot_pt(px_hip, py_hip, -5, -11, torso_deg)
    t_r = rot_pt(px_hip, py_hip, 5, -11, torso_deg)
    # Clamp upward hem rotation so swaying/spinning NEVER hikes the skirt up into a mini-skirt!
    # Keep Ice hem 1px shorter so red skating boots & steel blades stay crisp and legible.
    eff_drop = skirt_drop - (1 if skate else 0)
    hem_rot_deg = max(-14.0, min(14.0, torso_deg * 0.25))
    raw_hem_l = rot_pt(px_hip, py_hip, -skirt_flare_l + skirt_sway_x, eff_drop, hem_rot_deg)
    raw_hem_r = rot_pt(px_hip, py_hip, skirt_flare_r + skirt_sway_x, eff_drop, hem_rot_deg)
    min_hem_y = round(py_hip + max(7 if skate else 8, eff_drop - 1))
    hem_l = (raw_hem_l[0], max(min_hem_y, raw_hem_l[1]))
    hem_r = (raw_hem_r[0], max(min_hem_y, raw_hem_r[1]))
    hem_mid = (round((hem_l[0] + hem_r[0]) * 0.5), round(max(hem_l[1], hem_r[1]) + 1))

    d.polygon([t_l, t_r, hem_r, hem_mid, hem_l], fill=rgba("cream_paper"))
    # Soft cloud_mid shadow fold panel
    sh_t = lerp_pt(t_l, t_r, 0.36 if facing >= 0 else 0.64)
    sh_b = lerp_pt(hem_l, hem_r, 0.38 if facing >= 0 else 0.62)
    if facing >= 0:
        d.polygon([t_l, sh_t, sh_b, hem_l], fill=rgba("cloud_mid"))
    else:
        d.polygon([sh_t, t_r, hem_r, sh_b], fill=rgba("cloud_mid"))

    # Crisp pleat creases inside flaring skirt
    for pf in (0.28, 0.52, 0.76):
        waist_p = lerp_pt(t_l, t_r, pf)
        hem_p = lerp_pt(hem_l, hem_r, pf)
        d.line([lerp_pt(waist_p, hem_p, 0.32), hem_p], fill=rgba("cloud_mid"), width=1)

    # Signature sakura pink bottom hem band following the flared curve!
    hl1 = lerp_pt(hem_l, t_l, 0.11)
    hr1 = lerp_pt(hem_r, t_r, 0.11)
    hm1 = (hem_mid[0], hem_mid[1] - 2)
    d.line([hl1, hm1, hr1], fill=rgba("sakura_mid"), width=2)

    # Signature poppy red waist sash + cream collar highlight!
    s_l = rot_pt(px_hip, py_hip, -5, -8, torso_deg)
    s_r = rot_pt(px_hip, py_hip, 5, -8, torso_deg)
    d.line([s_l, s_r], fill=rgba("poppy_red"), width=2)
    if not back_view:
        c_l = rot_pt(px_hip, py_hip, -3, -11, torso_deg)
        c_r = rot_pt(px_hip, py_hip, 3, -11, torso_deg)
        d.line([c_l, c_r], fill=rgba("cloud_lit"), width=1)

    # Optional raised front arm cleanly BEHIND head/hair/bow so it never cuts across her face!
    f_sh = (sh[0] + facing * 3, sh[1] + 2)
    if front_arm_behind_head and front_elbow is not None and front_hand is not None:
        d.ellipse([f_sh[0] - 2, f_sh[1] - 2, f_sh[0] + 2, f_sh[1] + 2], fill=rgba("cream_paper"))
        ce, ch = _clamp_arm(f_sh, front_elbow, front_hand, 11.5)
        draw_limb_two_bone(d, f_sh, ce, ch, "sky_peach", 2)
        draw_pixel_hand(d, ch)

    # Head with swaying bob & bow
    draw_pixel_head_poppy(
        d,
        head,
        facing=facing,
        tilt_deg=torso_deg,
        face=face,
        back_view=back_view,
        hair_sway_x=hair_sway_x,
        hair_sway_y=hair_sway_y,
    )

    # Front arm cleanly attached at shoulder with tiny cream puff sleeve cap!
    if not front_arm_behind_head and front_elbow is not None and front_hand is not None:
        d.ellipse([f_sh[0] - 2, f_sh[1] - 2, f_sh[0] + 2, f_sh[1] + 2], fill=rgba("cream_paper"))
        ce, ch = _clamp_arm(f_sh, front_elbow, front_hand, 10.5)
        draw_limb_two_bone(d, f_sh, ce, ch, "sky_peach", 2)
        draw_pixel_hand(d, ch)

    return add_outline(im, "ink_deep")


def render_umbrella_prop(hand_pt: Tuple[float, float], tilt_deg: float = 0.0) -> Image.Image:
    """Smooth canonical rounded crimson dome parasol matching red_umbrella.png (never slicing faces!)."""
    # Step 1: Draw umbrella upright on a local scratch canvas matching build_festival_animations.py dome curve.
    local = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    ld = ImageDraw.Draw(local)
    ux, uy = 32, 20
    # Wooden shaft + curved J-hook right at pivot (32, 46)
    ld.line([(ux, uy + 2), (ux, 48)], fill=rgba("wood_dark"), width=2)
    ld.line([(ux, 48), (ux - 2, 49)], fill=rgba("gold_amber"), width=1)
    # Authentic rounded dome canopy (smooth pieslice, zero boxy corners!)
    ld.pieslice([ux - 21, uy - 8, ux + 21, uy + 14], 180, 360, fill=rgba("poppy_red"))
    ld.pieslice([ux - 14, uy - 8, ux + 6, uy + 14], 180, 360, fill=rgba("poppy_coral"))
    ld.line([(ux - 20, uy + 3), (ux + 20, uy + 3)], fill=rgba("ink_earth"), width=2)
    ld.line([(ux, uy - 8), (ux - 8, uy + 3)], fill=rgba("ink_earth"), width=1)
    ld.line([(ux, uy - 8), (ux + 8, uy + 3)], fill=rgba("ink_earth"), width=1)
    ld.ellipse([ux - 1, uy - 10, ux + 1, uy - 7], fill=rgba("gold_glow"))
    local = add_outline(local, "ink_deep")

    # Step 2: Rotate with nearest-neighbor around the hand pivot (32, 46) and paste onto cell.
    if abs(tilt_deg) > 0.2:
        local = local.rotate(-tilt_deg, resample=Image.Resampling.NEAREST, expand=False, center=(32, 46))
    cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    cell.alpha_composite(local, (round(hand_pt[0]) - 32, round(hand_pt[1]) - 46))
    return cell


def draw_motion_crescent(
    cell: Image.Image,
    bbox: Tuple[int, int, int, int],
    start_deg: int,
    end_deg: int,
    color: str = "cloud_lit",
    accent: str = "gold_glow",
) -> None:
    """Delicate crisp 1px pixel motion smear arc layered BEHIND actors (never across faces!)."""
    ov = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.arc(bbox, start_deg, end_deg, fill=rgba(color, 185), width=2)
    d.arc([bbox[0] + 2, bbox[1] + 2, bbox[2] - 2, bbox[3] - 2], start_deg + 8, end_deg - 8, fill=rgba(accent, 165), width=1)
    cell.alpha_composite(ov)


def compose_pair(
    hero_sprite: Image.Image,
    poppy_sprite: Image.Image,
    umbrella: Optional[Image.Image] = None,
    poppy_in_front: bool = True,
    umbrella_in_back: bool = True,
    fx_arc: Optional[Tuple[Tuple[int, int, int, int], int, int, str, str]] = None,
) -> Tuple[Image.Image, Image.Image]:
    cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    mask = Image.new("L", (CELL_W, CELL_H), 0)

    # Layer order: back umbrella -> subtle motion smear trail -> hero & poppy (faces ALWAYS clean!)
    if umbrella is not None and umbrella_in_back:
        cell.alpha_composite(umbrella)
    if fx_arc is not None:
        bbox, s_deg, e_deg, c_main, c_acc = fx_arc
        draw_motion_crescent(cell, bbox, s_deg, e_deg, c_main, c_acc)
    if poppy_in_front:
        cell.alpha_composite(hero_sprite)
        cell.alpha_composite(poppy_sprite)
    else:
        cell.alpha_composite(poppy_sprite)
        cell.alpha_composite(hero_sprite)
    if umbrella is not None and not umbrella_in_back:
        cell.alpha_composite(umbrella)

    stamp_mask(mask, poppy_sprite)
    # Remove any pixels where R. occludes Poppy when R. is in front!
    if not poppy_in_front:
        h_arr = np.array(hero_sprite)[:, :, 3] >= 128
        m_arr = np.array(mask)
        m_arr[h_arr] = 0
        mask = Image.fromarray(m_arr)
    return cell, mask


# ---------------------------------------------------------------------------
# RAIN DANCE: 6 Genuine Expressive Salsa / Waltz Moves x 5 Key Phases
# ---------------------------------------------------------------------------
def build_rain_cell(row: int, col: int) -> Tuple[Image.Image, Image.Image]:
    if row == 0:
        # CLOSED_STEP: Warm salsa sway under shared umbrella angled safely above/left of faces!
        sways = [
            (-2, 1, -2, 0, 0, -4, 4, "smile", "soft_smile"),
            (-1, 0, 0, -2, 4, -7, 3, "smile", "happy"),
            (2, -1, 3, 1, 7, 1, 5, "blush", "sparkle"),
            (1, 0, 2, 0, 4, 2, 2, "smile", "soft_smile"),
            (0, 0, 0, 0, 0, -2, 0, "smile", "soft_smile"),
        ]
        dx, bob, lean, p_bob, p_flare, sway_x, p_step, hf, pf = sways[col]
        hc_x, hc_y = 33 + dx, 61 + bob
        pc_x, pc_y = 58 + dx + (p_step // 2), 60 + p_bob
        hold_pt = (45 + dx, 48 + bob)
        umb_hand = (24 + dx, 41 + bob)
        hero, umb = render_hero_articulated(
            hip=(hc_x, hc_y),
            torso_deg=lean * 2,
            facing=1,
            l_knee=(hc_x - 3, 67),
            l_foot=(hc_x - 4, GROUND_Y),
            r_knee=(hc_x + 5, 67 - (1 if col == 1 else 0)),
            r_foot=(hc_x + 6 + (p_step // 2), GROUND_Y - (1 if col == 1 else 0)),
            back_elbow=(26 + dx, 47 + bob),
            back_hand=umb_hand,
            front_elbow=(40 + dx, 52 + bob),
            front_hand=hold_pt,
            coat_flare=2,
            coat_sway_x=-sway_x // 3,
            face=hf,
            umbrella_handle_end=umb_hand,
            umbrella_tilt_deg=14 - col * 2,
        )
        poppy = render_poppy_articulated(
            hip=(pc_x, pc_y),
            torso_deg=-lean * 3,
            facing=-1,
            l_knee=(pc_x + 3, 67),
            l_foot=(pc_x + 5, GROUND_Y),
            r_knee=(pc_x - 4, 66 - (2 if col == 2 else 0)),
            r_foot=(pc_x - 6 - (p_step // 3), GROUND_Y - (2 if col == 2 else 0)),
            front_elbow=(50 + dx, 52 + p_bob),
            front_hand=hold_pt,
            back_elbow=(63 + dx, 50 + p_bob),
            back_hand=(65 + dx, 46 + p_bob),
            skirt_flare_l=10 + p_flare // 2,
            skirt_flare_r=9 + p_flare // 2,
            skirt_sway_x=sway_x // 2,
            face=pf,
            hair_sway_x=sway_x // 2,
        )
        return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True)

    if row == 1:
        # CROSS_BODY: Dynamic side-swap glide across R. w/ wide flared dress & joyful pass!
        # Keep generous spacing so R.'s and Poppy's faces NEVER overlap!
        configs = [
            (28, 63, 50, 61, 1, -1, 10, 0, -4, "smile", "soft_smile", None),
            (32, 60, 50, 57, 1, 1, 15, -6, 6, "smile", "sparkle", ((30, 50, 74, 74), 10, 145, "cloud_lit", "gold_glow")),
            (34, 61, 58, 59, 1, -1, 16, -4, 4, "blush", "happy", None),
            (34, 62, 57, 61, 1, -1, 13, 2, 1, "smile", "soft_smile", None),
            (34, 61, 55, 60, 1, -1, 10, 0, 0, "smile", "soft_smile", None),
        ]
        hx, hy, px, py, hf_dir, pf_dir, flare, swx, p_tilt, hf, pf, arc = configs[col]
        umb_hand = (hx - 9, hy - 20)
        hand_join = ((hx + px) // 2, min(hy, py) - 10)
        hero, umb = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=-8 if col == 1 else (4 if col == 2 else 0),
            facing=hf_dir,
            l_knee=(hx - 5, 68),
            l_foot=(hx - 8, GROUND_Y),
            r_knee=(hx + 5, 67),
            r_foot=(hx + 7, GROUND_Y),
            back_elbow=(hx - 8, hy - 14),
            back_hand=umb_hand,
            front_elbow=((hx + hand_join[0]) // 2, hy - 10),
            front_hand=hand_join,
            coat_flare=4 if col == 1 else 2,
            coat_sway_x=-2 if col == 1 else 0,
            face=hf,
            umbrella_handle_end=umb_hand,
            umbrella_tilt_deg=18 if col == 1 else 14,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=p_tilt * 3,
            facing=pf_dir,
            l_knee=(px - 5, py + 6),
            l_foot=(px - 8 if col == 2 else px - 4, GROUND_Y - (2 if col == 1 else 0)),
            r_knee=(px + 6, py + 6),
            r_foot=(px + 10 if col == 2 else px + 5, GROUND_Y - (5 if col == 1 else 2 if col == 2 else 0)),
            front_elbow=((px + hand_join[0]) // 2, py - 10),
            front_hand=hand_join,
            back_elbow=(px + pf_dir * 8, py - 8),
            back_hand=(px + pf_dir * 12, py - 12 if col == 2 else py - 6),
            skirt_flare_l=flare,
            skirt_flare_r=flare + (3 if col == 2 else 0),
            skirt_sway_x=swx,
            face=pf,
            hair_sway_x=swx,
        )
        return compose_pair(hero, poppy, umb, poppy_in_front=(col >= 1), umbrella_in_back=True, fx_arc=arc)

    if row == 2:
        # UNDERARM: Compact chibi raised arms meeting right BETWEEN them (zero face slash, zero spaghetti arms!)
        phases = [
            (False, 1, 10, 0, "soft_smile", None),
            (True, 1, 15, -4, "sparkle", ((40, 48, 76, 74), 10, 175, "sakura_lit", "gold_glow")),
            (True, -1, 17, 4, "happy", None),
            (False, -1, 14, 3, "blush", None),
            (False, -1, 10, 0, "soft_smile", None),
        ]
        back_v, pf_dir, flare, swx, pf, arc = phases[col]
        hx, hy = 35, 61 + (1 if col == 0 else 0)
        px, py = 56, 59 + (1 if col == 0 else (-2 if col in (1, 2) else 0))
        top_hand = (45, 42 if col in (1, 2) else 44)
        umb_hand = (24, 41)
        hero, umb = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=-2 if col == 2 else 0,
            facing=1,
            l_knee=(hx - 4, 67),
            l_foot=(hx - 6, GROUND_Y),
            r_knee=(hx + 5, 67),
            r_foot=(hx + 7, GROUND_Y),
            back_elbow=(27, 47),
            back_hand=umb_hand,
            front_elbow=(42, 47),
            front_hand=top_hand,
            coat_flare=2,
            face="smile" if col != 2 else "blush",
            umbrella_handle_end=umb_hand,
            umbrella_tilt_deg=12,
            front_arm_behind_head=True,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=4 if col == 1 else (-4 if col == 2 else 0),
            facing=pf_dir,
            l_knee=(px - 3, py + 7),
            l_foot=(px - 5, GROUND_Y - (2 if col in (1, 2) else 0)),
            r_knee=(px + 4, py + 6),
            r_foot=(px + 6 + (2 if col == 2 else 0), GROUND_Y - (4 if col == 2 else 0)),
            front_elbow=(49, 47),
            front_hand=top_hand,
            back_elbow=(px + 7, py - 8),
            back_hand=(px + 10, py - 10),
            skirt_flare_l=flare,
            skirt_flare_r=flare,
            skirt_sway_x=swx,
            face=pf,
            back_view=back_v,
            hair_sway_x=swx,
            front_arm_behind_head=True,
        )
        return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True, fx_arc=arc)

    if row == 3:
        # CUDDLE: Close warm waist-wrap embrace with BOTH smiling faces cleanly readable!
        bob_seq = [(0, 1, 0), (-1, 0, -2), (-2, -2, 2), (-1, 0, 1), (0, 0, 0)]
        b_h, b_p, sway = bob_seq[col]
        hx, hy = 37, 61 + b_h
        px, py = 54, 60 + b_p
        umb_hand = (26, 41 + b_h)
        hero, umb = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=6 + sway,
            facing=1,
            l_knee=(hx - 4, 67),
            l_foot=(hx - 6, GROUND_Y),
            r_knee=(hx + 3, 67),
            r_foot=(hx + 5, GROUND_Y),
            back_elbow=(29, 47 + b_h),
            back_hand=umb_hand,
            front_elbow=(46, 56 + b_h),
            front_hand=(px + 2, py - 2),
            coat_flare=2,
            face="care" if col == 2 else "blush",
            umbrella_handle_end=umb_hand,
            umbrella_tilt_deg=14,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=-8 - sway,
            facing=-1,
            l_knee=(px + 2, 67),
            l_foot=(px + 3, GROUND_Y),
            r_knee=(px + 7, 65 if col == 2 else 67),
            r_foot=(px + 10 if col == 2 else px + 5, GROUND_Y - (4 if col == 2 else 0)),
            front_elbow=(46, 48 + b_p),
            front_hand=(hx + 3, hy - 11),
            back_elbow=(59, 51 + b_p),
            back_hand=(60, 55 + b_p),
            skirt_flare_l=10,
            skirt_flare_r=12,
            skirt_sway_x=sway,
            face="happy" if col in (2, 3) else "blush",
            hair_sway_x=sway,
        )
        return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True)

    if row == 4:
        # CATHEDRAL_LIFT: Wide braced R., Poppy soaring high in open sky, umbrella angled CLEAR LEFT!
        if col == 0:
            # Deep wind-up crouch together (both faces unobstructed!)
            hx, hy, px, py = 36, 64, 54, 64
            umb_hand = (22, 42)
            hero, umb = render_hero_articulated(
                hip=(hx, hy),
                torso_deg=10,
                facing=1,
                l_knee=(hx - 7, 69),
                l_foot=(hx - 8, GROUND_Y),
                r_knee=(hx + 7, 69),
                r_foot=(hx + 8, GROUND_Y),
                back_elbow=(27, 50),
                back_hand=umb_hand,
                front_elbow=(44, 58),
                front_hand=(px - 1, py - 2),
                coat_flare=3,
                face="smile",
                umbrella_handle_end=umb_hand,
                umbrella_tilt_deg=24,
            )
            poppy = render_poppy_articulated(
                hip=(px, py),
                torso_deg=-8,
                facing=-1,
                l_knee=(px + 5, 69),
                l_foot=(px + 6, GROUND_Y),
                r_knee=(px - 4, 69),
                r_foot=(px - 5, GROUND_Y),
                front_elbow=(47, 54),
                front_hand=(hx + 3, hy - 11),
                back_elbow=(61, 58),
                back_hand=(64, 60),
                skirt_flare_l=11,
                skirt_flare_r=11,
                face="sparkle",
            )
            return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True)

        if col in (1, 2, 3):
            # Side-shoulder ballet lift: R.'s face stays 100% clear left of Poppy's swept legs & skirt!
            lift_h = 13 if col == 1 else (17 if col == 2 else 11)
            hx, hy = 40, 62 + (1 if col == 3 else 0)
            px, py = 58 + (2 if col == 2 else 0), hy - 14 - lift_h
            umb_hand = (23, 42)
            p_tilt = -16 if col == 2 else (-12 if col == 1 else -8)
            hero, umb = render_hero_articulated(
                hip=(hx, hy),
                torso_deg=4 if col == 2 else 2,
                facing=1,
                l_knee=(hx - 7, 68),
                l_foot=(hx - 11, GROUND_Y),
                r_knee=(hx + 7, 68),
                r_foot=(hx + 11, GROUND_Y),
                back_elbow=(30, 47),
                back_hand=umb_hand,
                front_elbow=(48, hy - 14),
                front_hand=(px - 5, py + 4),
                coat_flare=4,
                coat_sway_x=-2,
                face="lift",
                umbrella_handle_end=umb_hand,
                umbrella_tilt_deg=-20,
            )
            poppy = render_poppy_articulated(
                hip=(px, py),
                torso_deg=p_tilt,
                facing=1,
                l_knee=(px + 8, py + 6),
                l_foot=(px + 15, py + 3 if col == 2 else py + 10),
                r_knee=(px + 2, py + 9),
                r_foot=(px + 6, py + 14),
                front_elbow=(px + 8, py - 10),
                front_hand=(px + 14, py - 15),
                back_elbow=(px - 6, py - 10),
                back_hand=(px - 11, py - 14),
                skirt_flare_l=11,
                skirt_flare_r=15 if col == 2 else 12,
                skirt_sway_x=2,
                skirt_drop=10,
                face="happy" if col == 2 else "sparkle",
                hair_sway_x=-4,
                hair_sway_y=2,
            )
            arc = ((48, 30, 78, 70), 220, 340, "cloud_lit", "gold_glow") if col == 1 else None
            return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True, fx_arc=arc)

        # col 4: Soft landing catch
        hx, hy, px, py = 40, 62, 54, 62
        umb_hand = (25, 42)
        hero, umb = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=4,
            facing=1,
            l_knee=(hx - 5, 68),
            l_foot=(hx - 7, GROUND_Y),
            r_knee=(hx + 5, 68),
            r_foot=(hx + 7, GROUND_Y),
            back_elbow=(30, 49),
            back_hand=umb_hand,
            front_elbow=(47, 56),
            front_hand=(px - 2, py - 2),
            coat_flare=2,
            face="smile",
            umbrella_handle_end=umb_hand,
            umbrella_tilt_deg=18,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=-4,
            facing=-1,
            l_knee=(px + 4, 68),
            l_foot=(px + 5, GROUND_Y),
            r_knee=(px - 4, 68),
            r_foot=(px - 5, GROUND_Y),
            front_elbow=(47, 52),
            front_hand=(hx + 2, hy - 10),
            back_elbow=(61, 56),
            back_hand=(64, 58),
            skirt_flare_l=11,
            skirt_flare_r=11,
            face="blush",
        )
        return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True)

    # Row 5: ROMANTIC MONSOON DIP (deep lunge, arm squarely cradling waist, dramatic back arch & kicked leg!)
    dip_angles = [8, 22, 38, 34, 14]
    p_deg = dip_angles[col]
    h_lean = [0, 10, 18, 16, 6][col]
    px_shift = [0, 5, 11, 10, 3][col]
    py_drop = [0, 3, 7, 6, 2][col]
    hx, hy = 35, 61 + (2 if col in (2, 3) else 0)
    px, py = 50 + px_shift, 59 + py_drop
    umb_hand = (24, 41 + (2 if col in (2, 3) else 0))

    hero, umb = render_hero_articulated(
        hip=(hx, hy),
        torso_deg=h_lean,
        facing=1,
        l_knee=(hx - 7, 67),
        l_foot=(hx - 12, GROUND_Y),
        r_knee=(hx + 9, 66),
        r_foot=(hx + 10, GROUND_Y),
        back_elbow=(28, 49),
        back_hand=umb_hand,
        front_elbow=(44 + col, 55 + py_drop // 2),
        front_hand=(px - 1, py - 3),
        coat_flare=4 if col in (2, 3) else 2,
        coat_sway_x=-2,
        face="care" if col in (2, 3) else "blush",
        umbrella_handle_end=umb_hand,
        umbrella_tilt_deg=14 + col * 2,
    )
    poppy = render_poppy_articulated(
        hip=(px, py),
        torso_deg=p_deg,
        facing=-1,
        l_knee=(px - 7, py + 7),
        l_foot=(px - 9, GROUND_Y),
        r_knee=(px + 10, py + (2 if col in (2, 3) else 6)),
        r_foot=(px + (18 if col == 2 else 15 if col == 3 else 10), GROUND_Y - (8 if col == 2 else 6 if col == 3 else 2)),
        front_elbow=(px - 8, py - 11),
        front_hand=(hx + 4, hy - 12),
        back_elbow=(px + 10, py - 10),
        back_hand=(px + 16, py - 14),
        skirt_flare_l=10,
        skirt_flare_r=15 if col in (2, 3) else 11,
        skirt_sway_x=4 if col in (2, 3) else 1,
        face="happy" if col == 2 else "sparkle",
        hair_sway_x=5 if col in (2, 3) else 1,
        hair_sway_y=3 if col in (2, 3) else 0,
    )
    arc = ((44, 52, 82, 75), 10, 140, "sakura_lit", "gold_glow") if col == 1 else None
    return compose_pair(hero, poppy, umb, poppy_in_front=True, umbrella_in_back=True, fx_arc=arc)


# ---------------------------------------------------------------------------
# ICE SKATING: 6 Genuine Figure-Skating Moves x 5 Key Phases (w/ steel blades!)
# ---------------------------------------------------------------------------
def build_ice_cell(row: int, col: int) -> Tuple[Image.Image, Image.Image]:
    if row == 0:
        # CROSSOVER: Distinct dynamic ice-skating strides (deep coil -> push glide -> wide lean -> cross -> glide)
        strides = [
            (-8, 6, 3, -6, 0),
            (10, -10, -3, 8, -4),
            (12, -8, -2, 10, -3),
            (-6, 8, 1, -2, 2),
            (4, -3, 0, 2, -1),
        ]
        st_a, st_b, bob, lean, swx = strides[col]
        hx, hy = 30 + (2 if col in (1, 2) else 0), 60 + bob
        px, py = 59 + (2 if col in (1, 2) else 0), 59 + bob
        join = ((hx + px) // 2, 49 + bob)
        hero, _ = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=8 + lean,
            facing=1,
            l_knee=(hx - 4 + (st_a // 3), 66),
            l_foot=(hx + st_a - 4, GROUND_Y - (6 if col in (1, 2) and st_a < 0 else 3)),
            r_knee=(hx + 5 + (st_b // 3), 66),
            r_foot=(hx + st_b + 3, GROUND_Y - (7 if col in (1, 2) and st_b < 0 else 3)),
            back_elbow=(hx - 8, hy - 10),
            back_hand=(hx - 14, hy - 8),
            front_elbow=((hx + join[0]) // 2, hy - 8),
            front_hand=join,
            coat_flare=5 if col in (1, 2) else 3,
            coat_sway_x=swx - 2,
            face="smile",
            skate=True,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=10 + lean,
            facing=1,
            l_knee=(px - 4 + (st_a // 3), 66),
            l_foot=(px + st_a - 4, GROUND_Y - (6 if col in (1, 2) and st_a < 0 else 3)),
            r_knee=(px + 5 + (st_b // 3), 66),
            r_foot=(px + st_b + 3, GROUND_Y - (7 if col in (1, 2) and st_b < 0 else 3)),
            back_elbow=((px + join[0]) // 2, py - 9),
            back_hand=join,
            front_elbow=(px + 9, py - 9),
            front_hand=(px + 15, py - 12),
            skirt_flare_l=14 if col in (1, 2) else 10,
            skirt_flare_r=12 if col in (1, 2) else 9,
            skirt_sway_x=swx - 2,
            face="happy" if col == 2 else "sparkle",
            skate=True,
            hair_sway_x=swx - 3,
        )
        arc = ((16, 62, 68, 76), 10, 170, "water_foam", "gold_glow") if col == 1 else None
        return compose_pair(hero, poppy, None, poppy_in_front=True, fx_arc=arc)

    if row == 1:
        # UNDERARM ICE SPIN: Compact chibi arms meeting cleanly between heads (zero face slash!)
        phases = [
            (False, 1, 10, 0, "soft_smile", None),
            (True, 1, 16, -4, "sparkle", ((40, 50, 78, 74), 10, 175, "water_foam", "gold_glow")),
            (True, -1, 18, 4, "happy", None),
            (False, -1, 15, 2, "blush", None),
            (False, -1, 11, 0, "soft_smile", None),
        ]
        back_v, pf_dir, flare, swx, pf, arc = phases[col]
        hx, hy = 35, 60
        px, py = 56, 58 - (2 if col == 2 else 0)
        top_hand = (45, 41 if col in (1, 2) else 43)
        hero, _ = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=-2 if col == 2 else 1,
            facing=1,
            l_knee=(hx - 5, 66),
            l_foot=(hx - 9, GROUND_Y - 3),
            r_knee=(hx + 5, 66),
            r_foot=(hx + 6, GROUND_Y - 3),
            back_elbow=(hx - 7, hy - 10),
            back_hand=(hx - 11, hy - 7),
            front_elbow=(42, 46),
            front_hand=top_hand,
            coat_flare=3,
            face="smile",
            skate=True,
            front_arm_behind_head=True,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=4 if col == 1 else (-4 if col == 2 else 0),
            facing=pf_dir,
            l_knee=(px - 3, py + 7),
            l_foot=(px - 4, GROUND_Y - 3),
            r_knee=(px + 6, py + 5),
            r_foot=(px + 10 if col == 2 else px + 5, GROUND_Y - (6 if col == 2 else 3)),
            front_elbow=(49, 46),
            front_hand=top_hand,
            back_elbow=(px + 7, py - 8),
            back_hand=(px + 11, py - 10),
            skirt_flare_l=flare,
            skirt_flare_r=flare,
            skirt_sway_x=swx,
            face=pf,
            skate=True,
            back_view=back_v,
            hair_sway_x=swx,
            front_arm_behind_head=True,
        )
        return compose_pair(hero, poppy, None, poppy_in_front=True, fx_arc=arc)

    if row == 2:
        # ARABESQUE: R. low one-knee glide forward holding Poppy's REAL hand; Poppy extended-leg spiral!
        tilt = [12, 22, 32, 28, 16][col]
        leg_lift = [2, 8, 16, 14, 5][col]
        hx, hy = 29, 62 + (3 if col in (2, 3) else 0)
        px, py = 61, 56 + (1 if col == 0 else 0)
        hand_pt = (46, 48 if col in (2, 3) else 49)
        hero, _ = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=14 if col in (2, 3) else 8,
            facing=1,
            l_knee=(hx - 7, 68),
            l_foot=(hx - 16, GROUND_Y - 3),
            r_knee=(hx + 8, 67),
            r_foot=(hx + 7, GROUND_Y - 3),
            back_elbow=(hx - 9, hy - 10),
            back_hand=(hx - 14, hy - 7),
            front_elbow=(38, hy - 12),
            front_hand=hand_pt,
            coat_flare=4,
            coat_sway_x=-3,
            face="care",
            skate=True,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=-tilt,
            facing=-1,
            l_knee=(px - 1, 65),
            l_foot=(px - 1, GROUND_Y - 3),
            # Extended graceful back spiral leg sweeping cleanly up behind her!
            r_knee=(px + 10, py + 4 - leg_lift // 2),
            r_foot=(px + 20 if col in (2, 3) else px + 14, py + 6 - leg_lift),
            front_elbow=(53, py - 9),
            front_hand=hand_pt,
            back_elbow=(px + 11, py - 10),
            back_hand=(px + 18, py - 14),
            skirt_flare_l=10,
            skirt_flare_r=14 if col in (2, 3) else 10,
            skirt_sway_x=3,
            face="sparkle" if col == 2 else "happy",
            skate=True,
            hair_sway_x=4,
        )
        return compose_pair(hero, poppy, None, poppy_in_front=True)

    if row == 3:
        # DEATH_SPIRAL: Dramatic counter-weighted lean, taut joined hands (zero gap, zero noodle!), skimming ice!
        p_deg = [14, 28, 42, 36, 18][col]
        py_drop = [0, 3, 6, 5, 2][col]
        hx, hy = 34, 61 + (1 if col in (2, 3) else 0)
        px, py = 54 + (2 if col in (2, 3) else 0), 57 + py_drop
        hand_pt = ((hx + px) // 2 + 1, 50 + py_drop // 2)
        hero, _ = render_hero_articulated(
            hip=(hx, hy),
            torso_deg=-15 if col in (2, 3) else -9,
            facing=1,
            l_knee=(hx - 7, 67),
            l_foot=(hx - 12, GROUND_Y - 3),
            r_knee=(hx + 9, 66),
            r_foot=(hx + 12, GROUND_Y - 3),
            back_elbow=(hx - 9, hy - 11),
            back_hand=(hx - 13, hy - 13),
            front_elbow=(40, hy - 11),
            front_hand=hand_pt,
            coat_flare=4,
            coat_sway_x=-4,
            face="blush",
            skate=True,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=p_deg,
            facing=-1,
            l_knee=(px - 7, py + 5),
            l_foot=(px - 10, GROUND_Y - 3),
            r_knee=(px + 7, py + 5),
            r_foot=(px + 13, GROUND_Y - 3),
            front_elbow=(px - 7, py - 8),
            front_hand=hand_pt,
            back_elbow=(px + 8, py - 7),
            back_hand=(px + 12, py - 9),
            skirt_flare_l=11,
            skirt_flare_r=14,
            skirt_sway_x=4,
            face="happy" if col == 2 else "sparkle",
            skate=True,
            hair_sway_x=5,
            hair_sway_y=2,
        )
        arc = ((44, 58, 84, 75), 10, 175, "water_foam", "sakura_lit") if col in (1, 2) else None
        return compose_pair(hero, poppy, None, poppy_in_front=True, fx_arc=arc)

    if row == 4:
        # WHIP / SLINGSHOT THROW-LEAP: Real coil -> push-off arc -> soaring stag leap -> soft knee catch!
        if col == 0:
            hx, hy, px, py = 33, 63, 49, 63
            join = (41, 52)
            hero, _ = render_hero_articulated(
                hip=(hx, hy),
                torso_deg=-8,
                facing=1,
                l_knee=(hx - 7, 68),
                l_foot=(hx - 10, GROUND_Y - 3),
                r_knee=(hx + 6, 68),
                r_foot=(hx + 7, GROUND_Y - 3),
                back_elbow=(35, 55),
                back_hand=join,
                front_elbow=(36, 56),
                front_hand=join,
                coat_flare=3,
                face="smile",
                skate=True,
            )
            poppy = render_poppy_articulated(
                hip=(px, py),
                torso_deg=10,
                facing=1,
                l_knee=(px - 4, 68),
                l_foot=(px - 6, GROUND_Y - 3),
                r_knee=(px + 5, 68),
                r_foot=(px + 6, GROUND_Y - 3),
                back_elbow=(46, 55),
                back_hand=join,
                front_elbow=(47, 56),
                front_hand=join,
                skirt_flare_l=11,
                skirt_flare_r=11,
                face="sparkle",
                skate=True,
            )
            return compose_pair(hero, poppy, None, poppy_in_front=True)

        if col in (1, 2):
            # Explosive push-off (1) -> FULL SOARING STAG/SPLIT LEAP (2) with arc tying back foot to ice!
            px = 60 if col == 1 else 66
            py = 48 if col == 1 else 36
            hero, _ = render_hero_articulated(
                hip=(25, 61),
                torso_deg=14,
                facing=1,
                l_knee=(19, 67),
                l_foot=(13, GROUND_Y - 3),
                r_knee=(32, 66),
                r_foot=(35, GROUND_Y - 3),
                back_elbow=(21, 50),
                back_hand=(15, 48),
                front_elbow=(33, 46),
                front_hand=(41, 42),
                coat_flare=4,
                coat_sway_x=-3,
                face="care",
                skate=True,
            )
            poppy = render_poppy_articulated(
                hip=(px, py),
                torso_deg=16 if col == 1 else 10,
                facing=1,
                # Classic figure-skating stag/split leap!
                l_knee=(px - 9, py + 7),
                l_foot=(px - 17, py + 11),
                r_knee=(px + 9, py + 4),
                r_foot=(px + 15, py + 10),
                front_elbow=(px + 9, py - 10),
                front_hand=(px + 15, py - 14),
                back_elbow=(px - 9, py - 9),
                back_hand=(px - 15, py - 11),
                skirt_flare_l=15,
                skirt_flare_r=13,
                skirt_sway_x=-4,
                skirt_drop=9,
                face="happy" if col == 2 else "sparkle",
                skate=True,
                hair_sway_x=-5,
            )
            arc = ((36, 46, 74, 75), 115, 210, "water_foam", "gold_glow")
            return compose_pair(hero, poppy, None, poppy_in_front=True, fx_arc=arc)

        # col 3: deep bent-knee landing cushion with natural balance arms; col 4: smooth recovery reaching back!
        px, py = (64, 62) if col == 3 else (59, 60)
        hero, _ = render_hero_articulated(
            hip=(28 + (col - 3) * 4, 61),
            torso_deg=6,
            facing=1,
            l_knee=(24 + (col - 3) * 4, 67),
            l_foot=(20 + (col - 3) * 4, GROUND_Y - 3),
            r_knee=(34 + (col - 3) * 4, 67),
            r_foot=(36 + (col - 3) * 4, GROUND_Y - 3),
            front_elbow=(38, 49),
            front_hand=(45, 50),
            back_elbow=(22, 50),
            back_hand=(17, 51),
            coat_flare=3,
            face="smile",
            skate=True,
        )
        poppy = render_poppy_articulated(
            hip=(px, py),
            torso_deg=12 if col == 3 else 0,
            facing=1 if col == 3 else -1,
            l_knee=(px - 5, 68),
            l_foot=(px - 8, GROUND_Y - 3),
            r_knee=(px + 6, 67),
            r_foot=(px + 8, GROUND_Y - 3),
            front_elbow=(px + 8, py - 6) if col == 3 else (px - 9, py - 8),
            front_hand=(px + 15, py - 3) if col == 3 else (px - 14, py - 9),
            back_elbow=(px - 8, py - 6) if col == 3 else (px + 8, py - 8),
            back_hand=(px - 14, py - 3) if col == 3 else (px + 13, py - 6),
            skirt_flare_l=14,
            skirt_flare_r=14,
            face="blush",
            skate=True,
        )
        return compose_pair(hero, poppy, None, poppy_in_front=True)

    # Row 5: FIG8 / HEART-CARVE DIP (deep romantic figure-skating dip across mirror ice!)
    p_deg = [10, 24, 38, 34, 14][col]
    py_drop = [0, 3, 7, 6, 2][col]
    hx, hy = 35, 61 + (2 if col in (2, 3) else 0)
    px, py = 50 + [0, 5, 10, 9, 3][col], 58 + py_drop
    hero, _ = render_hero_articulated(
        hip=(hx, hy),
        torso_deg=[0, 10, 18, 16, 6][col],
        facing=1,
        l_knee=(hx - 7, 67),
        l_foot=(hx - 13, GROUND_Y - 3),
        r_knee=(hx + 9, 66),
        r_foot=(hx + 11, GROUND_Y - 3),
        back_elbow=(hx - 9, hy - 12),
        back_hand=(hx - 15, hy - 16),
        front_elbow=(45, 55 + py_drop // 2),
        front_hand=(px - 1, py - 3),
        coat_flare=4,
        coat_sway_x=-3,
        face="care" if col in (2, 3) else "blush",
        skate=True,
    )
    poppy = render_poppy_articulated(
        hip=(px, py),
        torso_deg=p_deg,
        facing=-1,
        l_knee=(px - 7, py + 7),
        l_foot=(px - 9, GROUND_Y - 3),
        r_knee=(px + 10, py + (2 if col in (2, 3) else 6)),
        r_foot=(px + (18 if col == 2 else 14 if col == 3 else 10), GROUND_Y - (9 if col == 2 else 6 if col == 3 else 3)),
        front_elbow=(px - 8, py - 11),
        front_hand=(hx + 4, hy - 12),
        back_elbow=(px + 10, py - 10),
        back_hand=(px + 16, py - 14),
        skirt_flare_l=10,
        skirt_flare_r=15 if col in (2, 3) else 11,
        skirt_sway_x=4 if col in (2, 3) else 1,
        face="happy" if col == 2 else "sparkle",
        skate=True,
        hair_sway_x=5 if col in (2, 3) else 1,
        hair_sway_y=3 if col in (2, 3) else 0,
    )
    arc = ((44, 52, 84, 75), 10, 145, "sakura_lit", "gold_glow") if col == 1 else None
    return compose_pair(hero, poppy, None, poppy_in_front=True, fx_arc=arc)


def build_sheet(
    cell_fn,
    row_labels: List[str],
    out_img: Path,
    out_mask: Path,
    preview_path: Path,
    bg_hex: str,
) -> None:
    sheet = Image.new("RGBA", (CELL_W * COLS, CELL_H * ROWS), (0, 0, 0, 0))
    mask = Image.new("L", (CELL_W * COLS, CELL_H * ROWS), 0)

    for r in range(ROWS):
        for c in range(COLS):
            cell, cell_mask = cell_fn(r, c)
            sheet.alpha_composite(cell, (c * CELL_W, r * CELL_H))
            mask.paste(cell_mask, (c * CELL_W, r * CELL_H))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sheet.save(out_img)
    mask.save(out_mask)

    # Render crisp 2x labeled contact-sheet preview for mandatory visual QA inspection!
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    scale = 2
    pw = sheet.width * scale + 130
    ph = sheet.height * scale + 28
    prev = Image.new("RGBA", (pw, ph), (*tuple(int(bg_hex.lstrip("#")[i:i+2], 16) for i in (0, 2, 4)), 255))
    pd = ImageDraw.Draw(prev)
    col_names = ["0:ANTICIPATE", "1:SMEAR", "2:APEX STOP", "3:FOLLOW", "4:RECOVER"]
    for c, cn in enumerate(col_names):
        pd.text((130 + c * CELL_W * scale + 44, 8), cn, fill=rgba("gold_glow"))
    for r, rl in enumerate(row_labels):
        pd.text((10, 28 + r * CELL_H * scale + 74), f"{r}: {rl}", fill=rgba("cloud_lit"))
        # Subtle ground line so feet alignment is unmistakable!
        gy = 28 + r * CELL_H * scale + GROUND_Y * scale
        pd.line([(130, gy), (pw, gy)], fill=rgba("sky_periwinkle", 90), width=1)
    scaled = sheet.resize((sheet.width * scale, sheet.height * scale), resample=Image.Resampling.NEAREST)
    prev.alpha_composite(scaled, (130, 28))
    prev.save(preview_path)
    print(f"BUILT {out_img.name}: {sheet.size} | preview={preview_path}")


def main() -> None:
    build_sheet(
        build_rain_cell,
        ["closed_step", "cross_body", "underarm", "cuddle", "cathedral_lift", "dip"],
        OUT_DIR / "couple_rain_dance_sheet.png",
        OUT_DIR / "couple_rain_dance_poppy_mask.png",
        PREVIEW_DIR / "qa_rain_dance_sheet_2x.png",
        "#2a2138",
    )
    build_sheet(
        build_ice_cell,
        ["crossover", "underarm", "arabesque", "death_spiral", "whip", "fig8"],
        OUT_DIR / "couple_ice_skate_sheet.png",
        OUT_DIR / "couple_ice_skate_poppy_mask.png",
        PREVIEW_DIR / "qa_ice_skate_sheet_2x.png",
        "#1b2848",
    )


if __name__ == "__main__":
    main()
