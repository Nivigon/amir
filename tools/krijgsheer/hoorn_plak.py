"""Tweede hoorn uit de schortpas van Grok (die tekent vaak BEIDE hoorns) op het frame.
python3 hoorn_plak.py grok_uit.png frame.png uit.png
Neemt de groene stukken (zone 6) die op het schouderstuk staan en in het frame nog niet bestaan, met omtrek."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
g = np.array(Image.open(sys.argv[1]).convert('RGBA')); b = np.array(Image.open(sys.argv[2]).convert('RGBA'))
H = g.shape[0]
zg, _ = kleur.zones(g); zb, _ = kleur.zones(b)
# schouderstuk: grootste ijzerstuk in de bovenste helft (van het frame zelf)
ij = (zb == 3); ij[H // 2:] = False
lab, n = nd.label(ij)
if n == 0: print('geen schouderstuk'); Image.fromarray(b).save(sys.argv[3]); sys.exit()
sz = nd.sum(ij, lab, range(1, n + 1)); sch = lab == (np.argmax(sz) + 1)
yy, xx = np.nonzero(sch); y0, y1, x0, x1 = yy.min(), yy.max(), xx.min(), xx.max()
hb = zb == 6
hg = zg == 6; lab, n = nd.label(hg); m = np.zeros_like(hg); nieuw = 0
for i in range(1, n + 1):
    c = lab == i; cy, cx = np.nonzero(c)
    if c.sum() < 25: continue
    # hoorn: staat boven/op het schouderstuk en raakt het (binnen 6 px)
    if cy.max() > y0 + (y1 - y0) * .6 or cx.max() < x0 - 6 or cx.min() > x1 + 6: continue
    if not (nd.binary_dilation(c, iterations=6) & sch).any(): continue
    if (c & nd.binary_dilation(hb, iterations=2)).sum() > .4 * c.sum(): continue   # bestaat al
    m |= c; nieuw += 1
m = nd.binary_dilation(nd.binary_fill_holes(m), iterations=2) & (g[..., 3] > 0)
m &= ~(zb == 3) | (zg == 6)    # het schouderstuk van het frame blijft voor, behalve waar de hoorn erop staat
out = b.copy(); out[m] = g[m]; out[m, 3] = np.maximum(b[m, 3], g[m, 3])
Image.fromarray(out).save(sys.argv[3]); print('hoorns erbij', nieuw, 'px', int(m.sum()))
