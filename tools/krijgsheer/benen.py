"""Benen uit het originele frame onder de Krijgsheer (Tom, 30-11: Grok zet het verkeerde been voor).
Boven de riem de Krijgsheer, eronder de originele benen met de paarse broek omgekleurd naar de hulpkleur blauw,
en de gele schort van de Krijgsheer er weer overheen. python3 benen.py orig.png krijgsheer_hulp.png uit.png [schort 0/1]"""
import sys, colorsys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
o = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
k = np.array(Image.open(sys.argv[2]).convert('RGBA'))
schort = len(sys.argv) < 5 or sys.argv[4] == '1'
z, _ = kleur.zones(k)
H, W = z.shape
# onderkant van de riem (cyaan) rond het midden van het lijf
ys, xs = np.nonzero(z == 3)
riem = (z == 3)
lab, n = nd.label(riem); sz = nd.sum(riem, lab, range(1, n + 1))
# de riem: het breedste cyaan stuk in de onderste helft van het bovenlijf
best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    w = xx.max() - xx.min()
    if yy.mean() > 0.35 * H and (best is None or w > best[0]): best = (w, i)
ry, rx = np.nonzero(lab == best[1]); rbot = int(ry.max()); rtop = int(ry.min())
x0, x1 = rx.min(), rx.max()
# originele broek: paars
r, g, b = o[..., 0] / 255, o[..., 1] / 255, o[..., 2] / 255
mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
paars = (o[..., 3] > 40) & (b > g + .06) & (r > g) & ((mx - mn) / np.maximum(mx, 1e-6) > .2)
# originele benen: alles onder de bovenkant van de riem van de Krijgsheer
onder = np.zeros((H, W), bool); onder[rtop + 4:] = True
benen = o.copy(); benen[~onder, 3] = 0
# omkleuren naar hulpblauw met de helderheid van het origineel
v = mx[paars]; v = np.clip(v / max(np.percentile(v, 95), 1e-6), 0, 1)
blauw = np.array([0x20, 0x50, 0xFF]) / 255.
benen[paars, :3] = (blauw[None] * (0.35 + 0.65 * v)[:, None]) * 255
out = k.astype(float).copy()
# Krijgsheer onder de riem weg, behalve de schort (met zijn omtrek)
houd = np.zeros((H, W), bool); houd[:rbot + 1] = True
if schort:
    s = z == 2
    lab2, n2 = nd.label(s); 
    if n2:
        sz2 = nd.sum(s, lab2, range(1, n2 + 1)); s = lab2 == (np.argmax(sz2) + 1)
    houd |= nd.binary_dilation(s, iterations=2)
houd &= k[..., 3] > 0
uit = np.zeros_like(out)
a = benen[..., 3:4] / 255
uit[..., :3] = benen[..., :3]; uit[..., 3] = benen[..., 3]
kk = out.copy(); kk[~houd, 3] = 0
ka = kk[..., 3:4] / 255
uit[..., :3] = kk[..., :3] * ka + uit[..., :3] * (1 - ka)
uit[..., 3] = np.maximum(uit[..., 3], kk[..., 3])
Image.fromarray(np.clip(uit, 0, 255).astype('uint8')).save(sys.argv[3])
print('riem', rtop, rbot)
