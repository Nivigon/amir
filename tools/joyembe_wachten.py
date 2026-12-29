#!/usr/bin/env python3
"""De twee lijfwachten van Joyembe (notities/mystery-mission/, notities/joyembe.md): de schildbandiet in andere kleuren.

Leest enemies/schildbandiet/bron/ (de aangeleverde kleuren: blauw gewaad, groene broek, paarse cape), net als
tools/schildman_kleur.py, en schrijft per wacht alleen de lijven naar
    enemies/schildbandiet/wacht1/   Mwamba: donkere huid, witte baard en vlecht, speerscheuren in de blauwe mantel
    enemies/schildbandiet/wacht2/   Mwiba: middelbruine huid, grijze baard, kortere verbrande wijnrode mantel met een lapje
met dezelfde paden als lagen.json en executie.json, zodat het spel alleen van map wisselt.

De zones worden per beeld gezocht: kleding op tint, huid op de bruine tint, en de baard als het enige dikke,
zwarte vlak dat tegen de huid van het hoofd ligt (de inktlijnen zijn te dun en vallen eruit). De vlecht, de scheuren,
de brandrand en het lapje komen uit tools/joyembe_uiterlijk.py, de ravenvleugel op hun speer uit tools/joyembe_speer.py. Een paar beelden: python3 tools/joyembe_wachten.py 0 87 e089

Daarna: de klein-set van wacht1/ en wacht2/ (alleen die mappen, met verwerk uit tools/gen-klein.py) en python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy en opencv.
"""
import os, sys, glob, json
from multiprocessing import Pool
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import naar_hsv, hertint
import joyembe_uiterlijk as uiterlijk
import joyembe_speer as speer

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'enemies/schildbandiet')
WACHT = {'wacht1': dict(huid=0.56, laag=0.50, hoog=0.96, tint=42, verz=0.07, mantel=(238, .40, .06, .22)),
         'wacht2': dict(huid=1.00, laag=0.24, hoog=0.62, tint=36, verz=0.05, mantel=(350, .62, .08, .34))}
K = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def hoofd(huid):
    """Het dikste ronde stuk huid (de kale kop, dikker dan een hand), ruim genomen naar onderen."""
    d = cv2.distanceTransform(np.pad(huid.astype('uint8'), 1), cv2.DIST_L2, 5)[1:-1, 1:-1]
    y, x = np.unravel_index(d.argmax(), d.shape); r = d[y, x]
    if r < 9:
        return np.zeros_like(huid)
    Y, X = np.ogrid[:huid.shape[0], :huid.shape[1]]
    return huid & (np.hypot(X - x, (Y - y) * .8) < r * 2.6)


def baard(op, h, s, v, huid, kwast=9):
    """Het dikke zwarte vlak tegen de huid van het hoofd, met de snor en de wenkbrauwen erbij."""
    donker = (op & (v < 0.27) & ((s < 0.45) | (v < 0.13))).astype('uint8')
    kern = cv2.morphologyEx(donker, cv2.MORPH_OPEN, K(kwast))
    n, lab, st, _ = cv2.connectedComponentsWithStats(kern)
    dicht = cv2.dilate(huid.astype('uint8'), K(9))
    beste, wie = 0, 0
    for i in range(1, n):
        raak = int(((lab == i) & (dicht > 0)).sum())
        if st[i, 4] > (120 if kwast > 5 else 24) and raak > (25 if kwast > 5 else 8) and st[i, 4] * min(1, raak / 80) > beste:
            beste, wie = st[i, 4] * min(1, raak / 80), i
    if not wie:                                        # van opzij of van achter is er maar een randje baard te zien
        return np.zeros_like(op)
    m = (lab == wie).astype('uint8')
    ruim = cv2.dilate(m, K(13)) & donker               # de punten en de snor, die het openen wegnam
    n, lab, st, _ = cv2.connectedComponentsWithStats(ruim)
    m = np.isin(lab, np.unique(lab[(m > 0) & (lab > 0)]))
    buiten = cv2.distanceTransform(np.pad(op.astype('uint8'), 2), cv2.DIST_L2, 3)[2:-2, 2:-2]
    return m & (buiten > 2.2)                          # de inktlijn langs de rand blijft


def snor(b, op, s, v, huid):
    """De snor en de baardrand langs de wang liggen los van de baard: het dikke zwart ernaast, niet hoger dan de neus (de wenkbrauwen blijven donker)."""
    if b.sum() < 150:
        return b
    dik = cv2.morphologyEx((op & (v < .27) & ((s < .5) | (v < .15))).astype('uint8'), cv2.MORPH_OPEN, K(5))
    ys = np.nonzero(b)[0]; Y = np.arange(op.shape[0])[:, None]
    mag = (dik > 0) & (cv2.dilate(huid.astype('uint8'), K(13)) > 0) & (Y > ys.min() - 9) & (Y < np.percentile(ys, 45))
    m = b.copy()
    for _ in range(5):
        m |= (cv2.dilate(m.astype('uint8'), K(7)) > 0) & mag
    buiten = cv2.distanceTransform(np.pad(op.astype('uint8'), 2), cv2.DIST_L2, 3)[2:-2, 2:-2]
    return b | m & (buiten > 2.2)


