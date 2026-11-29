# Tau 1 sluipen: het onderlijf (alles onder de broeksband: broek, benen, voeten, stokken daar) komt pixel voor
# pixel uit het ORIGINELE frame, zodat de beweging exact het origineel is en daar niets kan flikkeren.
# Daarboven het aangeklede Grok-frame (kap, gezicht, vacht, schouders, armen). De Grok-vacht (beige) mag over
# de grens heen naar beneden hangen en ligt dan bovenop. Overgang over een paar pixels.
# Gebruik: python3 sluip_onder.py aangekleed.png frame_nr uit.png
import sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd

ORIG = '/home/claude/amir/karakters/amir/stokken/sluipen/sluipen_%02d.png'
OVERGANG = 6  # px


def band_y(o):
    """Bovenkant van de broek (paars) in het origineel: eerste rij met genoeg paarse pixels."""
    r, g, b, a = [o[..., i].astype(int) for i in range(4)]
    paars = (a > 200) & (b > r + 15) & (b > g + 25) & (b < 200)
    rij = paars.sum(1)
    return int(np.argmax(rij >= 6))


def beige(n):
    r, g, b, a = [n[..., i].astype(int) for i in range(4)]
    m = (a > 128) & (r > 120) & (g > 90) & (r > b + 35) & (g > b + 15)
    m = nd.binary_opening(m, iterations=1)
    return nd.binary_dilation(m, iterations=1)


def voeg(o, n, y0):
    h = o.shape[0]
    ys = np.arange(h)[:, None]
    w_o = np.clip((ys - y0) / OVERGANG, 0, 1)  # 0 boven de band, 1 eronder
    w_o = np.broadcast_to(w_o, o.shape[:2]).copy()
    w_o[beige(n)] = 0  # de vacht van Grok blijft altijd liggen
    w_o = nd.gaussian_filter(w_o, 0.7)
    def pm(x):
        x = x.astype(float); return np.dstack([x[..., :3] * x[..., 3:] / 255, x[..., 3]])
    P = pm(o) * w_o[..., None] + pm(n) * (1 - w_o[..., None])
    a = P[..., 3]
    rgb = np.where(a[..., None] > 1e-3, P[..., :3] / np.maximum(a, 1e-3)[..., None] * 255, 0)
    return np.dstack([rgb, a]).clip(0, 255).astype(np.uint8)


if __name__ == '__main__':
    src, k, uit = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    o = np.asarray(Image.open(ORIG % k).convert('RGBA'))
    n = np.asarray(Image.open(src).convert('RGBA'))
    y0 = band_y(o)
    Image.fromarray(voeg(o, n, y0)).save(uit)
    print(uit, 'broeksband y', y0)
