"""Kopie van paar.terug voor de sluipreparatie, met een vaste schaal en verschuiving.
python3 paar_sluip.py naam grok.png sc dx dy  -> naam_uit.png (zelfde canvas als paar.terug)
Nodig als de IoU-zoektocht de voeten onder de rand van het canvas zet (sluipen 16 en 19)."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kh
from PIL import Image
from scipy import ndimage as nd
from paar import CW, CH, BOX

naam, grokpad = sys.argv[1], sys.argv[2]
sc, dx, dy = float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
m = json.load(open(naam + '.json'))
g = np.array(Image.open(grokpad).convert('RGB').resize((CW, CH), Image.LANCZOS))
k = kh.key(g)
al = k[..., 3] > 60; al[:, :BOX[0]] = False
lab, n = nd.label(al); sz = nd.sum(al, lab, range(1, n + 1))
keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 0.04 * sz.max()])
keep = nd.binary_dilation(keep, iterations=2) & (k[..., 3] > 0)
f = k.copy(); f[~keep, 3] = 0
o = kh.laad(m['pad']); H, W = o.shape[:2]; P = 80
cx0, cy0 = m['px'] + m['w'] / 2, m['py'] + m['h'] / 2
ss = m['s'] * sc
f2 = np.asarray(Image.fromarray(f).resize((round(CW / ss), round(CH / ss)), Image.LANCZOS))
ox = m['x0'] + m['w'] / 2 / m['s'] - cx0 / ss + P
oy = m['y0'] + m['h'] / 2 / m['s'] - cy0 / ss + P
C = np.zeros((H + 2 * P, W + 2 * P, 4), 'uint8')
x, y = int(round(ox + dx)), int(round(oy + dy))
xa, ya = max(x, 0), max(y, 0)
xb, yb = min(x + f2.shape[1], C.shape[1]), min(y + f2.shape[0], C.shape[0])
C[ya:yb, xa:xb] = f2[ya - y:yb - y, xa - x:xb - x]
cand = C[P:P + H, P:P + W]
Image.fromarray(cand).save(naam + '_uit.png')
a = cand[..., 3] > 100
print(os.path.basename(naam), round(kh.iou(a, o[..., 3] > 100), 3), 'onderkant', np.where(a.any(1))[0].max())
