#!/usr/bin/env python3
"""Bakt een bres-laag voor de arena (looprand ingestort) uit een Grok-edit.

De Grok-edit is gemaakt van een uitsnede van design/arena/achter4_leeg.webp: x 1120-1710, y 380-1144,
met 70 px wit rondom (730 x 904). Grok gaf 1264 x 1568 terug, de uitsnede ligt daarin op x 120-1144, y 117,5-1455.
Het script zet het beeld terug op dat kader, neemt alleen wat verandert (bres, scheuren, puin) met een zachte rand
en bewaart dat als losse laag met doorzichtigheid. De plaat zelf blijft ongemoeid.

  python3 tools/arena_bres_bak.py bron/bres1_<id>.png design/arena/bres1.webp
  python3 tools/arena_bres_bak.py bron/bres1_kaal_<id>.png design/arena/bres1_kaal.webp \
          --puin-van bron/bres1_<id>.png --puin design/arena/bres1_puin.webp
  python3 tools/arena_bres_bak.py bron/bres2_kaal_<id>.png design/arena/bres2_kaal.webp --spiegel 1105 ...

--puin-van en --puin: het puin apart, als eigen laag: wat er tussen de versie met en zonder puin verschilt (onder plaat-y 900).
--spiegel Y: onder plaat-y Y de muur van 70 px hoger naar beneden schuiven (G zonder puin kreeg daar een strook straatstenen).

Schrijft de plek (x, y, w, h in plaatpixels) naar het scherm; zet die in design/arena/arena.json onder "bressen".
De breedte van het gat op de looprand ("gat") meet je met het oog na (de rand is grillig).
"""
import argparse
import numpy as np, cv2
from PIL import Image

X0, Y0, W, H = 1120, 380, 590, 764          # uitsnede in plaatpixels
GX, GY, GW, GH = 120, 117.5, 1024, 1337     # waar de uitsnede in het Grok-beeld ligt
BOX = (1185, 440, 1660, 1144)               # alleen hierbinnen mag de laag iets veranderen
PLAAT = 'design/arena/achter4_leeg.webp'

def terug(bron):
    a = np.asarray(Image.open(bron).convert('RGB'))
    sx, sy = GW / W, GH / H
    M = np.float32([[1 / sx, 0, -GX / sx], [0, 1 / sy, -GY / sy]])
    return cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_AREA)

def doos():
    bx = np.zeros((H, W), np.float32); bx[BOX[1] - Y0:BOX[3] - Y0, BOX[0] - X0:BOX[2] - X0] = 1
    return bx

def masker(d, drempel=14):
    m = (cv2.GaussianBlur(d, (0, 0), 4) > drempel).astype(np.uint8) * doos().astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] > 1500: keep[lab == i] = 1       # alleen grote stukken, geen ruis van het herschilderen
    keep = cv2.dilate(keep, np.ones((17, 17), np.uint8))
    return np.clip(cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 5) * 1.4, 0, 1) * doos()

def bewaar(b, al, uit):
    im = Image.fromarray(np.dstack([b, (al * 255).astype(np.uint8)]), 'RGBA')
    ys, xs = np.nonzero(al > 0.01)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    im.crop(box).save(uit, quality=92, method=6)
    print(f'{uit}: x {box[0] + X0}, y {box[1] + Y0}, w {box[2] - box[0]}, h {box[3] - box[1]}')

def bak(bron, uit, spiegel=None, puin_van=None, puin=None):
    org = np.asarray(Image.open(PLAAT).convert('RGB').crop((X0, Y0, X0 + W, Y0 + H))).astype(np.float32)
    b = terug(bron)
    if spiegel:   # de muur van 70 px hoger naar beneden schuiven (de strepen lopen recht door), met een zachte overgang
        r, k, z = spiegel - Y0, 70, 14
        bron_b = b.astype(np.float32).copy()
        for y in range(r - z, H):
            t = min(1.0, (y - (r - z)) / z)
            b[y] = (bron_b[y] * (1 - t) + bron_b[y - k] * t).astype(np.uint8)
    bewaar(b, masker(np.abs(b.astype(np.float32) - org).mean(2)), uit)
    if puin_van and puin:
        v = terug(puin_van)
        d = np.abs(v.astype(np.float32) - b.astype(np.float32)).mean(2)
        d[:900 - Y0] = 0
        bewaar(v, masker(d, 20), puin)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('bron'); ap.add_argument('uit')
    ap.add_argument('--spiegel', type=int)
    ap.add_argument('--puin-van'); ap.add_argument('--puin')
    a = ap.parse_args()
    bak(a.bron, a.uit, a.spiegel, a.puin_van, a.puin)
