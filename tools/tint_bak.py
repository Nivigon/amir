#!/usr/bin/env python3
"""Bakt de witte versie van de stad vooraf (de tint van een level, TINT in de HTML).

Een level met `tint: 'wit'` (Ishmul, The Caravan, The Heist, Stad 17 tot en met 20) kleurde elke stadsplaat bij het
laden per pixel om (tintBak): een doek per plaat erbij, en dan nog een plaat uit een blob. Op een Chromebook met 4 GB
viel de stad daardoor soms helemaal weg (geen huizen, geen straat, de opstapjes van de karavaan in de lucht). Nu haalt
het spel de omgekleurde plaat van schijf (tintHaal) en kleurt het alleen nog zelf om als die er niet is.

Per plaat schrijft dit script naast het origineel een map tint_<soort>/ met dezelfde naam, voor de grote en de kleine
set (klein/...), alleen als het origineel bestaat:

    design/stad/gevel.png        ->  design/stad/tint_wit/gevel.png
    klein/design/stad/gevel.png  ->  klein/design/stad/tint_wit/gevel.png
    design/grondrand.png         ->  design/tint_wit_savanne/grondrand.png   (de mildere savanne-tint)
    design/stofwolk.png          ->  design/tint_wit_stof/stofwolk.png       (het stofwolkje)

De kleurmatrix is die van tintMatrix in de HTML (sepia, verzadiging, helderheid, zoals de CSS-filters); verander je
TINT, verander dan ook TINT hieronder en draai dit opnieuw. Daarna tools/decor_webp.py
(het spel laadt de webp naast deze png) en tools/gen-offline-manifest.py.

    python3 tools/tint_bak.py
"""

import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# zoals TINT in de HTML
TINT = {
    'wit': {'sepia': 0.08, 'verzadig': 0.4, 'helder': 1.25},
    'wit_savanne': {'sepia': 0.12, 'verzadig': 0.6, 'helder': 1.12},
    'wit_stof': {'sepia': 0.05, 'verzadig': 0.3, 'helder': 1.3},
}

# wat het spel in de levels met een tint omkleurt (gemeten: tintOrig na het laden van elk level met tint), plus de
# kruiken van de stoep (voetTint) en alle huistypes, zodat een ander huis in zo'n level ook vooraf gebakken is
STAD = [
    'design/boog/hek.png',
    'design/stad/balkon_voor.png', 'design/stad/balkon_zij.png', 'design/stad/binnen/vloer_hout.png',
    'design/stad/fontein.png', 'design/stad/galerij.png', 'design/stad/kruis_voor.png',
    'design/stad/leem_rand.png', 'design/stad/leem_tegel.png', 'design/stad/paleis.png', 'design/stad/plein.png',
    'design/stad/pleinwand.png', 'design/stad/poort_recht.png', 'design/stad/put.png',
    'design/stad/raam_dicht.png', 'design/stad/raam_doek.png', 'design/stad/raam_pot.png',
    'design/stad/raam_spitsboog.png', 'design/stad/raam_tralie.png', 'design/stad/straat.png',
    'design/stad/straat_onder.png', 'design/stad/takel_arm.png', 'design/stad/takel_mand.png', 'design/stad/trap.png',
    'design/stad/waterhof/castellum_a.png', 'design/stad/voetdecor.png',
]
STAD += sorted('design/stad/' + n for n in os.listdir(os.path.join(ROOT, 'design/stad'))
               if n.startswith('gevel') and n.endswith('.png'))
LIJST = [(p, 'wit') for p in STAD] + [('design/grondrand.png', 'wit_savanne'), ('design/stofwolk.png', 'wit_stof')]


def matrix(t):
    a, s, b = t['sepia'], t['verzadig'], t['helder']
    sep = np.array([[0.393 + 0.607 * (1 - a), 0.769 - 0.769 * (1 - a), 0.189 - 0.189 * (1 - a)],
                    [0.349 - 0.349 * (1 - a), 0.686 + 0.314 * (1 - a), 0.168 - 0.168 * (1 - a)],
                    [0.272 - 0.272 * (1 - a), 0.534 - 0.534 * (1 - a), 0.131 + 0.869 * (1 - a)]])
    sat = np.array([[0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
                    [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
                    [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s]])
    return b * (sat @ sep)


def tint_pad(rel, soort):
    d, n = os.path.split(rel)
    return os.path.join(d, 'tint_' + soort, n)


def bak(rel, soort):
    bron = os.path.join(ROOT, rel)
    if not os.path.exists(bron):
        return None
    im = Image.open(bron).convert('RGBA')
    p = np.asarray(im).astype(np.float64)
    rgb = p[..., :3] @ matrix(TINT[soort]).T
    uit = p.copy()
    uit[..., :3] = np.clip(np.rint(rgb), 0, 255)
    uit[p[..., 3] == 0] = 0                       # helemaal doorzichtig: leeg, zoals het doek dat ook doet
    doel = os.path.join(ROOT, tint_pad(rel, soort))
    os.makedirs(os.path.dirname(doel), exist_ok=True)
    Image.fromarray(uit.astype(np.uint8), 'RGBA').save(doel, optimize=True)
    return doel


def main():
    n = 0
    for rel, soort in LIJST:
        for r in (rel, 'klein/' + rel):
            d = bak(r, soort)
            if d:
                n += 1
                print('  ', os.path.relpath(d, ROOT))
    print(n, 'platen gebakken')


if __name__ == '__main__':
    main()
