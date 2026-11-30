"""Neemt uit een Grok-pas (al teruggezet met paar.py terug) alleen het gebied van de oude schouder over: daar loopt de vacht
door en zit de bovenarm. De rest van het frame blijft zoals het was (het nieuwe schouderstuk dus ook).
python3 vacht_plak.py grok_uit.png frame.png schouder_fout.png uit.png [rand]
  schouder_fout: het frame van voor de wissel (met het oude stuk), daaruit komt het gebied; rand: extra pixels (standaard 8)."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kleur

g = np.array(Image.open(sys.argv[1]).convert('RGBA')); b = np.array(Image.open(sys.argv[2]).convert('RGBA'))
f = np.array(Image.open(sys.argv[3]).convert('RGBA')); rand = int(sys.argv[5]) if len(sys.argv) > 5 else 8
z, _ = kleur.zones(f); H, W = z.shape
lab, n = nd.label(z == 3); best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() < .45 * H and (best is None or len(yy) > best[0]): best = (len(yy), i)
P = lab == best[1]
lab6, n6 = nd.label(z == 6)
for i in range(1, n6 + 1):
    c = lab6 == i
    if c.sum() > 60 and (c & nd.binary_dilation(P, iterations=5)).any(): P |= c
R = nd.binary_dilation(nd.binary_fill_holes(P), iterations=rand)
# niet over het nieuwe stuk aan de andere kant
zb, _ = kleur.zones(b); R &= ~nd.binary_dilation((zb == 3) | (zb == 6), iterations=2) | nd.binary_dilation(P, iterations=2)
# zachte overgang
w = nd.gaussian_filter(R.astype(float), 1.5)[..., None]
out = (b.astype(float) * (1 - w) + g.astype(float) * w).astype('uint8')
Image.fromarray(out).save(sys.argv[4]); print('gebied', int(R.sum()))
