"""
Expressive Hero Sprite & Emote Bubble Builder for Poppy (Phase 1+ Upgrade).

Reads the locked 48-color palette and writes strictly to assets/world/ so
assets/phase0/doll_sheet.png stays 100% preserved and untouched.

Outputs:
  - poppy_sheet.png  (384x336 -> 8x7 grid of 48x48 expressive Poppy frames)
      Row 0: IDLE        (neutral, breath, look-up smile, blink, yawn, idle_wave)
      Row 1: WALK        (6f smooth gait w/ swaying hair & scarf)
      Row 2: RUN         (8f lean-forward stride w/ flowing scarf ribbon)
      Row 3: AIR / ACT   (jump_rise 2f, apex, fall 2f, land 2f, wall_slide)
      Row 4: SPECIAL     (crouch, twirl 4f w/ back ribbon, pickup_letter, hold_bouquet, celebratory_hop)
      Row 5: EXPRESSIONS (happy_beam, blush_shy, surprised, thoughtful, ouch_flinch, sad_pout, sparkle_awe, proposal_yes)
      Row 6: SWIM / WAIT (swim_paddle 4f, sit_bench, hug_letter, look_back_sad, starry_idle)
  - poppy_emotes.png (128x16 -> 8 crisp 16x16 floating pixel emote bubbles)
      [heart, blush, sparkle, alert!, curious?, ellipsis..., music_note, ouch_drop]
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

DOLL_SIZE = 48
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


def draw_poppy_frame(pose: str, frame_idx: int = 0) -> Image.Image:
    """Render one upgraded, deeply expressive 48x48 pixel frame of Poppy."""
    frame = Image.new("RGBA", (DOLL_SIZE, DOLL_SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(frame)

    bob = 0
    lean = 0
    left_leg = -2
    right_leg = 2
    left_lift = 0
    right_lift = 0
    arm_swing = 0
    skirt_flare = 0
    scarf_drop = 0
    hair_sway = 0
    spin_view = 0
    face = "normal"
    prop = None
    arms_up = False
    wave_hand = False
    sit_mode = False
    swim_mode = False

    if pose == "idle":
        bob = 1 if frame_idx in (1, 2) else 0
        scarf_drop = 1 if frame_idx in (1, 2) else 0
        hair_sway = 1 if frame_idx == 2 else 0
        if frame_idx == 2:
            face = "soft_smile"
        elif frame_idx == 3:
            face = "blink"
        elif frame_idx == 4:
            face = "yawn"
        elif frame_idx == 5:
            face = "happy"
            wave_hand = True
    elif pose == "walk":
        cycle = [(-5, 5, 1, 0), (-3, 3, 0, 0), (0, 0, 0, 1), (5, -5, 0, 1), (3, -3, 0, 0), (0, 0, 1, 0)]
        left_leg, right_leg, left_lift, right_lift = cycle[frame_idx % 6]
        bob = -1 if frame_idx in (1, 4) else 0
        arm_swing = -left_leg // 2
        scarf_drop = -1 if bob else 1
        hair_sway = 1 if bob else 0
    elif pose == "run":
        cycle = [(-8, 7, 3, 0), (-6, 5, 1, 2), (-1, 1, 0, 2), (4, -5, 0, 3), (8, -7, 0, 3), (5, -5, 2, 1), (0, 0, 2, 0), (-5, 5, 3, 0)]
        left_leg, right_leg, left_lift, right_lift = cycle[frame_idx % 8]
        lean = 2
        bob = -2 if frame_idx % 2 == 0 else 0
        arm_swing = -left_leg
        skirt_flare = 3
        scarf_drop = -2
        hair_sway = -2
        face = "determined" if frame_idx % 4 == 0 else "normal"
    elif pose == "jump_rise":
        lean = 1
        left_leg, right_leg, left_lift, right_lift = -3, 4, 4, 2
        skirt_flare = 3
        arm_swing = -5
        scarf_drop = 3
        face = "happy"
    elif pose == "jump_apex":
        left_leg, right_leg, left_lift, right_lift = -4, 4, 3, 3
        skirt_flare = 5
        arm_swing = -4
        face = "surprised"
    elif pose == "fall":
        left_leg, right_leg, left_lift, right_lift = -2, 3, 1, 3
        skirt_flare = 6
        arm_swing = -6
        scarf_drop = -4
        hair_sway = -1
        face = "surprised"
    elif pose == "land":
        bob = 3 if frame_idx == 0 else 1
        skirt_flare = 4 if frame_idx == 0 else 1
        left_leg, right_leg = -3, 3
        face = "blink" if frame_idx == 0 else "normal"
    elif pose == "wall_slide":
        lean = -2
        left_leg, right_leg, left_lift, right_lift = 3, 4, 2, 0
        skirt_flare = 2
        scarf_drop = -3
        face = "determined"
    elif pose == "crouch":
        bob = 5
        skirt_flare = 4
        left_leg, right_leg = -4, 4
        scarf_drop = 1
        face = "soft_smile"
    elif pose == "twirl":
        spin_view = frame_idx % 4
        skirt_flare = 6
        bob = -1 if frame_idx % 2 == 0 else 0
        scarf_drop = -1
        face = "happy"
    elif pose == "pickup":
        bob = -1
        prop = "letter"
        face = "sparkle"
    elif pose == "bouquet":
        prop = "bouquet"
        face = "blush"
    elif pose == "celebrate":
        bob = -4 if frame_idx % 2 == 0 else -1
        left_leg, right_leg, left_lift, right_lift = -4, 4, 3, 2
        skirt_flare = 5
        arms_up = True
        face = "sparkle"
    elif pose.startswith("expr_"):
        face = pose.replace("expr_", "")
        if face == "blush":
            bob = 1
            skirt_flare = 1
            wave_hand = False
        elif face == "ouch":
            lean = -2
            bob = 1
            skirt_flare = 2
            left_leg, right_leg, left_lift = -4, 2, 2
            scarf_drop = -3
        elif face == "surprised":
            bob = -2
            arms_up = True
            skirt_flare = 3
        elif face == "sad":
            bob = 2
            lean = -1
            scarf_drop = 2
        elif face == "proposal_yes":
            bob = -2
            arms_up = True
            skirt_flare = 5
            face = "sparkle"
            prop = "hearts"
        elif face == "thoughtful":
            lean = 1
            hair_sway = 1
        elif face == "happy":
            bob = -1
            skirt_flare = 2
            wave_hand = True
    elif pose == "swim":
        swim_mode = True
        bob = 4 + (1 if frame_idx % 2 else -1)
        left_leg, right_leg = (-6, -2) if frame_idx % 2 == 0 else (-2, -7)
        left_lift, right_lift = 6, 6
        scarf_drop = 0
        hair_sway = -2
        face = "soft_smile" if frame_idx % 2 else "happy"
    elif pose == "sit":
        sit_mode = True
        bob = 5
        skirt_flare = 4
        left_leg, right_leg = 3, 6
        face = "soft_smile"
    elif pose == "hug_letter":
        prop = "hug_letter"
        face = "blush"
        bob = 1
    elif pose == "look_back":
        spin_view = 3
        face = "sad"
        scarf_drop = 2

    cx = 24 + lean
    feet_y = 43
    hip_y = 32 + bob
    shoulder_y = 21 + bob
    head_y = 14 + bob

    # Flowing rose-poppy scarf (animated tip!).
    scarf_pts = [
        (cx - 3, shoulder_y + 1),
        (cx - 9, shoulder_y + 1 + scarf_drop),
        (cx - 14, shoulder_y + (2 if pose != "run" else 0) + scarf_drop),
        (cx - 18, shoulder_y + (4 if pose != "run" else -1) + scarf_drop + (1 if frame_idx % 2 else -1)),
    ]
    for si in range(len(scarf_pts) - 1):
        draw.line([scarf_pts[si], scarf_pts[si + 1]], fill=rgba("poppy_red"), width=3)
    draw.line([scarf_pts[0], scarf_pts[2]], fill=rgba("sakura_lit"), width=1)

    # Back chestnut bob hair curtain (fuller & slightly swaying!).
    draw.ellipse([cx - 9 + hair_sway, head_y - 7, cx + 6, head_y + 11], fill=rgba("wood_dark"))
    draw.ellipse([cx - 8 + hair_sway, head_y - 5, cx + 4, head_y + 9], fill=rgba("wood_mid"))

    # Legs & red mary-jane shoes.
    if swim_mode:
        for lx, ly_off in ((cx - 11, left_lift), (cx - 7, right_lift)):
            draw.ellipse([lx - 2, hip_y + 2, lx + 4, hip_y + 6], fill=rgba("poppy_red"))
    elif sit_mode:
        draw.rectangle([cx + 1, hip_y + 2, cx + 8, hip_y + 6], fill=rgba("sky_peach"))
        draw.ellipse([cx + 5, hip_y + 4, cx + 12, hip_y + 8], fill=rgba("poppy_red"))
    else:
        for leg_off, lift, back_shade in ((left_leg, left_lift, True), (right_leg, right_lift, False)):
            fx = cx + leg_off
            fy = feet_y - lift
            skin = rgba("soil_pebble") if back_shade else rgba("sky_peach")
            draw.line([cx + (leg_off // 3), hip_y, fx, fy - 2], fill=skin, width=3)
            draw.ellipse([fx - 3, fy - 3, fx + 4, fy], fill=rgba("sakura_shadow" if back_shade else "poppy_red"))
            draw.point((fx + 2, fy - 2), fill=rgba("sakura_lit"))

    # Cream pleated dress + blush hem ribbon + rose waist sash.
    hem_w = 8 + skirt_flare
    dress_pts = [
        (cx - 5, shoulder_y + 1),
        (cx + 5, shoulder_y + 1),
        (cx + hem_w, hip_y + 6),
        (cx - hem_w, hip_y + 6),
    ]
    draw.polygon(dress_pts, fill=rgba("cream_paper"))
    draw.polygon(
        [(cx - 5, shoulder_y + 1), (cx - 1, shoulder_y + 1), (cx - 2, hip_y + 6), (cx - hem_w, hip_y + 6)],
        fill=rgba("cloud_mid"),
    )
    draw.line([(cx - hem_w + 1, hip_y + 4), (cx + hem_w - 1, hip_y + 4)], fill=rgba("sakura_mid"), width=2)
    draw.line([(cx - 5, shoulder_y + 3), (cx + 5, shoulder_y + 3)], fill=rgba("poppy_red"), width=2)
    # Tiny cream collar trim & button sheen.
    draw.line([cx - 3, shoulder_y + 1, cx + 3, shoulder_y + 1], fill=rgba("cloud_lit"))

    # Arms & optional held props (letter, wildflower bouquet, hug letter).
    if prop == "letter":
        draw.line([cx + 2, shoulder_y + 2, cx + 6, head_y - 9], fill=rgba("cream_paper"), width=3)
        ex0, ey0 = cx + 1, max(1, head_y - 18)
        draw.rectangle([ex0, ey0, ex0 + 10, ey0 + 7], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
        draw.line([ex0, ey0, ex0 + 5, ey0 + 4, ex0 + 10, ey0], fill=rgba("soil_pebble"))
        draw.point((ex0 + 5, ey0 + 3), fill=rgba("poppy_red"))
        draw.point((ex0 + 4, ey0 + 2), fill=rgba("gold_glow"))
    elif prop == "hug_letter":
        draw.rectangle([cx + 1, shoulder_y + 2, cx + 10, shoulder_y + 9], fill=rgba("cream_paper"), outline=rgba("ink_earth"))
        draw.point((cx + 5, shoulder_y + 5), fill=rgba("poppy_red"))
        draw.line([cx - 1, shoulder_y + 3, cx + 3, shoulder_y + 6], fill=rgba("sky_peach"), width=2)
    elif prop == "bouquet":
        draw.line([cx + 2, shoulder_y + 2, cx + 8, shoulder_y + 3], fill=rgba("sky_peach"), width=2)
        draw.line([cx + 8, shoulder_y + 6, cx + 11, shoulder_y - 3], fill=rgba("grass_shadow"), width=2)
        draw.ellipse([cx + 7, shoulder_y - 7, cx + 12, shoulder_y - 2], fill=rgba("poppy_red"))
        draw.ellipse([cx + 10, shoulder_y - 6, cx + 15, shoulder_y - 1], fill=rgba("sakura_lit"))
        draw.point((cx + 10, shoulder_y - 5), fill=rgba("gold_glow"))
    elif arms_up:
        draw.line([cx - 4, shoulder_y + 1, cx - 9, head_y - 4], fill=rgba("sky_peach"), width=2)
        draw.line([cx + 4, shoulder_y + 1, cx + 9, head_y - 4], fill=rgba("sky_peach"), width=2)
    elif wave_hand:
        draw.line([cx + 3, shoulder_y + 2, cx + 10, head_y - 1], fill=rgba("sky_peach"), width=2)
        draw.point((cx + 10, head_y - 2), fill=rgba("cloud_lit"))
    else:
        ax = cx + 3 + (arm_swing // 2)
        draw.line([cx + 2, shoulder_y + 2, ax, hip_y - 1], fill=rgba("sky_peach"), width=2)

    # Head & expressive pixel face (16-bit emotional clarity!).
    if spin_view == 2:
        # Back-of-head twirl frame with chestnut bob + red bow tails.
        draw.ellipse([cx - 8, head_y - 8, cx + 8, head_y + 6], fill=rgba("wood_dark"))
        draw.ellipse([cx - 6, head_y - 7, cx + 6, head_y + 2], fill=rgba("wood_mid"))
        draw.line([cx - 4, head_y - 5, cx + 3, head_y - 5], fill=rgba("soil_lit"))
        draw.ellipse([cx - 5, head_y - 4, cx - 1, head_y], fill=rgba("poppy_red"))
        draw.ellipse([cx + 1, head_y - 4, cx + 5, head_y], fill=rgba("sakura_mid"))
        draw.line([cx - 2, head_y, cx - 4, head_y + 5], fill=rgba("poppy_red"), width=2)
        draw.line([cx + 2, head_y, cx + 4, head_y + 5], fill=rgba("poppy_red"), width=2)
        draw.point((cx, head_y - 2), fill=rgba("gold_glow"))
    else:
        # Round warm face.
        draw.ellipse([cx - 6, head_y - 7, cx + 7, head_y + 6], fill=rgba("cream_paper"))
        draw.ellipse([cx - 5, head_y - 6, cx + 6, head_y + 5], fill=rgba("sky_peach"))
        draw.ellipse([cx - 5, head_y - 6, cx + 5, head_y + 3], fill=rgba("cloud_lit"))
        ex = cx + (1 if spin_view == 0 else -2 if spin_view == 3 else 3)

        # Expressive eyes, blush, mouth, eyebrows per emotion!
        if face == "blink":
            draw.line([ex - 1, head_y, ex + 3, head_y], fill=rgba("ink_deep"))
            draw.point((ex + 1, head_y + 2), fill=rgba("sakura_mid"))
        elif face == "soft_smile":
            draw.rectangle([ex, head_y - 2, ex + 1, head_y + 1], fill=rgba("ink_deep"))
            draw.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            draw.point((ex + 1, head_y + 2), fill=rgba("sakura_mid"))
            draw.point((ex + 2, head_y + 2), fill=rgba("sakura_mid"))
            draw.line([ex + 2, head_y + 3, ex + 4, head_y + 2], fill=rgba("ink_earth"))
        elif face == "happy":
            # Joyful upturned "^" closed smile eyes + rosy blush + open laugh!
            draw.line([ex - 1, head_y, ex, head_y - 1, ex + 2, head_y], fill=rgba("ink_deep"))
            draw.line([ex + 1, head_y + 2, ex + 3, head_y + 2], fill=rgba("sakura_mid"))
            draw.rectangle([ex + 2, head_y + 3, ex + 4, head_y + 4], fill=rgba("poppy_coral"))
        elif face == "blush":
            # Big shy shining eyes + wide rosy blush bars + tiny sweet smile.
            draw.rectangle([ex, head_y - 2, ex + 1, head_y + 1], fill=rgba("ink_deep"))
            draw.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            draw.rectangle([ex - 2, head_y + 1, ex + 3, head_y + 2], fill=rgba("sakura_mid"))
            draw.point((ex - 1, head_y + 1), fill=rgba("poppy_coral"))
            draw.point((ex + 2, head_y + 1), fill=rgba("poppy_coral"))
            draw.point((ex + 3, head_y + 3), fill=rgba("ink_earth"))
        elif face == "sparkle":
            # Starry-eyed awe (gold sparkle glint inside bright eyes + rosy cheeks!).
            draw.rectangle([ex - 1, head_y - 2, ex + 2, head_y + 1], fill=rgba("ink_deep"))
            draw.point((ex, head_y - 1), fill=rgba("gold_glow"))
            draw.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            draw.line([ex - 2, head_y + 2, ex + 2, head_y + 2], fill=rgba("sakura_mid"))
            draw.point((ex + 3, head_y + 3), fill=rgba("poppy_coral"))
        elif face == "surprised":
            # Wide round eyes + tiny "o" mouth!
            draw.ellipse([ex - 1, head_y - 3, ex + 2, head_y + 1], fill=rgba("cloud_lit"), outline=rgba("ink_deep"))
            draw.point((ex + 1, head_y - 1), fill=rgba("ink_deep"))
            draw.rectangle([ex + 2, head_y + 2, ex + 3, head_y + 4], fill=rgba("poppy_coral"))
        elif face == "thoughtful":
            # Looking slightly upward + quiet gentle mouth.
            draw.rectangle([ex, head_y - 3, ex + 1, head_y], fill=rgba("ink_deep"))
            draw.point((ex + 1, head_y - 3), fill=rgba("cloud_lit"))
            draw.line([ex, head_y - 5, ex + 2, head_y - 4], fill=rgba("wood_dark"))
            draw.line([ex + 1, head_y + 3, ex + 3, head_y + 3], fill=rgba("ink_earth"))
        elif face == "ouch":
            # Tight "> <" wincing eyes + grimace on bramble thorn poke!
            draw.line([ex - 1, head_y - 2, ex + 2, head_y], fill=rgba("ink_deep"))
            draw.line([ex - 1, head_y + 1, ex + 2, head_y - 1], fill=rgba("ink_deep"))
            draw.line([ex + 1, head_y + 3, ex + 3, head_y + 2], fill=rgba("ink_earth"))
        elif face == "sad":
            # Drooped brow + tiny pouty mouth + single shimmer tear pixel.
            draw.rectangle([ex, head_y - 1, ex + 1, head_y + 1], fill=rgba("ink_deep"))
            draw.line([ex - 1, head_y - 3, ex + 2, head_y - 4], fill=rgba("wood_dark"))
            draw.point((ex, head_y + 2), fill=rgba("water_bright"))
            draw.line([ex + 2, head_y + 4, ex + 4, head_y + 3], fill=rgba("ink_earth"))
        elif face == "yawn":
            draw.line([ex - 1, head_y - 1, ex + 2, head_y - 1], fill=rgba("ink_deep"))
            draw.ellipse([ex + 1, head_y + 2, ex + 4, head_y + 5], fill=rgba("poppy_coral"))
        elif face == "determined":
            draw.rectangle([ex, head_y - 2, ex + 2, head_y + 1], fill=rgba("ink_deep"))
            draw.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))
            draw.line([ex - 1, head_y - 3, ex + 2, head_y - 2], fill=rgba("wood_dark"))
            draw.line([ex + 2, head_y + 3, ex + 4, head_y + 3], fill=rgba("ink_earth"))
        else:
            draw.point((ex + 1, head_y + 2), fill=rgba("sakura_mid"))
            draw.point((ex + 2, head_y + 2), fill=rgba("sakura_mid"))
            draw.rectangle([ex, head_y - 2, ex + 1, head_y + 1], fill=rgba("ink_deep"))
            draw.point((ex + 1, head_y - 2), fill=rgba("cloud_lit"))

        # Chestnut bob bangs + sunlit sheen + iconic rose ribbon bow!
        draw.pieslice([cx - 8, head_y - 9, cx + 8, head_y + 4], 165, 360, fill=rgba("wood_dark"))
        draw.polygon([(cx - 8, head_y - 2), (cx - 2, head_y - 4), (cx - 5, head_y + 4), (cx - 9, head_y + 3)], fill=rgba("wood_dark"))
        draw.line([cx - 4, head_y - 6, cx + 3, head_y - 6], fill=rgba("soil_lit"))
        draw.ellipse([cx - 9, head_y - 9, cx - 4, head_y - 5], fill=rgba("poppy_red"))
        draw.ellipse([cx - 4, head_y - 10, cx, head_y - 6], fill=rgba("sakura_mid"))
        draw.point((cx - 4, head_y - 7), fill=rgba("gold_glow"))

    # Optional floating mini pixel heart aura on proposal_yes frame!
    if prop == "hearts":
        for hx, hy in [(cx - 12, head_y - 8), (cx + 12, head_y - 6)]:
            draw.point((hx, hy), fill=rgba("poppy_red"))
            draw.point((hx + 2, hy), fill=rgba("poppy_red"))
            draw.line([hx, hy + 1, hx + 2, hy + 1], fill=rgba("poppy_red"))
            draw.point((hx + 1, hy + 2), fill=rgba("poppy_red"))

    return add_outline(frame, "ink_deep")


def build_poppy_sheet() -> Image.Image:
    rows = [
        [("idle", i) for i in range(6)],
        [("walk", i) for i in range(6)],
        [("run", i) for i in range(8)],
        [("jump_rise", 0), ("jump_rise", 1), ("jump_apex", 0), ("fall", 0), ("fall", 1), ("land", 0), ("land", 1), ("wall_slide", 0)],
        [("crouch", 0), ("twirl", 0), ("twirl", 1), ("twirl", 2), ("twirl", 3), ("pickup", 0), ("bouquet", 0), ("celebrate", 0)],
        [("expr_happy", 0), ("expr_blush", 0), ("expr_surprised", 0), ("expr_thoughtful", 0), ("expr_ouch", 0), ("expr_sad", 0), ("expr_sparkle", 0), ("expr_proposal_yes", 0)],
        [("swim", 0), ("swim", 1), ("swim", 2), ("swim", 3), ("sit", 0), ("hug_letter", 0), ("look_back", 0), ("celebrate", 1)],
    ]
    sheet = Image.new("RGBA", (DOLL_SIZE * 8, DOLL_SIZE * len(rows)), (0, 0, 0, 0))
    for r_idx, row_defs in enumerate(rows):
        for c_idx, (pose, fi) in enumerate(row_defs):
            sheet.paste(draw_poppy_frame(pose, fi), (c_idx * DOLL_SIZE, r_idx * DOLL_SIZE))
    sheet.save(OUT_DIR / "poppy_sheet.png")

    # Build crisp labeled inspection sheet inside scratch dir (not cluttering assets/world/).
    preview = Image.new("RGBA", (sheet.width * 2 + 120, sheet.height * 2 + 28), rgba("sky_indigo"))
    pd = ImageDraw.Draw(preview)
    preview.alpha_composite(sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST), (110, 22))
    labels = ["R0 IDLE/WAVE", "R1 WALK (6f)", "R2 RUN (8f)", "R3 AIR/WALL", "R4 SPECIAL", "R5 EMOTIONS", "R6 SWIM/STORY"]
    for r_idx, lbl in enumerate(labels):
        pd.text((8, 22 + r_idx * DOLL_SIZE * 2 + 40), lbl, fill=rgba("cream_paper"))
    pd.text((8, 6), "POPPY EXPRESSIVE SHEET (48x48 @ 2x) - Row5: happy, blush, !, ?, ouch, sad, sparkle, YES!", fill=rgba("gold_glow"))
    scratch = Path(r"C:\Users\amans\.gemini\antigravity\brain\3d67798a-c06b-43cc-8ba8-2458a3096641\scratch")
    scratch.mkdir(parents=True, exist_ok=True)
    preview.save(scratch / "up_poppy_sheet.png")
    return sheet


def build_poppy_emotes() -> Image.Image:
    """8 crisp 16x16 floating pixel emote bubbles: heart, blush, sparkle, !, ?, ..., note, sweat."""
    sheet = Image.new("RGBA", (16 * 8, 16), (0, 0, 0, 0))
    for i in range(8):
        e = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(e)
        # Soft cream speech bubble pill w/ tiny bottom tail.
        d.ellipse([1, 1, 14, 12], fill=rgba("cream_paper"), outline=rgba("ink_deep"))
        d.polygon([(6, 11), (8, 14), (10, 11)], fill=rgba("cream_paper"))
        d.line([6, 12, 8, 14, 10, 12], fill=rgba("ink_deep"))
        if i == 0:  # Heart
            d.rectangle([5, 4, 6, 5], fill=rgba("poppy_red"))
            d.rectangle([9, 4, 10, 5], fill=rgba("poppy_red"))
            d.rectangle([5, 5, 10, 7], fill=rgba("poppy_red"))
            d.rectangle([6, 8, 9, 8], fill=rgba("poppy_red"))
            d.point((7, 9), fill=rgba("poppy_red"))
            d.point((8, 9), fill=rgba("poppy_red"))
            d.point((6, 4), fill=rgba("sakura_lit"))
        elif i == 1:  # Blush swirls
            d.rectangle([3, 6, 6, 8], fill=rgba("sakura_mid"))
            d.rectangle([9, 6, 12, 8], fill=rgba("sakura_mid"))
            d.point((4, 7), fill=rgba("poppy_coral"))
            d.point((10, 7), fill=rgba("poppy_coral"))
        elif i == 2:  # Sparkle star
            d.line([8, 3, 8, 10], fill=rgba("gold_amber"))
            d.line([4, 6, 12, 6], fill=rgba("gold_amber"))
            d.rectangle([7, 5, 9, 7], fill=rgba("gold_glow"))
            d.point((8, 6), fill=rgba("cloud_lit"))
        elif i == 3:  # Alert !
            d.rectangle([7, 3, 8, 7], fill=rgba("poppy_red"))
            d.rectangle([7, 9, 8, 10], fill=rgba("poppy_red"))
        elif i == 4:  # Curious ?
            d.line([6, 4, 9, 4, 9, 6, 7, 7], fill=rgba("sky_indigo"), width=2)
            d.rectangle([7, 9, 8, 10], fill=rgba("sky_indigo"))
        elif i == 5:  # Ellipsis ...
            for dx in (4, 7, 10):
                d.rectangle([dx, 6, dx + 1, 7], fill=rgba("ink_plum"))
        elif i == 6:  # Music note
            d.line([7, 9, 7, 4, 11, 3, 11, 8], fill=rgba("ink_indigo"))
            d.ellipse([5, 8, 7, 10], fill=rgba("poppy_red"))
            d.ellipse([9, 7, 11, 9], fill=rgba("poppy_red"))
        else:  # Ouch sweat / thorn sting
            d.polygon([(8, 3), (5, 8), (8, 10), (11, 8)], fill=rgba("water_bright"))
            d.point((7, 6), fill=rgba("water_foam"))
        sheet.paste(e, (i * 16, 0))
    sheet.save(OUT_DIR / "poppy_emotes.png")
    return sheet


def main() -> None:
    print("[poppy] Building expressive Poppy sprite sheet & emote bubbles...")
    build_poppy_sheet()
    build_poppy_emotes()
    print(f"[poppy] Wrote poppy_sheet.png & poppy_emotes.png to {OUT_DIR}")


if __name__ == "__main__":
    main()
