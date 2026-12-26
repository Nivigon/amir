#!/usr/bin/env python3
"""Bakt de flex van vuur-Amir (set `flex` in vuur.json) uit de beelden in karakters/amir/vuur/bron/flex/.

    python3 tools/vuuramir/flex.py        daarna zones.py flex en amulet.py

De bron staat al op spelmaat: elk beeld is het doek van het spel (440 breed, anker x 224, grond y 350), x<i>.webp het lijf en
x<i>_v.webp wat over de kalebas en de fakkel heen gaat (hand, polsband, vingers), met part_flex.json erbij: de tijd, de vuist,
de hoek van de fakkel, de kalebas en de mond per beeld. Anders dan bak.py verkleint dit dus niets.
Hoe de bron gemaakt is (Grok-clips, nummers): zie "De flex" in notities/vuurspuwer.md.
"""
import json, os, tempfile
import cv2
import bak

BRON = os.path.join(bak.UIT, 'bron/flex')
bak.K, bak.CW, bak.CH, bak.GROND, bak.MIDDEN = 1, 440, 372, 350, 224
with tempfile.TemporaryDirectory() as t:
    os.mkdir(t + '/f'); P = json.load(open(BRON + '/part_flex.json')); L = P['flex']
    for n in sorted(os.listdir(BRON)):
        if n.endswith('.webp'): cv2.imwrite(f'{t}/f/{n[:-5]}.png', cv2.imread(f'{BRON}/{n}', -1))
    json.dump(P, open(t + '/part_flex.json', 'w'))
    R = dict(anim='flex', b=[f['orig'] for f in L], t=[f['t'] for f in L], eind=round(L[-1]['t'] + 1 / 30, 4), raak=P['raak'])
    pad = bak.UIT + '/vuur.json'; J = json.load(open(pad)); J['sets']['flex'] = bak.bak('flex', R, bak.bronnen(t))
    json.dump(J, open(pad, 'w'), separators=(',', ':'), default=int)
