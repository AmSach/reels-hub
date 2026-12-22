"""
Builds 6-frame opening/closing red lacquer umbrella sprite sheet for Poppy's Garden.
Output: her-garden-2d/assets/world/umbrella_sheet.png (288x40, 6 cells of 48x40)
Frames:
  0: closed furled cone
  1: unlocking ribs (25% open)
  2: mid unfurl (55% open)
  3: wide flare (85% open)
  4: spring overshoot bounce (108% wide + tiny flick)
  5: settled full dome (matches red_umbrella.png silhouette)
Also writes 4x contact sheet to scratch for visual inspection.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, Tuple

import numpy as np
from PIL import Image, ImageDraw

PROJECT_ROOT = Path("E:/creative-code-reels/her-garden-2d")
PALETTE_PATH = PROJECT_ROOT / "data" / "palette.json"
OUT_DIR = PROJECT_ROOT / "assets" / "world"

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


def draw_umbrella_frame(half_w: int, rim_y: int, top_y: int, overshoot: bool = False) -> Image.Image:
    """Draws one symmetrical scalloped lacquer umbrella frame on a 48x40 canvas."""
    im = Image.new("RGBA", (48, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = 24

    # Wooden central shaft + hooked handle.
    shaft_top = max(2, top_y + 1)
    d.line([cx, shaft_top, cx, 38], fill=rgba("wood_dark"), width=2)
    d.line([cx, 37, cx + 3, 38, cx + 4, 35], fill=rgba("wood_mid"))

    # Brass sliding runner rising along the shaft as canopy spreads wide!
    runner_y = min(29, max(rim_y - 2, int(29 - (half_w / 21.0) * 14)))
    d.rectangle([cx - 2, runner_y, cx + 1, runner_y + 2], fill=rgba("gold_amber"))

    # Internal visible bamboo ribs connecting runner to rim on opening frames.
    if 6 <= half_w <= 19:
        for side in (-1, 1):
            d.line([cx, runner_y + 1, cx + side * (half_w - 2), rim_y - 1], fill=rgba("soil_lit"), width=1)
            d.line([cx, runner_y + 1, cx + side * max(2, half_w // 2), rim_y - 1], fill=rgba("wood_mid"), width=1)

    if half_w <= 4:
        # Frame 0: tightly furled vertical cone with cream tie-band.
        d.polygon(
            [(cx, top_y), (cx - half_w, rim_y), (cx + half_w, rim_y)],
            fill=rgba("poppy_red"),
        )
        d.polygon(
            [(cx, top_y + 1), (cx - half_w + 1, rim_y - 1), (cx, rim_y - 1)],
            fill=rgba("poppy_coral"),
        )
        d.line([cx - half_w, rim_y - 5, cx + half_w, rim_y - 5], fill=rgba("cream_paper"), width=1)
        d.line([cx - half_w, rim_y, cx + half_w, rim_y], fill=rgba("cream_paper"), width=1)
    else:
        # Spreading curved dome canopy (matches red_umbrella.png at full width!).
        left = cx - half_w
        right = cx + half_w
        bottom = rim_y + max(2, (rim_y - top_y))
        d.pieslice([left, top_y, right, bottom], 180, 360, fill=rgba("poppy_red"))
        # Warm upper-left coral & sakura specular highlight sweeping with curvature!
        hi_l = left + max(2, int(half_w * 0.18))
        hi_r = cx + max(2, int(half_w * 0.45))
        d.pieslice([hi_l, top_y + 2, hi_r, bottom - 2], 180, 360, fill=rgba("poppy_coral"))
        if half_w >= 11:
            sh_l = left + max(4, int(half_w * 0.42))
            sh_r = cx + max(1, int(half_w * 0.1))
            d.pieslice([sh_l, top_y + 3, sh_r, top_y + max(8, rim_y - top_y + 1)], 180, 360, fill=rgba("sakura_lit"))
        # Radial dark silk rib seams.
        seams = (0.0, -0.58, 0.58) if half_w >= 12 else (0.0,)
        for sf in seams:
            d.line([cx, top_y, cx + int(half_w * sf), rim_y], fill=rgba("ink_earth"))
        # Crisp cream lacquer hem band (slightly flared upward on overshoot bounce!).
        if overshoot:
            d.line([left, rim_y - 1, cx - 8, rim_y, cx + 8, rim_y, right, rim_y - 1], fill=rgba("cream_paper"))
            # Tiny spark/mist droplets flicked outward on full pop!
            d.point((left - 2, rim_y - 3), fill=rgba("water_foam"))
            d.point((right + 2, rim_y - 3), fill=rgba("water_foam"))
            d.point((cx - half_w + 3, top_y - 1), fill=rgba("cloud_lit"))
            d.point((cx + half_w - 3, top_y - 1), fill=rgba("cloud_lit"))
        else:
            d.line([left, rim_y, right, rim_y], fill=rgba("cream_paper"))

    # Gold finial cap at top apex.
    d.ellipse([cx - 2, max(0, top_y - 2), cx + 2, top_y + 2], fill=rgba("gold_glow"))
    return add_outline(im, "ink_deep")


def main() -> None:
    # (half_width, rim_y, top_y, overshoot)
    specs = [
        (3, 27, 10, False),   # 0: furled closed cone
        (8, 25, 8, False),    # 1: unlocking ribs 25%
        (13, 22, 6, False),   # 2: mid unfurl 55%
        (18, 19, 4, False),   # 3: wide flare 85%
        (22, 16, 4, True),    # 4: spring overshoot bounce 108%
        (21, 17, 3, False),   # 5: settled full dome (matches red_umbrella.png)
    ]
    sheet = Image.new("RGBA", (48 * len(specs), 40), (0, 0, 0, 0))
    for i, (hw, ry, ty, ov) in enumerate(specs):
        sheet.paste(draw_umbrella_frame(hw, ry, ty, ov), (i * 48, 0))
    out_path = OUT_DIR / "umbrella_sheet.png"
    sheet.save(out_path)
    print(f"Wrote {out_path} ({sheet.size[0]}x{sheet.size[1]})")

    # Optional 4x preview strip on twilight slate bg for human visual verification.
    if len(sys.argv) > 1:
        bg = Image.new("RGBA", (sheet.size[0], sheet.size[1]), (42, 46, 78, 255))
        bg.alpha_composite(sheet)
        preview = bg.resize((sheet.size[0] * 4, sheet.size[1] * 4), Image.NEAREST)
        preview.save(sys.argv[1])
        print(f"Wrote preview {sys.argv[1]}")


if __name__ == "__main__":
    main()
