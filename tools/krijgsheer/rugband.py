"""Leren band op de rug weg (Tom, 30-11): het stuk band (rood leer, gesp, omtrek) dat over de oranje vacht loopt wordt
vacht, met een stuk vacht ernaast eroverheen geplakt. Banden buiten de vacht (op de arm) blijven.
python3 rugband.py in.png uit.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
a = np.array(Image.open(sys.argv[1]).convert('RGBA'))
z, _ = kleur.zones(a)
rood, vacht = z == 4, z == 5
gebied = nd.binary_fill_holes(nd.binary_closing(vacht, iterations=6))
mask = nd.binary_dilation(rood, iterations=3) & gebied
# gesp (cyaan) helemaal binnen dat stuk meenemen
lab, n = nd.label(z == 3)
for i in range(1, n + 1):
    m = lab == i
    if m.sum() < 120 and (nd.binary_dilation(m, iterations=2) & mask).any() and (m & gebied).mean() > .7:
        mask |= nd.binary_dilation(m, iterations=2) & gebied
mask = nd.binary_dilation(mask, iterations=1) & gebied
lab, n = nd.label(mask)
tot = 0
for i in range(1, n + 1):
    m = lab == i
    if (m & rood).sum() < 8: continue
    ys, xs = np.nonzero(m)
    best = None
    for dy in range(-30, 31, 3):
        for dx in range(-40, 41, 3):
            if abs(dx) + abs(dy) < 10: continue
            yy, xx = ys + dy, xs + dx
            ok = (yy >= 0) & (yy < a.shape[0]) & (xx >= 0) & (xx < a.shape[1])
            if not ok.all(): continue
            sc = (vacht[yy, xx] & ~mask[yy, xx]).mean()
            if best is None or sc > best[0]: best = (sc, dx, dy)
    _, dx, dy = best
    a[ys, xs, :3] = a[ys + dy, xs + dx, :3]
    tot += len(ys)
Image.fromarray(a).save(sys.argv[2])
print(sys.argv[1][-16:], tot, round(best[0], 2))
