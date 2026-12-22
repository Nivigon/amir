#!/usr/bin/env python3
# Meet hoe groot de kooiman per set getekend is, tegen zijn sleep- en slaghouding (drag en smash, de maat).
#
# Alle kooiman-sets worden in het spel met dezelfde schaal getekend (kooiScale), dus een canvaspixel is in elke set even
# groot. Is een set uit Grok in een andere maat gekomen, dan krimpt of groeit hij als hij van set wisselt (19-12-2026:
# herstellen en duwen waren 12 procent kleiner dan slepen en slaan, en de sets zonder kooi 8 tot 17 procent).
#
# Hoe: zijn hoofd (de tulband, het oor, de snor) in elke set vergeleken met zijn hoofd in drag en smash, met SIFT-punten
# en een gelijkvormigheid (schaal, draai, verschuiving) via RANSAC. Het hoofd is het stuk dat in elke pose dezelfde vorm
# heeft; lijf en armen bewegen te veel. Per set de mediaan over een stuk of tien frames tegen twaalf referentiekoppen.
# 1,00 is goed; alles tussen 0,97 en 1,03 valt binnen de meetruis.
#
# Gebruik: python3 tools/kooiman_maat.py [set ...]      (zonder sets: alle sets met een map in enemies/kooiman/)
import os, sys, glob, statistics
import numpy as np
import cv2

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(HIER, 'enemies/kooiman')
REF = [('drag', f) for f in range(0, 29, 4)] + [('smash', f) for f in range(0, 12, 3)]
SIFT = cv2.SIFT_create()


def frame(s, f):
    return cv2.imread(os.path.join(ROOT, s, f'{s}_{f:02d}.png'), cv2.IMREAD_UNCHANGED)


def kop(im, H=170, W=190):
    """het hoofd: de bovenkant van het silhouet (bij de kooiman altijd zijn tulband), op een grijze grond"""
    a = im[:, :, 3] > 128
    ys, xs = np.nonzero(a)
    top = ys.min()
    cx = np.nonzero(a[top:top + 60].any(0))[0]
    x0 = cx.min()
    al = im[:, :, 3:4] / 255.0
    g = (im[:, :, :3] * al + 200 * (1 - al)).astype(np.uint8)
    c = g[max(0, top - 10):top - 10 + H, max(0, x0 - 10):x0 - 10 + W]
    return cv2.cvtColor(c, cv2.COLOR_BGR2GRAY)


def schaal(a, b):
    ka, da = SIFT.detectAndCompute(a, None)
    kb, db = SIFT.detectAndCompute(b, None)
    if da is None or db is None or len(ka) < 6 or len(kb) < 6:
        return None
    m = cv2.BFMatcher().knnMatch(da, db, k=2)
    goed = [p[0] for p in m if len(p) == 2 and p[0].distance < 0.8 * p[1].distance]
    if len(goed) < 8:
        return None
    pa = np.float32([ka[x.queryIdx].pt for x in goed])
    pb = np.float32([kb[x.trainIdx].pt for x in goed])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=3)
    if M is None or inl.sum() < 8:
        return None
    return float(np.hypot(M[0, 0], M[1, 0]))


_refs = None
def refs():
    global _refs
    if _refs is None:
        _refs = [kop(frame(*r)) for r in REF]
    return _refs


def meet(beelden):
    """mediane maat van een lijst RGBA-beelden (numpy BGRA, zoals cv2 ze leest) tegen de referentie"""
    v = []
    for im in beelden:
        c = kop(im)
        for r in refs():
            x = schaal(r, c)
            if x:
                v.append(x)
    return (statistics.median(v), len(v)) if v else (None, 0)


def meet_set(s, n=9):
    fs = sorted(glob.glob(os.path.join(ROOT, s, f'{s}_*.png')))
    stap = max(1, len(fs) // n)
    return meet([cv2.imread(f, cv2.IMREAD_UNCHANGED) for f in fs[::stap]])


if __name__ == '__main__':
    sets = sys.argv[1:] or sorted(d for d in os.listdir(ROOT)
                                  if glob.glob(os.path.join(ROOT, d, f'{d}_00.png')))
    for s in sets:
        m, n = meet_set(s)
        oordeel = '' if m is None else ('goed' if abs(m - 1) <= 0.03 else ('TE KLEIN' if m < 1 else 'TE GROOT'))
        print(f'{s:10s} {m if m else 0:.3f}  (n={n})  {oordeel}')
