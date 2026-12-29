#!/usr/bin/env python3
"""Knipt de woestijnraaf uit de vier Grok-clips in design/raaf/bron/ (zie notities/raaf.md).

Per set een vel (design/raaf/<set>.webp) en samen een raaf.json, in dezelfde vorm als koereiger.json. De clips hebben 24
beelden per seconde, maar bijna elk beeld staat er dubbel in: bij het vliegen is elk tweede genoeg. Bijna gelijke beelden na
elkaar worden er een met een langere tel (geheugen).
Anker (px, py): de voeten. Alleen bij `opzij` is het de punt van de snavel, want de vogel schuift in die clip.

    pip install opencv-python-headless pillow
    python3 tools/raaf_knip.py          # daarna gen-klein.py en gen-offline-manifest.py zodra het spel ze gebruikt
"""
import glob, json, os, subprocess
import cv2, numpy as np
from PIL import Image

MAP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'design', 'raaf')
STAAND = 96            # px van kruin tot tenen in het vel: 1,6 keer de maat in het spel (60 px op 1920 x 1080)
RAND = 3


def lees(nr):
    v = cv2.VideoCapture(glob.glob(os.path.join(MAP, 'bron', f'{nr}_*.mp4'))[0])
    uit = []
    while True:
        ok, f = v.read()
        if not ok:
            return uit
        uit.append(f)


def key(c):
    """Magenta eruit, tegen de gemeten achtergrond (die is in elke clip een beetje anders). Voorvermenigvuldigd terug."""
    f = c.astype(np.float32)
    bg = np.median(f[4:60, -90:-6].reshape(-1, 3), 0)
    m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]
    mb = min(bg[0], bg[2]) - bg[1]
    al = np.clip((mb - 24 - m) / (mb - 42), 0, 1)
    al[:, :2] = 0; al[:, -2:] = 0
    n, l, st, _ = cv2.connectedComponentsWithStats((al > .3).astype(np.uint8))
    groot = np.isin(l, [i for i in range(1, n) if st[i, 4] > 150]).astype(np.uint8)
    al *= cv2.dilate(groot, np.ones((5, 5), np.uint8))
    q = np.clip((f - bg * (1 - al[..., None])) / np.maximum(al, .15)[..., None], 0, 255)
    b, g, r = q[..., 0], q[..., 1], q[..., 2]
    te = np.maximum(np.minimum(b, r) - g - 5, 0)                 # de raaf heeft nergens roze; het bruin van de hals blijft
    g = np.minimum(g, np.maximum(b, r) - te)                     # en Grok gaf een paar beelden een groene zweem
    return np.dstack([np.dstack([b - te, g, r - te]) * al[..., None], al]).astype(np.float32)


def voeten(f):
    a = f[..., 3] > .5
    y = np.where(a.sum(1) > 2)[0]
    x = np.where(a.any(0))[0]
    kol = a[:, :int(x.min() + (x.max() - x.min()) * .55)]         # de staart hangt lager dan de tenen: alleen links kijken
    y1 = np.where(kol.sum(1) > 2)[0].max()
    v = np.where(kol[y1 - 10:y1 + 1].any(0))[0]
    return y.min(), y1, (v.min() + v.max()) / 2


def snavel(f):
    a = f[..., 3] > .5
    x = np.where(a.any(0))[0].min()
    return x, np.where(a[:, x:x + 3].any(1))[0].mean()


def op_maat(beelden, ankers, s):
    """Schaal, zet elk beeld met zijn anker op hetzelfde punt en snij alles op het gezamenlijke kader."""
    x0 = y0 = 1e9; x1 = y1 = -1e9
    for f, (ax, ay) in zip(beelden, ankers):
        ys, xs = np.where(f[..., 3] > .05)
        x0, x1 = min(x0, (xs.min() - ax) * s), max(x1, (xs.max() + 1 - ax) * s)
        y0, y1 = min(y0, (ys.min() - ay) * s), max(y1, (ys.max() + 1 - ay) * s)
    px, py = int(np.ceil(-x0)) + RAND, int(np.ceil(-y0)) + RAND
    w, h = int(np.ceil(x1)) + px + RAND, int(np.ceil(y1)) + py + RAND
    uit = []
    for f, (ax, ay) in zip(beelden, ankers):
        g = cv2.GaussianBlur(f, (0, 0), .42 / s)
        uit.append(cv2.warpAffine(g, np.float32([[s, 0, px - ax * s], [0, s, py - ay * s]]), (w, h), flags=cv2.INTER_LINEAR))
    return uit, px, py, w, h


