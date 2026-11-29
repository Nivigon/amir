# Tau 1 sluipen: vacht en kap terug naar de vachtkleur van het ORIGINELE Amir, in elk frame dezelfde.
# Doelkleur: gemiddelde en spreiding (Lab) van de vachtpixels in de originele sluipframes, gemeten over alle 28.
# Per frame worden de beige Grok-pixels (kap en vacht) daarop gezet; DONKER (0 = origineel, >0 een tintje donkerder).
# Gebruik: python3 sluip_kleur.py in.png uit.png [donker]
import sys, glob, json, os
import numpy as np
from PIL import Image
from skimage.color import rgb2lab, lab2rgb
import scipy.ndimage as nd

ORIG = '/home/claude/amir/karakters/amir/stokken/sluipen/sluipen_*.png'
DOEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sluip_vachtkleur.json')


def beige_masker(x):
    r, g, b, a = [x[..., i].astype(int) for i in range(4)]
    return (a > 200) & (r > 110) & (g > 85) & (r > b + 30) & (g > b + 12)


def doel():
    if os.path.exists(DOEL):
        return json.load(open(DOEL))
    pix = []
    for f in sorted(glob.glob(ORIG)):
        x = np.asarray(Image.open(f).convert('RGBA'))
        m = nd.binary_erosion(beige_masker(x), iterations=1)
        pix.append(x[m][:, :3])
    lab = rgb2lab((np.concatenate(pix) / 255.0)[None])[0]
    d = {'mu': lab.mean(0).tolist(), 'sd': lab.std(0).tolist()}
    json.dump(d, open(DOEL, 'w'), indent=1)
    return d


def kleur(x, donker=0.0):
    d = doel(); mu_t, sd_t = np.array(d['mu']), np.array(d['sd'])
    mu_t = mu_t.copy(); mu_t[0] -= donker
    m = beige_masker(x)
    w = nd.gaussian_filter(nd.binary_dilation(m, iterations=1).astype(float), 0.8)
    lab = rgb2lab(x[..., :3] / 255.0)
    src = lab[m]; mu_s, sd_s = src.mean(0), src.std(0) + 1e-6
    nieuw = (lab - mu_s) / sd_s * sd_t + mu_t
    rgb = lab2rgb(nieuw) * 255
    uit = x.astype(float).copy()
    uit[..., :3] = rgb * w[..., None] + x[..., :3] * (1 - w[..., None])
    return uit.clip(0, 255).astype(np.uint8), mu_s, mu_t


if __name__ == '__main__':
    x = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
    donker = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    y, mu_s, mu_t = kleur(x, donker)
    Image.fromarray(y).save(sys.argv[2])
    print(sys.argv[2], 'Lab vacht was', np.round(mu_s, 1), 'nu', np.round(mu_t, 1))
