#!/usr/bin/env python3
"""Waar Rosa's poten staan op de schouder van Amir met de speer (Ring of Ravens): design/raaf/schouder_speer.json.

De plek is de rand van zijn schouder vlak achter de top van zijn schuine leren band: in de zonekaart (karakters/amir/mkuki_spel/*_zones.png) de
groene zone. Per map en beeld [x, y] als deel van de breedte en hoogte van het canvas, net als karakters/amir/borst.json. Een beeld dat er
niet in staat (aanvallen, rollen, werpen, liggen): dan vliegt ze los mee. Zie notities/ring-of-ravens.md
In het rennen zit de band soms achter zijn arm, en in de flex onder een doek. Daar komt de plek van zijn hoofd (vul), anders springt ze omhoog.
"""
import json, os, re, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage

BASIS = 'karakters/amir/mkuki_spel/'
UIT = 'design/raaf/schouder_speer.json'
# hier zit ze; in een aanval, een rol of een worp vliegt ze los boven hem mee (anders fladdert ze elk beeld op en neer)
MAAT = {'bukken': 0.45, 'sluipen': 0.45, 'jump': 0.45}   # spelmaat per pixel van die beelden, anders 1
DX = 9                                                   # in spelmaat: van de band naar het midden van de schouder
ZIT = {'idle', 'idle/idle_sp', 'idle/flex', 'beweging/trap', 'beweging/run/nieuw', 'beweging/run/klem', 'beweging/sluipen', 'beweging/bukken/bukken', 'beweging/bukken/bukkenspeer',
       'beweging/jump/jump', 'beweging/jump/jumpspeer', 'flinch'}


def plek(rel):
    f = BASIS + rel[:-4] + '_zones.png'
    if not os.path.exists(f):
        return rel, None
    im = np.array(Image.open(f).convert('RGBA')).astype(int)
    h, w = im.shape[:2]
    groen = (im[..., 3] > 0) & (im[..., 1] > 200) & (im[..., 0] < 80) & (im[..., 2] < 80)
    lab, n = ndimage.label(ndimage.binary_closing(groen, iterations=2) | groen, np.ones((3, 3)))
    if not n:
        return rel, None
    maat = ndimage.sum(groen, lab, range(1, n + 1))
    if maat.max() < 40:
        return rel, None
    # het bovenste stuk band dat groot genoeg is
    goed = [i + 1 for i in range(n) if maat[i] >= max(12, 0.12 * maat.max())]
    ys = {i: np.where(lab == i)[0].min() for i in goed}
    i = min(goed, key=ys.get)
    y, x = np.where((lab == i) & groen)
    top = y.min()
    # het midden van de band op de schouder: de bovenste rijen, en daarboven alleen lucht of hoofd en ketting
    rij = y <= top + max(2, round(0.012 * h))
    cx = float(np.median(x[rij]))
    fig = im[..., 3] > 0
    boven = fig[max(0, top - round(0.03 * h)):top, max(0, round(cx) - 1):round(cx) + 2].mean() if top > 2 else 0
    # vandaar DX naar achteren (hij kijkt naar links), midden op zijn schouder, en dan de rand van zijn lijf daar: de schouder loopt schuin af
    k = MAAT.get(rel.split('/')[1], 1)
    lijf = np.array(Image.open(f.replace('_zones', '')).convert('RGBA'))[..., 3] > 128
    kol = []
    for x in range(round(cx + (DX - 3) / k), round(cx + (DX + 4) / k)):
        rand = np.where(lijf[max(0, top - round(8 / k)):, min(x, w - 1)])[0]
        kol.append(max(0, top - round(8 / k)) + rand[0] if len(rand) else top)
    return rel, ((cx + DX / k) / w, float(np.median(kol)) / h, boven)


