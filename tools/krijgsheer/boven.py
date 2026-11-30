"""Bovenlijf opnieuw vanaf het origineel, als de arm- en romphouding van de Krijgsheer is gaan zwerven.
Het blote origineel boven de riem (vacht al in hulporanje) + de Krijgsheer vanaf de riem (benen, riem, schort).
Grok tekent dat schoon en zet de armkappen en de verf erop (tekst kh_boven); het origineel is de maat.

python3 boven.py prep NN          -> W/up NN_in.png (+ .json): invoer voor Grok
python3 boven.py terug NN tegel   -> hulp/<set>/<set>_NN.png (Grok boven de riem, de Krijgsheer eronder), print IoU
python3 boven.py meet [set]       -> per frame de omtrek van het bovenlijf tegen het origineel (FOUT onder 0,75)
"""
import sys, os, json, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kh, kleur
from PIL import Image
from scipy import ndimage as nd

S = os.environ.get('S', 'stapslag')
W = '/home/claude/kh/w'
K = '/home/claude/amir/karakters/amir/krijgsheer'
ORIG = '/home/claude/amir/karakters/amir/stokken/bron/lijf/%s_%s.png'
GRENS = .75


def riem(kr):
    """Boven- en onderkant van de riem (cyaan, breedste vlek in de onderste 65 procent)."""
    z, _ = kleur.zones(kr); H = kr.shape[0]
    lab, n = nd.label(z == 3); bb = None
    for i in range(1, n + 1):
        yy, xx = np.nonzero(lab == i)
        if yy.mean() > .35 * H and (bb is None or np.ptp(xx) > bb[0]): bb = (np.ptp(xx), i)
    yy = np.nonzero(lab == bb[1])[0]
    return int(yy.min()), int(yy.max())


def vacht_oranje(o):
    """De lichte beige vacht van het origineel naar hulporanje, met zijn eigen schaduw."""
    rgb = o[..., :3].astype(float) / 255; mx = rgb.max(-1); mn = rgb.min(-1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = (mx > .5) & (s > .12) & (s < .65) & (r >= g) & (g >= b) & (o[..., 3] > 100)
    lab, n = nd.label(m); sz = nd.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 40])
    m = nd.binary_closing(m, iterations=1) & (o[..., 3] > 0) & (mx > .38)
    u = o.copy(); f = np.clip(mx[m] / .82, .35, 1)[:, None]
    u[m, :3] = (np.array([255, 122, 0])[None] * f).astype('uint8')
    return u


def prep(nn):
    o = kh.laad(ORIG % (S, nn)); kr = kh.laad('%s/hulp/%s/%s_%s.png' % (K, S, S, nn))
    rt, rb = riem(kr)
    bov = vacht_oranje(o); bov[rt + 2:, :, 3] = 0
    ond = kr.copy(); ond[:rt + 2, :, 3] = 0
    lab, n = nd.label(ond[..., 3] > 0); sz = nd.sum(ond[..., 3] > 0, lab, range(1, n + 1))
    ond[lab != np.argmax(sz) + 1, 3] = 0                 # losse stukken oude arm op riemhoogte weg
    z, _ = kleur.zones(ond); rr = np.arange(ond.shape[0])[:, None]
    blauw = np.median(ond[(z == 3) & (rr >= rt) & (rr <= rb)][:, :3], 0).astype('uint8')
    ond[(z == 5) & (rr <= rb + 2), :3] = blauw              # oude vacht over de riem wordt riem
    ond[(z == 5) & (rr > rb + 2), 3] = 0
    a = ond.astype(float); al = bov[..., 3:4] / 255.
    a[..., :3] = bov[..., :3] * al + a[..., :3] * (1 - al); a[..., 3] = np.maximum(a[..., 3], bov[..., 3])
    a = a.astype('uint8'); Image.fromarray(a).save('%s/up%s_samen.png' % (W, nn))
    ys, xs = np.nonzero(a[..., 3] > 30); box = [int(xs.min()) - 10, int(ys.min()) - 10, int(xs.max()) + 11, int(ys.max()) + 11]
    c = Image.fromarray(a).crop(box); s = min(1450 / c.width, 1000 / c.height)
    c2 = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
    C = Image.new('RGB', (1650, 1100), (255, 0, 255)); px = (1650 - c2.width) // 2; py = (1100 - c2.height) // 2
    C.paste(Image.fromarray(kh.op_magenta(np.asarray(c2))), (px, py)); C.save('%s/up%s_in.png' % (W, nn))
    json.dump({'box': box, 's': s, 'px': px, 'py': py, 'w': c2.width, 'h': c2.height, 'rt': rt, 'rb': rb},
              open('%s/up%s_in.json' % (W, nn), 'w'))
    print('%s/up%s_in.png' % (W, nn))