def maak(im, w):
    a = np.array(im.convert('RGBA')).astype(float); rgb = a[..., :3]
    h, s, v = naar_hsv(rgb); op = a[..., 3] > 128
    blauw = op & (s > .25) & (h >= 160) & (h < 258)
    groen = op & (s > .20) & (h >= 70) & (h < 160)
    paars = op & (s > .20) & (h >= 258) & (h < 335)
    rood = op & (s > .72) & ((h < 9) | (h >= 345)) & (v > .2)
    bruin = op & (s > .40) & (h >= 9) & (h < 44) & (v > .16)
    huid = bruin & (v > .3)
    b = baard(op, h, s, v, huid)
    if not b.any():
        b = baard(op, h, s, v, hoofd(huid), 5)
    if not b.any() and blauw.sum() > 2000:             # de sprong: zijn arm zit voor zijn hoofd, dan is het de enige zwarte klodder bovenaan
        rijen = np.nonzero(blauw.any(1))[0]; laag = rijen[0] + .45 * (rijen[-1] - rijen[0])
        boven = np.arange(op.shape[0])[:, None] < laag
        zwart = cv2.morphologyEx((op & boven & (v < .22) & (s < .40)).astype('uint8'), cv2.MORPH_OPEN, K(7))
        n, lab, st, _ = cv2.connectedComponentsWithStats(zwart)
        if n > 1 and st[1:, 4].max() > 50:
            b = cv2.dilate((lab == 1 + st[1:, 4].argmax()).astype('uint8'), K(7)).astype(bool) & op & (v < .25) & (s < .45)
    b = snor(b, op, s, v, huid)
    for m, t in ((blauw, (46, .36, .15, .48)), (groen, (30, .26, .12, .32)), (paars, w['mantel']), (rood, (357, .76, .16, .62))):
        rgb = hertint(rgb, m & ~b, *t)
    if w['huid'] != 1:
        rgb[bruin & ~b] *= np.array([w['huid'], w['huid'] * .96, w['huid'] * 1.02])
    rgb = hertint(rgb, b, w['tint'], w['verz'], w['laag'], w['hoog'])
    mag = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1], 0, None) * ~rood   # magenta-ontspilling, zoals schildman_kleur.py
    rgb[..., 0] -= mag; rgb[..., 2] -= mag
    a[..., :3] = rgb
    return Image.fromarray(a.clip(0, 255).astype('uint8')), b


def een(f):
    from_bron = os.path.relpath(f, ROOT + '/bron'); im0 = Image.open(f); marge = None
    with open(speer.TABEL) as t:
        tabel = json.load(t)
    for w, k in WACHT.items():
        im, b = maak(im0, k); im = uiterlijk.aankleden(from_bron, im, b, ROOT + '/bron', w, lambda i: maak(i, k)[0])
        im, marge = speer.vleugel(from_bron, im, tabel)
        doel = os.path.join(ROOT, w, from_bron); os.makedirs(os.path.dirname(doel), exist_ok=True)
        im.save(doel, optimize=True)
    return from_bron, marge, b.any()


def main():
    fs = [f for f in sorted(glob.glob(ROOT + '/bron/lagen/lijf/*.png') + glob.glob(ROOT + '/bron/executie/lagen/*.png'))
          if os.path.basename(f).startswith(('lijf_', 'schildman_', 'einde_'))]
    if len(sys.argv) > 1:                              # alleen deze nummers; met een e ervoor die van de executie
        fs = [f for f in fs if ('e' if 'executie' in f else '') + str(int('0' + ''.join(filter(str.isdigit, os.path.basename(f))))) in sys.argv[1:]]
    with Pool() as p:
        uit = p.map(een, fs)
    print('zonder baard (een speer, een rug of een los stuk):', *[f for f, _, b in uit if not b])
    doel = ROOT + '/wachten.json'                      # de rand om een beeld waar de vleugel buiten steekt (lwLaag in index.html)
    marges = json.load(open(doel))['marge'] if len(sys.argv) > 1 and os.path.exists(doel) else {}
    marges.update({f: m for f, m, _ in uit if m and any(m)})
    with open(doel, 'w') as f:
        f.write('{"uitleg": "links, boven, rechts, onder in bronpixels, zie tools/joyembe_speer.py",\n"marge": {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(marges[k])}' for k in sorted(marges)) + '\n}}\n')


if __name__ == '__main__':
    main()
