"""
Build an imposing, fierce 16-bit SNES/Ghibli boss sprite sheet for the Courtyard Guard Hound.

Inspired by classic Studio Ghibli wolf/guard-hound silhouettes and locked strictly to
Her Garden's 48-color palette.json + crisp 1px 4-neighbor #1b1224 (ink_deep) outline:
  - Warm dark-umber / mahogany / espresso shaggy coat (pops vividly against cool snow & twilight sky!)
  - Organic wolf-hound anatomy: tapered muzzle, snarling fangs, ruffled shoulder fur (NO dragon fins!)
  - Distinct muscular two-segment legs, heavy crimson studded collar, bushy curved dark tail
  - Zero blush cheeks, zero happy bell, zero cute smiles: reads as a real intimidating stray hound!

Output:
  - assets/world/dog_boss_sheet.png (960x64 -> 12 frames of 80x64, facing LEFT natively, zero edge clips)
      0: idle_0       (heavy prowl stance, low snarling head, tense bristled tail)
      1: idle_1       (deep breath inhale, glowing amber glare, dripping snarl)
      2: windup_0     (predator crouch coil, ears pinned flat, barking jaw wide)
      3: windup_1     (tightest spring crouch, head slammed low, blazing fierce eye)
      4: charge_0     (full-extension wolf lunge, claws slashing forward)
      5: charge_1     (airborne tucked leap, curved spine, snapping jaws)
      6: charge_2     (heavy front-claw strike landing, wide jaw)
      7: charge_3     (powerful hind push-off recovery stride)
      8: stunned      (jolted back shaking cold snow blast off snout, wide startled eye)
      9: flee_0       (wary ears-back tail-tucked lope)
     10: flee_1       (extended retreat bound)
     11: glare_turn   (one tense wary pause glancing back before bolting away)
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image, ImageDraw

PROJECT_ROOT = Path(__file__).resolve().parent.parent
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "world"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CELL_W = 80
CELL_H = 64
FRAME_COUNT = 12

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


def draw_hound_leg(
    draw: ImageDraw.ImageDraw,
    sx: int,
    sy: int,
    kx: int,
    ky: int,
    px: int,
    py: int,
    upper_w: int,
    lower_w: int,
    coat_col: str,
    shade_col: str,
    hi_col: str,
    paw_col: str = "soil_lit",
    claw_dir: int = -1,
) -> None:
    """Muscular two-segment hound leg (rounded shoulder/thigh -> sinewy shin -> clawed paw)."""
    ru = max(2, upper_w // 2)
    rl = max(2, lower_w // 2)
    draw.line([(sx, sy), (kx, ky)], fill=rgba(coat_col), width=upper_w)
    draw.ellipse([sx - ru, sy - ru, sx + ru, sy + ru], fill=rgba(coat_col))
    draw.ellipse([kx - rl, ky - rl, kx + rl, ky + rl], fill=rgba(coat_col))
    draw.line([(kx, ky), (px, py)], fill=rgba(coat_col), width=lower_w)
    # Soft back-edge shadow & front muscle rim.
    draw.line([(sx + 2, sy), (kx + 2, ky)], fill=rgba(shade_col), width=2)
    draw.line([(sx - 2, sy + 1), (kx - 1, ky)], fill=rgba(hi_col), width=1)
    # Natural dark-tan hound paw (classic Doberman/Rottweiler/Shepherd markings!).
    draw.ellipse([px - 4, py - 2, px + 3, py + 3], fill=rgba(paw_col))
    draw.ellipse([px - 2, py - 2, px + 3, py + 2], fill=rgba(coat_col))
    # Heavy claw tips gripping the snow!
    draw.point((px + claw_dir * 4, py + 2), fill=rgba("cream_paper"))
    draw.point((px + claw_dir * 5, py + 3), fill=rgba("cream_paper"))
    draw.point((px + claw_dir * 2, py + 3), fill=rgba("ink_deep"))


def draw_bushy_tail(draw: ImageDraw.ImageDraw, bx: int, by: int, mode: str) -> None:
    """Continuous smooth tapered bushy wolf-hound tail (zero bead circles, zero edge clips!)."""
    if mode == "high":
        spine = [(bx, by), (bx + 5, by - 4), (bx + 10, by - 10), (bx + 13, by - 18)]
        half_w = [4, 5, 4, 1]
    elif mode == "low":
        spine = [(bx, by), (bx + 6, by - 2), (bx + 11, by - 5), (bx + 15, by - 10)]
        half_w = [4, 4, 3, 1]
    elif mode == "stream":
        spine = [(bx, by), (bx + 5, by - 1), (bx + 10, by - 2), (bx + 15, by)]
        half_w = [4, 4, 3, 1]
    elif mode == "tucked":
        spine = [(bx, by + 1), (bx + 5, by + 6), (bx + 4, by + 13), (bx - 1, by + 18)]
        half_w = [4, 4, 3, 1]
    else:  # stiff_alert
        spine = [(bx, by), (bx + 4, by - 6), (bx + 8, by - 13), (bx + 10, by - 21)]
        half_w = [4, 5, 3, 1]

    # Build one smooth continuous closed polygon from upper edge + reversed lower edge.
    upper = []
    lower = []
    for (x, y), hw in zip(spine, half_w):
        cx = min(CELL_W - 4, max(2, x))
        upper.append((cx - hw // 2, y - hw))
        lower.append((cx + hw, y + hw // 2))
    tail_poly = upper + list(reversed(lower))
    draw.polygon(tail_poly, fill=rgba("soil_deep"))
    # Warm chestnut highlight along upper edge & darker underside fur!
    hi_pts = [(min(CELL_W - 4, p[0]), p[1] - 1) for p in spine[:3]]
    draw.line(hi_pts, fill=rgba("soil_mid"), width=2)
    draw.point((min(CELL_W - 4, spine[1][0]), spine[1][1] - 2), fill=rgba("soil_lit"))
    draw.point((min(CELL_W - 4, spine[2][0]), spine[2][1] - 1), fill=rgba("soil_lit"))


def draw_hound_frame(pose: str) -> Image.Image:
    """Render one intimidating, shaggy 80x64 Courtyard Guard Hound frame facing LEFT natively."""
    img = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Base heavy prowling stance (ground line near y = 59).
    shoulder_x, shoulder_y = 33, 33
    hip_x, hip_y = 51, 36
    head_x, head_y = 20, 26
    jaw_open = 4
    eye_mode = "glare"     # glare | fierce | startled | wary
    ear_mode = "pinned"    # pinned | flat | droop
    tail_mode = "high"
    foam = False
    snow_blast = False
    head_bob = 0

    # Two-segment legs: (sx, sy, kx, ky, px, py)
    fl_far = (31, 41, 28, 50, 25, 57)
    fl_near = (36, 42, 34, 51, 31, 58)
    bl_far = (49, 42, 55, 49, 53, 57)
    bl_near = (53, 42, 60, 50, 58, 58)

    if pose == "idle_1":
        shoulder_y = 35
        hip_y = 37
        head_y = 28
        jaw_open = 6
        tail_mode = "low"
        foam = True
        head_bob = 1
    elif pose == "windup_0":
        shoulder_x, shoulder_y = 34, 38
        hip_x, hip_y = 53, 33
        head_x, head_y = 19, 32
        jaw_open = 7
        ear_mode = "flat"
        tail_mode = "stiff_alert"
        eye_mode = "fierce"
        foam = True
        fl_far = (30, 44, 21, 51, 18, 57)
        fl_near = (36, 45, 29, 52, 25, 58)
        bl_far = (51, 38, 59, 47, 57, 57)
        bl_near = (55, 39, 64, 48, 62, 58)
    elif pose == "windup_1":
        shoulder_x, shoulder_y = 35, 40
        hip_x, hip_y = 54, 32
        head_x, head_y = 18, 35
        jaw_open = 8
        ear_mode = "flat"
        tail_mode = "stiff_alert"
        eye_mode = "fierce"
        foam = True
        fl_far = (31, 45, 20, 52, 16, 57)
        fl_near = (36, 46, 26, 53, 22, 58)
        bl_far = (52, 38, 61, 47, 60, 57)
        bl_near = (56, 39, 67, 48, 66, 58)
    elif pose == "charge_0":
        shoulder_x, shoulder_y = 33, 31
        hip_x, hip_y = 54, 32
        head_x, head_y = 21, 27
        jaw_open = 7
        ear_mode = "flat"
        tail_mode = "stream"
        eye_mode = "fierce"
        foam = True
        fl_far = (30, 38, 20, 44, 13, 48)
        fl_near = (35, 39, 24, 46, 18, 51)
        bl_far = (52, 36, 61, 44, 67, 51)
        bl_near = (56, 37, 65, 45, 71, 52)
    elif pose == "charge_1":
        shoulder_x, shoulder_y = 32, 27
        hip_x, hip_y = 50, 28
        head_x, head_y = 19, 23
        jaw_open = 6
        ear_mode = "flat"
        tail_mode = "stream"
        eye_mode = "fierce"
        fl_far = (29, 34, 24, 42, 29, 47)
        fl_near = (34, 35, 31, 44, 37, 49)
        bl_far = (48, 34, 49, 42, 42, 47)
        bl_near = (52, 35, 54, 43, 47, 49)
    elif pose == "charge_2":
        shoulder_x, shoulder_y = 33, 34
        hip_x, hip_y = 52, 29
        head_x, head_y = 18, 29
        jaw_open = 8
        ear_mode = "flat"
        tail_mode = "stream"
        eye_mode = "fierce"
        foam = True
        fl_far = (30, 40, 21, 50, 17, 57)
        fl_near = (35, 41, 28, 51, 24, 58)
        bl_far = (50, 33, 59, 40, 66, 45)
        bl_near = (54, 34, 64, 42, 70, 48)
    elif pose == "charge_3":
        shoulder_x, shoulder_y = 33, 31
        hip_x, hip_y = 51, 33
        head_x, head_y = 19, 25
        jaw_open = 5
        ear_mode = "pinned"
        tail_mode = "low"
        eye_mode = "glare"
        fl_far = (30, 38, 23, 47, 19, 55)
        fl_near = (35, 39, 32, 49, 36, 57)
        bl_far = (49, 38, 54, 48, 49, 56)
        bl_near = (53, 39, 60, 47, 63, 54)
    elif pose == "stunned":
        shoulder_x, shoulder_y = 39, 33
        hip_x, hip_y = 54, 40
        head_x, head_y = 29, 21
        jaw_open = 5
        ear_mode = "droop"
        tail_mode = "tucked"
        eye_mode = "startled"
        snow_blast = True
        fl_far = (36, 40, 28, 44, 25, 52)
        fl_near = (40, 41, 34, 47, 32, 56)
        bl_far = (51, 44, 53, 51, 49, 58)
        bl_near = (55, 45, 59, 52, 55, 58)
    elif pose == "flee_0":
        shoulder_x, shoulder_y = 34, 34
        hip_x, hip_y = 51, 34
        head_x, head_y = 21, 29
        jaw_open = 3
        ear_mode = "droop"
        tail_mode = "tucked"
        eye_mode = "wary"
        fl_far = (30, 41, 22, 48, 18, 54)
        fl_near = (36, 42, 31, 50, 28, 57)
        bl_far = (49, 40, 56, 48, 59, 55)
        bl_near = (53, 40, 60, 48, 65, 55)
    elif pose == "flee_1":
        shoulder_x, shoulder_y = 34, 30
        hip_x, hip_y = 51, 30
        head_x, head_y = 22, 26
        jaw_open = 3
        ear_mode = "droop"
        tail_mode = "tucked"
        eye_mode = "wary"
        fl_far = (31, 37, 26, 45, 29, 51)
        fl_near = (36, 38, 33, 46, 39, 52)
        bl_far = (49, 36, 52, 44, 46, 50)
        bl_near = (53, 37, 56, 45, 50, 51)
    elif pose == "glare_turn":
        shoulder_x, shoulder_y = 35, 34
        hip_x, hip_y = 53, 38
        head_x, head_y = 23, 26
        jaw_open = 4
        ear_mode = "droop"
        tail_mode = "tucked"
        eye_mode = "wary"
        fl_far = (32, 41, 28, 49, 25, 57)
        fl_near = (37, 42, 34, 50, 32, 58)
        bl_far = (50, 43, 53, 51, 51, 57)
        bl_near = (54, 44, 58, 52, 56, 58)

    # 1. Far legs (deep espresso-earth shade so warm dog pops against cool indigo sky!).
    draw_hound_leg(draw, *fl_far, upper_w=8, lower_w=5, coat_col="ink_earth", shade_col="soil_deep", hi_col="soil_dark", paw_col="soil_mid")
    draw_hound_leg(draw, *bl_far, upper_w=9, lower_w=5, coat_col="ink_earth", shade_col="soil_deep", hi_col="soil_dark", paw_col="soil_mid")

    # 2. Natural bushy dark-fur hound tail!
    draw_bushy_tail(draw, hip_x + 7, hip_y - 3, tail_mode)

    # 3. Muscular organic hound torso (clear dark-saddle vs warm chestnut flank separation!).
    draw.ellipse([shoulder_x - 11, shoulder_y - 10, shoulder_x + 11, shoulder_y + 13], fill=rgba("soil_dark"))
    draw.ellipse([hip_x - 10, hip_y - 9, hip_x + 11, hip_y + 9], fill=rgba("soil_dark"))
    draw.polygon([
        (shoulder_x + 2, shoulder_y - 11),
        (hip_x + 3, hip_y - 9),
        (hip_x + 6, hip_y + 5),
        (hip_x - 5, hip_y + 5),
        (shoulder_x + 4, shoulder_y + 12),
    ], fill=rgba("soil_dark"))
    # Deep espresso dorsal saddle + strong chestnut shoulder muscle highlight!
    draw.ellipse([shoulder_x - 9, shoulder_y - 11, shoulder_x + 12, shoulder_y + 1], fill=rgba("soil_deep"))
    draw.ellipse([hip_x - 10, hip_y - 9, hip_x + 9, hip_y], fill=rgba("soil_deep"))
    draw.ellipse([shoulder_x - 7, shoulder_y - 3, shoulder_x + 9, shoulder_y + 9], fill=rgba("soil_mid"))
    draw.line([(shoulder_x - 5, shoulder_y - 9), (shoulder_x + 8, shoulder_y - 10)], fill=rgba("soil_lit"), width=1)
    draw.line([(hip_x - 4, hip_y - 8), (hip_x + 5, hip_y - 7)], fill=rgba("soil_mid"), width=1)
    # Warm tan underside & deep barrel chest marking!
    draw.ellipse([shoulder_x - 11, shoulder_y + 2, shoulder_x - 2, shoulder_y + 11], fill=rgba("soil_lit"))
    # Subtle organic fur tuft along upper shoulder (NOT dragon fins!).
    for fx, fy in [(shoulder_x - 3, shoulder_y - 10), (shoulder_x + 3, shoulder_y - 11), (shoulder_x + 10, shoulder_y - 10)]:
        draw.polygon([(fx - 3, fy + 2), (fx + 3, fy - 4), (fx + 4, fy + 3)], fill=rgba("soil_deep"))
        draw.point((fx + 1, fy - 2), fill=rgba("soil_lit"))

    # 4. Muscular near legs (warm mahogany + chestnut front edge + tan paws!).
    draw_hound_leg(draw, *bl_near, upper_w=10, lower_w=6, coat_col="soil_dark", shade_col="soil_deep", hi_col="soil_lit", paw_col="soil_pebble")
    draw_hound_leg(draw, *fl_near, upper_w=9, lower_w=6, coat_col="soil_dark", shade_col="soil_deep", hi_col="soil_lit", paw_col="soil_pebble")

    # 5. Shaggy chest mane ruff (collar drawn cleanly OVER neck after head!).
    ruff_cx, ruff_cy = head_x + 11, head_y + 7
    draw.ellipse([ruff_cx - 8, ruff_cy - 8, ruff_cx + 10, ruff_cy + 10], fill=rgba("soil_deep"))
    draw.ellipse([ruff_cx - 6, ruff_cy - 5, ruff_cx + 8, ruff_cy + 7], fill=rgba("soil_dark"))
    for sx_off in (-5, 0, 5):
        draw.polygon([
            (ruff_cx + sx_off - 3, ruff_cy + 6),
            (ruff_cx + sx_off + 1, ruff_cy + 14),
            (ruff_cx + sx_off + 4, ruff_cy + 6),
        ], fill=rgba("soil_deep"))
        draw.point((ruff_cx + sx_off, ruff_cy + 9), fill=rgba("cream_paper"))

    # 6. Far ear (sharp dark shepherd/wolf ear!).
    if ear_mode == "flat":
        f_ear = [(head_x + 2, head_y - 7), (head_x + 14, head_y - 9), (head_x + 8, head_y - 2)]
    elif ear_mode == "droop":
        f_ear = [(head_x + 2, head_y - 6), (head_x + 12, head_y - 2), (head_x + 8, head_y + 2)]
    else:
        f_ear = [(head_x + 1, head_y - 7), (head_x + 5, head_y - 18), (head_x + 10, head_y - 6)]
    draw.polygon(f_ear, fill=rgba("ink_earth"))

    # 7. Organic snarling wolf/Rottweiler head (tapered snout, sweeping cheek fur, heavy brow!).
    hx, hy = head_x, head_y + head_bob
    # Rounded sturdy cranium.
    draw.ellipse([hx - 10, hy - 10, hx + 11, hy + 8], fill=rgba("soil_deep"))
    draw.ellipse([hx - 8, hy - 9, hx + 9, hy + 3], fill=rgba("soil_dark"))
    # Swept-back fierce cheek fur tufts (replaces boxy square patch!).
    draw.polygon([(hx + 2, hy + 1), (hx + 14, hy - 1), (hx + 11, hy + 6), (hx + 2, hy + 7)], fill=rgba("soil_mid"))
    draw.polygon([(hx + 4, hy + 5), (hx + 15, hy + 7), (hx + 8, hy + 10)], fill=rgba("soil_deep"))
    # Warm brown Shepherd brow/eyebrow markings (classic intense dog look!).
    draw.ellipse([hx - 7, hy - 7, hx - 2, hy - 4], fill=rgba("soil_lit"))
    draw.ellipse([hx - 1, hy - 8, hx + 3, hy - 5], fill=rgba("soil_lit"))

    # Tapered aggressive upper muzzle (rounded tip -> broad jaw base!).
    draw.polygon([
        (hx - 18, hy + 1),
        (hx - 14, hy - 3),
        (hx - 3, hy - 4),
        (hx, hy + 4),
        (hx - 16, hy + 5),
    ], fill=rgba("soil_dark"))
    draw.line([(hx - 15, hy - 2), (hx - 4, hy - 3)], fill=rgba("soil_lit"), width=1)
    # Warm tan snout edge & snarling nose wrinkles.
    draw.line([(hx - 14, hy + 2), (hx - 5, hy + 2)], fill=rgba("soil_lit"), width=1)
    draw.point((hx - 11, hy - 1), fill=rgba("ink_deep"))
    draw.point((hx - 9, hy), fill=rgba("ink_deep"))
    # Black wet button snout.
    draw.ellipse([hx - 19, hy - 1, hx - 14, hy + 4], fill=rgba("ink_deep"))
    draw.point((hx - 17, hy), fill=rgba("stone_mid"))

    # Open snarling dark mouth, crimson gums & sharp ivory fangs!
    draw.polygon([
        (hx - 16, hy + 4),
        (hx - 1, hy + 4),
        (hx - 1, hy + 5 + jaw_open),
        (hx - 14, hy + 6 + jaw_open),
    ], fill=rgba("ink_deep"))
    draw.line([(hx - 13, hy + 5 + jaw_open - 1), (hx - 4, hy + 5 + jaw_open - 1)], fill=rgba("poppy_red"), width=2)
    # Tapered lower jaw!
    draw.polygon([
        (hx - 15, hy + 6 + jaw_open),
        (hx - 1, hy + 5 + jaw_open),
        (hx + 3, hy + 8 + jaw_open),
        (hx - 12, hy + 8 + jaw_open),
    ], fill=rgba("soil_deep"))
    draw.line([(hx - 12, hy + 7 + jaw_open), (hx, hy + 7 + jaw_open)], fill=rgba("soil_mid"), width=1)
    # Sharp ivory fangs!
    draw.polygon([(hx - 14, hy + 4), (hx - 12, hy + 4), (hx - 13, hy + 8)], fill=rgba("cloud_lit"))
    draw.polygon([(hx - 9, hy + 4), (hx - 7, hy + 4), (hx - 8, hy + 7)], fill=rgba("cream_paper"))
    draw.polygon([(hx - 12, hy + 6 + jaw_open), (hx - 10, hy + 6 + jaw_open), (hx - 11, hy + 3 + jaw_open)], fill=rgba("cloud_lit"))
    if foam:
        draw.rectangle([hx - 17, hy + 6 + jaw_open, hx - 16, hy + 8 + jaw_open], fill=rgba("water_foam"))
        draw.point((hx - 20, hy + 4 + jaw_open), fill=rgba("cloud_lit"))

    # 8. Near ear (sharp fierce hound triangle!).
    if ear_mode == "flat":
        n_ear = [(head_x + 3, hy - 6), (head_x + 19, hy - 10), (head_x + 11, hy - 1)]
        n_in = [(head_x + 7, hy - 6), (head_x + 15, hy - 8), (head_x + 10, hy - 3)]
    elif ear_mode == "droop":
        n_ear = [(head_x + 4, hy - 6), (head_x + 17, hy - 1), (head_x + 10, hy + 3)]
        n_in = [(head_x + 7, hy - 4), (head_x + 13, hy - 1), (head_x + 9, hy + 1)]
    else:
        n_ear = [(head_x + 3, hy - 7), (head_x + 13, hy - 19), (head_x + 12, hy - 3)]
        n_in = [(head_x + 6, hy - 7), (head_x + 11, hy - 15), (head_x + 10, hy - 5)]
    draw.polygon(n_ear, fill=rgba("soil_deep"))
    draw.polygon(n_in, fill=rgba("soil_mid"))

    # 9. Glowing fierce predator eyes (zero rosy cheeks!).
    ex, ey = hx - 4, hy - 2
    if eye_mode == "fierce":
        draw.polygon([(ex - 4, ey - 2), (ex + 3, ey - 1), (ex + 2, ey + 2), (ex - 3, ey + 1)], fill=rgba("poppy_coral"))
        draw.rectangle([ex - 2, ey - 1, ex + 1, ey + 1], fill=rgba("gold_glow"))
        draw.point((ex - 1, ey), fill=rgba("ink_deep"))
        draw.line([(ex - 5, ey - 4), (ex + 4, ey - 1)], fill=rgba("ink_deep"), width=2)
    elif eye_mode == "glare":
        draw.polygon([(ex - 4, ey - 1), (ex + 3, ey - 2), (ex + 2, ey + 2), (ex - 3, ey + 1)], fill=rgba("gold_amber"))
        draw.rectangle([ex - 2, ey - 1, ex + 1, ey + 1], fill=rgba("gold_glow"))
        draw.point((ex - 1, ey), fill=rgba("ink_deep"))
        draw.line([(ex - 5, ey - 3), (ex + 4, ey - 2)], fill=rgba("ink_deep"), width=2)
    elif eye_mode == "startled":
        draw.ellipse([ex - 4, ey - 3, ex + 2, ey + 3], fill=rgba("gold_glow"))
        draw.rectangle([ex - 2, ey - 1, ex, ey + 1], fill=rgba("ink_deep"))
        draw.line([(ex - 4, ey - 5), (ex + 2, ey - 4)], fill=rgba("ink_deep"), width=1)
    else:  # wary
        draw.rectangle([ex - 3, ey - 1, ex + 2, ey + 2], fill=rgba("gold_amber"))
        draw.rectangle([ex - 1, ey, ex + 1, ey + 1], fill=rgba("ink_deep"))
        draw.line([(ex - 4, ey - 3), (ex + 3, ey - 2)], fill=rgba("ink_deep"), width=1)

    # Cold snowball splatter burst across snout & brow on impact!
    if snow_blast:
        draw.ellipse([hx - 14, hy - 6, hx - 4, hy + 1], fill=rgba("water_foam"))
        draw.ellipse([hx - 12, hy - 8, hx - 6, hy - 2], fill=rgba("cloud_lit"))
        draw.point((hx - 16, hy - 3), fill=rgba("cloud_lit"))
        draw.point((hx - 2, hy - 8), fill=rgba("water_foam"))

    # 10. Heavy crimson leather studded collar drawn cleanly OVER throat/neck ruff!
    col_x0, col_y0 = head_x + 4, hy + 10
    col_x1, col_y1 = head_x + 17, hy + 3
    draw.line([(col_x0, col_y0), (col_x1, col_y1)], fill=rgba("ink_deep"), width=5)
    draw.line([(col_x0, col_y0), (col_x1, col_y1)], fill=rgba("poppy_red"), width=3)
    draw.line([(col_x0 + 1, col_y0 - 1), (col_x1 - 1, col_y1 - 1)], fill=rgba("poppy_coral"), width=1)
    for st_t in (0.2, 0.55, 0.88):
        stx = int(col_x0 + st_t * (col_x1 - col_x0))
        sty = int(col_y0 + st_t * (col_y1 - col_y0))
        draw.rectangle([stx - 1, sty - 2, stx + 1, sty + 1], fill=rgba("stone_lit"))
        draw.point((stx, sty - 2), fill=rgba("cream_paper"))

    return add_outline(img, "ink_deep")


def main() -> None:
    poses = [
        "idle_0",
        "idle_1",
        "windup_0",
        "windup_1",
        "charge_0",
        "charge_1",
        "charge_2",
        "charge_3",
        "stunned",
        "flee_0",
        "flee_1",
        "glare_turn",
    ]
    sheet = Image.new("RGBA", (CELL_W * FRAME_COUNT, CELL_H), (0, 0, 0, 0))
    for i, pose in enumerate(poses):
        sheet.paste(draw_hound_frame(pose), (i * CELL_W, 0))

    out_path = OUT_DIR / "dog_boss_sheet.png"
    sheet.save(out_path)
    print(f"SAVED {out_path} ({sheet.width}x{sheet.height}, {len(poses)} frames)")


if __name__ == "__main__":
    main()
