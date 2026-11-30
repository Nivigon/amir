"""Raster 2x2 voor Grok: linksboven de kostuumreferentie (hulpkleuren), de andere drie tegels drie frames.

python3 raster.py bouw werk/naam pad1 pad2 pad3 [--draai i,j]   -> werk/naam.png + .json
python3 raster.py terug werk/naam grok.png                       -> werk/naam_<i>.png (op het eigen canvas), print IoU
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kh
from PIL import Image
from scipy import ndimage as nd

REF = '/home/claude/kh/ref_hulp.png'
CW, CH = 1650, 1100
TW, TH = CW // 2, CH // 2
TEGELS = [(1, 0), (0, 1), (1, 1)]      # (kolom, rij) van de drie frames; (0,0) is de referentie
VUL = 0.86


def bouw(naam, paden, draai=()):
    C = Image.new('RGB', (CW, CH), (255, 0, 255))
    ref = Image.open(REF); s = TH * VUL / ref.height
    ref = ref.resize((int(ref.width * s), int(ref.height * s)), Image.LANCZOS)
    C.paste(Image.fromarray(kh.op_magenta(np.asarray(ref))), ((TW - ref.width) // 2, (TH - ref.height) // 2))
    meta = {'frames': []}
    for i, p in enumerate(paden):
        a = kh.laad(p)
        if i in draai:
            a = a[::-1, ::-1].copy()
        ys, xs = np.where(a[..., 3] > 30); x0, y0 = int(xs.min()), int(ys.min())
        c = a[y0:ys.max() + 1, x0:xs.max() + 1]
        s = min(TH * VUL / c.shape[0], TW * VUL / c.shape[1])
        im = Image.fromarray(c).resize((round(c.shape[1] * s), round(c.shape[0] * s)), Image.LANCZOS)
        col, row = TEGELS[i]
        px = col * TW + (TW - im.width) // 2; py = row * TH + (TH - im.height) // 2
        C.paste(Image.fromarray(kh.op_magenta(np.asarray(im))), (px, py))
        meta['frames'].append({'pad': p, 's': s, 'px': px, 'py': py, 'x0': x0, 'y0': y0,
                               'w': im.width, 'h': im.height, 'draai': i in draai, 'tegel': [col, row]})
    C.save(naam + '.png')
    json.dump(meta, open(naam + '.json', 'w'), indent=1)


def _figuur(k, box):
    x0, y0, x1, y1 = box
    al = k[y0:y1, x0:x1, 3] > 60
    lab, n = nd.label(al)
    if n == 0:
        return None
    sz = nd.sum(al, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 0.04 * sz.max()])
    keep = nd.binary_dilation(keep, iterations=2) & (k[y0:y1, x0:x1, 3] > 0)
    out = k[y0:y1, x0:x1].copy(); out[~keep, 3] = 0
    return out


def terug(naam, grokpad, zoek=30):
    meta = json.load(open(naam + '.json'))
    g = np.array(Image.open(grokpad).convert('RGB'))
    fy, fx = g.shape[0] / CH, g.shape[1] / CW
    g = np.array(Image.fromarray(g).resize((CW, CH), Image.LANCZOS))
    k = kh.key(g)
    res = []
    for i, m in enumerate(meta['frames']):
        col, row = m['tegel']
        f = _figuur(k, (col * TW, row * TH, (col + 1) * TW, (row + 1) * TH))
        o = kh.laad(m['pad'])
        if m['draai']:
            o = o[::-1, ::-1].copy()
        H, W = o.shape[:2]
        bx, by = m['px'] - col * TW, m['py'] - row * TH
        P = 60
        best = None
        cy0 = by + m['h'] / 2; cx0 = bx + m['w'] / 2          # midden van de figuur in de tegel
        for sc in (0.95, 0.98, 1.01, 1.04, 1.07, 1.10):
            ss = m['s'] * sc
            f2 = np.asarray(Image.fromarray(f).resize((round(TW / ss), round(TH / ss)), Image.LANCZOS))
            # tegelpunt (cx0, cy0) hoort bij het originele punt (x0 + w/2/s, y0 + h/2/s)
            ox = m['x0'] + m['w'] / 2 / m['s'] - cx0 / ss + P
            oy = m['y0'] + m['h'] / 2 / m['s'] - cy0 / ss + P
            for dy in range(-12, 13, 2):
                for dx in range(-12, 13, 2):
                    C = np.zeros((H + 2 * P, W + 2 * P, 4), 'uint8')
                    x, y = int(round(ox + dx)), int(round(oy + dy))
                    xa, ya = max(x, 0), max(y, 0)
                    xb, yb = min(x + f2.shape[1], C.shape[1]), min(y + f2.shape[0], C.shape[0])
                    C[ya:yb, xa:xb] = f2[ya - y:yb - y, xa - x:xb - x]
                    cand = C[P:P + H, P:P + W]
                    v = kh.iou(cand[..., 3] > 100, o[..., 3] > 100)
                    if best is None or v > best[0]:
                        best = (v, cand.copy(), sc, dx, dy)
        v, cand, sc, dx, dy = best
        # fijn: 1 px
        if m['draai']:
            cand = cand[::-1, ::-1].copy()
        uit = '%s_%d.png' % (naam, i)
        Image.fromarray(cand).save(uit)
        res.append((os.path.basename(m['pad']), round(v, 3), sc, dx, dy))
    for r in res:
        print(*r)
    json.dump(res, open(naam + '_iou.json', 'w'))


if __name__ == '__main__':
    if sys.argv[1] == 'bouw':
        dr = ()
        a = sys.argv[3:]
        if '--draai' in a:
            j = a.index('--draai'); dr = tuple(int(x) for x in a[j + 1].split(',')); a = a[:j] + a[j + 2:]
        bouw(sys.argv[2], a, dr)
    else:
        terug(sys.argv[2], sys.argv[3])
