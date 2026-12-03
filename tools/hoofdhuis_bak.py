#!/usr/bin/env python3
"""Het huis van het dorpshoofd (The Raid): de dubbele schuurdeur om de ronde hoek, vijf standen.

Draai vanuit de root van de repo:  python3 tools/hoofdhuis_bak.py

Invoer (design/savanne/hoofdhuis/):
  bron/huis_knip.png      het huis zonder deur (Grok 78de5382), uitgeknipt van wit
  deur/deur_<stand>.png   de dubbele deur recht van voren, heel en vier schadestanden
                          (Grok 7c1003a4 en de edits ervan, het binnenwerk al donker gevuld)
Uitvoer:
  hoofdhuis_<stand>.png   heel, schade1, schade2, schade3, kapot: alle vijf hetzelfde kader
  hoofdhuis_zonder_deur.png  het huis met de schaduw naar de rechterkant, zonder deur

De truc (zie README.md): een rond huis heeft geen hoek, de naad van de dubbele deur maakt er een.
De linkerdeur staat vlak naar ons toe, de rechterdeur is om de bocht gedraaid (verkort en
donkerder), en het licht loopt over de hele deur af. Links een smalle donkere dag (de dikke muur).
"""
import os
import numpy as np
from PIL import Image

MAP = 'design/savanne/hoofdhuis'
AMIR = 259                     # px per Amir
HUIS_H = 2 * 673               # twee keer zo hoog als hut_rond (2,6 Amir): 5,2 Amir
DEUR_H = 570                   # de deur met boog: 2,2 Amir
KNIK = 260 / 510               # de middennaad van de deur (deur_heel.png is 510 breed)
VERKORT = 0.36                 # breedte van de gedraaide rechterdeur
VERLOOP = (0.88, 0.80, 0.66)   # licht: linkerdeur 1,0 -> 0,88, rechterdeur 0,80 -> 0,66
DAG = 12                       # breedte van de donkere dag links in het deurgat
DAG_KLEUR = (52, 34, 22)
RAND_IN = 6                    # de deur houdt zoveel px binnen de rand van het huis
STANDEN = ['heel', 'schade1', 'schade2', 'schade3', 'kapot']
STUK = (1280, 760, 1580, 1346)  # het vak van de deurstukken in het kader (links, boven, rechts, onder)


def huis_laden():
    H = Image.open(f'{MAP}/bron/huis_knip.png').convert('RGBA')
    s = HUIS_H / H.height
    H = np.array(H.resize((round(H.width * s), HUIS_H), Image.LANCZOS)).astype(float)
    h, w = H.shape[:2]
    for y in range(h):          # schaduw naar de ronde rechterkant, zoals bij de wal
        xs = np.where(H[y, :, 3] > 128)[0]
        if len(xs) == 0:
            continue
        r = xs.max(); x = np.arange(w)
        f = np.clip((x - (r - 255)) / 255, 0, 1) ** 1.5 * 0.22
        H[y, :, :3] *= (1 - f)[:, None]
    return H


def facet(D):
    h, W = D.shape[:2]; k = int(W * KNIK)
    a, b, c = VERLOOP
    L = D[:, :k].copy()
    nw = max(1, round((W - k) * VERKORT))
    R = np.array(Image.fromarray(D[:, k:].astype(np.uint8)).resize((nw, h), Image.LANCZOS)).astype(float)
    L[..., :3] *= np.linspace(1.0, a, k)[None, :, None]
    R[..., :3] *= np.linspace(b, c, nw)[None, :, None]
    L[:, -2:, :3] *= 0.65                       # de kier op de naad
    deur = np.concatenate([L, R], 1)
    out = np.zeros((h, deur.shape[1] + DAG, 4)); out[:, DAG:] = deur
    kl = np.array(DAG_KLEUR, float)
    for y in range(h):                          # de dag volgt de linkerrand van de deur, ook in de boog
        xs = np.where(deur[y, :, 3] > 128)[0]
        if len(xs):
            x0 = xs.min()
            out[y, x0:x0 + DAG, :3] = kl * np.linspace(0.8, 1.15, DAG)[:, None]
            out[y, x0:x0 + DAG, 3] = 180
    return out


def plaats(H, Dw):
    h, w = H.shape[:2]; dh, dw = Dw.shape[:2]
    a = H[..., 3] > 128; oy = h - dh; can = H.copy(); xs0 = []
    # de onderste rijen van het kader zijn de afgeronde voet van het huis en de stenen voet van de
    # graanschuur: daar geldt de rand van de rij erboven
    laag = h - 30
    rand_laag = np.where(a[laag])[0].max()
    for yy in range(dh):                        # per rij de rand van het huis volgen
        Y = oy + yy; xs = np.where(a[min(Y, laag)])[0]
        if len(xs) == 0:
            continue
        o = (xs.max() if Y < laag else rand_laag) - dw - RAND_IN; xs0.append(o)
        reg = can[Y, o:o + dw]; A = Dw[yy, :, 3:4] / 255
        reg[:, :3] = reg[:, :3] * (1 - A) + Dw[yy, :, :3] * A
    return can, oy, min(xs0), max(xs0) + dw


def main():
    H = huis_laden()
    Image.fromarray(np.clip(H, 0, 255).astype(np.uint8)).save(f'{MAP}/hoofdhuis_zonder_deur.png')
    for st in STANDEN:
        D = Image.open(f'{MAP}/deur/deur_{st}.png').convert('RGBA')
        D = np.array(D.resize((round(D.width * DEUR_H / D.height), DEUR_H), Image.LANCZOS)).astype(float)
        can, oy, x0, x1 = plaats(H, facet(D))
        plaat = Image.fromarray(np.clip(can, 0, 255).astype(np.uint8))
        plaat.save(f'{MAP}/hoofdhuis_{st}.png')
        # het deurstuk: alleen het vak waar de standen verschillen, om over hoofdhuis_heel.png te leggen
        plaat.crop(STUK).save(f'{MAP}/deurstuk_{st}.png')
        if st == 'heel':
            print(f'kader {can.shape[1]} x {can.shape[0]}, grondlijn y {can.shape[0] - 1}')
            print(f'deur (met dag): x {x0} tot {x1}, boogtop y {oy}, {DEUR_H / AMIR:.2f} Amir hoog')
    print('klaar:', ', '.join(f'hoofdhuis_{s}.png' for s in STANDEN))


if __name__ == '__main__':
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    main()
