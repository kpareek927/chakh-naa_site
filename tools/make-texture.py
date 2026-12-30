"""Cut the bhujia texture from the label art, for letters that are made of bhujia.

    python3 tools/make-texture.py

Reads  art/label-art/moustache-man.png: the Peri Peri label's painting, whose moustache is drawn as woven bhujia.
Writes public/textures/bhujia.webp: a tile that repeats without a seam, cut from the thick of that moustache.

Nothing is drawn here. Every pixel of the tile comes from the painting. The patch is made to repeat by fading
each edge into the far side, and three rows of it, slid sideways by different amounts, are stacked so that the
repeat does not show as stripes.
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "art/label-art/moustache-man.png"
OUT = ROOT / "public/textures/bhujia.webp"

# The thick of the right arm of the moustache: nothing but bhujia inside this box.
LEFT, TOP, WIDTH, HEIGHT = 2360, 1150, 680, 140
FADE_X, FADE_Y = 80, 40
SLIDES = (0, 217, 431)


def main() -> None:
    art = np.asarray(Image.open(SOURCE).convert("RGB")).astype(np.float32)
    patch = art[TOP : TOP + HEIGHT, LEFT : LEFT + WIDTH]

    # make it repeat sideways: the first FADE_X columns fade from the columns just past the far edge
    width = WIDTH - FADE_X
    strip = patch[:, :width].copy()
    ramp = np.linspace(0.0, 1.0, FADE_X, dtype=np.float32)[None, :, None]
    strip[:, :FADE_X] = patch[:, width:] * (1 - ramp) + patch[:, :FADE_X] * ramp

    # stack three rows of it, each slid sideways, each fading into the next, and the last into the first
    rows = [np.roll(strip, slide, axis=1) for slide in SLIDES]
    step = HEIGHT - FADE_Y
    tile = np.zeros((step * len(rows), width, 3), dtype=np.float32)
    down = np.linspace(0.0, 1.0, FADE_Y, dtype=np.float32)[:, None, None]
    for i, row in enumerate(rows):
        before = rows[i - 1]
        top = i * step
        tile[top : top + FADE_Y] = before[step:] * (1 - down) + row[:FADE_Y] * down
        tile[top + FADE_Y : top + step] = row[FADE_Y:step]

    OUT.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(tile.clip(0, 255).astype(np.uint8)).save(OUT, "WEBP", quality=86, method=6)
    print(f"texture: {OUT.relative_to(ROOT)} {tile.shape[1]}x{tile.shape[0]}")


if __name__ == "__main__":
    main()
