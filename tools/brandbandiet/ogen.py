#!/usr/bin/env python3
"""Amirs oogwit is in een paar beelden roze uit de clip gekomen (de magenta achtergrond schijnt erin door). In de langere blik zie je dat. Maakt dat oogwit weer
wit, in de gebakken vellen (amir_N.webp, ook licht/). Na bak.py draaien.   python3 tools/brandbandiet/ogen.py"""
import glob, os, sys
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../karakters/amir/vuur/brandbandiet/')
for p in sorted(glob.glob(D + 'amir_*.webp') + glob.glob(D + 'licht/amir_*.webp')):
    im = np.array(Image.open(p).convert('RGBA')); a = im.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (np.minimum(r, b) - g > 12) & (a[..., 3] > 200) & (r + g + b > 330)
    if m.sum() < 20: continue
    v = np.maximum(r, b)[m]; im[m] = np.stack([v, v, v, a[..., 3][m]], -1).clip(0, 255).astype(np.uint8)
    Image.fromarray(im).save(p, quality=90, method=6, alpha_quality=100, exact=False); print(os.path.relpath(p, D), int(m.sum()), 'punten', os.path.getsize(p) // 1024, 'kB')
