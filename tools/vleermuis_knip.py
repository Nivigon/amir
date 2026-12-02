#!/usr/bin/env python3
"""Knipt de vleermuis van Ishmul uit de twee Grok-clips in design/stad/vleermuis/bron/ (zie "de vleermuizen" in notities/stad.md).

fladder.mp4: de vleermuis fladdert op de plek, van onderen gezien, kop naar links. Een slag is precies 24 frames (1 s).
draai.mp4:   hij draait in 2 s van je weg en fladdert daarna van achteren gezien op de plek, ook 24 frames per slag.

Uit de afstandsmatrix (op 116 px):
  fladder 55..78  de lus (naad 0,72 bij een gemiddelde stap van 6,3); 95 en 96 zijn spookframes, die zitten er niet in
  draai    0..47  de draai, frame 0 is het startbeeld (sluit aan na frame 69 van de fladderclip, = lusbeeld 14)
  draai   84..107 de ruglus (naad 0,33); na draai 47 gaat het verder op ruglusbeeld 12 (48 = 96 in fase)

Het magenta gaat eruit met een zachte key op de magenta-verhouding (zoals bij de hyena), met despill op de rand.
Alle frames delen een kader (de vereniging over de drie sets), zodat ze op elkaar passen; het midden van het lijfje
staat op hetzelfde punt (vleermuis.json: px, py). Daarna gen-offline-manifest.py.

    python3 tools/vleermuis_knip.py
"""
import os, json, subprocess, tempfile, glob
import numpy as np
from PIL import Image

HIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'design', 'stad', 'vleermuis')
SETS = [('fladder', 'fladder.mp4', range(55, 79)),
        ('draai', 'draai.mp4', range(0, 48)),
        ('rug', 'draai.mp4', range(84, 108))]
BREED = 160          # zo breed wordt het kader (px); de vleermuis staat in het spel op hooguit zo'n 90 px breed
HI, LO = 0.55, 0.22  # de key: boven HI is het achtergrond, onder LO de vleermuis, daartussen zacht


def frames(mp4):
    d = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, os.path.join(d, '%03d.png')], check=True)
    return sorted(glob.glob(os.path.join(d, '*.png')))     # paden: een frame pas laden als het nodig is


def laad(pad):
    return np.asarray(Image.open(pad).convert('RGB')).astype(np.float32)


def key(im):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mx = np.maximum(im.max(axis=2), 1)
    mag = np.clip((np.minimum(r, b) - g) / mx, 0, 1)          # hoe magenta: 1 bij #FF00FF, 0 bij grijs/bruin
    a = 1 - np.clip((mag - LO) / (HI - LO), 0, 1)
    uit = im.copy()
    grens = g + 0.12 * (mx - g)                                 # despill: rood en blauw niet ver boven groen
    rand = a < 0.999
    uit[..., 0] = np.where(rand, np.minimum(r, np.maximum(grens, g)), r)
    uit[..., 2] = np.where(rand, np.minimum(b, np.maximum(grens, g)), b)
    # Grok tekende de vleugelpunten olijfgroen als de vleugel plat van opzij staat; de vleermuis heeft nergens groen,
    # dus waar groen boven rood uitkomt wordt het zijn bruingrijs, even licht
    gr = uit[..., 1] > uit[..., 0]
    L = uit[..., 0] * 0.3 + uit[..., 1] * 0.59 + uit[..., 2] * 0.11
    for c, f in enumerate((1.06, 0.99, 0.9)):
        uit[..., c] = np.where(gr, L * f, uit[..., c])
    return np.dstack([uit, a * 255])


def main():
    bron = {}
    alle = {}
    for naam, mp4, rng in SETS:
        if mp4 not in bron:
            bron[mp4] = frames(os.path.join(HIER, 'bron', mp4))
        alle[naam] = [key(laad(bron[mp4][i])).astype(np.float32) for i in rng]
    # een kader voor alles
    m = np.zeros(alle['fladder'][0].shape[:2], bool)
    for l in alle.values():
        for f in l:
            m |= f[..., 3] > 20
    ys, xs = np.where(m)
    pad = 6
    x0, x1, y0, y1 = max(0, xs.min() - pad), xs.max() + pad + 1, max(0, ys.min() - pad), ys.max() + pad + 1
    k = BREED / (x1 - x0)
    W, H = BREED, round((y1 - y0) * k)
    # het lijfje: het midden van het startbeeld (draai 0) in het kader, in de clip het centrum van de massa
    f0 = alle['draai'][0][..., 3] > 128
    cy, cx = [v.mean() for v in np.where(f0)]
    meta = {'w': W, 'h': H, 'px': round((cx - x0) * k, 1), 'py': round((cy - y0) * k, 1),
            'span': round((np.ptp(np.where(f0.any(axis=0))[0]) * k), 1), 'fps': 24,
            'sets': {n: len(l) for n, l in alle.items()},
            'aansluit': {'fladderNaarDraai': 14, 'draaiNaarRug': 12}}
    for naam, l in alle.items():
        for i, f in enumerate(l):
            im = Image.fromarray(np.clip(f[y0:y1, x0:x1], 0, 255).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)
            im.save(os.path.join(HIER, '%s_%02d.png' % (naam, i)), optimize=True)
    with open(os.path.join(HIER, 'vleermuis.json'), 'w') as fh:
        json.dump(meta, fh, indent=1)
    print(json.dumps(meta))


if __name__ == '__main__':
    main()
