"""Een frame groot rechts, de kostuumreferentie (hulpkleuren) klein linksboven. Grok kleedt het grote frame aan.

python3 paar.py bouw naam pad [--draai]   -> naam.png + naam.json
python3 paar.py terug naam grok.png       -> naam_uit.png (op het eigen canvas van pad), print IoU
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kh
from PIL import Image
from scipy import ndimage as nd

REF = '/home/claude/kh/ref_hulp.png'
CW, CH = 1650, 1100
BOX = (560, 0, 1650, 1100)          # waar het grote frame staat
FW, FH = 1000, 960


def bouw(naam, pad, draai=False, ref=None):
    C = Image.new('RGB', (CW, CH), (255, 0, 255))
    ref = Image.open(ref or REF)
    if ref.mode == 'RGBA':
        ref = ref.crop(ref.getbbox()); s = 500 / ref.height
    ref = ref.resize((int(ref.width * s), 500), Image.LANCZOS)
    if ref.width > 500:
        s2 = 500 / ref.width; ref = ref.resize((500, int(ref.height * s2)), Image.LANCZOS)
    C.paste(Image.fromarray(kh.op_magenta(np.asarray(ref))), (40, 40))
    a = kh.laad(pad)
    if draai:
        a = a[::-1, ::-1].copy()
    ys, xs = np.where(a[..., 3] > 30); x0, y0 = int(xs.min()), int(ys.min())
    c = a[y0:ys.max() + 1, x0:xs.max() + 1]
    s = min(FH / c.shape[0], FW / c.shape[1])
    im = Image.fromarray(c).resize((round(c.shape[1] * s), round(c.shape[0] * s)), Image.LANCZOS)
    px = (BOX[0] + BOX[2]) // 2 - im.width // 2; py = (CH - im.height) // 2
    C.paste(Image.fromarray(kh.op_magenta(np.asarray(im))), (px, py))
    C.save(naam + '.png')
    json.dump({'pad': pad, 's': s, 'px': px, 'py': py, 'x0': x0, 'y0': y0, 'w': im.width, 'h': im.height,
               'draai': draai}, open(naam + '.json', 'w'))


def terug(naam, grokpad):
    m = json.load(open(naam + '.json'))
    g = np.array(Image.open(grokpad).convert('RGB').resize((CW, CH), Image.LANCZOS))
    k = kh.key(g)
    x0b, y0b, x1b, y1b = BOX
    al = k[..., 3] > 60
    al[:, :x0b] = False
    lab, n = nd.label(al)
    sz = nd.sum(al, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 0.04 * sz.max()])
    keep = nd.binary_dilation(keep, iterations=2) & (k[..., 3] > 0)
    f = k.copy(); f[~keep, 3] = 0
    o = kh.laad(m['pad'])
    if m['draai']:
        o = o[::-1, ::-1].copy()
    H, W = o.shape[:2]
    P = 80
    cx0, cy0 = m['px'] + m['w'] / 2, m['py'] + m['h'] / 2
    best = None
    for sc in (0.94, 0.97, 1.0, 1.03, 1.06, 1.09):
        ss = m['s'] * sc
        f2 = np.asarray(Image.fromarray(f).resize((round(CW / ss), round(CH / ss)), Image.LANCZOS))
        ox = m['x0'] + m['w'] / 2 / m['s'] - cx0 / ss + P
        oy = m['y0'] + m['h'] / 2 / m['s'] - cy0 / ss + P
        for dy in range(-14, 15, 2):
            for dx in range(-14, 15, 2):
                C = np.zeros((H + 2 * P, W + 2 * P, 4), 'uint8')
                x, y = int(round(ox + dx)), int(round(oy + dy))
                xa, ya = max(x, 0), max(y, 0)
                xb, yb = min(x + f2.shape[1], C.shape[1]), min(y + f2.shape[0], C.shape[0])
                if xb <= xa or yb <= ya:
                    continue
                C[ya:yb, xa:xb] = f2[ya - y:yb - y, xa - x:xb - x]
                cand = C[P:P + H, P:P + W]
                v = kh.iou(cand[..., 3] > 100, o[..., 3] > 100)
                if best is None or v > best[0]:
                    best = (v, cand.copy(), sc, dx, dy)
    v, cand, sc, dx, dy = best
    if m['draai']:
        cand = cand[::-1, ::-1].copy()
    Image.fromarray(cand).save(naam + '_uit.png')
    print(os.path.basename(naam), round(v, 3), sc, dx, dy)
    return v


if __name__ == '__main__':
    if sys.argv[1] == 'bouw':
        r = sys.argv[sys.argv.index('--ref') + 1] if '--ref' in sys.argv else None
        bouw(sys.argv[2], sys.argv[3], '--draai' in sys.argv, r)
    else:
        terug(sys.argv[2], sys.argv[3])
