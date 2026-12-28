#!/usr/bin/env python3
"""De beelden op het nieuwe laadscherm van The Back Streets (wijkLaadKaart in index.html), uit de sprites van het spel.

    python3 tools/wijk_laad.py      schrijft design/wijk/sta_1.webp en sta_3.webp: de rusthouding als strook, een frame
                                    naast het andere. De stilstaande beelden: tools/wijk_kaarten.py

Draai daarna python3 tools/gen-offline-manifest.py."""
import os
from PIL import Image, ImageChops
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def o(p): return Image.open(os.path.join(R, p)).convert('RGBA')
def avond(im, kl=(214, 184, 160)):          # het warme, wat donkerder licht van het schilderij erachter
    r = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, kl)); r.putalpha(im.getchannel('A')); return r
def strook(uit, map_, n=15, vak=(64, 158, 272, 560)):
    b, h = vak[2] - vak[0], vak[3] - vak[1]; s = Image.new('RGBA', (b * n, h))
    for i in range(n): s.alpha_composite(avond(o('enemies/%s/idle/idle_%02d.png' % (map_, i)).crop(vak)), (i * b, 0))
    s.save(os.path.join(R, uit), quality=92); print(uit, s.size, b)
strook('design/wijk/sta_1.webp', 'bandiet'); strook('design/wijk/sta_3.webp', 'bandiet_as')
