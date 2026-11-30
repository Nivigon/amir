"""Na het weghalen van een schouderstuk dat over de bovenarm lag: de arm terug uit het originele frame (stokken-lijf).
python3 arm_terug.py met_stuk.png kaal.png origineel.png uit.png"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kleur
m = np.array(Image.open(sys.argv[1]).convert('RGBA')); k = np.array(Image.open(sys.argv[2]).convert('RGBA'))
o = np.array(Image.open(sys.argv[3]).convert('RGBA'))
zm, _ = kleur.zones(m); zk, _ = kleur.zones(k); H = m.shape[0]
weg = (m[..., 3] > 0) & ((k[..., 3] < 128) | ((zm == 3) | (zm == 6)) & ~((zk == 3) | (zk == 6)))
weg[int(.45 * H):] = False
weg = nd.binary_dilation(weg, iterations=2)
neem = weg & (o[..., 3] > 100) & (k[..., 3] < 250)
out = k.copy(); out[neem] = o[neem]; out[neem, 3] = 255
# zwarte omtrek om het teruggezette stuk aan de buitenkant
a = out[..., 3] > 128; rand = a & ~nd.binary_erosion(a, iterations=1) & nd.binary_dilation(neem, iterations=1)
out[rand, :3] = (20, 14, 12)
Image.fromarray(out).save(sys.argv[4]); print('arm px', int(neem.sum()))
