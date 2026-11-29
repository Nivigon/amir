# Tau 1 sluipen: de ORIGINELE sluipframes aangekleed in het ontwerp (kap, schaduw, amberogen, vacht).
# Invoer: een Grok-uitsnede van 1000x1000 (beeldpx 400..1400, 75..1075 van het 1728x1152-beeld).
# Keyen op magenta, dan schaal en verschuiving zoeken met maximale IoU op het ONDERLIJF (benen, stokken, voeten),
# want daar moet de beweging exact het origineel blijven; kap en vacht mogen buiten de oude omtrek vallen.
# Gebruik: python3 sluip_aankleed.py grok_uitsnede.png frame_nr uit.png
import sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd
from skimage.transform import warp, AffineTransform

ORIG = '/home/claude/amir/karakters/amir/stokken/sluipen/sluipen_%02d.png'


def key(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / np.maximum(1, np.maximum(r, b)), 0, 1)
    a = np.clip((0.78 - mag) / (0.78 - 0.40), 0, 1)
    a = np.where(np.maximum(np.maximum(r, g), b) < 110, 1.0, a)  # donker (schaduw met paarse zweem) blijft dicht
    lab, n = nd.label(nd.binary_dilation(a > 0.3, iterations=2))
    if n > 1:
        sz = nd.sum(np.ones_like(a), lab, range(1, n + 1))
        a = a * (lab == (np.argmax(sz) + 1))
    kern = a > 0.97
    _, (iy, ix) = nd.distance_transform_edt(~kern, return_indices=True)
    rgb = f.copy()
    rand = ~kern
    rgb[rand] = f[iy[rand], ix[rand]]  # despill: randkleur van binnenuit
    return np.dstack([rgb, a * 255])


def onder(m, frac=0.42):
    ys = np.where(m.any(1))[0]
    y0 = ys.min() + frac * (ys.max() - ys.min())
    m = m.copy(); m[:int(y0)] = False
    return m


def fit(K, o):
    mo = o[..., 3] > 128
    mk = K[..., 3] > 128
    # vacht en kap tellen niet mee bij het passen: die zijn juist anders dan het origineel (lange achtervacht)
    r, g, b = K[..., 0], K[..., 1], K[..., 2]
    mk = mk & ~((r > 110) & (g > 85) & (r > b + 30) & (g > b + 12))
    mo = mo & ~((o[..., 0] > 110) & (o[..., 1] > 85) & (o[..., 0] > o[..., 2] + 30) & (o[..., 1] > o[..., 2] + 12))
    yo, xo = np.where(mo); yk, xk = np.where(mk)
    # beginschaal uit de bekende opschaling: origineel (alfa-bbox) -> 820 px hoog op 1650x1100 -> Grok 1728x1152
    ya = np.where(o[..., 3].any(1) if o[..., 3].ndim == 2 else o[..., 3] > 128)[0]
    hoog = np.where((o[..., 3] > 128).any(1))[0]
    s0 = (hoog.max() - hoog.min() + 1) / (820 * 1728 / 1650)
    mo_o = onder(mo)
    best = None
    def probeer(S, tx, ty):
        T = AffineTransform(scale=S, translation=(tx, ty))
        w = warp(mk.astype(float), T.inverse, output_shape=mo.shape, order=0) > 0.5
        w = onder(w) if w.any() else w
        return (w & mo_o).sum() / max(1, (w | mo_o).sum()), T
    # grof
    for ds in np.linspace(0.9, 1.1, 11):
        S = s0 * ds
        bx = xo.mean() - xk.mean() * S; by = yo.max() - yk.max() * S
        for dx in range(-20, 21, 4):
            for dy in range(-12, 13, 4):
                r = probeer(S, bx + dx, by + dy)
                if best is None or r[0] > best[0]: best = r
    # fijn
    S0 = best[1].scale[0]; tx0, ty0 = best[1].translation
    for ds in np.linspace(0.985, 1.015, 7):
        for dx in np.arange(-3, 3.5, 1):
            for dy in np.arange(-3, 3.5, 1):
                r = probeer(S0 * ds, tx0 + dx, ty0 + dy)
                if r[0] > best[0]: best = r
    return best


def plaats(K, T, shape):
    # eerst antialiased verkleinen (voorvermenigvuldigd, Lanczos), dan alleen nog een kleine restschaal plus verschuiving
    L = K.copy(); L[..., :3] *= L[..., 3:] / 255
    S = T.scale[0]; h, w0 = L.shape[:2]
    nw, nh = max(1, round(w0 * S)), max(1, round(h * S))
    klein = np.dstack([np.asarray(Image.fromarray(L[..., c].astype(np.float32), 'F').resize((nw, nh), Image.LANCZOS))
                       for c in range(4)])
    R = AffineTransform(scale=(w0 * S / nw, h * S / nh)) + AffineTransform(translation=T.translation)
    w = np.dstack([warp(klein[..., c], R.inverse, output_shape=shape, order=1, preserve_range=True) for c in range(4)])
    w[..., 3] = w[..., 3].clip(0, 255)
    a = w[..., 3:] / 255
    rgb = np.where(a > 1e-3, w[..., :3] / np.maximum(a, 1e-3), 0)
    return np.dstack([rgb, a[..., 0] * 255]).clip(0, 255).astype(np.uint8)


if __name__ == '__main__':
    src, k, uit = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    o = np.asarray(Image.open(ORIG % k).convert('RGBA')).astype(float)
    K = key(np.asarray(Image.open(src).convert('RGB')).astype(float))
    v, T = fit(K, o)
    Image.fromarray(plaats(K, T, o.shape[:2])).save(uit)
    print(uit, 'IoU onderlijf', round(v, 3), 'schaal', round(T.scale[0], 4), 'verschuiving', np.round(T.translation, 1))
