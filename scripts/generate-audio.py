"""Generate the two silent-by-default UI sounds (short WAV, mono 22.05 kHz).

Run: python scripts/generate-audio.py
"""

import math
import struct
import wave
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "public" / "audio"
OUT.mkdir(parents=True, exist_ok=True)
RATE = 22050


def write(name, samples):
    peak = max(float(np.max(np.abs(samples))), 0.0001)
    data = np.clip(samples / peak * 0.85, -1, 1)
    pcm = b"".join(struct.pack("<h", int(value * 32767)) for value in data)
    with wave.open(str(OUT / name), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(RATE)
        handle.writeframes(pcm)
    print(f"{name}: {(OUT / name).stat().st_size // 1024} KB")


# Soft whoosh: filtered noise with a slow swell and tail ----------------------
length = int(RATE * 0.72)
t = np.arange(length) / RATE
noise = np.random.default_rng(4).normal(size=length).astype(np.float32)
kernel = np.ones(24, dtype=np.float32) / 24
smoothed = np.convolve(noise, kernel, mode="same")
envelope = np.sin(np.pi * np.clip(t / 0.72, 0, 1)) ** 2.2
sweep = 0.6 + 0.4 * np.sin(2 * np.pi * (0.6 * t + t * t))
write("whoosh.wav", smoothed * envelope * sweep * 0.9)

# Tick: short sine chirp plus a transient --------------------------------------
length = int(RATE * 0.09)
t = np.arange(length) / RATE
chirp = np.sin(2 * np.pi * (1050 - 380 * t / 0.09) * t)
tick = chirp * np.exp(-t * 46) + np.random.default_rng(7).normal(size=length) * np.exp(-t * 110) * 0.25
write("click.wav", tick * 0.8)
