"""Groene stokken per frame: uit het speelframe (met stokken) het deel dat niet bij het lijf hoort, als groene laag
op het canvas van het lijf (594x301). Volgorde: stok achter (achter het lijf) en voor (erover), gescheiden op of het
stokpixel in het originele lijf boven of onder het lijf lag.
python3 stokgroen.py set  -> /home/claude/kh/stok/<set>_NN_{achter,voor}.png"""
import sys, glob, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
S = sys.argv[1]
R = '/home/claude/amir/karakters/amir/stokken'
os.makedirs('/home/claude/kh/stok', exist_ok=True)
for p in sorted(glob.glob(f'{R}/bron/lijf/{S}_*.png')):
    n = p[-6:-4]
    L = np.array(Image.open(p).convert('RGBA')).astype(int)
    G = np.array(Image.open(f'{R}/{S}/{S}_{n}.png').convert('RGBA')).astype(int)
    # beste verschuiving van lijf in speelframe (zelfde schaal)
    best = None
    la = L[..., 3] > 128
    for dy in range(76, 89):
        for dx in range(-6, 8):
            ys, xs = np.nonzero(la)
            yy, xx = ys + dy, xs + dx
            ok = (yy >= 0) & (yy < G.shape[0]) & (xx >= 0) & (xx < G.shape[1])
            d = np.abs(G[yy[ok], xx[ok], :3] - L[ys[ok], xs[ok], :3]).mean()
            if best is None or d < best[0]:
                best = (d, dx, dy)
    _, dx, dy = best
    # speelframe terug op het lijfcanvas
    Gc = np.zeros_like(L)
    y0, x0 = max(0, -dy), max(0, -dx)
    sub = G[max(0, dy):max(0, dy) + L.shape[0], max(0, dx):max(0, dx) + L.shape[1]]
    Gc[y0:y0 + sub.shape[0], x0:x0 + sub.shape[1]] = sub
    stok = (Gc[..., 3] > 100) & ((L[..., 3] < 60) | (np.abs(Gc[..., :3] - L[..., :3]).sum(-1) > 90))
    stok = nd.binary_opening(stok, iterations=1)
    lab, k = nd.label(stok); sz = nd.sum(stok, lab, range(1, k + 1))
    stok = np.isin(lab, [i + 1 for i in range(k) if sz[i] > 60])
    voor = stok & (L[..., 3] > 60)
    for nm, m in (('alles', stok), ('voor', voor)):
        o = np.zeros_like(L); o[m] = [0, 255, 0, 255]
        o[nd.binary_dilation(m, iterations=1) & ~m] = [0, 90, 0, 255]
        Image.fromarray(o.astype('uint8')).save(f'/home/claude/kh/stok/{S}_{n}_{nm}.png')
    print(n, dx, dy, round(best[0], 1), int(stok.sum()))
