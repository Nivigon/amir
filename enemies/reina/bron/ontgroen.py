"""Reina: groene restjes (van het placeholderschild) wegkleuren in de gebakken frames.

Gebruik:  python3 ontgroen.py uitmap [--blad bestand]
Groen en olijf (tint 44 tot 170 graden) dat geen lapje op de jurk is, krijgt de tint van huid en hout
(lichtheid blijft). Een lapje is een compact, grijzig groen vlak van minstens 60 pixels; die blijven heel.
"""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage


def hsv(x):
    r, g, b = [x[..., i] / 255. for i in range(3)]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); d = mx - mn + 1e-9
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0)
    return h, s, mx


def masker(x):
    h, s, v = hsv(x)
    al = x[..., 3] > 20
    m = al & (((h >= 58) & (h <= 170) & (s > 0.18)) | ((h >= 44) & (h < 58) & (s > 0.30))) & (v > 0.04)
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    weg = np.zeros_like(m)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        c = lab[sl] == i
        opp = c.sum()
        bh, bw = c.shape
        vul = opp / (bh * bw)
        sv = s[sl][c]; vv = v[sl][c]
        lapje = opp >= 60 and np.median(sv) <= 0.36 and np.median(vv) >= 0.18 and vul >= 0.4
        if not lapje:
            weg[sl] |= c
    return weg


def kleur(x, m):
    """Groen naar donkerbruin (huid/hout): tint 18 graden, lage verzadiging, zelfde lichtheid."""
    h, s, v = hsv(x)
    vv = v[m]; ss = np.clip(s[m], 0.25, 0.45)
    hh = 18 / 60.
    c = vv * ss; xk = c * (1 - abs(hh % 2 - 1)); mn = vv - c
    r, g, b = vv, mn + xk, mn  # tint 0..60: r=max, g=mid, b=min
    y = x.copy()
    y[..., 0][m] = r * 255; y[..., 1][m] = g * 255; y[..., 2][m] = b * 255
    return y


def main():
    uit = sys.argv[1]
    tel = 0
    for f in sorted(glob.glob(os.path.join(uit, '*', '*.png'))):
        if f.endswith('_zones.png'):
            continue
        x = np.asarray(Image.open(f).convert('RGBA')).astype(float)
        m = masker(x)
        if m.any():
            Image.fromarray(np.clip(kleur(x, m), 0, 255).astype('uint8')).save(f)
            tel += int(m.sum())
    print('pixels omgekleurd:', tel)


if __name__ == '__main__':
    main()
