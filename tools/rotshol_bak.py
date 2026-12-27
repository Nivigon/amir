#!/usr/bin/env python3
"""Bakt de twee holen in de rots van groot Kofara (Stad 26), waar later de dieren uit komen.

    grotmond.webp   het gat in de grote rotswand (cliff), 2,2 Amir breed
    rotshol.webp    het losse rotshol: de rotsboog uit Grok met een donker gat erin, 3,1 Amir breed

Bronnen: design/rotswand_boog.jpg (de boog, op wit), design/savanne/grot/achterwand.jpg (de binnenkant) en
design/cliff.png (het steen van de rand). Alles op 324 px per Amir, de onderkant is de looplijn.

    python3 tools/rotshol_bak.py        daarna: python3 tools/gen-offline-manifest.py

Vereist Pillow en numpy.
"""
import os
import random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'design')
A = 324                                              # px per Amir
W, H = 660, 600                                      # het gat, op 300 px per Amir getekend
TOP = [(40, 600), (62, 480), (50, 390), (95, 300), (118, 205), (190, 140), (235, 80), (330, 48), (410, 62),
       (478, 120), (540, 165), (566, 260), (612, 350), (600, 450), (628, 600)]


def ruw(punten, stap, seed):
    """De rechte stukken van de omtrek worden grillig, zoals gebroken steen."""
    r, uit = random.Random(seed), []
    for (x0, y0), (x1, y1) in zip(punten, punten[1:]):
        n = 5
        for i in range(n):
            t = i / n
            s = 0 if i == 0 else stap
            uit.append((x0 + (x1 - x0) * t + r.uniform(-s, s), min(H, y0 + (y1 - y0) * t + r.uniform(-s, s))))
    return uit + [punten[-1]]


def vorm(punten, zacht=0.0):
    m = Image.new('L', (W * 2, H * 2), 0)
    ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in punten], fill=255)
    m = m.resize((W, H), Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(zacht)) if zacht else m


def gat():
    mond = ruw(TOP, 5, 7)
    im = Image.open(os.path.join(D, 'savanne/grot/achterwand.jpg')).convert('RGB').resize((1065, 600)).crop((200, 0, 200 + W, H))
    n = np.asarray(im).astype(float)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.clip(np.hypot((xx - 300) / 300, (yy - 400) / 360), 0, 1)
    donker = Image.fromarray((n * (0.12 + 0.75 * d ** 2)[..., None]).astype('uint8')).convert('RGBA')
    binnen = vorm(mond)
    uit = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    # een zachte schaduw op de wand rondom, zodat het gat erin ligt en er niet op geplakt is
    uit.paste(Image.new('RGBA', (W, H), (44, 36, 32, 255)), (0, 0), vorm(mond, 9).point(lambda v: int(v * 0.8)))
    uit.paste(donker, (0, 0), binnen)
    # de dikte van de rots: het steen van de klif, rechts en boven in het gat
    steen = Image.open(os.path.join(D, 'cliff.png')).convert('RGBA').crop((500, 300, 500 + W, 300 + H))
    steen = Image.alpha_composite(Image.new('RGBA', steen.size, (90, 80, 72, 255)), steen)
    schuin = np.clip(1.05 - (yy / H) * 0.45, 0, 1)
    steen = Image.fromarray(np.dstack([np.asarray(steen)[..., i] * f * schuin for i, f in enumerate((.66, .63, .61))] + [np.full((H, W), 255)]).astype('uint8'))
    dieper = vorm([(x - 30 + (i % 4) * 5, y + 12 if y < H else H) for i, (x, y) in enumerate(mond)], 0.8)
    dik = ImageChops.subtract(binnen, dieper)
    uit.paste(steen, (0, 0), dik)
    # een donkere lijn langs de rand, zoals de lijnen in de rots
    lijn = ImageChops.subtract(binnen, binnen.filter(ImageFilter.MinFilter(5)))
    uit.paste(Image.new('RGBA', (W, H), (48, 40, 36, 255)), (0, 0), lijn)
    # onderaan niet uitgelopen: daar ligt de straat
    return uit


def bewaar(im, naam):
    p = os.path.join(D, 'rotsdecor', naam)
    im.save(p, quality=92, method=6, exact=False)
    print(naam, im.size, os.path.getsize(p) // 1024, 'KB')


def main():
    g = gat()
    b = round(2.2 * A)
    bewaar(g.resize((b, round(b * H / W)), Image.LANCZOS), 'grotmond.webp')

    boog = Image.open(os.path.join(D, 'rotswand_boog.jpg')).convert('RGB')
    wit = np.asarray(boog).astype(int).min(axis=2)
    al = Image.fromarray((np.clip((236 - wit) / 26, 0, 1) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    boog = boog.convert('RGBA')
    boog.putalpha(al)
    b = round(3.1 * A)
    boog = boog.resize((b, round(b * boog.height / boog.width)), Image.LANCZOS)
    grond = boog.height - round(0.11 * A)            # de losse steentjes onder de looplijn vallen weg
    gb = round(1.62 * A)
    klein = g.resize((gb, round(gb * H / W)), Image.LANCZOS)
    doek = Image.new('RGBA', (b, grond), (0, 0, 0, 0))
    doek.alpha_composite(klein, ((b - gb) // 2, grond - klein.height))
    doek.alpha_composite(boog.crop((0, 0, b, grond)))
    bewaar(doek, 'rotshol.webp')


if __name__ == '__main__':
    main()
