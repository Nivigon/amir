#!/usr/bin/env python3
# Het houten oefenzwaard van de sparringpartner (SPAR, de les met Full Circle): dezelfde bandiet, alleen het blad van zijn
# zwaard is hout in plaats van staal.
#
#     python3 tools/bandiet_hout.py
#
# Uit enemies/bandiet/ komt enemies/bandiet_hout/ (en klein/), alleen de sets die hij gebruikt (SETS, gelijk aan BAN_HOUT_SETS in
# index.html); de rest haalt het spel uit de gewone map. Het blad is de grootste vlek van fel, bijna kleurloos staal; de
# blauwe weerschijn en de donkere rand die eraan vastzitten gaan mee, de ogen (klein) niet. Draai hierna tools/gen-offline-manifest.py.
import os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from multiprocessing import Pool

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SETS = ['run', 'slag', 'flinch', 'idle', 'idle_in', 'walk', 'schouder_sta']
HOUT = np.array([(38, 22, 12), (112, 70, 36), (164, 110, 60), (206, 154, 94)], float)

def maak(pad):
    im = Image.open(pad).convert('RGBA'); a = np.asarray(im).astype(float).copy()
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); L = (0.3 * r + 0.59 * g + 0.11 * b) / 255
    staal = (al > 60) & (L > 0.34) & ((mx - mn) < 0.38 * mx)
    lab, n = nd.label(staal, np.ones((3, 3)))
    if not n: return im, 0
    maten = nd.sum(staal, lab, range(1, n + 1)); kern = np.isin(lab, [i + 1 for i, m in enumerate(maten) if m >= max(160, 0.12 * maten.max())])
    # de weerschijn en de rand: wat blauwig of grijs is, vlak bij de kern en niet donkerblauw als het gewaad
    bij = nd.binary_dilation(kern, np.ones((3, 3)), 5) & (al > 0)
    kern |= nd.binary_closing(kern, np.ones((3, 3)), 4) & (b > r)          # de blauwe glans midden in het blad
    rood = (r > b * 1.18) & (L > 0.12)
    blad = kern | (bij & ~rood & (L > 0.17)) | (nd.binary_dilation(kern, np.ones((3, 3)), 2) & (al > 0) & ~rood)
    t = np.clip(L * 1.12, 0, 1); x = np.array([0, 0.35, 0.65, 1])
    for k in range(3): a[..., k] = np.where(blad, np.interp(t, x, HOUT[:, k]), a[..., k])
    return Image.fromarray(a.round().astype('uint8')), int(kern.sum())

def een(f):
    s, naam = f.split('/')[-2], os.path.basename(f)
    im, n = maak(f)
    for basis, k in ((ROOT, 1), (ROOT + '/klein', 0.5)):
        doel = f'{basis}/enemies/bandiet_hout/{s}'; os.makedirs(doel, exist_ok=True)
        uit = im if k == 1 else im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        # volle kleur als webp: met een palet van 256 kleuren werd zijn jas korrelig, en als png is het vier keer zo groot
        uit.save(f'{doel}/{naam[:-4]}.webp', quality=90, method=4)
    return n, naam

if __name__ == '__main__':
    alle = [f for s in SETS for f in sorted(glob.glob(f'{ROOT}/enemies/bandiet/{s}/*.png'))]
    with Pool(3) as p: uit = p.map(een, alle, 4)
    print(len(alle), 'beelden klaar, zonder blad:', ' '.join(naam for n, naam in uit if not n) or 'geen')
