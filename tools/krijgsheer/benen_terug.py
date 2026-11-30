"""Scherpe benen van Grok terug op het eigen canvas en samenvoegen: benen (Grok) + Krijgsheer boven de riem + schort.
python3 benen_terug.py tegel.png invoer.json benen_orig.png krijgsheer_hulp.png schort_bron.png uit.png
  tegel: Grok-beeld (volle beeld, wordt naar 1650x1100 geschaald), invoer.json: waar de benen in de invoer stonden,
  benen_orig: het frame met de originele benen (voor de uitlijning), schort_bron: frame waar de schort uit komt (of '-')."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kh, kleur
tegel, js, bo, kp, sp, uitp = sys.argv[1:7]
m = json.load(open(js))
g = np.array(Image.open(tegel).convert('RGB').resize((1650, 1100), Image.LANCZOS))
k = kh.key(g)
lab, n = nd.label(k[..., 3] > 60); sz = nd.sum(k[..., 3] > 60, lab, range(1, n + 1))
keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > .05 * sz.max()])
keep = nd.binary_dilation(keep, iterations=2) & (k[..., 3] > 0); k[~keep, 3] = 0
x0, y0, x1, y1 = m['box']; s = m['s']
orig = np.array(Image.open(bo).convert('RGBA'))
H, W = orig.shape[:2]
ref = orig[..., 3] > 100; ref[:y0] = False
best = None
for sc in (.96, .98, 1.0, 1.02, 1.04):
    ss = s * sc
    k2 = np.array(Image.fromarray(k).resize((round(1650 / ss), round(1100 / ss)), Image.LANCZOS))
    cx = x0 + (x1 - x0) / 2 - (m['px'] + m['w'] / 2) / ss
    cy = y0 + (y1 - y0) / 2 - (m['py'] + m['h'] / 2) / ss
    for dy in range(-6, 7):
        for dx in range(-6, 7):
            C = np.zeros((H, W, 4), 'uint8'); X, Y = int(round(cx + dx)), int(round(cy + dy))
            xa, ya = max(X, 0), max(Y, 0); xb, yb = min(X + k2.shape[1], W), min(Y + k2.shape[0], H)
            C[ya:yb, xa:xb] = k2[ya - Y:yb - Y, xa - X:xb - X]
            v = kh.iou(C[..., 3] > 100, ref)
            if best is None or v > best[0]: best = (v, C)
v, benen = best
kr = np.array(Image.open(kp).convert('RGBA'))
z, _ = kleur.zones(kr)
lab, n = nd.label(z == 3); bb = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() > .35 * H and (bb is None or np.ptp(xx) > bb[0]): bb = (np.ptp(xx), i)
rb = np.nonzero(lab == bb[1])[0].max(); rt = np.nonzero(lab == bb[1])[0].min()
boven = kr.copy(); boven[rb + 1:, :, 3] = 0
uit = benen.astype(float); uit[:rt + 4, :, 3] = 0           # benen niet boven de riem
def over(dst, src):
    a = src[..., 3:4] / 255.
    dst[..., :3] = src[..., :3] * a + dst[..., :3] * (1 - a); dst[..., 3] = np.maximum(dst[..., 3], src[..., 3])
over(uit, boven.astype(float))
if sp != '-':
    sb = np.array(Image.open(sp).convert('RGBA')); zs, _ = kleur.zones(sb)
    sm = zs == 2; lab, n = nd.label(sm)
    if n:
        sz = nd.sum(sm, lab, range(1, n + 1)); sm = nd.binary_fill_holes(lab == np.argmax(sz) + 1)
        sm = nd.binary_dilation(sm, iterations=2) & (sb[..., 3] > 0); sm[:rb + 1] = False
        sch = sb.copy(); sch[~sm, 3] = 0; over(uit, sch.astype(float))
Image.fromarray(np.clip(uit, 0, 255).astype('uint8')).save(uitp); print('IoU benen', round(v, 3))
