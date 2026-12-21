#!/usr/bin/env python3
"""Bakt een bres-laag voor de arena (looprand ingestort) uit een Grok-edit.

De Grok-edit is gemaakt van een uitsnede van design/arena/achter4_leeg.webp: x 1120-1710, y 380-1144,
met 70 px wit rondom (730 x 904). Grok gaf 1264 x 1568 terug, de uitsnede ligt daarin op x 120-1144, y 117,5-1455.
Het script zet het beeld terug op dat kader, neemt alleen wat verandert (bres, scheuren, puin) met een zachte rand
en bewaart dat als losse laag met doorzichtigheid. De plaat zelf blijft ongemoeid.

  python3 tools/arena_bres_bak.py design/arena/bron/<grok-id>.jpg design/arena/bres1.webp

Schrijft de plek (x, y, w, h in plaatpixels) naar het scherm; zet die in design/arena/arena.json onder "bressen".
De breedte van het gat op de looprand ("gat") meet je met het oog na (de rand is grillig).
"""
import sys
import numpy as np, cv2
from PIL import Image

X0, Y0, W, H = 1120, 380, 590, 764          # uitsnede in plaatpixels
GX, GY, GW, GH = 120, 117.5, 1024, 1337     # waar de uitsnede in het Grok-beeld ligt
BOX = (1185, 440, 1660, 1144)               # alleen hierbinnen mag de laag iets veranderen

def bak(bron, uit, plaat='design/arena/achter4_leeg.webp'):
    org = np.asarray(Image.open(plaat).convert('RGB').crop((X0, Y0, X0 + W, Y0 + H))).astype(np.float32)
    a = np.asarray(Image.open(bron).convert('RGB'))
    sx, sy = GW / W, GH / H
    M = np.float32([[1 / sx, 0, -GX / sx], [0, 1 / sy, -GY / sy]])
    b = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_AREA)
    d = np.abs(b.astype(np.float32) - org).mean(2)
    m = (cv2.GaussianBlur(d, (0, 0), 4) > 14).astype(np.uint8)
    bx = np.zeros_like(m); bx[BOX[1] - Y0:BOX[3] - Y0, BOX[0] - X0:BOX[2] - X0] = 1
    m *= bx
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] > 1500: keep[lab == i] = 1       # alleen grote stukken, geen ruis van het herschilderen
    keep = cv2.dilate(keep, np.ones((17, 17), np.uint8))
    al = np.clip(cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 5) * 1.4, 0, 1) * bx
    im = Image.fromarray(np.dstack([b, (al * 255).astype(np.uint8)]), 'RGBA')
    ys, xs = np.nonzero(al > 0.01)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    im.crop(box).save(uit, quality=92, method=6)
    print(f'{uit}: x {box[0] + X0}, y {box[1] + Y0}, w {box[2] - box[0]}, h {box[3] - box[1]}')

if __name__ == '__main__':
    bak(sys.argv[1], sys.argv[2])
