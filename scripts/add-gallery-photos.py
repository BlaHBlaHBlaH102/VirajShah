"""Adds camera files to the photography gallery and makes the small copy each sphere tile and grid cell uses.

usage: python -I scripts/add-gallery-photos.py <public dir> [<edited dir> <camera dir> <id> ...]

Each IMG_<id>.JPG becomes public/photos/<tz|cali>-<id>.jpg, from the edit when there is one.
Every gallery photo then gets public/photos/s/<name>.jpg. Camera data and GPS are left out.
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageOps

photos = os.path.join(sys.argv[1], "photos")
small = os.path.join(photos, "s")


def add(n):
    edit, raw = (os.path.join(d, f"IMG_{n}.JPG") for d in sys.argv[2:4])
    im = ImageOps.exif_transpose(Image.open(edit if os.path.exists(edit) else raw)).convert("RGB")
    im.thumbnail((1700, 1700))
    name = ("tz-" if int(n) < 7000 else "cali-") + n + ".jpg"
    im.save(os.path.join(photos, name), quality=80, optimize=True, progressive=True)


def shrink(name):
    im = Image.open(os.path.join(photos, name))
    im.thumbnail((800, 800))
    im.save(os.path.join(small, name), quality=78, optimize=True, progressive=True)


if __name__ == "__main__":
    os.makedirs(small, exist_ok=True)
    with ProcessPoolExecutor() as pool:
        list(pool.map(add, sys.argv[4:]))
        list(pool.map(shrink, [f for f in os.listdir(photos) if f.endswith(".jpg")]))
