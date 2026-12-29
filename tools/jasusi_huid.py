#!/usr/bin/env python3
"""Grijze vegen in muts en handen van Jasusi terug naar huid en leer (29-12-2026).

jasusi_kaftan.py zag de geelgroene zweem van Grok op zijn muts en handen voor kaftan aan en maakte hem grijs, per beeld anders: dat flitst.
Een vlak is alles binnen de donkere lijnen. Zit er al duidelijk huid of leer in (oranjebruin), dan wordt het grijs in dat vlak ook zo;
een vlak zonder oranje (kaftan, sjaal, lemmet) blijft zoals het is. Overschrijft de beelden, groot en klein.

Gebruik:  python3 tools/jasusi_huid.py aanval 42 45 91 101      de set en de beelden (zonder nummers: alle)
          python3 tools/jasusi_huid.py herstel2 --licht=0.935    en even licht als de aanval (een keer draaien)
Daarna:   python3 tools/gen-offline-manifest.py
"""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(__file__), '..')


def huid(rgba):
    a = rgba.astype(np.float32); c = a[..., :3] / 255
    mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-6; s = d / (mx + 1e-6)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    vast = (a[..., 3] > 128) & (mx > .27)
    oranje = vast & (s > .5) & (r > g) & (g > b) & (g > r * .42)
    lijn = np.minimum(1, mx / (ndi.gaussian_filter(mx, 4) + 1e-6)) < .78                 # ook een dunne, halfdonkere lijn scheidt (hand en mouw)
    kern = ndi.binary_erosion(vast & ~lijn, np.ones((2, 2)))
    lab, n = ndi.label(kern)
    if not n: return rgba, 0
    ids = range(1, n + 1); maat = ndi.sum(kern, lab, ids); deel = ndi.sum(oranje & kern, lab, ids) / np.maximum(1, maat)
    houd = np.zeros(n + 1, bool); houd[1:] = (deel > .12) & (maat > 25) & (maat < 1900)
    dist, (iy, ix) = ndi.distance_transform_edt(~kern, return_indices=True)              # de rand van een vlak hoort erbij
    lab = np.where(dist <= 2.5, lab[iy, ix], 0); goed = houd[lab] & vast
    staal = (mx > .66) & (s < .16)
    grijs = goed & ~oranje & ~staal & (s < .5)
    grijs = ndi.binary_opening(grijs, np.ones((2, 2)))
    # de eigen tint van het vlak: de mediaan van het oranje dat er al is
    tint = np.zeros(c.shape, np.float32)
    for i in np.unique(lab[grijs]):
        if i: tint[lab == i] = np.median(c[(lab == i) & oranje] / mx[(lab == i) & oranje][:, None], axis=0)
    w = ndi.gaussian_filter(grijs.astype(np.float32), .7)[..., None] * (tint.sum(-1, keepdims=True) > 0)
    a[..., :3] = (c * (1 - w) + mx[..., None] * tint * w) * 255
    return a.clip(0, 255).astype(np.uint8), int(grijs.sum())


def main():
    set_, nrs = sys.argv[1], [n for n in sys.argv[2:] if n.isdigit()]
    licht = next((float(a[8:]) for a in sys.argv if a.startswith('--licht=')), 1)   # het hele beeld lichter of donkerder
    m = os.path.join(ROOT, 'enemies/jasusi', set_); k = os.path.join(ROOT, 'klein/enemies/jasusi', set_)
    for f in ([os.path.join(m, f'{set_}_{int(n):03d}.png') for n in nrs] or sorted(glob.glob(m + '/*.png'))):
        uit, n = huid(np.asarray(Image.open(f).convert('RGBA')))
        uit = uit.copy(); uit[..., :3] = (uit[..., :3] * licht).clip(0, 255)
        im = Image.fromarray(uit)
        im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f, optimize=True)
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(os.path.join(k, os.path.basename(f)), optimize=True)
        print(os.path.basename(f), n)


if __name__ == '__main__':
    main()
