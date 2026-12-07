#!/usr/bin/env python3
"""De dolk van Jasusi van felgroen naar staal.

In de Grok-frames is de hele dolk (lemmet, pareerstang, greep) een vlak felgroen, een hulpkleur. Dit kleurt elk groen
pixel om op zijn helderheid: het grootste groene stuk (het lemmet met de stang) wordt staal, de kleinere stukken die
achter de hand uitsteken (greep en knop) donker leer. In de vermomde sets (en de onthulling voor hij zijn dolk trekt) is
de dolk weggehaald en is groen een restje in zijn hand: dat wordt huid. Half groene randpixels mengen naar verhouding mee, dus de
omlijning en de donkere rand van tools/jasusi_rand.py blijven staan. Een tweede keer doet niets meer (geen groen).

Gebruik:  python3 tools/jasusi_dolk.py            alle sets, groot en klein
          python3 tools/jasusi_dolk.py --sets a,b   alleen die sets (nieuw geknipte frames)
          python3 tools/jasusi_dolk.py --blad map  niets schrijven, een voor/na-blad in map
Daarna:   python3 tools/gen-offline-manifest.py
"""
import argparse, glob, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
MAPPEN = ['enemies/jasusi', 'klein/enemies/jasusi']
STAAL = ((58, 62, 70), (226, 230, 236))   # donker en licht staal, iets koel
LEER = ((38, 24, 16), (112, 74, 44))      # de greep: donker leer
HUID = ((72, 42, 24), (176, 116, 72))     # een groen restje van de weggehaalde dolk in zijn hand (vermomd): huid
GOED = ('groet', 'aanbied', 'loop', 'kijk')   # vermomd: geen dolk, groen is daar een restje
DOLK_VANAF = 40                           # in de onthulling heeft hij vanaf dit frame zijn dolk (JAS.dolkVanaf)
GROEN = 6                                 # zoveel g boven r en b telt als groen
AANDEEL = (0.10, 0.30)                    # groen als deel van g: daaronder niet, daarboven helemaal omgekleurd (ook donkere groene greep)


def stukken(m):
    """Samenhangende stukken van het masker (8-buren), het grootste eerst."""
    h, w = m.shape
    lab = np.zeros((h, w), int)
    uit, n = [], 0
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]:
            continue
        n += 1; lab[y0, x0] = n; st = [(y0, x0)]; px = []
        while st:
            y, x = st.pop(); px.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n; st.append((yy, xx))
        uit.append(px)
    return sorted(uit, key=len, reverse=True)


def kleur(im, rest=False):
    a = np.array(im.convert('RGBA')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    groen = g - np.maximum(r, b)
    m = (groen > GROEN) & (a[..., 3] > 0)
    if m.sum() < 15:                               # een losse olijfkleurige pixel in de vermomde sets: geen dolk
        return im, 0
    leer = np.zeros(m.shape, bool)
    st = stukken(m)
    for px in st[1:]:
        if len(px) < len(st[0]) * 0.5:
            for y, x in px:
                leer[y, x] = True
    t = np.clip((g - 30) / 140.0, 0, 1)[..., None]     # helderheid uit het groene kanaal
    staal = np.array(STAAL[0]) + (np.array(STAAL[1]) - np.array(STAAL[0])) * t
    lr = np.array(LEER[0]) + (np.array(LEER[1]) - np.array(LEER[0])) * t
    doel = np.where(leer[..., None], lr, staal)
    if rest:
        doel = np.array(HUID[0]) + (np.array(HUID[1]) - np.array(HUID[0])) * t
    deel = groen / np.maximum(g, 1)
    k = np.clip((deel - AANDEEL[0]) / (AANDEEL[1] - AANDEEL[0]), 0, 1)[..., None] * m[..., None]   # randpixels mengen naar verhouding
    a[..., :3] = a[..., :3] * (1 - k) + doel * k
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), int(m.sum())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--blad', default='')
    ap.add_argument('--sets', default='')        # alleen deze sets (komma's), voor nieuw geknipte frames
    arg = ap.parse_args()
    sets = set(filter(None, arg.sets.split(',')))
    if arg.blad:
        os.makedirs(arg.blad, exist_ok=True)
        for s, i in [('idle', 0), ('aanval', 100), ('aanval', 118), ('ren', 5), ('onthul', 50), ('dood', 20)]:
            im = Image.open(os.path.join(ROOT, f'enemies/jasusi/{s}/{s}_{i:03d}.png')).convert('RGBA')
            na, _ = kleur(im)
            bb = im.getbbox()
            v, w = im.crop(bb), na.crop(bb)
            blad = Image.new('RGBA', (v.width * 2 + 20, v.height), (200, 150, 95, 255))
            blad.alpha_composite(v, (0, 0)); blad.alpha_composite(w, (v.width + 20, 0))
            blad.save(os.path.join(arg.blad, f'dolk_{s}_{i}.png'))
        return
    tel = {}
    for m in MAPPEN:
        for d in sorted(glob.glob(os.path.join(ROOT, m, '*/'))):
            s = os.path.basename(d.rstrip('/'))
            if s == 'bron' or (sets and s not in sets):
                continue
            for f in sorted(glob.glob(os.path.join(d, '*.png'))):
                nr = int(os.path.basename(f).split('_')[-1].split('.')[0])
                na, n = kleur(Image.open(f), s in GOED or (s == 'onthul' and nr < DOLK_VANAF))
                if n:
                    na.save(f); tel[m + '/' + s] = tel.get(m + '/' + s, 0) + 1
    for k, n in sorted(tel.items()):
        print(f'{k:36s} {n} frames omgekleurd')


if __name__ == '__main__':
    main()
