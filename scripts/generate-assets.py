"""Generate the Stage 1 PWA icons and Open Graph card. Run: python scripts/generate-assets.py"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
(PUBLIC / "icons").mkdir(parents=True, exist_ok=True)

INK = (6, 6, 8, 255)
PAPER = (243, 241, 236, 255)
CHAMPAGNE = (198, 168, 124, 255)


def font(path: str, size: int):
    candidates = [path, "C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


SERIF_ITALIC = font("C:/Windows/Fonts/georgiai.ttf", 1)
SANS = font("C:/Windows/Fonts/arial.ttf", 1)


def tracked(draw, xy, text, fnt, spacing, fill):
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=fnt, fill=fill)
        x += draw.textlength(char, font=fnt) + spacing


def glow(size):
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse(
        [size * 0.12, size * 0.12, size * 0.88, size * 0.88],
        fill=(198, 168, 124, 26),
    )
    return layer.filter(ImageFilter.GaussianBlur(size * 0.09))


def make_icon(size, name):
    img = Image.new("RGBA", (size, size), INK)
    img.alpha_composite(glow(size))
    d = ImageDraw.Draw(img)
    inset = size * 0.13
    d.ellipse([inset, inset, size - inset, size - inset], outline=CHAMPAGNE, width=max(2, size // 220))
    f = ImageFont.truetype("C:/Windows/Fonts/georgiai.ttf", int(size * 0.58)) if Path("C:/Windows/Fonts/georgiai.ttf").exists() else font("", int(size * 0.58))
    box = d.textbbox((0, 0), "N", font=f)
    d.text(
        ((size - (box[2] - box[0])) / 2 - box[0], size * 0.52 - box[3] * 0.5 - box[1] * 0.5),
        "N",
        font=f,
        fill=PAPER,
    )
    r = max(2, size // 100)
    cx, cy = size / 2, size * 0.81
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=CHAMPAGNE)
    img.save(PUBLIC / "icons" / name)


make_icon(192, "icon-192.png")
make_icon(512, "icon-512.png")
make_icon(180, "apple-touch-icon.png")

# Open Graph card -----------------------------------------------------------
W, H = 1200, 630
og = Image.new("RGB", (W, H), (6, 6, 8))
halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
hd = ImageDraw.Draw(halo)
hd.ellipse([W * 0.52, -H * 0.45, W * 1.25, H * 1.25], fill=(198, 168, 124, 40))
og.paste(Image.alpha_composite(og.convert("RGBA"), halo.filter(ImageFilter.GaussianBlur(90))).convert("RGB"))

d = ImageDraw.Draw(og)
tracked(d, (86, 76), "NOEMA", font("C:/Windows/Fonts/arial.ttf", 24), 8, PAPER)
d.text((86, 108), "ONE  /  2026", font=font("C:/Windows/Fonts/arial.ttf", 15), fill=CHAMPAGNE)

headline = font("C:/Windows/Fonts/georgiai.ttf", 104) if Path("C:/Windows/Fonts/georgiai.ttf").exists() else font("", 104)
d.text((80, 208), "Every detail", font=headline, fill=PAPER)
d.text((170, 320), "is a decision.", font=headline, fill=PAPER)

d.line([(86, 520), (1114, 520)], fill=(255, 255, 255, 40), width=1)
d.text((86, 548), "A FLAGSHIP CONSIDERED DOWN TO THE MILLIMETRE", font=font("C:/Windows/Fonts/arial.ttf", 15), fill=(243, 241, 236, 120))

og.save(PUBLIC / "og.png", optimize=True)
print("Generated icons and og.png")
