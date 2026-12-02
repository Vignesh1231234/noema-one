"""Generate abstract sample photographs (WebP) for the optics chapter.

Run: python scripts/generate-photos.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "photos"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 720, 900
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u = xx / W
v = yy / H


def gradient(top, bottom):
    t = v[..., None]
    return np.array(top, dtype=np.float32)[None, None, :] * (1 - t) + np.array(
        bottom, dtype=np.float32
    )[None, None, :] * t


def save(name, array):
    Image.fromarray(np.clip(array, 0, 255).astype(np.uint8)).save(
        OUT / name, "WEBP", quality=82, method=6
    )
    print(f"{name}: {(OUT / name).stat().st_size // 1024} KB")


# 01 — warm dunes ------------------------------------------------------------
sky = gradient((26, 30, 38), (196, 138, 88))
sun = np.exp(-(((u - 0.72) / 0.22) ** 2 + ((v - 0.28) / 0.18) ** 2) * 2.0)
sky += sun[..., None] * np.array([90, 58, 26], dtype=np.float32)
dune1 = np.clip(0.56 + 0.08 * np.sin(u * 5.0) + 0.03 * np.sin(u * 13.0), 0, 1)
dune2 = np.clip(0.70 + 0.09 * np.sin(u * 3.4 + 1.2), 0, 1)
mask1 = (v > dune1)[..., None]
mask2 = (v > dune2)[..., None]
sky = sky * (1 - mask1) + np.array([118, 72, 48], dtype=np.float32) * mask1
sky = sky * (1 - mask2) + np.array([64, 38, 30], dtype=np.float32) * mask2
save("dune.webp", sky)

# 02 — cold ocean ------------------------------------------------------------
sea = gradient((18, 38, 58), (7, 20, 34))
horizon = np.exp(-((v - 0.44) / 0.035) ** 2)
sea += horizon[..., None] * np.array([90, 130, 150], dtype=np.float32)
ripple = ((np.sin(v * 190.0 + np.sin(u * 8.0) * 2.0) * 0.5 + 0.5) * (v > 0.45))[..., None]
sea += ripple * np.array([8, 14, 20], dtype=np.float32)
sun = np.exp(-(((u - 0.3) / 0.1) ** 2 + ((v - 0.31) / 0.09) ** 2) * 2.0)
sea += sun[..., None] * np.array([110, 140, 150], dtype=np.float32)
save("ocean.webp", sea)

# 03 — night city (drawn with PIL for crisp silhouettes) ---------------------
city = Image.new("RGB", (W, H), (8, 12, 24))
draw = ImageDraw.Draw(city)
for y in range(H):
    t = y / H
    draw.line(
        [(0, y), (W, y)],
        fill=(int(12 + 26 * t), int(16 + 20 * t), int(34 + 34 * t)),
    )
rng = np.random.default_rng(7)
for index in range(46):
    bw = int(rng.integers(26, 92))
    bh = int(rng.integers(120, 430))
    x = int(rng.integers(-20, W))
    y = H - bh
    draw.rectangle([x, y, x + bw, H], fill=(6, 8, 16))
    for wy in range(y + 12, H - 8, 22):
        for wx in range(x + 6, x + bw - 6, 14):
            if rng.random() > 0.55:
                warm = rng.random() > 0.6
                draw.rectangle(
                    [wx, wy, wx + 4, wy + 7],
                    fill=(214, 168, 104) if warm else (120, 164, 208),
                )
city = city.filter(ImageFilter.GaussianBlur(0.4))
city.save(OUT / "city.webp", "WEBP", quality=82, method=6)
print(f"city.webp: {(OUT / 'city.webp').stat().st_size // 1024} KB")
