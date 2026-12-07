#!/usr/bin/env python3
"""De kaftan van Jasusi van fel mosterdgeel naar ongebleekt katoen (creme).

Het felle geel van de Grok-frames was het lichtste en felste vlak in beeld en liep weg tegen de warme savanne. De
opdrachtgever koos uit vier proeven (nu, gedempt oker, ongebleekt katoen, dof olijf) het katoen: een lichte koele creme
die tegen de oranje grond afsteekt en past bij een onschuldige dadelverkoper.

Het geel wordt herkend op tint en verzadiging, met een zachte overgang (geen harde rand). In de vechtsets is het geel
oranjer (32 tot 41 graden) dan in de vermomde sets en de onthulling (38 tot 45); daar ligt de drempel hoger, zodat de
mand en de sloffen (26 tot 38) blijven zoals ze zijn. De huid (22 tot 26) valt er altijd onder. Kleine gaatjes in het
geel (een donkere plooi, een oranje vlekje) gaan mee. De helderheid van het geel blijft de schaduw van de stof.
Draai het een keer, na tools/jasusi_dolk.py: een tweede keer pakt de half omgekleurde randpixels nog eens.

Gebruik:  python3 tools/jasusi_kaftan.py            alle sets, groot en klein
          python3 tools/jasusi_kaftan.py --sets a,b   alleen die sets (nieuw geknipte frames)
          python3 tools/jasusi_kaftan.py --blad map  niets schrijven, een voor/na-blad in map
Daarna:   python3 tools/gen-offline-manifest.py
"""
import argparse, glob, os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..')
MAPPEN = ['enemies/jasusi', 'klein/enemies/jasusi']
CREME = np.array([234, 214, 178])         # ongebleekt katoen, een tikje warm (anders oogt het grijs)
LICHT = 1.25                              # zo veel lichter dan de helderheid van het geel
GOED = ('groet', 'aanbied', 'loop', 'kijk', 'onthul')   # vermomd (met de mand): het geel is daar minder oranje
TINT = {'goed': (35.5, 38.0), 'vecht': (29.5, 32.0)}     # tint in graden: daaronder niets, daarboven helemaal
TINT_MAX = (52.0, 58.0)                   # aan de groene kant loopt het ook uit
VERZ = (0.28, 0.40)                       # verzadiging: daaronder niets, daarboven helemaal
HELDER = (0.18, 0.28)                     # heel donker (de omlijning) blijft
FEL = (26.0, 33.0, 0.66, 0.74)            # vechtsets: oranjer geel aan de manchet en de rand, verzadigder dan huid en sloffen (rond 0,6)
OLIJF = (60.0, 110.0, 0.30)               # de knop van de dolk bleef olijf (tools/jasusi_dolk.py zag hem niet als groen): leer
LEER = np.array([96, 64, 40])


def ramp(x, lo, hi):
    return np.clip((x - lo) / (hi - lo), 0, 1)


def hsv(a):
    r, g, b = a[..., 0] / 255., a[..., 1] / 255., a[..., 2] / 255.
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-6), mx


def vaag(m, r):
    return np.array(Image.fromarray(np.clip(m * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) / 255.0


def kleur(im, goed):
    a = np.array(im.convert('RGBA')).astype(float)
    h, s, v = hsv(a)
    lo, hi = TINT['goed' if goed else 'vecht']
    k = ramp(h, lo, hi) * (1 - ramp(h, *TINT_MAX)) * ramp(s, *VERZ) * ramp(v, *HELDER) * (a[..., 3] > 0)
    if not goed:
        fel = ((h > FEL[0]) & (h < FEL[1])) * ramp(s, FEL[2], FEL[3]) * ramp(v, *HELDER)
        k = np.maximum(k, fel * (a[..., 3] > 0))
    olijf = (h > OLIJF[0]) & (h < OLIJF[1]) & (s > OLIJF[2]) & (a[..., 3] > 0)
    if olijf.sum() >= 3:
        Lo = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255.
        a[..., :3] = np.where(olijf[..., None], np.clip(Lo * 1.2, 0, 1)[..., None] * LEER * 1.4, a[..., :3])
    if k.max() < 0.5:
        return im, 0
    if not goed:                                            # een oranje manchet (tint als huid, maar verzadigder): alleen naast de kaftan
        naast = vaag((k > 0.5) * 1.0, 3.0) > 0.12
        oranje = (h > 17) & (h < 33) & naast
        k = np.maximum(k, oranje * ramp(s, 0.69, 0.75) * ramp(v, *HELDER) * (a[..., 3] > 0))
    kb = vaag(k, 1.5)                                       # gaatjes dicht: rondom bijna alles geel, en zelf geen huid
    gat = (kb > 0.55) & (h > 27) & (h < 60) & (s > 0.15)
    k = np.maximum(k, gat * kb)
    L = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255.
    nieuw = np.clip(L * LICHT, 0, 1)[..., None] * CREME
    a[..., :3] = a[..., :3] * (1 - k[..., None]) + nieuw * k[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), int((k > 0.5).sum())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--blad', default='')
    ap.add_argument('--sets', default='')        # alleen deze sets (komma's), voor nieuw geknipte frames
    arg = ap.parse_args()
    sets = set(filter(None, arg.sets.split(',')))
    if arg.blad:
        os.makedirs(arg.blad, exist_ok=True)
        for s, i in [('idle', 0), ('aanval', 118), ('ren', 5), ('sluip', 20), ('dood', 60), ('onthul', 20), ('groet', 0), ('aanbied', 50)]:
            im = Image.open(os.path.join(ROOT, f'enemies/jasusi/{s}/{s}_{i:03d}.png')).convert('RGBA')
            na, _ = kleur(im, s in GOED)
            bb = im.getbbox(); v, w = im.crop(bb), na.crop(bb)
            blad = Image.new('RGBA', (v.width * 2 + 20, v.height), (200, 150, 95, 255))
            blad.alpha_composite(v, (0, 0)); blad.alpha_composite(w, (v.width + 20, 0))
            blad.save(os.path.join(arg.blad, f'kaftan_{s}_{i}.png'))
        return
    tel = {}
    for m in MAPPEN:
        for d in sorted(glob.glob(os.path.join(ROOT, m, '*/'))):
            s = os.path.basename(d.rstrip('/'))
            if s == 'bron' or (sets and s not in sets):
                continue
            for f in sorted(glob.glob(os.path.join(d, '*.png'))):
                na, n = kleur(Image.open(f), s in GOED)
                if n:
                    na.save(f); tel[m + '/' + s] = tel.get(m + '/' + s, 0) + 1
    for k, n in sorted(tel.items()):
        print(f'{k:36s} {n} frames omgekleurd')


if __name__ == '__main__':
    main()
