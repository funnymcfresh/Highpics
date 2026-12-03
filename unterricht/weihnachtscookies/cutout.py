"""Entfernt den weißen Hintergrund (vom Rand her zusammenhängend) und schneidet auf den Inhalt zu.
Aufruf: python3 cutout.py eingabe.png ausgabe.png"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
TH = int(sys.argv[3]) if len(sys.argv) > 3 else 236
im = Image.open(src).convert('RGBA')
a = np.asarray(im).astype(np.int16)
rgb = a[..., :3]
white = (rgb.min(axis=2) > TH) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 18)
white |= a[..., 3] < 10
lab, n = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
alpha = np.where(bg, 0, 255).astype(np.uint8)
# weiche Kante
am = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(1.2))
out = np.asarray(im).copy()
out[..., 3] = np.minimum(np.asarray(am), out[..., 3])
res = Image.fromarray(out)
bbox = res.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
res = res.crop(bbox)
res.save(dst)
print(dst, res.size)
