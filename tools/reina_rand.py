#!/usr/bin/env python3
"""Zet een dunne donkere rand om Reina (de Rubywarden), zodat ze net als de andere vijanden een getekende omtrek heeft.

Gekozen door de opdrachtgever (08-12-2026): 1 px, donkerbruin, iets zacht. Zonder rand liep haar huid zo over in de
achtergrond (arm, gezicht, voeten); de bandiet, de kooiman, Reinier en Jasusi hebben wel een lijn.

Gebruik (na een nieuwe bak, als allerlaatste stap, na tools/reina_kleur.py, zie notities/reina.md):
  python3 tools/reina_rand.py                   alle animaties in enemies/reina/, in place
  python3 tools/reina_rand.py uitmap [anim ...]  een andere map, of alleen deze animaties

Hoe: het silhouet (alpha > 100) groeit 1 px, zonder de losse vlekjes onder 25 px (anders worden die zwarte
stippen); die ring wordt donkerbruin (28, 18, 12) met een kleine vervaging op de
alpha, en het oude beeld komt erbovenop. Alleen de buitenkant krijgt een lijn, binnenlijnen niet.

Een keer: reina.json krijgt "rand": 1, en een map die al een rand heeft slaat het over (anders wordt de lijn dikker).
Een nieuwe bak schrijft een verse reina.json zonder dat veld.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KLEUR = (28, 18, 12)
DIK = 1
KLEIN = 25  # losse vlekjes (druppels, stof, restjes) kleiner dan dit krijgen geen rand


def rand(im):
    a = np.array(im)
    vol = a[..., 3] > 100
    lab, n = ndimage.label(vol)
    if n:
        maat = ndimage.sum(vol, lab, range(1, n + 1))
        vol = np.isin(lab, 1 + np.flatnonzero(maat >= KLEIN))
    groei = ndimage.binary_dilation(vol, iterations=DIK)
    lijn = np.zeros_like(a)
    lijn[groei] = (*KLEUR, 255)
    lijn = Image.fromarray(lijn)
    lijn.putalpha(lijn.split()[3].filter(ImageFilter.GaussianBlur(0.5)))
    lijn.alpha_composite(im)
    return lijn


def main():
    args = sys.argv[1:]
    mp = args[0] if args else os.path.join(ROOT, 'enemies', 'reina')
    pad = os.path.join(mp, 'reina.json')
    data = json.load(open(pad))
    if data.get('rand'):
        print('heeft al een rand, niets gedaan:', mp)
        return
    anims = args[1:] or list(data['anims'])
    n = 0
    for an in anims:
        d = os.path.join(mp, an)
        for f in sorted(os.listdir(d)):
            if f.endswith('.png'):
                p = os.path.join(d, f)
                rand(Image.open(p).convert('RGBA')).save(p, optimize=True)
                n += 1
    if not args[1:]:
        data['rand'] = DIK
        with open(pad, 'w') as fh:
            json.dump(data, fh, indent=1)
    print(n, 'beelden met rand in', mp)


if __name__ == '__main__':
    main()
