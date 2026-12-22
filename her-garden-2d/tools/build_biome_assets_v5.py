"""
Generates v5 biome parallax silhouettes, gilded vanity mirror sprite, and organic ground strata.
Outputs strictly to her-garden-2d/assets/world/ (zero edits to assets/phase0/):
  - bg_orchard.png       (480x140, rolling amber cider hills, barn, windmill, maple crowns)
  - bg_bamboo.png        (480x140, misty jade layered bamboo forest + stone bridge arches)
  - bg_lotus.png         (480x140, rainy violet dusk mountains + pavilion silhouette)
  - bg_winter.png        (480x140, snowy indigo pine ridges + distant torii + frost peaks)
  - wardrobe_mirror.png  (32x40, ornate gilded vanity mirror w/ tiny flowers & ribbon hook)
  - ground_strata.png    (64x48, organic earthy soil/slate strata w/ pebbles & roots)
"""

from __future__ import annotations

import json
import math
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


def seamless_ridge(d: ImageDraw.ImageDraw, base_y: int, amp: float, freq: float, phase: float, col: Tuple[int, int, int, int], w: int = 480, h: int = 140) -> None:
    pts = [(0, h)]
    for x in range(0, w + 4, 4):
        y = int(base_y + math.sin((x / w) * 2 * math.pi * freq + phase) * amp + math.sin((x / w) * 2 * math.pi * (freq * 2) + phase * 1.7) * (amp * 0.35))
        pts.append((x, y))
    pts.append((w, h))
    d.polygon(pts, fill=col)


