#!/usr/bin/env python3
"""Regenerate og-image.png (1200x630 link preview card).

Run from the repo root:  python3 tools/make_og_image.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
PAD = 72
BG = (12, 18, 25)
INK = (232, 238, 244)
MUTED = (169, 184, 199)
BAND = (15, 67, 56)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "og-image.png"
FONT = ROOT / "tools" / "fonts" / "Sora.ttf"


def sora(size: int, weight: int) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(FONT), size)
    font.set_variation_by_axes([weight])
    return font


img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img)

# Largest name that fits the width
size = 140
while draw.textlength("Mohsen Bahremani", font=sora(size, 700)) > W - 2 * PAD:
    size -= 1
draw.text((PAD, 84), "Mohsen Bahremani", font=sora(size, 700), fill=INK)

draw.multiline_text(
    (PAD, 250),
    "I build security gateways for AI systems that block\n"
    "leaked secrets and prompt injection.",
    font=sora(36, 400),
    fill=MUTED,
    spacing=16,
)

draw.rectangle([0, H - 150, W, H], fill=BAND)
draw.text((PAD, H - 75), "AIWall and MedSecLab", font=sora(40, 600), fill=INK, anchor="lm")

img.save(OUT, "PNG", optimize=True)
print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
