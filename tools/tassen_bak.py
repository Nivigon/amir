#!/usr/bin/env python3
"""De tassen (bag upgrades) uit de Grok-vellen in items/tassen/bron/ knippen.

Gebruik (vanuit de repo-map):  python3 tools/tassen_bak.py

Maakt in items/tassen/: cloth_bundle.png, ochre_pouch.png, traders_sack.png, hunters_pack.png, caravan_pack.png (hoogte 256, zoals de
spullen van Kivuli, wit weg). Daarna een stijlcheck: python3 tools/stijlcheck.py items/tassen/*.png --reeks
Zie notities/tassen.md.
"""
import os
import sys

import cv2
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HIER)
sys.path.insert(0, HIER)
import stijlcheck as S  # noqa: E402  (laad, wit_weg, los, bijsnijden)

BRON = os.path.join(REPO, 'items', 'tassen', 'bron')
UIT = os.path.join(REPO, 'items', 'tassen')
HOOGTE = 256

# (vel, welk voorwerp van links af, 0-geteld, naam)
TASSEN = [
    ('grok-image-05f26d35-8f6a-480b-acb4-e3d778cd2dfb.jpg', 1, 'cloth_bundle'),   # het bundeltje (midden)
    ('grok-image-448b548a-2b06-4212-a077-c004bb95c4af.jpg', 1, 'ochre_pouch'),    # de rode buidel
    ('grok-image-448b548a-2b06-4212-a077-c004bb95c4af.jpg', 2, 'traders_sack'),   # de gele zak
    ('grok-image-448b548a-2b06-4212-a077-c004bb95c4af.jpg', 3, 'hunters_pack'),   # de draagzak
    ('grok-image-49772fee-9a59-4b4a-94b4-fc6c79769f7a.jpg', 0, 'caravan_pack'),   # de blauwe tas (links; de hyenatas en de groene niet gekozen)
]


def rand_kleur(rgba):
    """Halfdoorzichtige randpixels krijgen de kleur van de dichtstbijzijnde volle pixel (geen witte zoom)."""
    a = rgba[..., 3]
    vol = (a > 250).astype(np.uint8)
    vol = cv2.erode(vol, np.ones((3, 3), np.uint8))
    _, idx = cv2.distanceTransformWithLabels(1 - vol, cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(vol)
    lut = np.zeros((idx.max() + 1, 3), np.uint8)
    lut[idx[ys, xs]] = rgba[ys, xs, :3]
    rand = (a > 0) & (vol == 0)
    uit = rgba.copy()
    uit[rand, :3] = lut[idx[rand]]
    return uit


def main():
    for vel, i, naam in TASSEN:
        stukken = S.los(S.laad(os.path.join(BRON, vel)))
        st = S.bijsnijden(stukken[i])
        a = cv2.erode((st[..., 3] > 128).astype(np.uint8), np.ones((3, 3), np.uint8)) * 255   # 1 px krimp tegen halo
        st[..., 3] = cv2.GaussianBlur(a, (3, 3), 0.7)
        st = rand_kleur(st)
        s = HOOGTE / st.shape[0]
        st = cv2.resize(st, (max(1, round(st.shape[1] * s)), HOOGTE), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(UIT, naam + '.png'), st)
        print(naam, st.shape[1], 'x', st.shape[0])


if __name__ == '__main__':
    main()
