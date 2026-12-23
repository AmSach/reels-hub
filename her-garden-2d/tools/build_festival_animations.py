"""Build 3 New Handcrafted 16-Bit Festival Sprite Sheets (124 Total Frames!).

Matches build_poppy_sheet.py and build_companion_action_sheet.py pixel-for-pixel
using the locked 48-color palette in her-garden-2d/data/palette.json and crisp
1px #1b1224 ink_deep silhouettes with bold 6-14px silhouette breaks so every
in-game movement, interaction, couple duet, and boss reaction reads unmistakably!

Outputs in her-garden-2d/assets/world/:
  1. couple_duet_sheet.png        (640x336, 10 cols x 6 rows of 64x56 cells = 60 frames)
  2. festival_actors_sheet.png    (384x144,  8 cols x 3 rows of 48x48 cells = 24 frames)
  3. poppy_interact_ext_sheet.png (480x192, 10 cols x 4 rows of 48x48 cells = 40 frames)
"""

from __future__ import annotations

import json
import math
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


def box(x0: int, y0: int, x1: int, y1: int) -> list[int]:
    return [min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)]


def add_outline(img: Image.Image, outline_name: str = "ink_deep") -> Image.Image:
    # Step 1: Dilate opaque alpha mask by 1px in 4 directions to stamp a clean SNES 1px ink outline.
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


