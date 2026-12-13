#!/usr/bin/env python3
# De kapotte kooi van de kooiman (enemies/kooiman/kooi/kooi_kapot.png): de kooi na de breuk, in elkaar geslagen.
# Bron: Grok-post 9cc21f92-4d35-4420-a35a-576f39b9d4e2 (enemies/kooiman/bron/bang/kooi_kapot_A_...jpg), op magenta
# met een gele vulling zoals de hele kooi. Hier: magenta eruit (smalle ramp, alleen despill), het geel wordt het
# doorschijnende donkere interieur van kooi_kleur.py, en de onderring krijgt de breedte van de onderring van
# kooi/kooi.png (193 px), zodat de wrakkooi op dezelfde maat staat als de hele kooi.
#
# Gebruik: python3 tools/kooi_kapot.py   (daarna gen-klein.py en gen-offline-manifest.py)
import os
import numpy as np
from PIL import Image
from scipy import ndimage

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = os.path.join(HIER, 'enemies/kooiman/bron/bang/kooi_kapot_A_9cc21f92-4d35-4420-a35a-576f39b9d4e2.jpg')
UIT = os.path.join(HIER, 'enemies/kooiman/kooi/kooi_kapot.png')
INTERIEUR = (32, 32, 38)
ALFA = 128
RING = 193


def main():
    rgb = np.array(Image.open(BRON).convert('RGB')).astype(np.float32)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    k = np.minimum(R, B) - G
    bg = np.median(np.concatenate([rgb[:20].reshape(-1, 3), rgb[:, :20].reshape(-1, 3)]), 0)
    kbg = min(bg[0], bg[2]) - bg[1]
    a = np.clip((0.92 * kbg - k) / (0.30 * kbg), 0, 1)
    lab, n = ndimage.label(a > 0.5)
    s = ndimage.sum(a > 0.5, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool); keep[1:] = s > 200                   # de kooi en losse spijlen, geen spikkels
    a = a * ndimage.binary_dilation(keep[lab], iterations=2)
    aa = np.maximum(a, 0.05)[..., None]
    F = np.clip(np.where(a[..., None] < 0.99, (rgb - (1 - aa) * bg) / aa, rgb), 0, 255)
    sp = (np.minimum(F[..., 0], F[..., 2]) - F[..., 1] > 4) & (a > 0.3)
    gr = np.clip(F[..., 1] * 1.1 + 6, 0, 255)
    F = np.where(sp[..., None], gr[..., None] * np.array([1.0, 1.0, 1.04]), F)
    F = np.where((a < 0.9)[..., None], F * 0.35, F)
    R, G, B = F[..., 0], F[..., 1], F[..., 2]
    geel = (R > 110) & (G > 80) & (R - B > 55) & (G - B > 40) & (a > 0.5)
    rgba = np.dstack([F, a * 255]).astype(np.float32)
    rgba[geel] = [*INTERIEUR, ALFA]
    ys, xs = np.nonzero(a > 0.5)
    rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    m = rgba[..., 3] > 128
    h = m.shape[0]
    bw = max(np.ptp(np.nonzero(r)[0]) + 1 for r in m[int(h * 0.88):] if r.any())
    sc = RING / bw
    im = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA')
    im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    im.save(UIT)
    print('geschreven:', UIT, im.size, 'schaal %.3f' % sc)


if __name__ == '__main__':
    main()
