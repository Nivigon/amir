#!/usr/bin/env python3
"""Kleurt savannestukken om volgens het voorstel van 29-12-2026 (notities/savanne-keuring.md). Overschrijft niets in het spel.

    python3 tools/savanne_kleur.py UITMAP      schrijft de omgekleurde platen in UITMAP

Per plaat: h en s (de doelkleur), mix (hoeveel ervan), l (licht) en licht (alleen pixels vanaf deze lichtheid,
zodat bij de putten het hout blijft zoals het is). Vereist Pillow en numpy.
"""
import colorsys, os, sys
import numpy as np
from PIL import Image

PUT = dict(h=.075, s=.52, mix=.85, l=.84, licht=(85, 130))
STEEN = dict(h=.07, s=.46, mix=.8, l=.95)
TAKEL = dict(h=.08, s=.46, mix=.7, l=1.7)
PLATEN = {
    'design/savanne/putten/put_leem.png': PUT,
    'design/savanne/putten/put_shaduf.png': PUT,
    'design/savanne/putten/put_loop_stad.png': PUT,
    'design/opstap/savanne_eind.png': STEEN,
    'design/opstap/savanne_onder.png': STEEN,
    'design/ravijn_rand.png': dict(h=.07, s=.42, mix=.85, l=1.1),
    'design/savanne/takel/waterrad.png': TAKEL,
    'design/savanne/takel/brug.png': TAKEL,
    **{'design/boog/boog_laag_%d_savanne.png' % i: dict(h=.075, s=.44, mix=.75, l=1.02) for i in (1, 2, 3, 4)},
}


def kleur(im, h, s, mix, l=1.0, licht=None):
    a = np.asarray(im.convert('RGBA')).astype(float).copy()
    rgb, w = a[..., :3], np.array([.299, .587, .114])
    lum = (rgb @ w)[..., None]
    t = np.array(colorsys.hsv_to_rgb(h, s, 1)) * 255
    deel = 1 if licht is None else np.clip((lum - licht[0]) / (licht[1] - licht[0]), 0, 1)
    m, ll = mix * deel, 1 + (l - 1) * deel
    a[..., :3] = np.clip(rgb * (1 - m) * ll + np.clip(lum * ll * t / (t @ w), 0, 255) * m, 0, 255)
    return Image.fromarray(a.astype('uint8'))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    os.makedirs(sys.argv[1], exist_ok=True)
    for f, k in PLATEN.items():
        kleur(Image.open(f), **k).save(os.path.join(sys.argv[1], os.path.basename(f)))
        print(f)
