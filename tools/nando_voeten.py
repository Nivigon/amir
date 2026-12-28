#!/usr/bin/env python3
"""N'dondo: zet zijn laagste voet op de grond in de beelden waarin hij staat (28-12-2026). In de Grok-clips schuift hij tijdens een
slag een stukje naar achteren, en dan zweefden allebei zijn voeten tot 0,09 Amir boven de looplijn. Past alleen dy aan in
enemies/nando/nando.json (per animatie, per beeld). Nog een keer draaien verandert niets.
python3 tools/nando_voeten.py [--kijk]     --kijk: alleen melden"""
import json, sys, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'enemies', 'nando')
P = os.path.join(R, 'nando.json')
VOET = 2.5          # de rustige stand: zo ver boven de looplijn, in eenheden van nando.json (0,012 Amir)
SPELING = 1.5       # minder dan dit laten we staan
# de beelden waarin hij op de grond staat (van, tot en met); de sprongen, de salto en de ren blijven zoals ze zijn
STAAT = {'haal1': [(0, 99)], 'haal2': [(0, 99)], 'haal2x': [(0, 99)], 'haal4': [(0, 99)], 'worpg': [(0, 99)],
         'springw': [(4, 9), (22, 99)], 'spring': [(4, 9), (22, 99)], 'salto': [(16, 99)], 'dood1': [(0, 18)], 'dood2': [(0, 20)]}
tekst = open(P, encoding='utf-8').read(); d = json.loads(tekst)
laag = {}
def onder(k):       # de onderste dekkende rij van een beeld, als deel van zijn hoogte
    if k not in laag:
        a = np.array(Image.open(os.path.join(R, 'beeld', k + '.webp')).convert('RGBA'))[:, :, 3] > 128
        laag[k] = np.where(a.any(1))[0][-1] / a.shape[0]
    return laag[k]
n = 0
for naam, stukken in STAAT.items():
    for i, f in enumerate(d['anims'][naam]):
        if not any(a <= i <= b for a, b in stukken): continue
        b = d['beeld'][f[0]]
        hoog = d['ground'] - f[3] - (b[1] + onder(f[0]) * b[3]) / d['schaal']
        if hoog - VOET > SPELING:
            print(naam, i, f[0], 'zakt', round(hoog - VOET, 1)); f[3] = round(f[3] + hoog - VOET, 1); n += 1
if n and '--kijk' not in sys.argv:
    strak = '\n' not in tekst.strip() and ', ' not in tekst[:400]
    open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':') if strak else None))
print(n, 'beelden')
