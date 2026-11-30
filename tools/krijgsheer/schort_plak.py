"""De schort uit een Grok-proef (alleen zone 2 met omtrek) over het frame met de originele benen.
python3 schort_plak.py grok_uit.png benen.png uit.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
g = np.array(Image.open(sys.argv[1]).convert('RGBA')); b = np.array(Image.open(sys.argv[2]).convert('RGBA'))
z, _ = kleur.zones(g)
s = z == 2
lab, n = nd.label(s); sz = nd.sum(s, lab, range(1, n + 1)); s = lab == (np.argmax(sz) + 1)
s = nd.binary_fill_holes(s)
m = nd.binary_dilation(s, iterations=2) & (g[..., 3] > 0)
# de bovenrand onder de riem niet: de riem blijft die van het frame
zb, _ = kleur.zones(b); m &= ~(zb == 3)
out = b.copy(); out[m] = g[m]; out[m, 3] = np.maximum(b[m, 3], g[m, 3])
Image.fromarray(out).save(sys.argv[3]); print('schort px', int(s.sum()))
