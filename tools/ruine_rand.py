#!/usr/bin/env python3
"""Haalt de witte waas weg langs de rechte pilaar van de ruine met de V (gevel_ruine2.png).

Bij het naaien van de gevel (gevel_soorten.py) liep de pilaar aan de linkerkant over in het wit van de bron, en dat gaf
een lichte streep tegen de lucht. Hier krijgt hij een gebroken, iets donkere rand. Draai dit na gevel_soorten.py; een
tweede keer draaien verandert niets.

    python3 tools/ruine_rand.py
    daarna: gen-klein (alleen deze plaat), tint_bak.py, decor_webp.py en gen-offline-manifest.py
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'design/stad/gevel_ruine2.png')
L, R = 698, 732                                      # de strook waar hij overliep


def main():
    im = np.asarray(Image.open(P).convert('RGBA')).copy()
    r = np.random.default_rng(3)
    rand, n = 0, 0
    for y in range(im.shape[0]):
        if y % 6 == 0:                               # een brokkelige rand, in stapjes van 6 px
            rand = int(r.integers(0, 6))
        rij = im[y, L:R, 3]
        if im[y, L - 4, 3] > 40 or not ((rij > 0) & (rij < 215)).sum() > 8:
            continue                                 # links staat muur of een balk, of er is geen waas
        x = R + rand
        im[y, L:x] = 0
        im[y, x:x + 3, :3] = (im[y, x:x + 3, :3] * 0.55).astype('uint8')
        im[y, x, 3] = im[y, x, 3] // 2
        n += 1
    if n:
        Image.fromarray(im).save(P, optimize=True)
    print('rijen bijgewerkt:', n)


if __name__ == '__main__':
    main()
