#!/usr/bin/env python3
"""Knipt de raaf van de Ring of Ravens in de lucht (SRAAF.jaag) uit de Grok-clips 8, 9 en 10 in design/raaf/bron/.

Per set een vel (design/raaf/<set>.webp) en samen jager.json, in de vorm van raaf.json (zie notities/raaf.md). Het anker is het
midden van zijn lijf, dat rustig meeschuift met de clip; bij `land` zijn het zijn poten. Kijkt naar links; `bocht` begint naar
links en eindigt naar rechts.

    pip install opencv-python-headless pillow
    python3 tools/raafjager_knip.py     # daarna gen-klein.py en gen-offline-manifest.py
"""
import json, os
import cv2, numpy as np
from PIL import Image
from raaf_knip import MAP, STAAND, key, lees, op_maat


def schoon(f):
    """Alleen de vogel (het grootste stuk), en geen rode of blauwe zweem op de veerpunten: hij is zwart."""
    n, l, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > .3).astype(np.uint8))
    f = f * cv2.dilate((l == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5)))[..., None]
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    grijs = (b + 2 * g + r) / 4
    zweem = np.clip((np.maximum(np.abs(r - g), np.abs(b - g)) - 7) / 10, 0, 1)[..., None]
    f[..., :3] = f[..., :3] * (1 - zweem) + (grijs[..., None] * [1.04, 1, 1]) * zweem
    return f


def midden(f):
    a = f[..., 3]
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    return (a * x).sum() / a.sum(), (a * y).sum() / a.sum()


def main():
    meta = {'staand': STAAND, 'fps': 30, 'sets': {}}

    def zet(naam, nr, nrs, schaal, glad, poten=False):
        c = lees(nr); van, tot = min(nrs), max(nrs)
        alle = {i: schoon(key(c[i])) for i in (nrs if poten else range(van, tot + 1, 2))}
        for i in nrs:
            if i not in alle: alle[i] = schoon(key(c[i]))
        s = {i: np.interp(i, *schaal) for i in alle}
        if poten:                                                # de onderste tenen
            ank = []
            for i in nrs:
                a = alle[i][..., 3] > .5; y1 = np.where(a.sum(1) > 2)[0].max(); v = np.where(a[y1 - 14:y1 + 1].any(0))[0]
                ank.append(((v.min() + v.max()) / 2, y1))
        else:                                                    # het midden, zonder de vleugelslag erin
            k = sorted(alle); m = np.array([midden(alle[i]) for i in k])
            w = np.exp(-((np.array(k)[:, None] - np.array(k)[None]) / glad) ** 2 / 2); w /= w.sum(1, keepdims=True)
            m = w @ m; ank = [tuple(m[k.index(i)]) for i in nrs]
        beelden = [cv2.resize(alle[i], None, fx=s[i], fy=s[i], interpolation=cv2.INTER_AREA) for i in nrs]
        b, px, py, w, h = op_maat(beelden, [(x * s[i], y * s[i]) for (x, y), i in zip(ank, nrs)], 1)
        n = len(b); k = min(7, n); v = np.zeros((-(-n // k) * h, k * w, 4), np.uint8)
        for j, f in enumerate(b):
            a = f[..., 3:]; kleur = np.where(a > .01, f[..., :3] / np.maximum(a, .01), 0); y, x = j // k * h, j % k * w
            v[y:y + h, x:x + w] = np.clip(np.dstack([kleur[..., ::-1], a * 255]) + .5, 0, 255).astype(np.uint8)
        Image.fromarray(v).save(os.path.join(MAP, naam + '.webp'), quality=90, method=6)
        meta['sets'][naam] = dict(w=w, h=h, px=px, py=py, n=n, kol=k, tel=[1] * n, clip=list(nrs))
        print(f'{naam}: {n} beelden, kader {w} x {h}, {v.size / 1e6:.1f} MB')
        return {i: (np.array(midden(alle[i])) - a) * s[i] for i, a in zip(nrs, ank)}

    # de duik: vleugels in, omlaag, remmen met de klauwen vooruit; op `raak` slaat hij toe. Grok tekende hem in het begin te groot
    zet('duik', 8, [12, 18, 24, 30, 36, 42, 45, 51, 60, 69, 75, 81, 87, 90, 96], ([12, 96], [.415, .467]), 9)
    meta['sets']['duik']['raak'] = 12
    zet('klim', 9, [20, 28, 36, 44, 50, 56, 60, 64, 68, 74, 80, 86, 92, 98, 104, 110, 116, 120], ([0, 1], [.46, .46]), 9)
    # een vleugelslag overgeslagen (60 tot 80): van achteren gezien is dat dezelfde houding
    zet('bocht', 10, [28, 32, 36, 40, 44, 48, 52, 56, 60, 84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 124, 128], ([0, 1], [.458, .458]), 400)
    # landen: hetzelfde opstijgen achterstevoren, op zijn poten
    m = zet('land', 9, [56, 52, 48, 44, 40, 44, 48], ([0, 1], [.46, .46]), 0, True)
    print('midden boven zijn poten:', {i: [round(float(q)) for q in v] for i, v in m.items()})
    with open(os.path.join(MAP, 'jager.json'), 'w') as fh:
        json.dump(meta, fh, separators=(',', ':'))


if __name__ == '__main__':
    main()
