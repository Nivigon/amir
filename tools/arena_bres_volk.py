#!/usr/bin/env python3
"""Het lapje dat de mensen op de looprand weghaalt op de plek van de bres (Tom, 22-12-2026).

Op design/arena/achter4.webp (met publiek) staan twee mannen met een zak en een kind precies waar de bres komt: de laag
sneed door hun benen. Dit lapje ligt tussen de plaat en de bres: waar zij stonden de steen van achter4_leeg.webp, het
publiek op de tribune erachter blijft staan. Het kind op de tribune achter het hoofd van de linker man gaat mee weg (van hem
was alleen een randje te zien), en de vrouw achter de schouder van de rechter man krijgt haar voet terug van dezelfde
vrouw verderop in de rij. Zonder bres tekent het spel dit lapje niet, en de lege arena heeft het niet nodig.

Gebruik: python3 tools/arena_bres_volk.py [--blad controle.png]
Schrijft design/arena/bres_volk.webp en meldt de plek voor arena.json ("bresVolk") en ARN_META in de HTML.
Daarna gen-offline-manifest.py (de arena zit niet in klein/).
"""
import argparse
import cv2
import numpy as np
from PIL import Image

VOL, LEEG, UIT = 'design/arena/achter4.webp', 'design/arena/achter4_leeg.webp', 'design/arena/bres_volk.webp'
X0, Y0, X1, Y1 = 1320, 430, 1660, 672           # het stuk van de plaat waar zij staan
VLOER = 598                                     # vanaf hier (de muurvoet en de keien) gaat de hele strook mee
# grof om elk van de drie heen, vrij van wie er op de tribune achter staat (plaatpixels vanaf X0, Y0)
OM = [
    [(28, 12), (66, 10), (68, 50), (77, 55), (81, 64), (84, 78), (92, 84), (106, 135), (106, 190), (10, 190), (14, 130), (27, 78), (31, 48)],
    [(176, 25), (203, 25), (203, 60), (206, 66), (207, 78), (214, 84), (219, 105), (221, 138), (238, 138), (238, 190), (134, 190), (134, 140), (150, 125), (152, 70), (163, 62), (176, 56)],
    [(276, 77), (330, 77), (330, 190), (266, 190), (266, 150)],
]
DREMPEL = 14
VROUW = (148, 56, 176, 77)                      # haar voet en zoom achter zijn schouder (vanaf X0, Y0)
VROUW_DX = 166                                  # zoveel verder naar rechts staat dezelfde vrouw


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--blad')
    a = ap.parse_args()
    vol = np.asarray(Image.open(VOL).convert('RGB')).astype(np.float32)
    leeg = np.asarray(Image.open(LEEG).convert('RGB')).astype(np.float32)
    v, l = vol[Y0:Y1, X0:X1], leeg[Y0:Y1, X0:X1].copy()
    h, w = v.shape[:2]
    om = np.zeros((h, w), np.uint8)
    for p in OM:
        cv2.fillPoly(om, [np.array(p, np.int32)], 255)
    mens = ((np.abs(v - l).max(2) > DREMPEL) & (om > 0)).astype(np.uint8) * 255
    mens = cv2.morphologyEx(mens, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    mens = cv2.dilate(mens, np.ones((3, 3), np.uint8), iterations=2)
    # niet over de vrouw en het kind op de tribune heen: het masker blijft binnen de omtrek
    mens = cv2.min(mens, cv2.dilate(om, np.ones((3, 3), np.uint8)))
    alfa = cv2.GaussianBlur(mens, (0, 0), 0.8).astype(np.float32) / 255
    alfa[mens > 0] = np.maximum(alfa[mens > 0], 0.98)
    # de muurvoet en de keien: de hele strook, met zachte randen
    y = np.arange(h)[:, None]; x = np.arange(w)[None, :]
    strook = np.clip((y - (VLOER - Y0)) / 4, 0, 1) * np.clip((h - 1 - y) / 6, 0, 1) * np.clip((x - 1) / 8, 0, 1) * np.clip((w - 14 - x) / 8, 0, 1)
    alfa = np.maximum(alfa, strook)
    # de voet van de vrouw, van dezelfde vrouw verderop: waar die afwijkt van de lege steen
    fx0, fy0, fx1, fy1 = VROUW
    ref, beste = v[fy0 - 30:fy0, 150:166], None      # waar ze allebei vrij staan: haar rok
    for dy in range(-6, 7):
        for dx in range(VROUW_DX - 8, VROUW_DX + 9):
            q = vol[Y0 + fy0 - 30 + dy:Y0 + fy0 + dy, X0 + 150 + dx:X0 + 166 + dx]
            e = float(np.abs(q - ref).mean())
            if beste is None or e < beste[0]:
                beste = (e, dx, dy)
    _, dx, dy = beste
    sy, sx = slice(Y0 + fy0 + dy, Y0 + fy1 + dy), slice(X0 + fx0 + dx, X0 + fx1 + dx)
    haar, steen = vol[sy, sx], leeg[sy, sx]
    m = cv2.GaussianBlur((np.abs(haar - steen).max(2) > DREMPEL).astype(np.float32), (0, 0), 0.6)[..., None]
    l[fy0:fy1, fx0:fx1] = l[fy0:fy1, fx0:fx1] * (1 - m) + haar * m
    uit = np.dstack([l, alfa * 255]).round().clip(0, 255).astype(np.uint8)
    Image.fromarray(uit, 'RGBA').save(UIT, quality=92, method=6)
    print('bresVolk: x %d, y %d, w %d, h %d  (de vrouw: dx %d, dy %d, verschil %.1f)' % (X0, Y0, w, h, dx, dy, beste[0]))
    if a.blad:
        b = Image.open(VOL).convert('RGBA'); b.alpha_composite(Image.open(UIT).convert('RGBA'), (X0, Y0))
        b.crop((X0 - 60, Y0 - 40, X1 + 60, Y1 + 40)).resize(((w + 120) * 3, (h + 80) * 3), Image.LANCZOS).convert('RGB').save(a.blad)


main()
