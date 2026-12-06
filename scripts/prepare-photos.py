"""Prepares the photography gallery, the research poster plate and the Elite Build Labs ad.

usage: python -I scripts/prepare-photos.py <Downloads dir> <public dir> [<Tanzania photo dir>]

  <Downloads>/california2026/best pics/edited/IMG_xxxx.JPG   -> public/photos/cali-xxxx.jpg
  <Downloads>/BUILD.png                                      -> public/img/ebl-ad.jpg
  <Downloads>/viraj_eda_poster_final.pdf (page 1)            -> public/figures/eda-poster.jpg
"""
import os
import sys

import pymupdf
from PIL import Image, ImageOps

dl, pub = sys.argv[1:3]
tz = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(os.path.join(pub, "photos"), exist_ok=True)

PICKS = ["7866", "7914", "8797", "8070", "8148", "8157", "8266", "8402", "8475", "8553", "8346", "8650", "8756", "8036"]
src = os.path.join(dl, "california2026", "best pics", "edited")
sizes = {}
for n in PICKS:
    im = ImageOps.exif_transpose(Image.open(os.path.join(src, f"IMG_{n}.JPG"))).convert("RGB")
    im.thumbnail((1700, 1700))
    im.save(os.path.join(pub, "photos", f"cali-{n}.jpg"), quality=80, optimize=True, progressive=True)
    sizes[n] = im.size
print(sizes)

# Tanzania, July 2025 (Canon EOS Rebel T4i): the photos sent to the UNC print shop
if tz:
    for f in sorted(os.listdir(tz)):
        if f.lower().endswith(".jpg") and f.startswith("IMG_"):
            im = ImageOps.exif_transpose(Image.open(os.path.join(tz, f))).convert("RGB")
            im.thumbnail((1700, 1700))
            im.save(os.path.join(pub, "photos", "tz-" + f[4:8] + ".jpg"), quality=80, optimize=True, progressive=True)

ad = Image.open(os.path.join(dl, "BUILD.png")).convert("RGB")
ad.thumbnail((900, 1200))
ad.save(os.path.join(pub, "img", "ebl-ad.jpg"), quality=84, optimize=True)

d = pymupdf.open(os.path.join(dl, "viraj_eda_poster_final.pdf"))
pix = d[0].get_pixmap(dpi=60)
print("poster", d[0].rect, pix.width, pix.height)
scale = 2400 / max(d[0].rect.width, d[0].rect.height)
pix = d[0].get_pixmap(matrix=pymupdf.Matrix(scale, scale))
pix.save(os.path.join(pub, "figures", "eda-poster.png"))
Image.open(os.path.join(pub, "figures", "eda-poster.png")).convert("RGB").save(
    os.path.join(pub, "figures", "eda-poster.jpg"), quality=82, optimize=True)
os.remove(os.path.join(pub, "figures", "eda-poster.png"))
