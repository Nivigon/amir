"""Losse stukken band op een blote arm weg (rood leer dat geen armkap of schouderstuk raakt): huid eroverheen,
van een stukje arm ernaast. python3 rugband2.py in.png uit.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
a = np.array(Image.open(sys.argv[1]).convert('RGBA'))
z, _ = kleur.zones(a)
rood, ijzer = z == 4, z == 3
huid = (z == 0) & (a[..., 3] > 200)
lab, n = nd.label(nd.binary_dilation(rood, iterations=1))
tot = 0
for i in range(1, n + 1):
    m = lab == i
    if (m & rood).sum() < 15 or (nd.binary_dilation(m, iterations=1) & ijzer).any(): continue
    m = nd.binary_dilation(m, iterations=2) & (a[..., 3] > 0)
    ys, xs = np.nonzero(m); best = None
    for dy in range(-24, 25, 2):
        for dx in range(-24, 25, 2):
            if abs(dx) + abs(dy) < 8: continue
            yy, xx = ys + dy, xs + dx
            if yy.min() < 0 or xx.min() < 0 or yy.max() >= a.shape[0] or xx.max() >= a.shape[1]: continue
            sc = (huid[yy, xx] & ~m[yy, xx]).mean()
            if best is None or sc > best[0]: best = (sc, dx, dy)
    if best[0] < .6: continue
    a[ys, xs, :3] = a[ys + best[2], xs + best[1], :3]; tot += len(ys)
Image.fromarray(a).save(sys.argv[2]); print(sys.argv[1][-16:], tot)
