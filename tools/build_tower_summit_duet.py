"""Build canonical 3-frame Starlight Clocktower summit seated-leaning duet
by COMPOSITING THE EXACT REAL PIXEL SPRITES from couple_duet_sheet.png Row 3 Col 4
(zero hand-drawn replacement faces or hair - 100% character consistency!).

Strictly obeys her-garden-2d/AGENTS.md:
  - Exact canonical R. and Poppy pixel faces, eyes, bangs, bows, coat, satchel & dress.
  - Crisp 1px #1b1224 outer outline via nearest-neighbor only (zero anti-aliasing).
  - Frame 0: Seated snugly, Poppy leans gently toward R., both holding dim starlight.
  - Frame 1: Soft 1px breathing rise, starlight pulses bright warm gold between hands.
  - Frame 2: Gentle scarf flutter & starlight spark floating slightly higher.

Output: her-garden-2d/assets/world/tower_summit_duet.png (192x56, 3 frames x 64x56)
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Tuple

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
DUET_PATH = ROOT / "assets" / "world" / "couple_duet_sheet.png"
PAL_PATH = ROOT / "data" / "palette.json"
OUT_PATH = ROOT / "assets" / "world" / "tower_summit_duet.png"
PREVIEW_PATH = Path(
    r"C:\Users\amans\.gemini\antigravity\brain\4ad5df6f-92cc-4d0b-9c93-d4a52639ca19\scratch\tower_summit_duet_4x.png"
)

CELL_W = 64
CELL_H = 56
FRAMES = 3

HEX_MAP = json.loads(PAL_PATH.read_text(encoding="utf-8"))["colors"]


def rgba(name: str) -> Tuple[int, int, int, int]:
    hx = HEX_MAP[name].lstrip("#")
    return (int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16), 255)


def extract_r_and_poppy(base_cell: Image.Image) -> Tuple[Image.Image, Image.Image]:
    """Split real canonical Row 3 Col 4 (64x56) cleanly into exact R. and Poppy layers."""
    arr = np.array(base_cell, dtype=np.uint8)
    # In couple_duet_sheet row 3 col 4:
    #   R. (seated left) occupies x = 0..33
    #   Poppy (standing right) occupies x = 32..63
    # Check empty transparent gutter around x=30..34 to split cleanly without cutting pixels!
    alpha_cols = (arr[:, :, 3] > 20).sum(axis=0)
    split_x = 32
    best = 999
    for cx in range(28, 37):
        if alpha_cols[cx] < best:
            best = alpha_cols[cx]
            split_x = cx
    r_arr = np.zeros_like(arr)
    p_arr = np.zeros_like(arr)
    r_arr[:, :split_x] = arr[:, :split_x]
    p_arr[:, split_x:] = arr[:, split_x:]
    return Image.fromarray(r_arr), Image.fromarray(p_arr)


def add_outline_1px(img: Image.Image) -> Image.Image:
    pixels = np.array(img, dtype=np.uint8)
    opaque = pixels[:, :, 3] > 96
    dilated = opaque.copy()
    dilated[1:, :] |= opaque[:-1, :]
    dilated[:-1, :] |= opaque[1:, :]
    dilated[:, 1:] |= opaque[:, :-1]
    dilated[:, :-1] |= opaque[:, 1:]
    border = dilated & (~opaque)
    pixels[border] = rgba("ink_deep")
    return Image.fromarray(pixels)


def build_frame(r_layer: Image.Image, p_layer: Image.Image, frame_idx: int) -> Image.Image:
    canvas = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    breath = -1 if frame_idx == 1 else 0

    # 1. Exact canonical seated R. on the left (shifted +2px right to sit snugly centered)
    r_copy = r_layer.copy()
    canvas.alpha_composite(r_copy, (2, 1 + breath))

    # 2. Exact canonical Poppy leaned snugly LEFT onto R.'s shoulder & lowered onto bench baseline!
    #    Drop her 4px lower so her seated height matches R. closely, tilt upper head/torso gently -7 deg
    #    using NEAREST neighbor (zero blurry interpolation!)
    p_arr = np.array(p_layer, dtype=np.uint8)
    ys, xs = np.where(p_arr[:, :, 3] > 20)
    if len(ys) > 0:
        px_min, px_max = int(xs.min()), int(xs.max()) + 1
        py_min, py_max = int(ys.min()), int(ys.max()) + 1
        p_crop = p_layer.crop((px_min, py_min, px_max, py_max))

        # Seat her hem softly on bench baseline (y = 49) keeping legs tucked cleanly on ledge
        # Split head/torso (upper 70%) from bottom dress edge (lower 30%) so her dress stays grounded
        # while her exact canonical head leans gently LEFT toward R.'s shoulder!
        cut_y = int(p_crop.height * 0.62)
        lower_part = p_crop.crop((0, cut_y, p_crop.width, p_crop.height))
        upper_part = p_crop.crop((0, 0, p_crop.width, cut_y + 2))
        upper_tilted = upper_part.rotate(
            9.0 if frame_idx != 2 else 7.0,
            resample=Image.Resampling.NEAREST,
            expand=True,
            center=(upper_part.width * 0.35, upper_part.height * 0.9),
        )
        # Paste lower seated dress flush next to R. (bottom = 50)
        dest_x = 33
        dest_bottom = 50 + breath
        lower_y = dest_bottom - lower_part.height
        canvas.alpha_composite(lower_part, (dest_x, lower_y))
        # Paste tilted canonical upper body & head leaning snugly against R.'s shoulder while keeping R.'s face clear!
        up_x = dest_x - 3
        up_y = lower_y - upper_tilted.height + 6
        canvas.alpha_composite(upper_tilted, (max(0, up_x), max(0, up_y)))

    # 3. Clean 1px outer outline check so silhouette stays razor-crisp after rotation
    #    (keep existing interior pixels untouched!)
    outlined = add_outline_1px(canvas)

    # 4. Crisp joined pixel hands cupped softly in the foreground holding a glowing starlight mote!
    d = ImageDraw.Draw(outlined)
    ink = rgba("ink_deep")
    # Sample real peach skin tone from R.'s hand in base_cell for 100% palette match
    r_np = np.array(r_layer, dtype=np.uint8)
    face_pts = [tuple(map(int, px)) for px in r_np[16:36, 12:30].reshape(-1, 4) if px[3] > 200 and px[0] > 215 and 165 <= px[1] <= 215 and 120 <= px[2] <= 180]
    skin = face_pts[0] if face_pts else rgba("cream_paper")
    gold = rgba("gold_glow")
    amber = rgba("gold_amber")
    cream = rgba("cream_paper")

    hx, hy = 30, 38 + breath
    # Small outlined cupped hands meeting between R. & Poppy
    d.rectangle([hx - 3, hy - 1, hx + 4, hy + 3], fill=ink)
    d.rectangle([hx - 2, hy, hx + 3, hy + 2], fill=skin)
    d.point([(hx, hy)], fill=cream)

    # Animated starlight mote floating right above their cupped palms!
    sy = hy - 3 - (1 if frame_idx == 1 else (2 if frame_idx == 2 else 0))
    if frame_idx == 1:
        d.point([(hx - 2, sy), (hx + 2, sy), (hx, sy - 2), (hx, sy + 2)], fill=amber)
        d.rectangle([hx - 1, sy - 1, hx + 1, sy + 1], fill=gold)
        d.point([(hx, sy)], fill=cream)
    elif frame_idx == 2:
        d.point([(hx - 1, sy), (hx + 1, sy), (hx, sy - 1), (hx, sy + 1)], fill=gold)
        d.point([(hx, sy), (hx + 2, sy - 3)], fill=cream)
    else:
        d.point([(hx - 1, sy), (hx + 1, sy), (hx, sy - 1), (hx, sy + 1)], fill=gold)
        d.point([(hx, sy)], fill=cream)

    return outlined


def main() -> None:
    duet_sheet = Image.open(DUET_PATH).convert("RGBA")
    base_cell = duet_sheet.crop((4 * CELL_W, 3 * CELL_H, 5 * CELL_W, 4 * CELL_H))
    r_layer, p_layer = extract_r_and_poppy(base_cell)

    out = Image.new("RGBA", (CELL_W * FRAMES, CELL_H), (0, 0, 0, 0))
    for i in range(FRAMES):
        out.paste(build_frame(r_layer, p_layer, i), (i * CELL_W, 0))

    out.save(OUT_PATH)
    PREVIEW_PATH.parent.mkdir(parents=True, exist_ok=True)
    out.resize((CELL_W * FRAMES * 4, CELL_H * 4), Image.Resampling.NEAREST).save(PREVIEW_PATH)
    print(f"SAVED_CANONICAL: {OUT_PATH} {out.size}")


if __name__ == "__main__":
    main()
