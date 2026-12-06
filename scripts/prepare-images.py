"""Resizes the photos used on the site. usage: python -I scripts/prepare-images.py <Downloads dir> <out dir>"""
import sys, os
from PIL import Image, ImageOps
dl, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
jobs = {
 'trek-1.jpg': '20240627_085414_20241127194462344120.JPG',
 'trek-2.jpg': '20240703_203927_202411271944382871690.JPG',
 'trek-3.jpg': '20240709_070734_2024112719459782583.JPG',
 'trek-4.jpg': '20240630_144351_202411271944143860848.JPG',
 'trek-5.jpg': '20240706_095646_202411271944423995583.JPG',
}
for o, s in jobs.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(dl, s))).convert('RGB')
    im.thumbnail((1600, 1600)); im.save(os.path.join(out, o), quality=82, optimize=True, progressive=True)
for o, s in {'hass-badge.png': 'HASS.png', 'spark-jr.png': '2026 Spark Jr winner seal.png'}.items():
    im = Image.open(os.path.join(dl, s)); im.thumbnail((900, 900)); im.save(os.path.join(out, o), optimize=True)
