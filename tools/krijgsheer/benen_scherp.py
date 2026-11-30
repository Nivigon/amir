"""Originele benen scherp maken in de stijl van de Krijgsheer (Grok-cel): gladde omtrek (alfa gladgestreken en hard
afgesneden), de broek in 3 vlakke tinten, de huid in 3 vlakke tinten, en een donkere lijn langs de rand en langs de
naad broek/huid. Alleen onder de riem; de schort (geel) blijft zoals hij is.
python3 benen_scherp.py in.png uit.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kleur
a = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
z, v = kleur.zones(a.astype('uint8'))
H, W = z.shape
# onderkant riem
lab, n = nd.label(z == 3); best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() > .35 * H and (best is None or np.ptp(xx) > best[0]): best = (np.ptp(xx), i)
rb = np.nonzero(lab == best[1])[0].max()
onder = np.zeros((H, W), bool); onder[rb + 1:] = True
schort = nd.binary_dilation(z == 2, iterations=2)
werk = onder & ~schort
# gladde rand: alfa vervagen en op 50% hard afsnijden
al = a[..., 3] / 255
alg = nd.gaussian_filter(al, 1.1)
nieuw = alg > .5
broek = (z == 1)
broek = nd.binary_closing(nd.binary_opening(broek, iterations=1), iterations=2) & nieuw
huid = nieuw & ~broek
uit = a.copy()
def vlak(m, basis):
    vv = nd.gaussian_filter(v, 1.0)[m]
    q = np.digitize(vv, np.quantile(vv, [.25, .6]))       # 3 tinten
    f = np.array([.72, .88, 1.0])[q]
    return (np.array(basis)[None] * f[:, None])
bh = (a[..., :3][huid & werk & (al > .5)]).mean(0) if (huid & werk & (al > .5)).any() else np.array([90, 55, 40])
m = broek & werk; uit[m, :3] = vlak(m, [0x20, 0x50, 0xFF]); uit[m, 3] = 255
m = huid & werk; uit[m, :3] = vlak(m, bh * 1.15); uit[m, 3] = 255
uit[werk & ~nieuw, 3] = 0
# lijnen: buitenrand en naad broek/huid
rand = nieuw & ~nd.binary_erosion(nieuw, iterations=2)
naad = broek & nd.binary_dilation(huid, iterations=1) | huid & nd.binary_dilation(broek, iterations=1)
lijn = (rand | naad) & werk
uit[lijn, :3] = [22, 14, 12]; uit[lijn, 3] = 255
Image.fromarray(np.clip(uit, 0, 255).astype('uint8')).save(sys.argv[2])
