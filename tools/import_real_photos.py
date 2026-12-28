"""One-command real-photo importer for Her Garden 2D.

Takes up to 4 real photos and pixel-dithers them (Floyd-Steinberg onto the
game's official palette.json colors) at crisp 16-bit Polaroid resolution so
they slot directly into the 4 Polaroid shrines and the downloadable keepsake.

Usage:
  python tools/import_real_photos.py photo1.jpg photo2.jpg photo3.jpg photo4.jpg
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import List

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PALETTE_PATH = ROOT / "data" / "palette.json"
OUT_DIR = ROOT / "assets" / "photos"
POLAROID_SIZE = (96, 72)


def load_palette_image() -> Image.Image:
    # Step 1: Build a PIL indexed palette image from data/palette.json colors.
    raw = json.loads(PALETTE_PATH.read_text(encoding="utf-8"))
    flat_rgb: List[int] = []
    for hex_color in raw.get("colors", {}).values():
        cleaned = str(hex_color).lstrip("#")
        if len(cleaned) != 6:
            continue
        flat_rgb.extend([int(cleaned[0:2], 16), int(cleaned[2:4], 16), int(cleaned[4:6], 16)])
    while len(flat_rgb) < 256 * 3:
        flat_rgb.extend([flat_rgb[0], flat_rgb[1], flat_rgb[2]])
    pal_img = Image.new("P", (1, 1))
    pal_img.putpalette(flat_rgb[: 256 * 3])
    return pal_img


def dither_to_polaroid(src_path: Path, dst_path: Path, pal_img: Image.Image) -> None:
    # Step 2: Center-crop to 4:3, downscale with Lanczos, then Floyd-Steinberg quantize.
    img = Image.open(src_path).convert("RGB")
    fitted = ImageOps.fit(img, POLAROID_SIZE, method=Image.Resampling.LANCZOS)
    quantized = fitted.quantize(palette=pal_img, dither=Image.Dither.FLOYDSTEINBERG)
    quantized.convert("RGB").save(dst_path, format="PNG")


def main() -> int:
    paths = [Path(arg) for arg in sys.argv[1:5]]
    if not paths:
        print("Pass 1 to 4 photo paths: python tools/import_real_photos.py p1.jpg p2.jpg p3.jpg p4.jpg")
        return 1
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    pal_img = load_palette_image()
    for index, src in enumerate(paths, start=1):
        if not src.exists():
            print(f"SKIP missing: {src}")
            continue
        dst = OUT_DIR / f"photo_0{index}.png"
        dither_to_polaroid(src, dst, pal_img)
        print(f"IMPORTED {src.name} -> {dst.relative_to(ROOT)} ({POLAROID_SIZE[0]}x{POLAROID_SIZE[1]})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
