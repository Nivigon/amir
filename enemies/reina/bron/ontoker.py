"""Reina: de oker stroken op de onderarmen (onder de schilden) naar huid kleuren.

Gebruik:  python3 ontoker.py uitmap [anim ...]      (standaard alleen dunk)
Na bak.py en ontgroen.py. Fel oker (tint 27 tot 52, verzadigd, niet donker) wordt de donkere huid van Reina;
de jurk is doffer en blijft heel. Een rand van een pixel eromheen gaat mee, zodat er geen oranje zoom overblijft.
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
    kern = al & (h >= 27) & (h <= 52) & (s > 0.6) & (v > 0.30)
    rand = ndimage.binary_dilation(kern, iterations=1) & al & (h >= 24) & (h <= 56) & (s > 0.45) & (v > 0.22)
    return kern | rand


def huid(x, m):
    """Tint 20 graden, verzadiging 0,55, lichtheid iets omlaag (de huid is donkerder dan het oker)."""
    _, _, v = hsv(x)
    vv = np.clip(v[m] * 0.78, 0, 1); ss = 0.55
    c = vv * ss; mn = vv - c; xk = c * (20 / 60.)
    y = x.copy()
    y[..., 0][m] = vv * 255; y[..., 1][m] = (mn + xk) * 255; y[..., 2][m] = mn * 255
    return y


def main():
    uit = sys.argv[1]
    anims = sys.argv[2:] or ['dunk']
    tel = 0
    for a in anims:
        for f in sorted(glob.glob(os.path.join(uit, a, '*.png'))):
            x = np.asarray(Image.open(f).convert('RGBA')).astype(float)
            m = masker(x)
            if m.any():
                Image.fromarray(np.clip(huid(x, m), 0, 255).astype('uint8')).save(f, optimize=True)
                tel += int(m.sum())
    print('pixels omgekleurd:', tel)


if __name__ == '__main__':
    main()