def dun_uit(beelden, drempel):
    houd, tel = [0], [1]
    for i in range(1, len(beelden)):
        a, b = beelden[houd[-1]], beelden[i]
        d = np.maximum(np.abs(a[..., :3] - b[..., :3]).max(2), np.abs(a[..., 3] - b[..., 3]) * 255)
        if d[(a[..., 3] > .1) | (b[..., 3] > .1)].mean() < drempel:
            tel[-1] += 1
        else:
            houd.append(i); tel.append(1)
    return houd, tel


def main():
    meta = {'staand': STAAND, 'fps': 12, 'sets': {}}

    def zet(naam, clip, nrs, ankers, s, tel=None, **extra):
        b, px, py, w, h = op_maat([key(clip[i]) for i in nrs], ankers, s)
        houd, t = (list(range(len(b))), tel) if tel else dun_uit(b, 2.2)
        n = len(houd); k = min(8, n); r = -(-n // k)
        v = np.zeros((r * h, k * w, 4), np.uint8)
        for j, i in enumerate(houd):
            a = b[i][..., 3:]
            kleur = np.where(a > .01, b[i][..., :3] / np.maximum(a, .01), 0)
            y, x = j // k * h, j % k * w
            v[y:y + h, x:x + w] = np.clip(np.dstack([kleur[..., ::-1], a * 255]) + .5, 0, 255).astype(np.uint8)
        Image.fromarray(v).save(os.path.join(MAP, naam + '.webp'), lossless=True, method=6)
        meta['sets'][naam] = dict(w=w, h=h, px=px, py=py, n=n, kol=k, rij=r, tel=t, **extra, clip=[nrs[i] for i in houd])
        print(f'{naam}: {len(nrs)} beelden, {n} over, kader {w} x {h}, {w * h * 4 * n / 1e6:.1f} MB')

    # rustig werk, 12 tellen per seconde; begint en eindigt in de rusthouding
    for naam, nr, nrs in (('idle', 1, list(range(0, 144, 2))),
                          ('poetsen', 2, list(range(0, 80, 2)) + list(range(24, -1, -2))),      # niet 80 tot 101: daar trekt hij een veer uit
                          ('kra', 2, [112, 108, 106, 104, 102, 104, 102] + list(range(104, 122, 2)))):
        c = lees(nr)
        b0, b1, x = voeten(key(c[0]))
        zet(naam, c, nrs, [(x, b1)] * len(nrs), STAAND / (b1 - b0))

    # schrikken en afzetten, voeten op het anker, 100 tellen per seconde (goedgekeurd door Tom, 27-12-2026)
    c = lees(3)
    b0, b1, x = voeten(key(c[0])); s = STAAND / (b1 - b0)
    nrs = [18, 19, 21, 23, 24, 48, 49, 51, 53, 55]
    zet('schrik', c, nrs, [(x, b1)] * len(nrs), s, [2, 4, 4, 2, 14, 2, 2, 3, 3, 3], fps=100, afzet=5, roep=1)

    # opzij wegvliegen, snavel op het anker. Eerst de aanloop, dan de lus. De beelden 79 tot 84 en 101 tot 104 niet: daar
    # snijdt de bovenrand van de clip de vleugel af; 119 en 121 zijn dezelfde slag, maar heel
    nrs = [57, 59, 61, 63, 65, 67, 69, 71, 73, 75, 77, 119, 121] + [107, 109, 111, 113, 115, 117, 119, 121]
    ank = [snavel(key(c[i])) for i in nrs]
    zet('opzij', c, nrs, ank, s, [1] * len(nrs), fps=40, lus=[13, 20],
        los=[round(float((ank[0][0] - x) * s), 1), round(float((ank[0][1] - b1) * s), 1)])

    # naar de camera wegvliegen, anker blijft waar zijn voeten stonden (hij blijft in de clip op zijn plek). Fijner geknipt: hij wordt groot
    c = lees(4)
    b0, b1, x = voeten(key(c[0])); s = STAAND * 1.25 / (b1 - b0)
    nrs = [52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80] + list(range(82, 103, 2))
    zet('camera', c, nrs, [(x, b1)] * len(nrs), s, [2] * 7 + [1] * 19, fps=50, lus=[15, 25], schaal=1.25)

    with open(os.path.join(MAP, 'raaf.json'), 'w') as fh:
        json.dump(meta, fh, separators=(',', ':'))


if __name__ == '__main__':
    main()
