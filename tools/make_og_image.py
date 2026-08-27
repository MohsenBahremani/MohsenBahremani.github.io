#!/usr/bin/env python3
"""Regenerate og-image.png (1200x630 link preview card).

Run from the repo root:  python3 tools/make_og_image.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG = (12, 18, 25)
INK = (232, 238, 244)
MUTED = (154, 171, 188)
ACCENT = (61, 186, 154)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "og-image.png"

FONT_CANDIDATES = {
    "bold": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
    ],
    "regular": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ],
    "mono": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf",
    ],
}


def load(kind: str, size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES[kind]:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img)

for x in range(0, W, 48):
    draw.line([(x, 0), (x, H)], fill=(20, 28, 38), width=1)
for y in range(0, H, 48):
    draw.line([(0, y), (W, y)], fill=(20, 28, 38), width=1)

draw.rectangle([0, 0, 10, H], fill=ACCENT)

pad = 88
draw.text((pad, 132), "SECURE AI SYSTEMS", font=load("mono", 26), fill=ACCENT)
draw.text((pad, 190), "Mohsen Bahremani", font=load("bold", 82), fill=INK)
draw.text(
    (pad, 310),
    "Gateways, policies, audit trails, and detection\ncontent that make LLM traffic safer.",
    font=load("regular", 34),
    fill=MUTED,
    spacing=14,
)

chips = ["AIWall", "MedSecLab", "Detection engineering"]
x = pad
y = H - 130
chip_font = load("mono", 26)
for chip in chips:
    left, top, right, bottom = draw.textbbox((0, 0), chip, font=chip_font)
    w, h = right - left, bottom - top
    draw.rounded_rectangle([x, y, x + w + 40, y + h + 28], radius=6, outline=(45, 60, 76), width=2)
    draw.text((x + 20, y + 12), chip, font=chip_font, fill=MUTED)
    x += w + 40 + 18

img.save(OUT, "PNG", optimize=True)
print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
