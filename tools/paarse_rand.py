#!/usr/bin/env python3
# Haalt het paarse randje weg dat van het magenta van de Grok-clip is overgebleven (dorpelinge, dorpswachter).
#
#     python3 tools/paarse_rand.py karakters/dorpelinge karakters/dorpswachter
#
# Alleen punten vlak langs de rand van de figuur (RAND) waarvan rood en blauw allebei boven groen uitkomen, krijgen de kleur
# van het dichtstbijzijnde schone punt, even donker als ze waren. De maat en de rest van het beeld blijven gelijk, een palet ook.
# Slaat mappen met de naam bron over. Nog een keer draaien doet niets meer. Draai hierna tools/gen-offline-manifest.py.
import os, sys, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAND, PAARS = 4, 6

def paars(a, al):
    vol = np.pad(al > 40, 1)                                    # de rand van het beeld telt ook als rand van de figuur
    bij = (nd.distance_transform_cdt(vol, 'chessboard')[1:-1, 1:-1] <= RAND) & (al > 0)
    return bij, bij & (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > PAARS)

def schoon(im):
    vol = np.asarray(im.convert('RGBA')); a = vol[..., :3].astype(float); al = vol[..., 3]
    bij, fout = paars(a, al)
    if not fout.any(): return None, 0
    goed = (al > 200) & ~nd.binary_dilation(fout, np.ones((3, 3)))
    if not goed.any(): goed = (al > 200) & ~fout
    iy, ix = nd.distance_transform_edt(~goed, return_distances=False, return_indices=True)
    bron = a[iy, ix]; w = np.array([.3, .59, .11])
    # het paars zelf telt niet mee in hoe licht het punt was: neem groen als maat
    lichter = np.clip((a[..., 1] + 4) / (bron @ w + 4), 0.35, 1)[..., None]
    uit = vol.copy(); uit[..., :3] = np.where(fout[..., None], bron * lichter, a).round().astype('uint8')
    if im.mode != 'P': return Image.fromarray(uit), int(fout.sum())
    # een beeld met een palet houdt dat palet: alleen de paarse punten verwijzen voortaan naar een andere kleur eruit
    nr = np.asarray(im).copy(); pal = {}
    for i, plek in zip(*np.unique(nr, return_index=True)): pal[int(i)] = vol.reshape(-1, 4)[plek]
    ks = np.array(list(pal)); kl = np.array([pal[k] for k in ks], float)
    ks, kl = (x[(np.minimum(kl[:, 0], kl[:, 2]) - kl[:, 1] <= PAARS) & (kl[:, 3] > 0)] for x in (ks, kl))
    wens = np.dstack([uit[..., :3], al])[fout].astype(float)
    nr[fout] = ks[((wens[:, None] - kl[None]) ** 2 * [1, 1, 1, 2]).sum(-1).argmin(1)]
    nieuw = im.copy(); nieuw.putdata(nr.ravel().tolist())
    return nieuw, int(fout.sum())

if __name__ == '__main__':
    for m in sys.argv[1:]:
        n = k = 0
        for f in sorted(glob.glob(f'{ROOT}/{m}/**/*.png', recursive=True)):
            if '/bron/' in f: continue
            uit, c = schoon(Image.open(f)); n += 1
            if uit is not None: uit.save(f, optimize=True); k += 1
        print(f'{m}: {k} van {n} beelden schoongemaakt')
