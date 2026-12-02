#!/usr/bin/env python3
"""De maskers van Kovu voor de aura (KOVU_AURA): per stokframe alleen de knots, wit op doorzichtig.

Kovu zit in de voorste vuist van karakters/amir/stokken_kovu1/; hetzelfde frame in karakters/amir/stokken/
heeft daar de gewone stok. Het verschil tussen die twee is Kovu (plus wat ruis waar de oude stok achter de arm
liep), en het grootste aaneengesloten stuk daarvan is de knots zelf. Kovu staat in alle vier de Kovu-sets op
dezelfde plek, dus deze maskers gelden ook voor kovu_klauw, kovu_goud en kovu_ardhi.

Schrijft karakters/amir/kovu_aura/<set>/<frame>.png, op hetzelfde canvas als de stokframes (511x384). Alleen
de grote set: de aura wordt geblurd, en het spel valt voor klein/ vanzelf terug op deze (stokBankMaak).

    python3 tools/kovu_aura_masker.py              alles opnieuw
    python3 tools/kovu_aura_masker.py --blad map   ook een contactblad per set om na te kijken
"""
import argparse, os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOVU = os.path.join(ROOT, 'karakters/amir/stokken_kovu1')
GEWOON = os.path.join(ROOT, 'karakters/amir/stokken')
UIT = os.path.join(ROOT, 'karakters/amir/kovu_aura')
DREMPEL = 40      # som van de verschillen in RGBA waarboven een pixel anders is


def grootste(aan):
    # het grootste aaneengesloten stuk (8 buren), zonder scipy
    h, w = aan.shape
    lab = np.zeros((h, w), np.int32)
    best, bestN, n = 0, 0, 0
    for y0, x0 in zip(*np.nonzero(aan)):
        if lab[y0, x0]:
            continue
        n += 1; lab[y0, x0] = n; st = [(y0, x0)]; c = 0
        while st:
            y, x = st.pop(); c += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < h and 0 <= xx < w and aan[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n; st.append((yy, xx))
        if c > bestN:
            best, bestN = n, c
    return lab == best if best else None


def masker(kovu, gewoon):
    a = np.asarray(gewoon.convert('RGBA')).astype(int)
    b = np.asarray(kovu.convert('RGBA')).astype(int)
    anders = (np.abs(a - b).sum(2) > DREMPEL) & (b[:, :, 3] > 60)
    groot = grootste(anders)
    if groot is None:
        return None
    m = Image.fromarray((groot * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    groot = (np.asarray(m) > 0) & (b[:, :, 3] > 30)   # gaatjes in de knots dicht
    uit = np.zeros(b.shape, np.uint8)
    uit[groot] = (255, 255, 255, 255)
    return Image.fromarray(uit)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--blad', help='map voor contactbladen')
    arg = ap.parse_args()
    tel = 0
    for s in sorted(os.listdir(KOVU)):
        d = os.path.join(KOVU, s)
        if not os.path.isdir(d):
            continue
        os.makedirs(os.path.join(UIT, s), exist_ok=True)
        blad = []
        for f in sorted(os.listdir(d)):
            if not f.endswith('.png'):
                continue
            g = os.path.join(GEWOON, s, f)
            if not os.path.exists(g):
                print('LET OP: geen gewoon frame voor', s, f); continue
            k = Image.open(os.path.join(d, f))
            m = masker(k, Image.open(g))
            if m is None:
                print('LET OP: geen Kovu gevonden in', s, f); m = Image.new('RGBA', k.size)
            m.save(os.path.join(UIT, s, f), optimize=True)
            tel += 1
            if arg.blad:
                k = k.convert('RGBA'); groen = Image.new('RGBA', k.size, (40, 255, 80, 170))
                blad.append(Image.composite(groen, k, m.split()[3]))
        if arg.blad and blad:
            os.makedirs(arg.blad, exist_ok=True)
            w, h = blad[0].size; kol = 6; rij = (len(blad) + kol - 1) // kol
            c = Image.new('RGBA', (w * kol // 2, h * rij // 2), (200, 160, 110, 255))
            for i, im in enumerate(blad):
                c.alpha_composite(im.resize((w // 2, h // 2)), ((i % kol) * w // 2, (i // kol) * h // 2))
            c.save(os.path.join(arg.blad, s + '.png'))
    print(tel, 'maskers in', os.path.relpath(UIT, ROOT))


if __name__ == '__main__':
    sys.exit(main())
