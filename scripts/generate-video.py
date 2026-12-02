"""Generate a seamless, silent, H.264 loop used as the halftone source texture.

Run: python scripts/generate-video.py
Requires numpy and ffmpeg-static (dev dependency).
"""

import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = ROOT / "node_modules" / "ffmpeg-static" / "ffmpeg.exe"
OUT = ROOT / "public" / "video" / "halftone.mp4"

W, H = 512, 1080
FPS, SECONDS = 24, 4
FRAMES = FPS * SECONDS

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u = xx / W
v = yy / H

# Dot matrix mask: one dot per 16px cell.
cell_x = (xx % 16 - 8) / 8
cell_y = (yy % 16 - 8) / 8
dot_dist = np.sqrt(cell_x**2 + cell_y**2)

# Static vignette + scanlines.
vignette = 1.0 - 0.55 * ((u - 0.5) ** 2 + (v - 0.5) ** 2) * 2.0
scan = 0.94 + 0.06 * np.sin(yy * np.pi)


def frame(t: float) -> np.ndarray:
    phase = 2 * np.pi * t

    gx = 0.36 + 0.13 * np.sin(phase)
    gy = 0.24 + 0.07 * np.cos(phase)
    warm = np.exp(-(((u - gx) / 0.42) ** 2 + ((v - gy) / 0.34) ** 2) * 1.5)
    warm = np.clip(warm, 0, 1) ** 1.4

    cx = 0.68 + 0.1 * np.cos(phase)
    cy = 0.72 + 0.08 * np.sin(phase)
    cool = np.exp(-(((u - cx) / 0.38) ** 2 + ((v - cy) / 0.3) ** 2) * 1.6)
    cool = np.clip(cool, 0, 1) ** 1.4

    band = np.exp(-((v - (0.5 + 0.45 * np.sin(phase))) / 0.09) ** 2)

    wave = 0.5 + 0.5 * np.sin(u * 22.0 + v * 9.0 - 3 * phase)
    dots = np.clip(1.0 - dot_dist, 0, 1) ** 2 * (0.35 + 0.65 * wave)

    base = np.zeros((H, W, 3), dtype=np.float32)
    base += np.array([4, 4, 6], dtype=np.float32)
    base += warm[..., None] * np.array([104, 82, 52], dtype=np.float32)
    base += cool[..., None] * np.array([30, 48, 72], dtype=np.float32)
    base += band[..., None] * np.array([26, 24, 22], dtype=np.float32)
    base += dots[..., None] * np.array([28, 26, 24], dtype=np.float32)

    image = base * vignette[..., None] * scan[..., None]
    return np.clip(image, 0, 255).astype(np.uint8)


command = [
    str(FFMPEG),
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24",
    "-s",
    f"{W}x{H}",
    "-r",
    str(FPS),
    "-i",
    "-",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "26",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    str(OUT),
]

OUT.parent.mkdir(parents=True, exist_ok=True)
process = subprocess.Popen(command, stdin=subprocess.PIPE)
try:
    for index in range(FRAMES):
        process.stdin.write(frame(index / FRAMES).tobytes())
finally:
    process.stdin.close()

if process.wait() != 0:
    raise SystemExit("ffmpeg failed")

print(f"Generated {OUT} ({OUT.stat().st_size // 1024} KB)")
