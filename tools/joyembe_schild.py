#!/usr/bin/env python3
"""Het leren schild van de lijfwachten van Joyembe, op alle standen van de schildbandiet (notities/joyembe.md).

Bron: design/missie/schild_leer.png (de goedgekeurde stand, uit het Grok-vel in design/missie/bron/).
Per stand (27, elk drie staten: heel, geknaagd, bijna stuk) zoekt hij de vervorming die het schild op de plek van het
gewone schild legt, en knipt het dan met de alpha van dat plaatje: de happen en gaten blijven dus waar ze waren.
Schuine standen worden net zo veel donkerder als bij het gewone schild.
Schrijft enemies/schildbandiet/leer/lagen/schild/ met dezelfde namen, zodat lagen.json gelijk blijft.

Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy, scipy en opencv.
"""
import os
from multiprocessing import Pool
import numpy as np, cv2
from PIL import Image
from scipy.optimize import minimize

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(W, 'enemies/schildbandiet/lagen/schild/')
UIT = os.path.join(W, 'enemies/schildbandiet/leer/lagen/schild/')
BR, HO, R = 320, 650, 40


def bron():
    a = np.array(Image.open(os.path.join(W, 'design/missie/schild_leer.png')).convert('RGBA'))
    a = a[np.ix_((a[..., 3] > 128).any(1), (a[..., 3] > 128).any(0))]
    dek = (a[..., 3] > 200).astype('uint8'); cs, _ = cv2.findContours(dek, 0, 1)
    vol = np.zeros_like(dek); cv2.drawContours(vol, cs, -1, 1, -1)
    kern = cv2.erode(np.pad(dek, 1), np.ones((5, 5)))[1:-1, 1:-1]
    tex = np.pad(a[..., :3], ((R, R), (R, R), (0, 0)), 'edge')
    tex = cv2.inpaint(tex.copy(), 1 - np.pad(kern, R), 3, cv2.INPAINT_TELEA)
    h, w = vol.shape
    M = np.float32([[BR / w, 0, R - R * BR / w], [0, HO / h, R - R * HO / h]])
    maat = (BR + 2 * R, HO + 2 * R)
    return cv2.warpAffine(tex, M, maat, borderMode=cv2.BORDER_REPLICATE, flags=cv2.INTER_AREA), cv2.warpAffine(np.pad(vol, R), M, maat)


TEX, VORM = bron()
SRC = np.float32([[R, R], [BR + R, R], [BR + R, HO + R], [R, HO + R]])
lees = lambda n: np.array(Image.open(B + f'schild_{n:03d}.png').convert('RGBA'))
lum = lambda a: np.median(a[a[..., 3] > 200][:, :3].sum(1))


def stand(n):
    a = lees(n); P = 30; al = np.pad((a[..., 3] > 128).astype('float32'), P)
    q = cv2.boxPoints(cv2.minAreaRect(np.argwhere(al > 0)[:, ::-1].astype('float32')))
    q = q[np.argsort(q[:, 1])]; top = q[:2][np.argsort(q[:2, 0])]; bot = q[2:][np.argsort(q[2:, 0])]
    x0 = np.float32([top[0], top[1], bot[1], bot[0]]).ravel().astype(float)
    zacht = cv2.GaussianBlur(al, (5, 5), 0); vorm = VORM.astype('float32'); maat = (al.shape[1], al.shape[0])
    leg = lambda p: cv2.warpPerspective(vorm, cv2.getPerspectiveTransform(SRC, p.reshape(4, 2).astype('float32')), maat)
    kost = lambda p: np.abs(cv2.GaussianBlur(leg(p), (5, 5), 0) - zacht).sum() / al.sum()
    for it in range(4):
        S = np.vstack([x0, x0 + np.eye(8) * (14 / (it + 1))])
        x0 = minimize(kost, x0, method='Nelder-Mead', options=dict(initial_simplex=S, maxiter=900, xatol=.1, fatol=1e-4)).x
    z = leg(x0) > .5; past = (z & (al > 0)).sum() / (z | (al > 0)).sum()
    M = cv2.getPerspectiveTransform(SRC, x0.reshape(4, 2).astype('float32')); licht = lum(a) / lum(lees(57))   # 57: het schild recht van voren
    for d in range(3):
        b = lees(n + d); h, w = b.shape[:2]
        t = cv2.warpPerspective(TEX, M, (w + 2 * P, h + 2 * P), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)[P:P + h, P:P + w].astype(float) * licht
        diep = cv2.distanceTransform(np.pad((b[..., 3] > 128).astype('uint8'), 1), cv2.DIST_L2, 5)[1:-1, 1:-1]
        e = np.clip((3.2 - diep) / 1.4, 0, 1)[..., None]; t = t * (1 - e) + np.array([24, 18, 18]) * e
        Image.fromarray(np.dstack([t.clip(0, 255).astype('uint8'), b[..., 3]])).save(UIT + f'schild_{n + d:03d}.png', optimize=True)
    return n, round(float(past), 3), round(float(licht), 2)


if __name__ == '__main__':
    os.makedirs(UIT, exist_ok=True)
    cv2.setNumThreads(1)
    with Pool() as p:
        print('stand, hoe goed hij past, helderheid:', *p.map(stand, range(0, 81, 3), chunksize=1))
