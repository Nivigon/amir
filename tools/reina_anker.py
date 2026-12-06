#!/usr/bin/env python3
"""Reina (de Rubywarden): het anker per beeld, het midden van haar rok, in enemies/reina/reina.json.

`voetx` uit bak.py springt (in de idle tussen 321 en 446), want hij meet de onderste rijen, en die wisselen met de pose
(in de ren staat de voorste voet ver vooruit). Het midden van de rok, een strook van 95 tot 35 pixels boven de voetlijn,
ligt veel rustiger: in de idle schommelt het een paar pixels, en het verschil tussen het eerste en laatste beeld van een
animatie is de echte verplaatsing (de jab: 77 pixels naar voren). Het spel tekent elke animatie met haar eerste
`rok`-waarde op de plek van Reina, en schuift haar aan het eind op met het verschil (zie `reinaAnker` in de HTML).

Een beeld zonder rok in die strook (de dunk in de lucht) krijgt de waarde van het beeld ervoor.

    python3 tools/reina_anker.py          na elke nieuwe bak (bak.py) van Reina
"""
import json, os
import numpy as np
from PIL import Image

MAP = os.path.join(os.path.dirname(__file__), '..', 'enemies', 'reina')
PAD = os.path.join(MAP, 'reina.json')

d = json.load(open(PAD))
for naam, a in d['anims'].items():
    v = a['voet']
    rij, vorig = [], None
    for i in range(a['n']):
        al = np.array(Image.open(os.path.join(MAP, naam, f'{naam}_{i:03d}.png')))[:, :, 3] > 60
        xs = np.nonzero(al[max(0, v - 95):v - 35])[1]
        w = int(np.median(xs)) if len(xs) else vorig
        rij.append(w)
        vorig = w
    if rij and rij[0] is None:
        eerste = next(x for x in rij if x is not None)
        rij = [eerste if x is None else x for x in rij]
    a['rok'] = rij
    print(f'{naam:6s} {rij[0]:4d} -> {rij[-1]:4d}')
json.dump(d, open(PAD, 'w'), indent=1)
