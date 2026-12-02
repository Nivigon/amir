#!/usr/bin/env python3
"""De spawnrots van The Raid: knippen uit de Grok-platen.

Bron (deze map, aan elkaar geplakt uit schermtegels op schaal 1 met plak_tegels.py):
- rots_60ec51b5.jpg: de rots met de drie spawnplekken (Grok 60ec51b5, een edit van de177b23).
- kei_b298f815.jpg: de losse ronde kei (Grok b298f815).
- gruis_34551e20.jpg: het gruis waar de kei lag, een hoopje brokken met stof (Grok 34551e20).
- gruis_plat_2bc214a2.jpg: een eerdere, platte versie (Grok 2bc214a2); afgekeurd, ingame leest hij als een zwevende schijf.

Uit (design/savanne/spawnrots/):
- spawnrots.png, kei.png: wit weg, warm gemaakt zoals de andere rotsen (rots_warm.py, met de dunnere buitenrand).
- kei_gruis.png: zachter gekeyd (afstand tot wit), zodat de losse steentjes en het stof blijven.
Alles op AMIR px per Amir-hoogte (259, de maat van de opdracht).
Draaien vanuit de root van de repo: python3 design/savanne/spawnrots/bron/spawnrots_knip.py
Daarna: python3 tools/gen-offline-manifest.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HIER = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HIER)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(D)))
src = open(os.path.join(ROOT, 'tools/rots_warm.py')).read().split('\nfor basis')[0]
rw = {'__file__': os.path.join(ROOT, 'tools/rots_warm.py')}; exec(src, rw)   # alleen warm(), zonder de lus

AMIR = 259            # px per Amir in de uitvoer
BRON_AMIR = 310       # px per Amir in de Grok-plaat van de rots: de bovenste richel komt dan op 1,7 Amir
KEI_HOOG = 1.40       # de kei in Amir: iets hoger dan de linkeropening
GRUIS_BREED = 1.0     # het gruis in Amir: dan is het hoopje zo'n 0,4 Amir hoog, met het stof erboven


def witweg(im, drempel=20, klein=300):
    a = np.array(im.convert('RGB')).astype(int); bgc = (255 - a).max(axis=2) <= drempel
    lab, n = ndimage.label(bgc); sz = ndimage.sum(bgc, lab, range(1, n + 1)); bg = np.zeros_like(bgc)
    for i, s in enumerate(sz):
        if s >= klein: bg |= lab == i + 1
    return ~bg


def knip_massief(naam, bron, schaal):
    im = Image.open(os.path.join(HIER, bron)).convert('RGB')
    fg = witweg(im); lab, n = ndimage.label(fg); sz = ndimage.sum(fg, lab, range(1, n + 1))
    groot = 1 + int(np.argmax(sz))                                   # alleen het grootste stuk, geen spikkels
    m = ndimage.binary_fill_holes(lab == groot)
    m = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    p = im.convert('RGBA'); p.putalpha(m); p = p.crop(m.getbbox())
    p = p.resize((round(p.width * schaal), round(p.height * schaal)), Image.LANCZOS)
    tmp = os.path.join(D, naam + '_tmp.png'); p.save(tmp)
    uit = os.path.join(D, naam + '.png')
    rw['warm'](tmp, uit, rand=True)
    # warm() maakt alles onder 22% licht effen bruin (de oude zwarte lijnen). In de openingen moet het donker juist
    # diepte houden: daar het origineel terug, alleen iets warmer getint.
    o = np.array(Image.open(tmp)).astype(float); w_ = np.array(Image.open(uit)).astype(float)
    Lo = o[..., :3].mean(2) / 255
    t = np.clip((0.34 - Lo) / 0.14, 0, 1)[..., None]
    w_[..., :3] = w_[..., :3] * (1 - t) + (o[..., :3] * np.array([1.10, 1.0, 0.86])) * t
    Image.fromarray(w_.clip(0, 255).astype('uint8')).save(uit)
    os.remove(tmp)


def knip_gruis(naam, bron, breed):
    im = Image.open(os.path.join(HIER, bron)).convert('RGB')
    a = np.array(im).astype(float)
    afst = (255 - a).max(axis=2)
    al = np.clip((afst - 30) / 40, 0, 1)                             # zacht: 30 nog weg, 70 vol
    p = np.dstack([a, al * 255]).astype('uint8'); p = Image.fromarray(p, 'RGBA')
    p = p.crop(Image.fromarray((al > 0.05).astype('uint8') * 255).getbbox())
    s = breed * AMIR / p.width
    p = p.resize((round(p.width * s), max(1, round(p.height * s))), Image.LANCZOS)
    tmp = os.path.join(D, naam + '_tmp.png'); p.save(tmp)
    rw['warm'](tmp, os.path.join(D, naam + '.png'), rand=False); os.remove(tmp)


knip_massief('spawnrots', 'rots_60ec51b5.jpg', AMIR / BRON_AMIR)
kei = Image.open(os.path.join(HIER, 'kei_b298f815.jpg')).convert('L')
kh = np.where((np.array(kei) < 225).any(axis=1))[0]; kh = kh.max() - kh.min()
knip_massief('kei', 'kei_b298f815.jpg', KEI_HOOG * AMIR / kh)
knip_gruis('kei_gruis', 'gruis_34551e20.jpg', GRUIS_BREED)
for f in ['spawnrots.png', 'kei.png', 'kei_gruis.png']:
    print(f, Image.open(os.path.join(D, f)).size)
