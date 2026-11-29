# Tau 1 sluipen: de knipper van het origineel (half bij 9 en 15, dicht 10-14) op de amberogen in de kapschaduw.
# Dicht = de gloed gaat uit: oogpixels worden de schaduwkleur eromheen, met een dun donker-amber ooglid-streepje.
# Half = de bovenste helft van elk oog dicht.
# Gebruik: python3 sluip_knipper.py in_map uit_map
import sys, os
import numpy as np
from PIL import Image
import scipy.ndimage as nd

KNIP = {9: 0.5, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 0.5}


def oogmasker(x):
    r, g, b, a = [x[..., i].astype(float) for i in range(4)]
    ys = np.where((a > 128).any(1))[0]; top = ys.min()
    lum = (r + g + b) / 3
    donker = nd.uniform_filter((lum < 60).astype(float), 11) > 0.30
    m = (a > 200) & (r > 120) & (g > 70) & (b < 0.55 * g) & (r - b > 90) & donker
    m[:top] = False; m[top + 55:] = False
    lab, n = nd.label(nd.binary_dilation(m, iterations=1))
    if n == 0:
        return m, []
    sz = nd.sum(m, lab, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sz)[::-1][:2] if sz[i] >= 3]
    return np.isin(lab, keep) & nd.binary_dilation(m, iterations=1), keep


def knipper(x, f):
    m, _ = oogmasker(x)
    if not m.any():
        return x, 0
    y = x.astype(float).copy()
    ys, xs = np.where(m)
    if f < 1:
        mid = ys.min() + (ys.max() - ys.min()) * f
        m = m & (np.arange(x.shape[0])[:, None] < mid)
    groot = nd.binary_dilation(m, iterations=2)
    ring = groot & ~nd.binary_dilation(m, iterations=1)
    schaduw = np.median(y[ring][:, :3], axis=0) if ring.any() else np.array([25, 18, 14.])
    w = nd.gaussian_filter(nd.binary_dilation(m, iterations=1).astype(float), 0.6)
    y[..., :3] = y[..., :3] * (1 - w[..., None]) + schaduw * w[..., None]
    # ooglid: dunne lijn op de onderkant van het dichte deel
    for lab_id in range(1, nd.label(m)[1] + 1):
        lm = nd.label(m)[0] == lab_id
        if lm.sum() < 2: continue
        yy, xx = np.where(lm)
        onder = int(yy.max()) if f >= 1 else int(np.median(yy))
        for xc in range(xx.min(), xx.max() + 1):
            y[onder, xc, :3] = [110, 70, 20]
    return y.clip(0, 255).astype(np.uint8), int(m.sum())


if __name__ == '__main__':
    src, uit = sys.argv[1], sys.argv[2]
    os.makedirs(uit, exist_ok=True)
    for k in range(28):
        x = np.asarray(Image.open(f'{src}/sluipen_{k:02d}.png').convert('RGBA'))
        if k in KNIP:
            x, n = knipper(x, KNIP[k]); print(k, KNIP[k], 'oogpx', n)
        else:
            m, _ = oogmasker(x); print(k, 'open, oogpx', int(m.sum()))
        Image.fromarray(x).save(f'{uit}/sluipen_{k:02d}.png')
