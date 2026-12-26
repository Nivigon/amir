# De stadswacht van Kofara: de beelden van de wacht van Ishmul (karakters/stadswacht/) in indigo en meekraprood (Tom,
# 26-12-2026, kleur 6). De mantel wordt indigo; sjaal, sjerp, cape en de wikkel om de speer worden rood. De rest blijft gelijk.
# python3 tools/wacht_kofara.py [--proef blad.png]      Nodig: numpy, scipy, pillow. Slapen doet hij niet, dus die set ontbreekt.
import os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
BRON, UIT = 'karakters/stadswacht', 'karakters/stadswacht_kofara'
SETS = ['adem', 'adem_r', 'sjerp', 'straat', 'speer', 'draai', 'slag']
JAS, ROOD = np.array((40, 60, 122.)), np.array((158, 48, 40.))
SPEER = 283                                           # boven deze rij alleen de punt van de speer en het hoofd: daar is geen mantel
def stukken(m, n):                                    # alleen aaneengesloten stukken van minstens n px (geen spikkels op de steel)
    L, k = nd.label(m, np.ones((3, 3))); g = np.bincount(L.ravel()); g[0] = 0
    return (g >= n)[L]
def kleur(im):
    a = np.array(im.convert('RGBA')).astype(float); H = a[..., :3]; vol = a[..., 3] > 0
    r, g, b = H[..., 0], H[..., 1], H[..., 2]; mx, mn = H.max(2), H.min(2); s = (mx - mn) / np.maximum(mx, 1)
    y = np.mgrid[:a.shape[0], :a.shape[1]][0]
    blauw = vol & (b > r * 1.25) & (g > r * 1.1) & (s > .38) & (mx > 24) & (g - r > 8)
    blauw = stukken(blauw, 12)
    grijs = vol & (s < .45) & (mx < 115) & (y > SPEER) & (b >= r * .92) & ~blauw
    jas = stukken(grijs, 160)
    jas |= nd.binary_closing(jas, iterations=2) & vol & (s < .6) & (mx < 125) & (y > SPEER) & (b >= r * .8) & ~blauw   # gaatjes in de mantel
    # een pixel aan de rand van beide: de kleur van wat er het meest omheen ligt
    o = H.copy()
    for m, k, ref, gm in ((jas, JAS, 58, .85), (blauw, ROOD, 112, .9)):
        w = np.minimum(1, nd.gaussian_filter(m.astype(float), .5) * (1 + .5 * m))[..., None]
        n = np.minimum(255, np.clip((mx / ref) ** gm, 0, 1.7)[..., None] * k)
        o = o * (1 - w) + n * w
    return Image.fromarray(np.dstack([np.clip(o, 0, 255), a[..., 3]]).round().astype('uint8'))
def een(p):
    s, f = p; os.makedirs(f'{UIT}/{s}', exist_ok=True)
    kleur(Image.open(f'{BRON}/{s}/{f}')).save(f'{UIT}/{s}/{f[:-4]}.webp', quality=80, method=6, alpha_quality=90)
if __name__ == '__main__':
    if '--proef' in sys.argv:
        L = [('adem', 0), ('draai', 8), ('draai', 14), ('draai', 19), ('draai', 30), ('slag', 20), ('slag', 36), ('sjerp', 35), ('speer', 40)]
        W = Image.new('RGB', (247 * 9, 640), (176, 136, 96))
        for i, (s, n) in enumerate(L): q = kleur(Image.open(f'{BRON}/{s}/{s}_{n:02d}.png')); W.paste(q, (i * 247, 0), q)
        W.save(sys.argv[sys.argv.index('--proef') + 1]); sys.exit()
    with ProcessPoolExecutor() as P: list(P.map(een, [(s, f) for s in SETS for f in sorted(os.listdir(f'{BRON}/{s}'))], chunksize=8))
