"""Bewerkingen op de bronkop (hoge resolutie): diepere schaduw over de ogen en knipperen.

schaduw(rgb, sterk): het gezicht boven een lijn net onder de ogen naar de bijna zwarte cel-schaduw van het ontwerp,
  de ogen zelf (amber en wit) blijven licht. Kap en tanden (licht) blijven zoals ze zijn.
knipper(rgb, open): het bovenooglid zakt; open 1 = open, 0,5 = half, 0 = dicht (een donker lidlijntje).
De oogvlakken en de schaduwlijn staan per bron in OGEN en LIJN (coordinaten in de bron).
"""
import numpy as np
import scipy.ndimage as nd
from matplotlib.colors import rgb_to_hsv

SCHADUWKLEUR = np.array([24, 14, 12], float)      # gemeten in het ontwerp 2dc8edd1 (voorhoofd in de kap)
OGEN = {'driekwart': [((205, 226), (21, 13)), ((151, 236), (12, 11))]}   # (midden, halve assen) per oog
LIJN = {'driekwart': ((130, 252), (240, 241))}     # schaduwgrens: twee punten, erboven is schaduw
LINKS = {'driekwart': ((122, 150), (134, 262))}    # rand van de kapvoering links: rechts hiervan is gezicht


def _hsv(rgb): return rgb_to_hsv(np.clip(rgb, 0, 255) / 255.)


def _ellips(shape, c, ab):
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    return ((xs - c[0]) / ab[0]) ** 2 + ((ys - c[1]) / ab[1]) ** 2 <= 1


def oogpixels(rgb, bron):
    """amber en wit binnen de oogellipsen: per oog een masker."""
    h = _hsv(rgb)
    amber = (h[..., 0] > 0.04) & (h[..., 0] < 0.17) & (h[..., 1] > 0.4) & (h[..., 2] > 0.42)
    wit = (h[..., 2] > 0.62) & (h[..., 1] < 0.4)
    out = []
    for c, ab in OGEN[bron]:
        e = _ellips(rgb.shape, c, ab)
        out.append(nd.binary_closing(e & (amber | wit), iterations=1) & e)
    return out


def schaduw(rgb, alpha, bron, sterk=0.85):
    h = _hsv(rgb)
    (x0, y0), (x1, y1) = LIJN[bron]
    ys, xs = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    boven = ys < y0 + (xs - x0) * (y1 - y0) / (x1 - x0)
    (lx0, ly0), (lx1, ly1) = LINKS[bron]
    boven &= xs > lx0 + (ys - ly0) * (lx1 - lx0) / (ly1 - ly0)
    huid = (((h[..., 0] < 0.06) | (h[..., 0] > 0.9)) & (h[..., 2] < 0.55) | (h[..., 2] < 0.16)) & (alpha > 0)  # huid of al donker, geen kapvoering
    beschermd = np.zeros(rgb.shape[:2], bool)
    for m in oogpixels(rgb, bron): beschermd |= nd.binary_dilation(m, iterations=1)
    r = (boven & huid & ~beschermd).astype(float)
    r = nd.gaussian_filter(r, 1.2) * huid * ~beschermd
    out = rgb.astype(float).copy()
    out = out * (1 - sterk * r[..., None]) + SCHADUWKLEUR * sterk * r[..., None]
    return out


def knipper(rgb, bron, open_):
    if open_ >= 0.99: return rgb
    out = rgb.astype(float).copy()
    for m in oogpixels(rgb, bron):
        if not m.any(): continue
        ys, xs = np.where(m); ya, yb = ys.min(), ys.max()
        M = nd.binary_dilation(m, iterations=2)
        Y = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]][0]
        lid = ya + 0.5 * (yb - ya) if open_ > 0 else ya + 0.65 * (yb - ya)
        dicht = M & ((Y < lid) if open_ > 0 else np.ones_like(M))
        out[dicht] = SCHADUWKLEUR
        lijn = M & (np.abs(Y - lid) < 1.8)
        out[lijn] = (8, 5, 5)
    return out
