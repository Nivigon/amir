"""Hulpkleuren -> zonekaart en Krijgsheer-kleuren.
python3 kleur.py in.png uit.png [zones.png]
Zones (index in zonekaart R): 1 broek, 2 schort, 3 ijzer, 4 leer, 5 vacht, 6 ivoor."""
import sys, numpy as np, colorsys
from PIL import Image
# (naam, tint-midden in graden, tint-marge, min S, min V)
ZONES = [(1, 'broek', 225, 18, .55, .25), (2, 'schort', 52, 10, .55, .45), (3, 'ijzer', 186, 12, .45, .35),
         (4, 'leer', 0, 10, .55, .25), (5, 'vacht', 26, 10, .65, .45), (6, 'ivoor', 120, 30, .55, .3)]
DOEL = {1: (58, 54, 58), 2: (128, 32, 30), 3: (92, 96, 102), 4: (104, 64, 38), 5: (206, 176, 128), 6: (232, 222, 190)}
VREF = {1: .78, 2: .92, 3: .85, 4: .70, 5: .95, 6: .80}


def zones(a):
    rgb = a[..., :3].astype(float) / 255
    mx = rgb.max(-1); mn = rgb.min(-1); d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.zeros_like(mx)
    m = d > 1e-6
    hr = ((g - b) / np.where(m, d, 1)) % 6; hg = (b - r) / np.where(m, d, 1) + 2; hb = (r - g) / np.where(m, d, 1) + 4
    h = np.where(mx == r, hr, np.where(mx == g, hg, hb)) * 60
    z = np.zeros(mx.shape, 'uint8')
    for i, _, hc, hm, smin, vmin in ZONES:
        dh = np.abs((h - hc + 180) % 360 - 180)
        z[(dh < hm) & (s > smin) & (mx > vmin) & (a[..., 3] > 0)] = i
    return z, mx


def kleur(a, doel=DOEL):
    z, v = zones(a)
    out = a.copy().astype(float)
    for i, c in doel.items():
        k = z == i
        f = np.clip(v[k] / VREF[i], 0, 1.25)[:, None]
        out[k, :3] = np.clip(np.array(c)[None] * f, 0, 255)
    return out.astype('uint8'), z


if __name__ == '__main__':
    a = np.array(Image.open(sys.argv[1]).convert('RGBA'))
    o, z = kleur(a)
    Image.fromarray(o).save(sys.argv[2])
    if len(sys.argv) > 3:
        Image.fromarray(np.dstack([z * 40, z * 40, z * 40, (a[..., 3] > 0) * 255]).astype('uint8')).save(sys.argv[3])
