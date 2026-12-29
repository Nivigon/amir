#!/usr/bin/env python3
"""Hoe groot is Jasusi per set (en per beeld) getekend, tegen zijn staande figuur (groet) en zijn idle. Zelfde aanpak als kooiman_maat.py:
het hoofd met SIFT-punten en een gelijkvormigheid. Alle sets worden met dezelfde schaal getekend (jasScale), dus 1,00 is goed; 0,97 tot
1,03 is meetruis. Het hoofd wordt in het hele beeld gezocht, want in de steek zit de dolk boven zijn muts.

Gebruik: python3 tools/jasusi_maat.py [set ...] [--per-beeld]"""
import glob, os, statistics, sys
import cv2
import numpy as np
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'enemies/jasusi')
REF = [('idle', n) for n in (0, 12, 22, 34)]
STEEK = [0, 12, 27, 42, 45, 75, 91, 101, 105, 109, 114, 122]


def grijs(s, n):
    im = cv2.imread(os.path.join(ROOT, s, f'{s}_{n:03d}.png'), cv2.IMREAD_UNCHANGED)
    al = im[:, :, 3:4] / 255.0
    return cv2.cvtColor((im[:, :, :3] * al + 200 * (1 - al)).astype(np.uint8), cv2.COLOR_BGR2GRAY), im[:, :, 3] > 128


def punten(g):
    return cv2.SIFT_create(contrastThreshold=0.02).detectAndCompute(cv2.resize(g, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC), None)


def ref(s, n):
    g, a = grijs(s, n); ys = np.where(a.any(1))[0][0]; xs = np.where(a[ys:ys + 40].any(0))[0]
    return punten(g[ys - 5:ys + 82, max(0, xs[0] - 14):xs[-1] + 14])


def schaal(R, B):
    (ka, da), (kb, db) = R, B
    if da is None or db is None or len(kb) < 8: return None
    goed = [p[0] for p in cv2.BFMatcher().knnMatch(da, db, k=2) if len(p) == 2 and p[0].distance < 0.8 * p[1].distance]
    if len(goed) < 8: return None
    M, inl = cv2.estimateAffinePartial2D(np.float32([ka[x.queryIdx].pt for x in goed]), np.float32([kb[x.trainIdx].pt for x in goed]),
                                         method=cv2.RANSAC, ransacReprojThreshold=5)
    return float(np.hypot(M[0, 0], M[1, 0])) if M is not None and inl.sum() >= 8 else None


def main():
    per = '--per-beeld' in sys.argv
    sets = [a for a in sys.argv[1:] if not a.startswith('--')] or sorted(
        d for d in os.listdir(ROOT) if glob.glob(os.path.join(ROOT, d, d + '_000.png')))
    refs = [ref(*r) for r in REF]
    for s in sets:
        nrs = [int(f[-7:-4]) for f in sorted(glob.glob(os.path.join(ROOT, s, s + '_*.png')))]
        nrs = STEEK if s == 'aanval' else nrs if per else nrs[::max(1, len(nrs) // 10)]
        def een(n):
            B = punten(grijs(s, n)[0]); return n, [x for x in (schaal(R, B) for R in refs) if x]
        with ThreadPoolExecutor(4) as ex: uit = list(ex.map(een, nrs))
        alle = [x for _, v in uit for x in v]
        m = statistics.median(alle) if alle else 0
        print(f'{s:14s} {m:.3f}  (n={len(alle)})', '' if not alle or abs(m - 1) <= .03 else 'TE KLEIN' if m < 1 else 'TE GROOT')
        if per or s == 'aanval': print('   ', '  '.join(f'{n}:{statistics.median(v):.2f}' if v else f'{n}:-' for n, v in uit))


if __name__ == '__main__': main()