def draw_poppy_mini(
    d: ImageDraw.ImageDraw,
    cx: int,
    feet_y: int,
    facing: int = 1,
    skirt_flare: int = 2,
    lean: int = 0,
    crouch: int = 0,
    face: str = "happy",
    arm_pose: str = "down",
    scarf_color: str = "poppy_red",
    spin_back: bool = False,
) -> None:
    # Step 1: Render pixel-authentic Poppy matching build_poppy_sheet.py proportions & colors.
    hip_y = feet_y - 11 + crouch
    sh_y = feet_y - 22 + crouch
    hd_y = feet_y - 29 + crouch
    bx = cx + lean * facing

    # Trailing scarf with wide readable silhouette break
    s_tip_x = bx - facing * (13 + abs(skirt_flare))
    d.line([(bx - facing * 3, sh_y + 1), (bx - facing * 8, sh_y + 2), (s_tip_x, sh_y + 4)], fill=rgba(scarf_color), width=3)
    d.point((s_tip_x, sh_y + 3), fill=rgba("gold_glow" if scarf_color == "poppy_red" else "sakura_lit"))

    # Back chestnut bob
    d.ellipse([bx - 8, hd_y - 7, bx + 7, hd_y + 10], fill=rgba("wood_dark"))
    d.ellipse([bx - 6, hd_y - 5, bx + 5, hd_y + 8], fill=rgba("wood_mid"))

    # Legs & red mary-janes
    for off, shade in ((-3, True), (3, False)):
        fx = bx + off
        d.line([(bx + off // 2, hip_y), (fx, feet_y - 2)], fill=rgba("soil_pebble" if shade else "sky_peach"), width=3)
        d.ellipse([fx - 3, feet_y - 3, fx + 3, feet_y], fill=rgba("sakura_shadow" if shade else "poppy_red"))

    # Cream pleated dress + sakura hem + red sash
    hw = 8 + skirt_flare
    d.polygon([(bx - 5, sh_y + 1), (bx + 5, sh_y + 1), (bx + hw, hip_y + 6), (bx - hw, hip_y + 6)], fill=rgba("cream_paper"))
    d.line([(bx - hw + 1, hip_y + 4), (bx + hw - 1, hip_y + 4)], fill=rgba("sakura_mid"), width=2)
    d.line([(bx - 5, sh_y + 3), (bx + 5, sh_y + 3)], fill=rgba("poppy_red"), width=2)

    # Expressive arms breaking outer silhouette
    if arm_pose == "up_both":
        d.line([(bx - 4, sh_y + 1), (bx - 10, hd_y - 5)], fill=rgba("sky_peach"), width=2)
        d.line([(bx + 4, sh_y + 1), (bx + 10, hd_y - 5)], fill=rgba("sky_peach"), width=2)
    elif arm_pose == "reach":
        d.line([(bx + facing * 3, sh_y + 2), (bx + facing * 13, sh_y - 1)], fill=rgba("sky_peach"), width=3)
    elif arm_pose == "highfive":
        d.line([(bx + facing * 3, sh_y + 1), (bx + facing * 12, hd_y - 4)], fill=rgba("sky_peach"), width=3)
    elif arm_pose == "wide":
        d.line([(bx - 4, sh_y + 2), (bx - 13, sh_y)], fill=rgba("sky_peach"), width=2)
        d.line([(bx + 4, sh_y + 2), (bx + 13, sh_y)], fill=rgba("sky_peach"), width=2)
    elif arm_pose == "pull_back":
        d.line([(bx + facing * 3, sh_y + 2), (bx + facing * 12, sh_y + 2)], fill=rgba("sky_peach"), width=3)
    else:
        d.line([(bx + facing * 2, sh_y + 2), (bx + facing * 5, hip_y - 1)], fill=rgba("sky_peach"), width=2)

    if spin_back:
        d.ellipse([bx - 7, hd_y - 8, bx + 7, hd_y + 5], fill=rgba("wood_dark"))
        d.ellipse([bx - 4, hd_y - 4, bx, hd_y], fill=rgba("poppy_red"))
        d.ellipse([bx + 1, hd_y - 4, bx + 5, hd_y], fill=rgba("sakura_mid"))
        return

    # Head, face & flower bow
    d.ellipse([bx - 6, hd_y - 7, bx + 6, hd_y + 5], fill=rgba("sky_peach"))
    d.ellipse([bx - 5, hd_y - 6, bx + 5, hd_y + 3], fill=rgba("cloud_lit"))
    ex = bx + facing * 2
    if face == "blush":
        d.rectangle(box(ex, hd_y - 2, ex + 1, hd_y + 1), fill=rgba("ink_deep"))
        d.line([(ex - 2, hd_y + 2), (ex + 2, hd_y + 2)], fill=rgba("poppy_coral"))
    elif face == "happy":
        d.line([(ex - 1, hd_y), (ex, hd_y - 1), (ex + 2, hd_y)], fill=rgba("ink_deep"))
        d.point((ex + 1, hd_y + 2), fill=rgba("sakura_mid"))
    else:
        d.rectangle(box(ex, hd_y - 2, ex + 1, hd_y + 1), fill=rgba("ink_deep"))
        d.point((ex + 1, hd_y - 2), fill=rgba("cloud_lit"))

    d.pieslice([bx - 8, hd_y - 9, bx + 8, hd_y + 3], 165, 360, fill=rgba("wood_dark"))
    bow_x = bx - facing * 6
    d.ellipse(box(bow_x - 3, hd_y - 9, bow_x + 2, hd_y - 5), fill=rgba("poppy_red"))
    d.ellipse(box(bow_x + 1, hd_y - 10, bow_x + 5, hd_y - 6), fill=rgba("sakura_mid"))
    d.point((bow_x + 1, hd_y - 7), fill=rgba("gold_glow"))


def draw_hero_mini(
    d: ImageDraw.ImageDraw,
    cx: int,
    feet_y: int,
    facing: int = 1,
    kneel: bool = False,
    coat_flare: int = 2,
    arm_pose: str = "down",
    face: str = "smile",
) -> None:
    # Step 1: Render pixel-authentic R. matching build_companion_action_sheet.py teal coat & amber scarf.
    drop = 5 if kneel else 0
    py = feet_y - 11 + drop
    sy = feet_y - 22 + drop
    hy = feet_y - 30 + drop

    # Amber scarf tail
    d.line([(cx - facing * 3, sy + 2), (cx - facing * (10 + coat_flare), sy + 5)], fill=rgba("gold_amber"), width=3)
    d.point((cx - facing * (10 + coat_flare), sy + 4), fill=rgba("gold_glow"))

    # Hair back
    d.ellipse([cx - 7, hy - 6, cx + 6, hy + 5], fill=rgba("wood_dark"))

    # Legs
    if kneel:
        d.line([(cx - facing * 2, py), (cx - facing * 8, feet_y)], fill=rgba("ink_indigo"), width=4)
        d.line([(cx + facing * 2, py), (cx + facing * 8, feet_y)], fill=rgba("stone_shadow"), width=4)
    else:
        for off, col in ((-3, "ink_indigo"), (3, "stone_shadow")):
            d.line([(cx + off, py), (cx + off, feet_y - 1)], fill=rgba(col), width=3)
            d.ellipse([cx + off - 3, feet_y - 3, cx + off + 3, feet_y], fill=rgba("wood_dark"))

    # Teal coat + cream henley + amber collar
    d.polygon(
        [(cx - 6, sy + 1), (cx + 6, sy + 1), (cx + 6 + coat_flare, py + 4), (cx - 6 - coat_flare, py + 4)],
        fill=rgba("mid_pine"),
    )
    d.polygon([(cx - 1, sy + 1), (cx + 3, sy + 1), (cx + 3, py + 3), (cx - 1, py + 3)], fill=rgba("cream_paper"))
    d.line([(cx - 5, sy + 3), (cx + 5, sy + 3)], fill=rgba("gold_amber"), width=2)

    # Arms
    if arm_pose == "offer":
        d.line([(cx + facing * 3, sy + 2), (cx + facing * 13, sy - 1)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(cx + facing * 12, sy - 3, cx + facing * 15, sy), fill=rgba("sky_peach"))
    elif arm_pose == "up":
        d.line([(cx + facing * 3, sy + 1), (cx + facing * 11, hy - 5)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(cx + facing * 10, hy - 7, cx + facing * 13, hy - 4), fill=rgba("sky_peach"))
    elif arm_pose == "behind_back":
        d.line([(cx - facing * 2, sy + 2), (cx - facing * 7, py)], fill=rgba("mid_pine"), width=3)
        # Gold-cornered secret festival ticket peeking behind his coat!
        tx = cx - facing * 11
        d.rectangle(box(tx, py - 2, tx + 6, py + 3), fill=rgba("cream_paper"))
        d.rectangle(box(tx + 4, py - 2, tx + 6, py), fill=rgba("gold_glow"))
        d.point((tx + 2, py + 1), fill=rgba("poppy_red"))
    elif arm_pose == "wide":
        d.line([(cx - 4, sy + 2), (cx - 15, sy + 1)], fill=rgba("mid_pine"), width=3)
        d.line([(cx + 4, sy + 2), (cx + 15, sy + 1)], fill=rgba("mid_pine"), width=3)
    elif arm_pose == "brow_shade":
        d.line([(cx + facing * 3, sy + 2), (cx + facing * 8, hy - 2)], fill=rgba("mid_pine"), width=3)
        d.ellipse(box(cx + facing * 6, hy - 4, cx + facing * 10, hy - 1), fill=rgba("sky_peach"))
    else:
        d.line([(cx + facing * 3, sy + 2), (cx + facing * 7, py)], fill=rgba("mid_pine"), width=3)

    # Face & walnut hair
    d.ellipse([cx - 6, hy - 6, cx + 6, hy + 5], fill=rgba("sky_peach"))
    d.ellipse([cx - 5, hy - 5, cx + 5, hy + 3], fill=rgba("cloud_lit"))
    ex = cx + facing * 2
    d.rectangle([ex, hy - 2, ex + 1, hy + 1], fill=rgba("ink_deep"))
    if face == "blush":
        d.line([(ex - 1, hy + 2), (ex + 2, hy + 2)], fill=rgba("poppy_coral"))
    else:
        d.point((ex + 1, hy + 2), fill=rgba("sakura_mid"))
    d.pieslice([cx - 8, hy - 9, cx + 8, hy + 2], 165, 360, fill=rgba("wood_dark"))
    d.line([(cx - 4, hy - 7), (cx + 2, hy - 7)], fill=rgba("soil_lit"))


def draw_red_umbrella_canopy(d: ImageDraw.ImageDraw, ux: int, uy: int, tilt: int = 0) -> None:
    d.line([(ux, uy + 2), (ux - tilt, uy + 22)], fill=rgba("wood_dark"), width=2)
    d.pieslice([ux - 18, uy - 7, ux + 18, uy + 11], 180, 360, fill=rgba("poppy_red"))
    d.arc([ux - 18, uy - 7, ux + 18, uy + 11], 180, 360, fill=rgba("gold_glow"), width=1)
    d.point((ux, uy - 8), fill=rgba("gold_glow"))


def build_couple_duet_sheet() -> Image.Image:
    # Step 1: Build 640x336 (10 cols x 6 rows of 64x56 cells = 60 couple & chapter frames).
    cw, ch = 64, 56
    sheet = Image.new("RGBA", (cw * 10, ch * 6), (0, 0, 0, 0))

    for row in range(6):
        for col in range(10):
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)
            fy = 50

            if row == 0:
                # Row 0: Rain Dance Waltz Under Shared Red Umbrella
                shift = -3 if col == 0 else (3 if col == 1 else 0)
                dip = 4 if col >= 8 else 0
                draw_red_umbrella_canopy(d, 30 + shift, 10 + dip // 2, tilt=-2 if col >= 8 else 0)
                draw_hero_mini(d, 22 + shift, fy, facing=1, coat_flare=3, arm_pose="up" if 2 <= col <= 5 else "offer", face="blush" if col >= 6 else "smile")
                draw_poppy_mini(
                    d,
                    41 + shift - (3 if col >= 8 else 0),
                    fy,
                    facing=-1,
                    skirt_flare=6 if 2 <= col <= 5 else 3,
                    lean=-2 if col >= 8 else 0,
                    crouch=dip,
                    face="blush" if col >= 6 else "happy",
                    arm_pose="wide" if 2 <= col <= 5 else "reach",
                    spin_back=(col in (3, 5)),
                )
            elif row == 1:
                # Row 1: Fog Forest Reunion Run-Into-Hug & 360 Lift-Spin!
                if col <= 1:
                    gap = 14 - col * 5
                    draw_hero_mini(d, 32 - gap, fy, facing=1, coat_flare=4, arm_pose="offer")
                    draw_poppy_mini(d, 32 + gap, fy, facing=-1, skirt_flare=4, arm_pose="reach", face="happy")
                elif col <= 7:
                    lift = 4 if 4 <= col <= 7 else 0
                    swap = (col % 2 == 1) and (4 <= col <= 7)
                    if swap:
                        draw_poppy_mini(d, 29, fy - lift, facing=1, skirt_flare=7, arm_pose="reach", face="blush", spin_back=(col == 5))
                        draw_hero_mini(d, 35, fy, facing=-1, coat_flare=5, arm_pose="offer", face="blush")
                    else:
                        draw_hero_mini(d, 29, fy, facing=1, coat_flare=5, arm_pose="offer", face="blush")
                        draw_poppy_mini(d, 35, fy - lift, facing=-1, skirt_flare=7, arm_pose="reach", face="blush")
                else:
                    # Scarf wrap under her chin!
                    draw_hero_mini(d, 24, fy, facing=1, arm_pose="offer", face="blush")
                    draw_poppy_mini(d, 39, fy, facing=-1, face="blush", scarf_color="gold_glow" if col == 9 else "poppy_red")
                    d.line([(29, 31), (38, 30)], fill=rgba("poppy_red"), width=3)
                    d.line([(30, 32), (38, 31)], fill=rgba("gold_glow"), width=1)
            elif row == 2:
                # Row 2: Frozen Mirror Lake Skate Duet & Prone Belly-Crawl Ice Rescue!
                if col <= 3:
                    glide = (col % 2) * 2
                    draw_hero_mini(d, 23 + glide, fy - 1, facing=1, coat_flare=4, arm_pose="offer")
                    draw_poppy_mini(d, 41 + glide, fy - (3 if col >= 2 else 1), facing=1, skirt_flare=5, arm_pose="wide" if col >= 2 else "reach", face="happy")
                    d.line([(17, fy + 1), (28, fy + 1)], fill=rgba("water_foam"), width=1)
                    d.line([(35, fy + 1), (46, fy + 1)], fill=rgba("water_foam"), width=1)
                elif col in (4, 5):
                    # Flat horizontal prone belly-crawl across thin ice (50px wide low silhouette!)
                    reach = 3 if col == 5 else 0
                    d.ellipse([16 - reach, 41, 27 - reach, 49], fill=rgba("sky_peach"))
                    d.pieslice([15 - reach, 39, 28 - reach, 47], 170, 360, fill=rgba("wood_dark"))
                    d.ellipse([24 - reach, 38, 28 - reach, 42], fill=rgba("poppy_red"))
                    d.polygon([(26, 43), (45, 42), (48, 49), (26, 49)], fill=rgba("cream_paper"))
                    d.line([(27, 47), (46, 47)], fill=rgba("sakura_mid"), width=2)
                    d.line([(47, 46), (54, 47)], fill=rgba("poppy_red"), width=3)
                    d.line([(16 - reach, 47), (8 - reach, 48)], fill=rgba("sky_peach"), width=3)
                elif col in (6, 7):
                    # R. waist-deep in broken jagged ice shelf reaching up for the scarf!
                    d.rectangle([12, 41, 52, 51], fill=rgba("water_deep"))
                    d.polygon([(10, 41), (21, 38), (25, 43), (10, 43)], fill=rgba("water_foam"))
                    d.polygon([(39, 43), (43, 38), (54, 41), (54, 43)], fill=rgba("water_foam"))
                    draw_hero_mini(d, 32, 60, facing=1, arm_pose="up" if col == 7 else "wide", face="blush")
                    d.rectangle([10, 45, 54, 55], fill=rgba("water_mid"))
                    d.line([(12, 45), (52, 45)], fill=rgba("water_foam"), width=2)
                else:
                    # Snowbank tumble & Poppy wrapping warm scarf around R.'s neck!
                    draw_hero_mini(d, 25, fy, facing=1, kneel=True, face="blush")
                    draw_poppy_mini(d, 39, fy, facing=-1, crouch=4, arm_pose="reach", face="blush")
                    d.line([(24, 33), (35, 33)], fill=rgba("poppy_red"), width=3)
            elif row == 3:
                # Row 3: Clocktower Co-Op Boost, Balcony Dangle, Kite Tug & Apple-on-R.'s-Head!
                if col <= 1:
                    draw_hero_mini(d, 26, fy, facing=1, kneel=(col == 0), arm_pose="up" if col == 1 else "offer")
                    draw_poppy_mini(d, 38, fy - (12 if col == 1 else 2), facing=-1, skirt_flare=5 if col == 1 else 2, arm_pose="up_both" if col == 1 else "reach")
                elif col == 2:
                    # Parapet wrist catch!
                    draw_hero_mini(d, 24, fy - 6, facing=1, kneel=True, arm_pose="offer")
                    draw_poppy_mini(d, 42, fy + 3, facing=-1, skirt_flare=5, arm_pose="up_both", face="blush")
                elif col == 3:
                    # R. climbing rope hand-over-hand
                    d.line([(32, 4), (32, 52)], fill=rgba("gold_amber"), width=2)
                    draw_hero_mini(d, 30, fy - 6, facing=1, arm_pose="up")
                elif col == 4:
                    # Sitting side-by-side dangling boots off clocktower balcony
                    draw_hero_mini(d, 25, fy - 3, facing=1, kneel=True, face="blush")
                    draw_poppy_mini(d, 38, fy - 3, facing=1, crouch=4, face="blush")
                elif col in (5, 6):
                    draw_hero_mini(d, 23, fy, facing=1, arm_pose="up")
                    draw_poppy_mini(d, 40, fy, facing=1, lean=-2 if col == 5 else 0, crouch=5 if col == 6 else 0, arm_pose="up_both")
                else:
                    # Apple cart leans (7, 8) + comic red apple bonking R.'s head (9)!
                    lean_dir = -3 if col == 7 else (3 if col == 8 else 0)
                    d.rectangle([14, 38, 50, 49], fill=rgba("wood_mid"))
                    d.ellipse([16, 45, 25, 53], fill=rgba("wood_dark"))
                    d.ellipse([39, 45, 48, 53], fill=rgba("wood_dark"))
                    draw_hero_mini(d, 25 + lean_dir, 46, facing=1, arm_pose="wide" if col == 9 else "up")
                    draw_poppy_mini(d, 39 + lean_dir, 46, facing=1, lean=lean_dir, face="happy")
                    if col == 9:
                        d.ellipse([22, 7, 29, 14], fill=rgba("poppy_red"))
                        d.point((25, 6), fill=rgba("grass_lit"))
                        d.line([(19, 5), (21, 7)], fill=rgba("gold_glow"))
                        d.line([(31, 5), (29, 7)], fill=rgba("gold_glow"))
            elif row == 4:
                # Row 4: Behind-Back Ticket, Petal Brush, 4-Frame Wishing Tree One-Knee Promposal & Yes Hug!
                if col in (0, 1):
                    draw_hero_mini(d, 32, fy, facing=1, arm_pose="behind_back", face="blush" if col == 1 else "smile")
                elif col in (2, 3):
                    draw_hero_mini(d, 24, fy, facing=1, arm_pose="offer", face="blush")
                    draw_poppy_mini(d, 40, fy, facing=-1, face="blush")
                    d.ellipse([35, 18, 38, 21], fill=rgba("sakura_lit"))
                elif col in (4, 5, 6, 7):
                    kneel_now = col >= 5
                    draw_hero_mini(d, 25, fy, facing=1, kneel=kneel_now, coat_flare=4 if kneel_now else 2, arm_pose="offer" if col >= 6 else "down", face="blush")
                    draw_poppy_mini(d, 43, fy, facing=-1, face="blush", arm_pose="up_both" if col == 7 else "down")
                    if col >= 6:
                        # Glowing gold-stamped Festival Ticket + scarlet poppy bouquet lifted on one knee!
                        d.rectangle([33, 28, 40, 33], fill=rgba("cream_paper"))
                        d.rectangle([34, 29, 39, 30], fill=rgba("gold_glow"))
                        d.ellipse([34, 23, 39, 28], fill=rgba("poppy_red"))
                        d.ellipse([37, 24, 42, 29], fill=rgba("sakura_lit"))
                else:
                    # "Yes!" celebration embrace & raised clasped hands!
                    draw_hero_mini(d, 28, fy, facing=1, coat_flare=4, arm_pose="up" if col == 9 else "offer", face="blush")
                    draw_poppy_mini(d, 36, fy - (2 if col == 8 else 0), facing=-1 if col == 8 else 1, skirt_flare=5, arm_pose="up_both" if col == 9 else "reach", face="happy")
            else:
                # Row 5: Night Market Lantern Painting (0..2), Candy Apple Bench (3..5), Barkus Mercy & Sleep (6..9)!
                if col <= 2:
                    draw_hero_mini(d, 20, fy, facing=1, kneel=True, arm_pose="offer")
                    draw_poppy_mini(d, 44, fy, facing=-1, crouch=5, arm_pose="reach", face="happy")
                    d.rectangle([28, 34, 36, 46], fill=rgba("cream_paper"))
                    d.rectangle([29, 33, 35, 35], fill=rgba("wood_dark"))
                    d.ellipse([30, 38, 34, 42], fill=rgba("poppy_red" if col > 0 else "gold_glow"))
                elif col <= 5:
                    lean_in = 3 if col == 4 else 1
                    d.rectangle([16, 43, 48, 46], fill=rgba("wood_mid"))
                    draw_hero_mini(d, 23 + lean_in, fy, facing=1, kneel=True, face="blush")
                    draw_poppy_mini(d, 41 - lean_in, fy, facing=-1, crouch=5, face="happy" if col == 5 else "blush")
                    d.line([(32, 31), (32, 36)], fill=rgba("wood_mid"), width=1)
                    d.ellipse([29, 35, 35, 41], fill=rgba("poppy_red"))
                    d.point((31, 36), fill=rgba("cloud_lit"))
                else:
                    # Friendly Barkus redemption poses (6=droop sit, 7=sniff macaron, 8=happy chomp, 9=curled sleeping!)
                    if col == 9:
                        d.ellipse([18, 36, 46, 50], fill=rgba("stone_mid"))
                        d.ellipse([21, 38, 43, 48], fill=rgba("stone_lit"))
                        d.ellipse([16, 39, 27, 48], fill=rgba("stone_shadow"))
                        d.line([(19, 43), (23, 43)], fill=rgba("ink_deep"))
                        d.ellipse([41, 42, 49, 48], fill=rgba("cloud_lit"))
                    else:
                        d.ellipse([20, 32, 42, 48], fill=rgba("stone_mid"))
                        d.ellipse([23, 34, 39, 46], fill=rgba("stone_lit"))
                        hx_b = 40 + (3 if col == 7 else 0)
                        hy_b = 26 + (2 if col == 6 else 0)
                        d.ellipse([hx_b - 7, hy_b - 6, hx_b + 7, hy_b + 6], fill=rgba("stone_lit"))
                        # Floppy ears vs perked happy ears!
                        if col == 6:
                            d.ellipse([hx_b - 8, hy_b - 2, hx_b - 3, hy_b + 7], fill=rgba("stone_shadow"))
                        else:
                            d.polygon([(hx_b - 6, hy_b - 5), (hx_b - 2, hy_b - 12), (hx_b + 1, hy_b - 5)], fill=rgba("stone_shadow"))
                        d.point((hx_b + 3, hy_b - 1), fill=rgba("ink_deep"))
                        d.point((hx_b + 6, hy_b + 1), fill=rgba("ink_deep"))
                        # Wagging tail + golden macaron treat!
                        d.line([(20, 36), (12, 29 if col == 8 else 34)], fill=rgba("cloud_lit"), width=3)
                        if col in (7, 8):
                            d.ellipse([49, 26, 55, 31], fill=rgba("gold_glow"))
                            d.line([(49, 28), (55, 28)], fill=rgba("sakura_lit"))
                        if col == 8:
                            d.ellipse([36, 12, 40, 16], fill=rgba("poppy_red"))
                            d.ellipse([40, 12, 44, 16], fill=rgba("poppy_red"))
                            d.polygon([(36, 15), (44, 15), (40, 20)], fill=rgba("poppy_red"))

            sheet.paste(add_outline(cell), (col * cw, row * ch))

    sheet.save(OUT_DIR / "couple_duet_sheet.png")
    return sheet


def build_festival_actors_sheet() -> Image.Image:
    # Step 1: Build 384x144 (8 cols x 3 rows of 48x48 cells = 24 frames: Goose, Gold Rooster, Crow, Kites & 4 Painted Lanterns).
    cw, ch = 48, 48
    sheet = Image.new("RGBA", (cw * 8, ch * 3), (0, 0, 0, 0))

    for row in range(3):
        for col in range(8):
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)

            if row == 0:
                # Pompous White Festival Goose: 0..3 waddle, 4..5 gentleman bow, 6..7 wings-wide HONK charge!
                step = (col % 2) * 2
                d.line([(21 - step, 36), (20 - step, 43)], fill=rgba("gold_amber"), width=2)
                d.line([(26 + step, 36), (27 + step, 43)], fill=rgba("gold_amber"), width=2)
                d.ellipse([14, 26, 32, 38], fill=rgba("cloud_lit"))
                d.ellipse([16, 28, 30, 37], fill=rgba("cream_paper"))
                if col in (4, 5):
                    # Gentleman bow: neck curved gracefully low + raised wing tip
                    d.line([(29, 29), (36, 33), (40, 36)], fill=rgba("cloud_lit"), width=4)
                    d.ellipse([38, 33, 44, 38], fill=rgba("cloud_lit"))
                    d.polygon([(43, 35), (47, 37), (43, 38)], fill=rgba("gold_amber"))
                    d.polygon([(15, 27), (26, 20), (28, 29)], fill=rgba("cloud_lit"))
                elif col >= 6:
                    # Wings-flared HONK charge!
                    d.polygon([(8, 17), (22, 27), (14, 31)], fill=rgba("cloud_lit"))
                    d.polygon([(34, 16), (24, 27), (31, 31)], fill=rgba("cloud_lit"))
                    d.line([(28, 28), (38, 22)], fill=rgba("cloud_lit"), width=4)
                    d.ellipse([36, 18, 42, 24], fill=rgba("cloud_lit"))
                    d.polygon([(41, 19), (47, 18), (42, 21)], fill=rgba("poppy_coral"))
                    d.polygon([(41, 22), (47, 24), (42, 23)], fill=rgba("gold_amber"))
                else:
                    # Proud upright waddle
                    d.line([(28, 28), (31, 16)], fill=rgba("cloud_lit"), width=4)
                    d.ellipse([28, 12, 35, 18], fill=rgba("cloud_lit"))
                    d.polygon([(34, 14), (40, 16), (34, 17)], fill=rgba("gold_amber"))
                    d.point((32, 14), fill=rgba("ink_deep"))
                # Cute red festival neck ribbon!
                d.line([(27, 25), (31, 26)], fill=rgba("poppy_red"), width=2)

            elif row == 1:
                if col <= 3:
                    # Gold-Plumed Boss Rooster (0..1 strut, 2 wing-juke, 3 perched crown-style!)
                    flap = 5 if col == 2 else 0
                    d.line([(21, 36), (20, 42)], fill=rgba("gold_amber"), width=2)
                    d.line([(26, 36), (27, 42)], fill=rgba("gold_amber"), width=2)
                    # Emerald-teal & gold tail sickle plumes!
                    d.arc([8, 18 - flap, 22, 36], 110, 290, fill=rgba("mid_pine"), width=3)
                    d.arc([10, 20 - flap, 22, 34], 120, 280, fill=rgba("gold_glow"), width=2)
                    d.ellipse([17, 24 - flap // 2, 33, 37 - flap // 2], fill=rgba("gold_amber"))
                    d.ellipse([20, 25 - flap // 2, 31, 34 - flap // 2], fill=rgba("gold_glow"))
                    d.ellipse([27, 17 - flap, 35, 25 - flap], fill=rgba("gold_glow"))
                    # Bright crimson 3-point rooster comb!
                    d.polygon([(28, 17 - flap), (29, 12 - flap), (31, 16 - flap), (33, 12 - flap), (34, 17 - flap)], fill=rgba("poppy_red"))
                    d.polygon([(34, 20 - flap), (39, 22 - flap), (34, 23 - flap)], fill=rgba("poppy_coral"))
                    d.point((32, 19 - flap), fill=rgba("ink_deep"))
                else:
                    # Cheeky Ridge Crow (4..5 wingbeat, 6 beak-open CAW, 7 swoop holding Note 01 envelope!)
                    wing_up = (col % 2 == 0)
                    d.ellipse([16, 22, 31, 31], fill=rgba("ink_indigo"))
                    d.ellipse([28, 18, 36, 26], fill=rgba("ink_plum"))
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
                        # Wax-sealed Note 01 clutched in talons!
                        d.rectangle([20, 32, 31, 39], fill=rgba("cream_paper"))
                        d.point((25, 35), fill=rgba("poppy_red"))

            else:
                if col <= 3:
                    # Diamond Festival Kites (0..1 Poppy crimson kite, 2..3 R. teal swallow kite)
                    is_poppy = col <= 1
                    sway = 2 if col % 2 == 1 else -2
                    body_col = "poppy_red" if is_poppy else "mid_pine"
                    trim_col = "gold_glow" if is_poppy else "water_foam"
                    d.polygon([(24, 6), (37, 19), (24, 33), (11, 19)], fill=rgba(body_col))
                    d.line([(24, 7), (24, 32)], fill=rgba(trim_col), width=1)
                    d.line([(12, 19), (36, 19)], fill=rgba(trim_col), width=1)
                    d.line([(24, 33), (24 + sway, 39), (24 - sway, 45)], fill=rgba("sakura_lit" if is_poppy else "gold_glow"), width=2)
                else:
                    # 4 Custom Painted Night Market Hero Lanterns (4=sakura, 5=crescent, 6=firefly, 7=constellation)
                    d.rectangle([18, 8, 30, 11], fill=rgba("wood_dark"))
                    d.ellipse([13, 10, 35, 35], fill=rgba("cream_paper"))
                    d.ellipse([16, 12, 32, 33], fill=rgba("sky_cream"))
                    d.rectangle([18, 33, 30, 36], fill=rgba("wood_dark"))
                    d.line([(24, 36), (24, 44)], fill=rgba("poppy_red"), width=2)
                    if col == 4:
                        # Sakura motif
                        for px, py in ((21, 19), (27, 23), (22, 27)):
                            d.ellipse([px - 2, py - 2, px + 2, py + 2], fill=rgba("poppy_red"))
                            d.point((px, py), fill=rgba("sakura_lit"))
                    elif col == 5:
                        # Crescent moon motif
                        d.ellipse([19, 16, 29, 27], fill=rgba("sky_indigo"))
                        d.ellipse([22, 16, 31, 25], fill=rgba("sky_cream"))
                    elif col == 6:
                        # Firefly golden spiral motif
                        for ang_i in range(7):
                            ang = ang_i * 0.9
                            r = 2 + ang_i * 0.9
                            fx = int(24 + math.cos(ang) * r)
                            fy = int(22 + math.sin(ang) * r)
                            d.rectangle([fx, fy, fx + 1, fy + 1], fill=rgba("gold_amber"))
                    else:
                        # Star constellation motif
                        pts = [(19, 18), (24, 15), (29, 20), (26, 27), (20, 26)]
                        d.line(pts + [pts[0]], fill=rgba("sky_indigo"), width=1)
                        for px, py in pts:
                            d.rectangle([px - 1, py - 1, px + 1, py + 1], fill=rgba("gold_amber"))

            sheet.paste(add_outline(cell), (col * cw, row * ch))

    sheet.save(OUT_DIR / "festival_actors_sheet.png")
    return sheet


def build_poppy_interact_ext_sheet() -> Image.Image:
    # Step 1: Build 480x192 (10 cols x 4 rows of 48x48 cells = 40 everyday movement, [E] interaction & mission frames!).
    cw, ch = 48, 48
    sheet = Image.new("RGBA", (cw * 10, ch * 4), (0, 0, 0, 0))

    for row in range(4):
        for col in range(10):
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell)
            fy = 43

            if row == 0:
                # Poppy expressive movement: 0..1 turn-swish, 2..3 petal-dash tuck, 4..6 air sommersault, 7..8 mantle, 9 balance
                if col in (0, 1):
                    draw_poppy_mini(d, 24, fy, facing=-1 if col == 1 else 1, skirt_flare=7, lean=-2, arm_pose="wide", face="happy")
                elif col in (2, 3):
                    draw_poppy_mini(d, 26, fy - 2, facing=1, skirt_flare=6, lean=4, crouch=2, arm_pose="pull_back", face="happy")
                elif col in (4, 5, 6):
                    # Tucked mid-air sommersault with crimson scarf circle!
                    d.arc([10, 10, 38, 38], col * 70, col * 70 + 220, fill=rgba("poppy_red"), width=3)
                    draw_poppy_mini(d, 24, fy - 6, facing=1, skirt_flare=5, crouch=5, arm_pose="wide", spin_back=(col == 5))
                elif col in (7, 8):
                    draw_poppy_mini(d, 24, fy - (4 if col == 8 else 1), facing=1, crouch=3, arm_pose="reach")
                else:
                    draw_poppy_mini(d, 24, fy, facing=1, skirt_flare=3, arm_pose="wide", face="blush")

            elif row == 1:
                # Poppy [E] interactions: 0..1 pluck & Zelda overhead hold, 2..3 lantern light, 4..5 kneel pet, 6..7 shove/bell, 8..9 door step-in
                if col == 0:
                    draw_poppy_mini(d, 24, fy, facing=1, crouch=5, arm_pose="reach")
                elif col == 1:
                    draw_poppy_mini(d, 24, fy, facing=1, skirt_flare=3, arm_pose="up_both", face="happy")
                    d.ellipse([21, 3, 27, 9], fill=rgba("gold_glow"))
                elif col in (2, 3):
                    draw_poppy_mini(d, 22, fy, facing=1, lean=2 if col == 2 else -1, arm_pose="reach", face="happy")
                    d.rectangle([35, 21, 39, 26], fill=rgba("gold_glow"))
                elif col in (4, 5):
                    draw_poppy_mini(d, 22, fy, facing=1, crouch=6, arm_pose="reach", face="happy")
                elif col in (6, 7):
                    draw_poppy_mini(d, 23, fy - (3 if col == 7 else 0), facing=1, lean=2, arm_pose="up_both" if col == 7 else "reach")
                else:
                    draw_poppy_mini(d, 24, fy - (col - 8) * 2, facing=1, spin_back=True)

            elif row == 2:
                # Poppy active mission moves: 0..2 side-arm stone whip + smear, 3..4 hen carry, 5..6 rope pull, 7..8 snowball pack/pitch, 9 high-five!
                if col == 0:
                    draw_poppy_mini(d, 22, fy, facing=1, lean=-3, arm_pose="wide")
                elif col in (1, 2):
                    draw_poppy_mini(d, 26, fy, facing=1, lean=3, skirt_flare=5, arm_pose="reach", face="happy")
                    if col == 1:
                        d.arc([12, 16, 44, 34], 290, 65, fill=rgba("cloud_lit"), width=3)
                elif col in (3, 4):
                    draw_poppy_mini(d, 22, fy, facing=1, arm_pose="reach", face="happy")
                    d.ellipse([29, 22, 39, 31], fill=rgba("cloud_lit"))
                    d.polygon([(33, 22), (37, 15 if col == 4 else 19), (38, 25)], fill=rgba("cream_paper"))
                    d.point((38, 23), fill=rgba("poppy_red"))
                elif col in (5, 6):
                    draw_poppy_mini(d, 21, fy, facing=1, lean=-4, crouch=2, arm_pose="pull_back")
                elif col == 7:
                    draw_poppy_mini(d, 23, fy, facing=1, crouch=5, arm_pose="reach")
                    d.ellipse([33, 26, 39, 32], fill=rgba("cloud_lit"))
                elif col == 8:
                    draw_poppy_mini(d, 22, fy, facing=1, lean=-3, arm_pose="up_both")
                    d.ellipse([14, 9, 20, 15], fill=rgba("cloud_lit"))
                else:
                    draw_poppy_mini(d, 24, fy - 3, facing=1, skirt_flare=4, arm_pose="highfive", face="happy")

            else:
                # Row 3: R. active traversal & co-op moves: 0..1 ledge hop, 2 pivot, 3..4 brow-shade & cheer, 5..6 tray balance, 7..8 pincer wide, 9 high-five!
                if col in (0, 1):
                    draw_hero_mini(d, 24, fy - (5 if col == 0 else 1), facing=1, coat_flare=4, arm_pose="up" if col == 0 else "down")
                elif col == 2:
                    draw_hero_mini(d, 24, fy, facing=-1, coat_flare=6, arm_pose="wide")
                elif col == 3:
                    draw_hero_mini(d, 24, fy, facing=1, arm_pose="brow_shade")
                elif col == 4:
                    draw_hero_mini(d, 24, fy - 2, facing=1, arm_pose="up", face="blush")
                elif col in (5, 6):
                    draw_hero_mini(d, 24, fy, facing=1, coat_flare=3, arm_pose="offer")
                    d.line([(32, 23), (43, 21 if col == 6 else 24)], fill=rgba("gold_amber"), width=2)
                elif col in (7, 8):
                    draw_hero_mini(d, 24, fy, facing=1, kneel=(col == 8), coat_flare=5, arm_pose="wide")
                else:
                    draw_hero_mini(d, 24, fy - 3, facing=-1, coat_flare=4, arm_pose="up", face="blush")

            sheet.paste(add_outline(cell), (col * cw, row * ch))

    sheet.save(OUT_DIR / "poppy_interact_ext_sheet.png")
    return sheet


def save_preview(img: Image.Image, name: str, scale: int = 3) -> None:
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
    print(f"BUILT_SHEETS: couple={s1.size} actors={s2.size} interact={s3.size}")


if __name__ == "__main__":
    main()