def hoofd(rel):
    """de kruin van zijn hoofd als deel van het canvas: [midden, bovenkant] van het bovenste stuk huid"""
    im = np.array(Image.open(BASIS + rel + '_zones.png').convert('RGBA')).astype(int)
    h, w = im.shape[:2]
    huid = (im[..., 3] > 128) & (im[..., 0] > 200) & (im[..., 2] > 200) & (im[..., 1] < 80)
    lab, n = ndimage.label(huid)
    maat = ndimage.sum(huid, lab, range(1, n + 1))
    top = min((np.where(lab == i + 1)[0].min(), i + 1) for i in range(n) if maat[i] >= max(150, 0.2 * maat.max()))   # niet zijn hand, die kan hoger zijn
    y, x = np.where(lab == top[1])
    x = x[y <= top[0] + 0.08 * h]
    return (x.min() + x.max()) / 2 / w, top[0] / h


def maat(rel):
    return np.array(Image.open(BASIS + rel + '.png').size)


def schouder(rel, p):
    """vanaf een geschatte plek p de rand van zijn lijf eronder, want zijn schouder draait mee met zijn arm"""
    lijf = np.array(Image.open(BASIS + rel).convert('RGBA'))[..., 3] > 128
    h, w = lijf.shape
    van = max(0, round(p[1] * h) - 8)
    y = float(np.median([van + np.argmax(lijf[van:, k]) for k in range(round(p[0] * w) - 3, round(p[0] * w) + 4)])) / h
    return [round(float(p[0]), 4), round(y, 4)]


def vul(uit, weg):
    """een beeld zonder band in een lus van het rennen: het hoofd van dit beeld, plus de afstand van hoofd naar schouder uit de buren in de lus"""
    for rel in list(weg):
        m, n = rel[:-4].rsplit('/', 1)
        if m == 'idle/flex':                             # daar hangt een doek over de band: zijn hoofd plus de afstand van de gewone idle met speer
            I = 'idle/idle_sp'
            los = np.median([np.subtract(uit[I][k], hoofd(I + '/' + k)) * maat(I + '/' + k) for k in uit[I]], axis=0) / maat(rel[:-4])
            uit.setdefault(m, {})[n] = schouder(rel, hoofd(rel[:-4]) + los)
            continue
        if not m.startswith('beweging/run/'): continue
        soort, nr = re.match(r'(.+_)(\d+)$', n).groups()
        lus = {int(k[len(soort):]): k for k in uit[m] if re.fullmatch(re.escape(soort) + r'\d+', k) and m + '/' + k + '.png' not in weg}
        N = max(list(lus) + [int(re.search(r'(\d+)\.png$', r)[1]) for r in weg if r.startswith(m + '/' + soort)])
        a = next(d for d in range(1, N) if (int(nr) - 1 - d) % N + 1 in lus)
        b = next(d for d in range(1, N) if (int(nr) - 1 + d) % N + 1 in lus)
        los = []
        for d in (-a, b):
            k = lus[(int(nr) - 1 + d) % N + 1]
            H = hoofd(m + '/' + k)
            los.append((uit[m][k][0] - H[0], uit[m][k][1] - H[1]))
        H, u = hoofd(rel[:-4]), a / (a + b)
        uit[m][n] = schouder(rel, [H[i] + los[0][i] * (1 - u) + los[1][i] * u for i in (0, 1)])


def main():
    lijst = [r for r in json.load(open(BASIS + 'lijst.json')) if r.endswith('.png')]
    uit, weg = {}, []
    with Pool() as P:
        for rel, p in P.imap(plek, lijst, 16):
            m, n = rel[:-4].rsplit('/', 1)
            if m not in ZIT: continue
            if not p or p[2] > 0.95 or m == 'idle/flex':
                weg.append(rel); continue
            uit.setdefault(m, {})[n] = [round(p[0], 4), round(p[1], 4)]
    vul(uit, weg)
    if '--toon' in sys.argv:
        for m in sorted(uit): print(f'{m:40} {len(uit[m])} raak, {sum(r.startswith(m + "/") for r in weg)} zonder')
        print('helemaal zonder:', sorted({r.rsplit('/', 1)[0] for r in weg} - set(uit)))
    json.dump(uit, open(UIT, 'w'), separators=(',', ':'), sort_keys=True)
    print('geschreven naar', UIT, sum(map(len, uit.values())), 'beelden')


if __name__ == '__main__':
    main()
