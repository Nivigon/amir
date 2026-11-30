"""Schort in profiel op een frame met originele benen (benen.py zonder schort): de schort van de Krijgsheer, smaller
gemaakt (we zien hem van opzij), aan de voorkant van de riem, en schuin meegebogen met de voorste dij.
python3 schort.py krijgsheer_hulp.png benen_zonder_schort.png orig_lijf.png uit.png [breedte 0.55]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
k = np.array(Image.open(sys.argv[1]).convert('RGBA'))
b = np.array(Image.open(sys.argv[2]).convert('RGBA'))
o = np.array(Image.open(sys.argv[3]).convert('RGBA')).astype(int)
fr = float(sys.argv[5]) if len(sys.argv) > 5 else .55
z, _ = kleur.zones(k)
s = z == 2
lab, n = nd.label(s); sz = nd.sum(s, lab, range(1, n + 1)); s = lab == (np.argmax(sz) + 1)
s = nd.binary_dilation(s, iterations=2) & (k[..., 3] > 0)          # met zwarte omtrek
ys, xs = np.nonzero(s); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
stuk = k[y0:y1 + 1, x0:x1 + 1].copy(); stuk[~s[y0:y1 + 1, x0:x1 + 1], 3] = 0
h, w = stuk.shape[:2]
nw = max(8, int(w * fr))
stuk = np.array(Image.fromarray(stuk).resize((nw, h), Image.LANCZOS))
# riem in het frame met benen
zb, _ = kleur.zones(b)
ry, rx = np.nonzero(zb == 3)
lab, n = nd.label(zb == 3); best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() > .35 * b.shape[0] and (best is None or np.ptp(xx) > best[0]): best = (np.ptp(xx), i)
yy, xx = np.nonzero(lab == best[1]); rb, rl, rr = yy.max(), xx.min(), xx.max()
# voorste dij: het voorste (rechtse) stuk broek onder de riem, op knie-hoogte
br = (zb == 1)
kh = rb + h
row = np.nonzero(br[min(kh, b.shape[0] - 1)])[0]
knie_x = row.max() if len(row) else rr
# bovenkant van de schort: voorste deel van de riem
top_x = int(rr - nw * 0.9)
shear = (knie_x - nw - top_x) / max(h, 1) * 0.6
uit = b.copy().astype(float)
for yy_ in range(h):
    dx = int(round(top_x + shear * yy_))
    rij = stuk[yy_].astype(float); ty = rb - 2 + yy_
    if ty >= b.shape[0]: break
    a0, a1 = max(dx, 0), min(dx + nw, b.shape[1])
    seg = rij[a0 - dx:a1 - dx]; al = seg[:, 3:4] / 255
    uit[ty, a0:a1, :3] = seg[:, :3] * al + uit[ty, a0:a1, :3] * (1 - al)
    uit[ty, a0:a1, 3] = np.maximum(uit[ty, a0:a1, 3], seg[:, 3])
Image.fromarray(uit.astype('uint8')).save(sys.argv[4]); print('schort', w, '->', nw, 'shear', round(shear, 2))
