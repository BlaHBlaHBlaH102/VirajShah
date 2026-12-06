"""Crops the figures used on the site out of the paper PDF and the HASS figure set.
usage: python -I scripts/extract-figures.py <paper.pdf> <hass figures png dir> <out dir>"""
import sys, os
import pymupdf
from PIL import Image
paper, hass, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
d = pymupdf.open(paper)
# (page index, name, rect in PDF points x0,y0,x1,y1)
crops = [
    (0, 'paper-fig1-growth',   (300, 186, 575, 413)),
    (2, 'paper-fig2-pipeline', (50, 56, 575, 246)),
    (5, 'paper-fig3-results',  (36, 42, 290, 390)),
    (5, 'paper-fig4-flex-rigid', (300, 42, 575, 314)),
    (6, 'paper-fig5-efficiency', (40, 24, 300, 284)),
]
for pg, name, r in crops:
    pix = d[pg].get_pixmap(dpi=260, clip=pymupdf.Rect(*r))
    pix.save(os.path.join(out, name + '.png'))
for f in ['hass_pipeline', 'hass_physical_layout', 'fw_vs_hass_detection', 'hass_internals', 'hass_update_pipeline', 'hass_gauntlet_detection', 'hass_performance']:
    im = Image.open(os.path.join(hass, f + '.png')).convert('RGB')
    im.thumbnail((1800, 1800))
    im.save(os.path.join(out, f + '.png'), optimize=True)
