#!/usr/bin/env python3
"""Waar een speer in het lijf van Reinier 1 zit, per frame (REI.speer in het spel, zie notities/reinier.md).

Een geworpen speer die Reinier raakt blijft steken (stap 3 van het plan). Net als bij de baviaan (BAV_VALSPEER,
tools/baviaan_speer_anker.py) hoort daar per frame een punt bij, want de houdingen verschillen te veel voor een
vast punt: de uitval, de draaizwaai, het lostrekken gehurkt. Dit script zoekt het zelf:

- de bovenkant van zijn tulband (de hoogste rij crème pixels) en het midden van de tulband daaronder;
- het zwaartepunt van zijn hele silhouet (de mantel weegt het zwaarst, dat ligt rond zijn heup);
- de borst ligt op BORST van de tulband naar dat zwaartepunt, dus ook goed als hij voorover hangt;
- op die rij de aaneengesloten strook lijf door de borst: links is de ingang van voren (hij kijkt naar links),
  rechts de ingang in zijn rug, elk RAND pixels het lijf in en hooguit HALF van de borst (anders telt een arm of de
  steel van de bijl op die rij mee).

Schrijft per frame [voor-x, rug-x, y] in spritepixels van het eigen frame naar reinier.json, sleutel `speer`,
en met --blad een contactblad om na te kijken. De doodsbeelden niet: sterft hij, dan valt de speer eruit.

    python3 tools/rei_speer_anker.py [--blad uit.png]
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

MAP = os.path.join(os.path.dirname(__file__), '..', 'enemies', 'reinier')
SETS = ['idle', 'loop', 'run', 'stop', 'hit', 'uit', 'feint', 'draai', 'draai360', 'ruk', 'hijg']
BORST = 0.62     # van de tulband naar het zwaartepunt
RAND = 6         # zoveel pixels het lijf in
HALF = 48        # hooguit zo ver van de borst: een arm of de steel van de bijl op die rij telt niet als lijf


def frames(m, k):
    L = m[k]
    return [L[i] for i in range(len(L))] if isinstance(L, list) else [L[i] for i in sorted(L, key=int)]


def anker(naam):
    a = np.asarray(Image.open(os.path.join(MAP, naam + '.webp')).convert('RGBA')).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    vol = al > 128
    creme = vol & (r > 175) & (g > 150) & (b > 110) & (r - b < 95) & (r >= g)
    rijen = np.where(creme.sum(1) >= 4)[0]
    top = rijen[0]
    ys, xs = np.nonzero(creme[top:top + 45])
    hx, hy = xs.mean(), top + 12
    ys, xs = np.nonzero(vol)
    cx, cy = xs.mean(), ys.mean()
    bx, by = hx + (cx - hx) * BORST, hy + (cy - hy) * BORST
    y = int(round(by)); rij = vol[y]
    x = int(round(bx))
    if not rij[x]:                                  # net naast het lijf: de dichtstbijzijnde pixel op die rij
        vs = np.nonzero(rij)[0]; x = int(vs[np.argmin(abs(vs - x))])
    l = x
    while l > 0 and rij[l - 1]: l -= 1
    rr = x
    while rr < len(rij) - 1 and rij[rr + 1]: rr += 1
    return [max(l + RAND, x - HALF), min(rr - RAND, x + HALF), y]


def main():
    pad = os.path.join(MAP, 'reinier.json')
    m = json.load(open(pad))
    uit = {}
    for k in SETS:
        for f in frames(m, k):
            if f[0] not in uit: uit[f[0]] = anker(f[0])
    m['speer'] = uit
    with open(pad, 'w') as fh: json.dump(m, fh, separators=(',', ':'))
    print(len(uit), 'frames')
    if '--blad' in sys.argv:
        blad = sys.argv[sys.argv.index('--blad') + 1]
        cel, cols = 230, 12
        namen = list(uit)
        sheet = Image.new('RGB', (cols * cel, ((len(namen) + cols - 1) // cols) * cel), (205, 205, 205))
        for n, nm in enumerate(namen):
            im = Image.open(os.path.join(MAP, nm + '.webp')).convert('RGBA')
            c = Image.new('RGBA', im.size, (205, 205, 205, 255)); c.alpha_composite(im)
            d = ImageDraw.Draw(c); l, r, y = uit[nm]
            d.line([(l - 60, y), (l, y)], fill=(255, 0, 0), width=4)
            d.line([(r, y), (r + 60, y)], fill=(0, 0, 255), width=4)
            c.thumbnail((cel, cel))
            sheet.paste(c, ((n % cols) * cel, (n // cols) * cel))
            ImageDraw.Draw(sheet).text(((n % cols) * cel + 3, (n // cols) * cel + 3), nm, fill=(0, 0, 0))
        sheet.save(blad)


if __name__ == '__main__':
    main()
