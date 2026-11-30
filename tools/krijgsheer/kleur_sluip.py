"""Kopie van kleur.py voor de sluipreparatie: dezelfde zones en Krijgsheer-kleuren, plus een tweede ronde die de
randpixels van een zone meeneemt (anti-aliasing van de hulpkleur tegen de zwarte lijn). Zonder die ronde bleven er gele
spikkels aan de rand van de schort (en blauwe en cyaan randjes bij broek en ijzer).
python3 kleur_sluip.py in.png uit.png [zones.png]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from kleur import ZONES, DOEL, VREF


def hsv(a):
    rgb = a[..., :3].astype(float) / 255
    mx = rgb.max(-1); mn = rgb.min(-1); d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = d > 1e-6
    hr = ((g - b) / np.where(m, d, 1)) % 6; hg = (b - r) / np.where(m, d, 1) + 2; hb = (r - g) / np.where(m, d, 1) + 4
    h = np.where(mx == r, hr, np.where(mx == g, hg, hb)) * 60
    return h, s, mx


def zones(a):
    h, s, mx = hsv(a)
    z = np.zeros(mx.shape, 'uint8')
    for i, _, hc, hm, smin, vmin in ZONES:
        dh = np.abs((h - hc + 180) % 360 - 180)
        z[(dh < hm) & (s > smin) & (mx > vmin) & (a[..., 3] > 0)] = i
    # tweede ronde: randpixels naast een zone, met een ruimere tint en zonder minimum aan helderheid
    for _ in range(2):
        for i, _, hc, hm, smin, vmin in ZONES:
            if i == 6:            # ivoor (groen) niet: dat grenst aan de huid en de groene stokken
                continue
            dh = np.abs((h - hc + 180) % 360 - 180)
            buur = nd.binary_dilation(z == i, iterations=2)
            z[(z == 0) & buur & (dh < hm * 2.2) & (s > 0.28) & (mx > 0.06) & (a[..., 3] > 0)] = i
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
        Image.fromarray(z).save(sys.argv[3])
