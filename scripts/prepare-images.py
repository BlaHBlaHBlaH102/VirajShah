"""Prepares the photos used on the site.

usage: python -I scripts/prepare-images.py <Downloads dir> <team photo dir> <out dir>

  Downloads dir   holds VRS_Headshot_PRO.jpg (converted to a black-and-white portrait),
                  HASS.png and the Spark Jr seal
  team photo dir  holds photos downloaded from https://team9032.org:
                    team.jpg   Pembroke/IMG_5160-e.jpg   (Pembroke 2026 district winners)
                    robot-1.jpg Pembroke/Pembroke 2026 Robowhales Day 1-5.jpg
                    robot-2.jpg Pembroke/Pembroke 2026 Robowhales Day 1-8.jpg
                    robot-3.jpg Wake 2 Competition/.../2026 Robowhales Wake 2 Day 2-11.jpg
"""
import os
import sys

from PIL import Image, ImageEnhance, ImageOps

dl, team, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)

# Black-and-white portrait, head and shoulders, 4:5
im = ImageOps.exif_transpose(Image.open(os.path.join(dl, "VRS_Headshot_PRO.jpg"))).convert("RGB")
w, h = im.size
crop_h = int(h * 0.84)
crop_w = int(crop_h * 0.8)
left = max(0, (w - crop_w) // 2)
im = im.crop((left, 0, left + crop_w, crop_h))
g = ImageOps.grayscale(im)
g = ImageOps.autocontrast(g, cutoff=0.2)
g = ImageEnhance.Contrast(g).enhance(1.02)
g.thumbnail((1100, 1375))
g.save(os.path.join(out, "viraj-bw.jpg"), quality=86, optimize=True, progressive=True)

for name, src in [("team-pembroke.jpg", "team.jpg"), ("robot-1.jpg", "robot-1.jpg"),
                  ("robot-2.jpg", "robot-2.jpg"), ("robot-3.jpg", "robot-3.jpg")]:
    p = os.path.join(team, src)
    if os.path.exists(p):
        t = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        t.thumbnail((1700, 1700))
        t.save(os.path.join(out, name), quality=82, optimize=True, progressive=True)

for o, s in {"hass-badge.png": "HASS.png", "spark-jr.png": "2026 Spark Jr winner seal.png"}.items():
    t = Image.open(os.path.join(dl, s))
    t.thumbnail((900, 900))
    t.save(os.path.join(out, o), optimize=True)
