#!/usr/bin/env python3
"""N'dondo: zet zijn laagste voet op de grond in de beelden waarin hij staat (28-12-2026). In de Grok-clips schuift hij tijdens een
slag een stukje naar achteren, en dan zweefden allebei zijn voeten tot 0,09 Amir boven de looplijn. Past alleen dy aan in
enemies/nando/nando.json (per animatie, per beeld). Uitzondering (1-1-2027): staat alleen zijn verste voet nog op de grond, dan hoort die
op 0,07 Amir te blijven; op de looplijn gezet zakte zijn hele lijf in een beeld. Die beelden staan in BLIJFT. Nog een keer draaien verandert niets.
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
# hier houdt hij zijn eigen hoogte: {animatie: (eerste beeld, de dy van elk volgend beeld)}
DRAAI = [68, 68, 68, 68, 68, 68, 70, 72.5, 75, 77.5, 80, 82]      # b13 tot en met b27: hij staat op zijn verste voet, en glijdt in de draai rustig omlaag
BLIJFT = {'haal2': (1, DRAAI), 'haal2x': (1, DRAAI), 'springw': (4, [68] * 6), 'spring': (4, [68] * 6),
          'dood1': (2, [68.1, 68.1, 69.5, 70.5, 71.5]), 'dood2': (5, [68] * 8)}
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
        v, B = BLIJFT.get(naam, (0, []))
        if v <= i < v + len(B) or (naam == 'springw' and 22 <= i < 34):
            wil = DRAAI[i - 22] if naam == 'springw' and i >= 22 else B[i - v]
            if f[3] != wil: print(naam, i, f[0], 'wordt', wil); f[3] = wil; n += 1
            continue
        if not any(a <= i <= b for a, b in stukken): continue
        b = d['beeld'][f[0]]
        hoog = d['ground'] - f[3] - (b[1] + onder(f[0]) * b[3]) / d['schaal']
        if hoog - VOET > SPELING:
            print(naam, i, f[0], 'zakt', round(hoog - VOET, 1)); f[3] = round(f[3] + hoog - VOET, 1); n += 1
if n and '--kijk' not in sys.argv:
    strak = '\n' not in tekst.strip() and ', ' not in tekst[:400]
    open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':') if strak else None))
print(n, 'beelden')