def build_bg_orchard() -> Image.Image:
    im = Image.new("RGBA", (480, 140), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Distant misty lavender-peach rolling hills.
    seamless_ridge(d, 74, 15, 2, 0.2, (164, 114, 126, 210))
    # Mid warm burnt-amber orchard hill ridge.
    seamless_ridge(d, 92, 12, 3, 1.4, (132, 82, 74, 240))
    # Autumn maple tree clusters along mid ridge.
    for mx in (34, 62, 148, 174, 260, 294, 388, 418):
        my = int(88 + math.sin((mx / 480) * 6 * math.pi + 1.4) * 10)
        d.ellipse([mx - 14, my - 18, mx + 14, my + 2], fill=(176, 78, 52, 255))
        d.ellipse([mx - 10, my - 21, mx + 8, my - 5], fill=(224, 134, 58, 255))
        d.point((mx - 4, my - 16), fill=rgba("gold_glow"))
    # Cozy distant Cider Barn & Silo silhouette!
    d.rectangle([104, 68, 136, 98], fill=(118, 54, 52, 255))
    d.polygon([(98, 70), (120, 54), (142, 70)], fill=(92, 42, 46, 255))
    d.rectangle([136, 56, 146, 98], fill=(144, 92, 72, 255))
    d.pieslice([135, 50, 147, 62], 180, 360, fill=(104, 62, 54, 255))
    d.rectangle([114, 78, 126, 90], fill=rgba("gold_glow"))
    d.line([114, 78, 126, 90], fill=rgba("wood_dark"))
    d.line([126, 78, 114, 90], fill=rgba("wood_dark"))
    # Second barn/cottage silhouette on east half.
    d.rectangle([332, 74, 364, 102], fill=(112, 62, 60, 255))
    d.polygon([(326, 76), (348, 60), (370, 76)], fill=(86, 46, 50, 255))
    d.rectangle([344, 82, 352, 92], fill=rgba("gold_glow"))
    # Foremost rich golden-olive meadow band.
    seamless_ridge(d, 108, 7, 2, 0.9, (92, 74, 48, 255))
    seamless_ridge(d, 122, 5, 4, 0.1, (68, 58, 42, 255))
    return im


def build_bg_bamboo() -> Image.Image:
    im = Image.new("RGBA", (480, 140), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    seamless_ridge(d, 76, 18, 2, 0.7, (58, 92, 96, 200))
    # Far misty bamboo stalks.
    for bx in range(8, 480, 22):
        w = 3 if (bx // 22) % 3 == 0 else 2
        tilt = ((bx // 22) % 5) - 2
        d.line([(bx, 140), (bx + tilt * 3, 22 + (bx % 24))], fill=(46, 86, 84, 210), width=w)
        for ny in range(44, 134, 18):
            d.line([bx - 1 + tilt, ny, bx + 2 + tilt, ny], fill=(74, 124, 114, 215))
    seamless_ridge(d, 96, 10, 3, 2.1, (38, 74, 72, 240))
    # Nearer crisp dark-jade bamboo stalks with gentle leaf tufts!
    for bx in (18, 66, 94, 152, 188, 246, 292, 338, 392, 434):
        d.line([(bx, 140), (bx + (1 if bx % 4 == 0 else -1), 10)], fill=(30, 64, 62, 255), width=4)
        for ny in range(28, 132, 20):
            d.line([bx - 2, ny, bx + 2, ny], fill=(76, 132, 116, 255))
            if (bx + ny) % 40 == 0:
                d.polygon([(bx, ny), (bx + 12, ny - 4), (bx + 8, ny + 2)], fill=(54, 108, 92, 240))
                d.polygon([(bx, ny), (bx - 10, ny - 5), (bx - 6, ny + 1)], fill=(44, 92, 82, 240))
    # Subtle arched stone bridge silhouette in mist.
    d.pieslice([204, 86, 260, 132], 180, 360, fill=(42, 68, 74, 235))
    d.pieslice([216, 98, 248, 134], 180, 360, fill=(58, 92, 96, 200))
    seamless_ridge(d, 118, 6, 3, 0.4, (28, 52, 56, 255))
    return im


def build_bg_lotus() -> Image.Image:
    im = Image.new("RGBA", (480, 140), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Soft misty violet mountain peaks.
    seamless_ridge(d, 68, 22, 2, 0.3, (88, 76, 118, 205))
    seamless_ridge(d, 86, 14, 3, 1.8, (64, 62, 98, 235))
    # Graceful distant lakeside pavilion silhouettes (twice for wrap richness).
    for px in (128, 364):
        d.rectangle([px - 18, 86, px + 18, 106], fill=(50, 44, 78, 255))
        d.polygon([(px - 26, 86), (px, 68), (px + 26, 86)], fill=(42, 34, 68, 255))
        d.polygon([(px - 18, 72), (px, 58), (px + 18, 72)], fill=(42, 34, 68, 255))
        d.rectangle([px - 6, 92, px + 6, 102], fill=(238, 198, 128, 225))
    # Gentle misty lotus-silhouette shoreline.
    seamless_ridge(d, 108, 8, 2, 0.9, (46, 56, 84, 245))
    for lx in range(18, 470, 36):
        d.ellipse([lx - 10, 114, lx + 10, 120], fill=(42, 74, 82, 235))
        if (lx // 36) % 2 == 0:
            d.polygon([(lx - 4, 114), (lx, 108), (lx + 4, 114)], fill=rgba("sakura_mid", 220))
    seamless_ridge(d, 122, 4, 3, 0.1, (36, 48, 74, 255))
    return im


def build_bg_winter() -> Image.Image:
    im = Image.new("RGBA", (480, 140), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Tall crisp snowy mountain peaks!
    peaks = [(0, 140), (42, 48), (94, 88), (156, 36), (218, 84), (274, 44), (326, 86), (390, 32), (446, 80), (480, 140)]
    d.polygon(peaks, fill=(62, 68, 114, 235))
    # Crisp moonlit snow caps clinging to top facets.
    for px, py in ((42, 48), (156, 36), (274, 44), (390, 32)):
        d.polygon([(px, py), (px - 22, py + 24), (px - 8, py + 18), (px + 4, py + 26), (px + 18, py + 22)], fill=(214, 228, 248, 220))
    seamless_ridge(d, 90, 11, 2, 0.6, (44, 52, 92, 245))
    # Frosty layered evergreen pines along mid ridge.
    for tx in range(12, 476, 26):
        ty = int(86 + math.sin((tx / 480) * 4 * math.pi + 0.6) * 9)
        h = 22 + (tx % 3) * 5
        d.polygon([(tx, ty - h), (tx - 9, ty + 2), (tx + 9, ty + 2)], fill=(30, 40, 74, 255))
        d.polygon([(tx, ty - h), (tx - 5, ty - h + 9), (tx + 5, ty - h + 9)], fill=(198, 218, 242, 215))
    # Tiny glowing distant shrine torii gate on ridge.
    d.rectangle([232, 76, 236, 98], fill=rgba("poppy_red", 230))
    d.rectangle([252, 76, 256, 98], fill=rgba("poppy_red", 230))
    d.rectangle([226, 72, 262, 77], fill=rgba("poppy_red", 240))
    d.rectangle([224, 70, 264, 73], fill=(226, 238, 255, 230))
    seamless_ridge(d, 112, 6, 3, 1.5, (32, 38, 68, 255))
    seamless_ridge(d, 122, 4, 2, 0.3, (22, 26, 52, 255))
    return im


def build_wardrobe_mirror() -> Image.Image:
    """32x40 ornate gilded vanity mirror w/ tiny flowers & ribbon hook."""
    im = Image.new("RGBA", (32, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Carved wooden pedestal legs.
    d.line([9, 30, 6, 38], fill=rgba("wood_dark"), width=3)
    d.line([23, 30, 26, 38], fill=rgba("wood_dark"), width=3)
    d.line([8, 34, 24, 34], fill=rgba("wood_mid"), width=2)
    # Ornate gold oval frame.
    d.ellipse([6, 4, 25, 32], fill=rgba("gold_amber"))
    d.ellipse([8, 6, 23, 30], fill=rgba("gold_glow"))
    # Shimmering glass interior + diagonal sparkle reflection!
    d.ellipse([9, 8, 22, 28], fill=rgba("water_mid"))
    d.ellipse([10, 9, 21, 27], fill=rgba("water_bright"))
    d.line([11, 22, 19, 10], fill=rgba("water_foam"), width=2)
    d.line([15, 25, 21, 16], fill=rgba("cloud_lit"), width=1)
    # Cute poppy & sakura corsage tucked onto top frame!
    d.ellipse([5, 6, 10, 11], fill=rgba("poppy_red"))
    d.point((7, 8), fill=rgba("gold_glow"))
    d.ellipse([21, 7, 26, 12], fill=rgba("sakura_lit"))
    d.point((23, 9), fill=rgba("cloud_lit"))
    # Top brass crown bow.
    d.rectangle([14, 1, 17, 4], fill=rgba("gold_glow"))
    return add_outline(im, "ink_deep")


def build_ground_strata() -> Image.Image:
    """64x48 organic layered soil/slate/roots texture replacing repetitive square bricks."""
    im = Image.new("RGBA", (64, 48), (62, 40, 36, 255))
    d = ImageDraw.Draw(im)
    # Organic wavy horizontal earth strata bands (zero grid lines!).
    for y_band, amp, ph, col in (
        (0, 2.0, 0.2, (74, 48, 40, 255)),
        (10, 2.5, 1.4, (60, 38, 34, 255)),
        (22, 2.0, 2.3, (48, 31, 30, 255)),
        (34, 2.5, 0.8, (36, 24, 28, 255)),
    ):
        pts = [(0, 48)]
        for x in range(0, 68, 4):
            y = int(y_band + math.sin((x / 64) * 2 * math.pi + ph) * amp)
            pts.append((x, y))
        pts.append((64, 48))
        d.polygon(pts, fill=col)
    # Rounded organic river pebbles & warm soil flecks.
    for px, py, rx, ry, col in (
        (10, 8, 4, 2, (98, 72, 62, 255)),
        (38, 12, 5, 3, (88, 66, 60, 255)),
        (54, 6, 3, 2, (112, 84, 72, 255)),
        (22, 24, 4, 3, (78, 58, 56, 255)),
        (46, 28, 5, 2, (70, 52, 54, 255)),
        (12, 38, 4, 2, (62, 48, 52, 255)),
        (32, 40, 3, 2, (56, 44, 50, 255)),
    ):
        d.ellipse([px - rx, py - ry, px + rx, py + ry], fill=col)
        d.point((px - 1, py - 1), fill=(138, 108, 92, 220))
    # Subtle hanging dark root tendrils near top lip.
    for rx, rl in ((6, 12), (24, 16), (44, 10), (58, 14)):
        d.line([(rx, 0), (rx + 1, rl // 2), (rx - 1, rl)], fill=(44, 28, 24, 255), width=1)
    return im


def main() -> None:
    assets = {
        "bg_orchard.png": build_bg_orchard(),
        "bg_bamboo.png": build_bg_bamboo(),
        "bg_lotus.png": build_bg_lotus(),
        "bg_winter.png": build_bg_winter(),
        "wardrobe_mirror.png": build_wardrobe_mirror(),
        "ground_strata.png": build_ground_strata(),
    }
    for name, img in assets.items():
        p = OUT_DIR / name
        img.save(p)
        print(f"Wrote {p} ({img.size[0]}x{img.size[1]})")

    if len(sys.argv) > 1:
        sheet = Image.new("RGBA", (960, 360), (26, 20, 40, 255))
        sheet.alpha_composite(assets["bg_orchard.png"], (0, 0))
        sheet.alpha_composite(assets["bg_bamboo.png"], (480, 0))
        sheet.alpha_composite(assets["bg_lotus.png"], (0, 150))
        sheet.alpha_composite(assets["bg_winter.png"], (480, 150))
        sheet.alpha_composite(assets["wardrobe_mirror.png"].resize((64, 80), Image.NEAREST), (20, 280))
        sheet.alpha_composite(assets["ground_strata.png"].resize((128, 96), Image.NEAREST), (110, 270))
        sheet.save(sys.argv[1])
        print(f"Wrote preview {sys.argv[1]}")


if __name__ == "__main__":
    main()
