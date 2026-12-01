"""Waar staat het ingebakken schouderstuk? Past los/schouderstuk.png erop (spiegelen, draaien, schalen) en geeft
de laag voor de Animeer tool: {cx, cy, w, rot, flip} (rot in graden met de klok mee, zoals de tool).
python3 schouder_fit.py frame_met_stuk.png"""
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kleur
K = '/home/claude/amir/karakters/amir/krijgsheer'
a = np.array(Image.open(sys.argv[1]).convert('RGBA')); z, _ = kleur.zones(a); H, W = z.shape
lab, n = nd.label(z == 3); best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() < .45 * H and (best is None or len(yy) > best[0]): best = (len(yy), i)
P = lab == best[1]
lab6, n6 = nd.label(z == 6); grow = nd.binary_dilation(P, iterations=5)
for i in range(1, n6 + 1):
    c = lab6 == i
    if c.sum() > 60 and (c & grow).any() and np.nonzero(c)[0].mean() < np.nonzero(P)[0].mean(): P |= c
doel = nd.binary_fill_holes(P); dh = P & (z == 6); dp = doel & ~dh
FLIPS = [os.environ.get('FLIP') == '1'] if os.environ.get('FLIP') else (False, True)
ys, xs = np.nonzero(doel); dcx, dcy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
stuk = Image.open(K + '/los/schouderstuk.png').convert('RGBA')
zs, _ = kleur.zones(np.array(Image.open(K + '/los/schouderstuk_hulp.png').convert('RGBA')))
stuk2 = stuk.copy(); a2 = np.array(stuk2); a2[..., 3] = np.where(zs == 6, 255, 0); hoornbeeld = Image.fromarray(a2)
best = None
for flip in FLIPS:
    s0 = stuk.transpose(Image.FLIP_LEFT_RIGHT) if flip else stuk
    h0 = hoornbeeld.transpose(Image.FLIP_LEFT_RIGHT) if flip else hoornbeeld
    for sc in np.arange(.8, 1.45, .05):
        s1 = s0.resize((max(1, round(s0.width * sc)), max(1, round(s0.height * sc))), Image.LANCZOS)
        h1 = h0.resize(s1.size, Image.LANCZOS)
        for rot in range(-90, 91, 5):
            s2 = np.array(s1.rotate(-rot, resample=Image.BICUBIC, expand=True))[..., 3] > 100
            h2 = np.array(h1.rotate(-rot, resample=Image.BICUBIC, expand=True))[..., 3] > 100
            for dy in range(-6, 7, 2):
                for dx in range(-6, 7, 2):
                    C = np.zeros((H, W), bool); X = round(dcx + dx - s2.shape[1] / 2); Y = round(dcy + dy - s2.shape[0] / 2)
                    xa, ya = max(X, 0), max(Y, 0); xb, yb = min(X + s2.shape[1], W), min(Y + s2.shape[0], H)
                    C[ya:yb, xa:xb] = s2[ya - Y:yb - Y, xa - X:xb - X]
                    Hh = np.zeros((H, W), bool); Hh[ya:yb, xa:xb] = h2[ya - Y:yb - Y, xa - X:xb - X]
                    Cp = C & ~Hh
                    v = .5 * (Cp & dp).sum() / max((Cp | dp).sum(), 1) + .5 * (Hh & dh).sum() / max((Hh | dh).sum(), 1)
                    if best is None or v > best[0]:
                        best = (v, dict(cx=round((X + s2.shape[1] / 2) / W, 4), cy=round((Y + s2.shape[0] / 2) / H, 4),
                                        w=round(stuk.width * sc / W, 4), rot=int(rot), flip=flip))
print(json.dumps(best[1]), 'IoU', round(best[0], 3))