def terug(nn, tegel):
    m = json.load(open('%s/up%s_in.json' % (W, nn)))
    g = np.array(Image.open(tegel).convert('RGB').resize((1650, 1100), Image.LANCZOS)); k = kh.key(g)
    lab, n = nd.label(k[..., 3] > 60); sz = nd.sum(k[..., 3] > 60, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > .05 * sz.max()])
    keep = nd.binary_dilation(keep, iterations=2) & (k[..., 3] > 0); k[~keep, 3] = 0
    samen = kh.laad('%s/up%s_samen.png' % (W, nn)); H, Wd = samen.shape[:2]; ref = samen[..., 3] > 100
    x0, y0, x1, y1 = m['box']; best = None
    for sc in (.96, .98, 1.0, 1.02, 1.04):
        ss = m['s'] * sc
        k2 = np.array(Image.fromarray(k).resize((round(1650 / ss), round(1100 / ss)), Image.LANCZOS))
        cx = (x0 + x1) / 2 - (m['px'] + m['w'] / 2) / ss; cy = (y0 + y1) / 2 - (m['py'] + m['h'] / 2) / ss
        for dy in range(-6, 7):
            for dx in range(-6, 7):
                C = np.zeros((H, Wd, 4), 'uint8'); X, Y = int(round(cx + dx)), int(round(cy + dy))
                xa, ya = max(X, 0), max(Y, 0); xb, yb = min(X + k2.shape[1], Wd), min(Y + k2.shape[0], H)
                C[ya:yb, xa:xb] = k2[ya - Y:yb - Y, xa - X:xb - X]
                v = kh.iou(C[..., 3] > 100, ref)
                if best is None or v > best[0]: best = (v, C)
    v, gr = best
    kr = kh.laad('%s/hulp/%s/%s_%s.png' % (K, S, S, nn)); rt = m['rb'] - 1    # Grok tot en met de riem
    os.makedirs('%s/bron/voor_boven' % K, exist_ok=True)
    oud = '%s/bron/voor_boven/%s_%s.png' % (K, S, nn)
    if not os.path.exists(oud): Image.fromarray(kr).save(oud)
    kr = kh.laad(oud)
    uit = kr.astype(float); uit[:rt + 3, :, 3] = 0
    bo = gr.astype(float); bo[rt + 3:, :, 3] = 0
    al = bo[..., 3:4] / 255.
    uit[..., :3] = bo[..., :3] * al + uit[..., :3] * (1 - al); uit[..., 3] = np.maximum(uit[..., 3], bo[..., 3])
    Image.fromarray(np.clip(uit, 0, 255).astype('uint8')).save('%s/hulp/%s/%s_%s.png' % (K, S, S, nn))
    print('IoU uitlijning', round(v, 3))


def meet(s=S):
    fout = 0
    for p in sorted(glob.glob('%s/hulp/%s/%s_*.png' % (K, s, s))):
        nn = p[-6:-4]; o = kh.laad(ORIG % (s, nn))[..., 3] > 128; a = kh.laad(p)
        rt, _ = riem(a); b = a[..., 3] > 128
        v = kh.iou(o[:rt], b[:rt]); f = v < GRENS; fout += f
        print('%s_%s boven %.3f %s' % (s, nn, v, 'FOUT' if f else 'OK'))
    print('FOUT', fout)


if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'prep': prep(sys.argv[2])
    elif c == 'terug': terug(sys.argv[2], sys.argv[3])
    else: meet(*sys.argv[2:3])
