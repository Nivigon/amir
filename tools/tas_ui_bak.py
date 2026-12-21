#!/usr/bin/env python3
"""Het nieuwe tasscherm: de Grok-bronnen in design/tas_ui/bron/ uitknippen naar PNG met alpha.

Gebruik (vanuit de repo-map):  python3 tools/tas_ui_bak.py

Maakt in design/tas_ui/: tas_basis.png, laag_cloth_bundle.png, laag_ochre_pouch.png, laag_traders_sack.png,
laag_hunters_pack.png, vak.png, vak_goud.png en uitlegbord.png. Wit weg zoals in de mock-ups: alles wat lichter is dan
ongeveer 238 en aan de rand van het beeld vastzit is achtergrond, met een zachte overgang op de rand. Geen eigen schaduw:
die zet de code. Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py.
Zie design/tas_ui/README.md en notities/tassen.md.
"""
import glob
import os
import sys

import cv2
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HIER)
sys.path.insert(0, HIER)
from tassen_bak import rand_kleur  # noqa: E402  (randpixels zonder witte zoom)

BRON = os.path.join(REPO, 'design', 'tas_ui', 'bron')
UIT = os.path.join(REPO, 'design', 'tas_ui')
LICHT = 238          # lichter dan dit en vast aan de rand: achtergrond
SCHAAL = 0.7         # tas en lagen even ver verkleind, zodat ze in verhouding blijven


def wit_weg(bgr):
    licht = (bgr.min(axis=2) > LICHT).astype(np.uint8)
    h, w = licht.shape
    vul = np.zeros((h + 2, w + 2), np.uint8)
    rest = licht.copy()
    for x in range(0, w, 8):                       # vanaf elke plek op de rand, ook waar een hoek niet wit is
        for y in (0, h - 1):
            if rest[y, x] == 1:
                cv2.floodFill(rest, vul, (x, y), 2)
    for y in range(0, h, 8):
        for x in (0, w - 1):
            if rest[y, x] == 1:
                cv2.floodFill(rest, vul, (x, y), 2)
    a = np.where(rest == 2, 0, 255).astype(np.uint8)
    # ingesloten wit (binnen de draagband van de Trader's Sack) is ook achtergrond; kleine glansjes blijven
    gat = ((bgr.min(axis=2) > LICHT) & (a > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(gat)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 0.002 * h * w:
            a[lab == i] = 0
    a = cv2.erode(a, np.ones((3, 3), np.uint8))   # 1 px krimp tegen een witte zoom
    a = cv2.GaussianBlur(a, (5, 5), 1.0)          # zachte rand
    return np.dstack([bgr, a])


def los(rgba, min_opp=4000):
    """Een vel met meerdere stukken: elk samenhangend stuk apart, van links naar rechts."""
    a = (rgba[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    stukken = []
    for i in sorted(range(1, n), key=lambda i: st[i, 0]):
        if st[i, cv2.CC_STAT_AREA] < min_opp:
            continue
        x, y, w, h = st[i, :4]
        s = rgba[y:y + h, x:x + w].copy()
        s[..., 3] = np.where(lab[y:y + h, x:x + w] == i, s[..., 3], 0)
        stukken.append(s)
    return stukken


def bijsnijden(rgba):
    ys, xs = np.nonzero(rgba[..., 3] > 8)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def schrijf(rgba, naam, s=None, breed=None):
    rgba = rand_kleur(bijsnijden(rgba))
    if breed:
        s = breed / rgba.shape[1]
    rgba = cv2.resize(rgba, (max(1, round(rgba.shape[1] * s)), max(1, round(rgba.shape[0] * s))), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(UIT, naam + '.png'), rgba)
    print(naam, rgba.shape[1], 'x', rgba.shape[0])


def bron(begin):
    f = glob.glob(os.path.join(BRON, begin + '*.jpg'))
    if len(f) != 1:
        sys.exit('niet precies een bron voor ' + begin)
    return wit_weg(cv2.imread(f[0])[..., :3])


def main():
    schrijf(bron('tas_basis_'), 'tas_basis', SCHAAL)
    for naam in ('cloth_bundle', 'ochre_pouch', 'traders_sack', 'hunters_pack'):
        schrijf(bron('laag_' + naam + '_'), 'laag_' + naam, SCHAAL)
    stukken = los(bron('vakjes_'))                 # links het paneel (niet gebruikt), midden het vakje, rechts met goud
    if len(stukken) != 3:
        sys.exit('vakjes: %d stukken in plaats van 3' % len(stukken))
    schrijf(stukken[1], 'vak', breed=160)
    schrijf(stukken[2], 'vak_goud', breed=160)
    schrijf(bron('uitlegbord_'), 'uitlegbord', breed=1200)


if __name__ == '__main__':
    main()
