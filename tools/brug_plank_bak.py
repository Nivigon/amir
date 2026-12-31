#!/usr/bin/env python3
"""Maakt de brekende plank van de houten brug (BRUG_PLANK in de HTML): design/stad/brug_plank.png.

Slaat Reinier zijn bijl in de brug, dan breken er drie planken in plaats van dat er een hoop aarde ligt. Alles komt uit
de brug zelf (galerij.png, het middenstuk dat zich herhaalt), dus hout, naden en licht kloppen vanzelf.

Op één vel (dubbele maat van galerij.png):
    gat -1, 0, 1    het gat met de stompen, het donker eronder en het water: een versie per plank van de tegel
    voor -1, 0, 1   wat er voor het blad van de bijl hoort: de voorste stompen, de kopse kanten en de balk
    A, B, C         de plankhelften die omhoog schieten
    s1, s2, s3      de splinters

Daarnaast de witte versie voor Ishmul (tint_wit/): dezelfde tint als tools/tint_bak.py, maar het verse hout van de breuk
blijft warmer, dus hij staat met opzet niet in de lijst van tint_bak.py. En beide op halve grootte in klein/.

Na een wijziging aan galerij.png of aan TINT:

    python3 tools/brug_plank_bak.py       (drukt de maten voor BRUG_PLANK.vel af)
    python3 tools/decor_webp.py
    python3 tools/gen-offline-manifest.py

Vereist Pillow en numpy.
"""

import os
import random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from tint_bak import TINT, matrix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAAM = 'brug_plank.png'
S = 4                                   # werkmaat; het vel gaat er op de helft uit (dubbele bronmaat)
Y0, BW, BH = 40, 429, 170               # het doek: drie tegels van de brug breed, rij 40 tot 210 van galerij.png
MIDDEN = (1205, 1348)                   # de tegel (STAD.galerij.midden)
INK, VERS, VERS2, DIEP = (30, 20, 15, 255), (214, 178, 124, 255), (178, 136, 86, 255), (30, 24, 24, 255)
# de naden tussen de planken: x achteraan (rij 100) en vooraan (rij 157) op het doek
NADEN = [(50, 109), (101, 147), (147, 200), (193, 252), (241, 290), (290, 343)]
# hoeveel het midden van het gat opschuift per versie, tegenover versie 0 (vooraan op x 226)
SCHUIF = {-1: -52, 0: 0, 1: 45}


def bak_gat(bron, v):
    """(gat, voor) op het doek, met het gat een plank naar links (-1), in het midden (0) of naar rechts (1)."""
    naden, dx = NADEN[1 + v:5 + v], SCHUIF[v]
    t = bron.crop((MIDDEN[0], 0, MIDDEN[1], 293))
    base = Image.new('RGBA', (BW, 293))
    for i in range(3):
        base.alpha_composite(t, (143 * i, 0))
    base = base.crop((0, Y0, BW, Y0 + BH)).resize((BW * S, BH * S), Image.LANCZOS)
    rnd, r = random.Random(7), random.Random(3)

    def P(p):
        return [(x * S, (y - Y0) * S) for x, y in p]

    def leeg():
        return Image.new('RGBA', (BW * S, BH * S))

    def mask(poly):
        m = Image.new('L', (BW * S, BH * S))
        ImageDraw.Draw(m).polygon(P(poly), fill=255)
        return m

    def seam(a, q):
        return a[0] + (a[1] - a[0]) * q

    def pt(a, b, u, q):
        return seam(a, q) + (seam(b, q) - seam(a, q)) * u, 100 + 57 * q

    def rafel(a, b, q, n, amp, pieken):             # de gekartelde breuk over de breedte van een plank, langs de nerf
        return [pt(a, b, i / n, q + (pieken[i % len(pieken)] + r.uniform(-.15, .15)) * amp) for i in range(n + 1)]

    planken = [(naden[0], naden[1], .34, .80), (naden[1], naden[2], .24, 1.3), (naden[2], naden[3], .36, .84)]
    gat, voor, hol, achter_r, voor_r = leeg(), leeg(), Image.new('L', (BW * S, BH * S)), [], []
    for a, b, va, vv in planken:
        ra = rafel(a, b, va, 7, .13, [-.3, 1, -.6, .5, -1, .9, -.2])
        achter_r.append(ra)
        if vv < 1:
            rv = rafel(a, b, vv, 7, .10, [.6, -1, .4, -.4, .9, -.9, .3])
            poly = ra + rv[::-1]
        else:                                       # de middelste plank is tot en met zijn kopse kant weg
            rv = None
            poly = ra + [(seam(b, 1), 157), (seam(b, 1) - 1, 167), (seam(a, 1) + 1, 167), (seam(a, 1), 157)]
        voor_r.append(rv)
        hol = ImageChops.lighter(hol, mask(poly))

    # het donker onder het dek, met de achterbalk en een streep water
    d = Image.new('RGBA', gat.size, DIEP)
    dd = ImageDraw.Draw(d)
    for y in range(BH * S):
        k = y / S + Y0
        c = (58, 46, 38) if 112 < k < 127 else (26, 21, 22)
        if k >= 127:
            c = tuple(int(p + (q - p) * min(1, (k - 127) / 34)) for p, q in zip((24, 24, 28), (48, 84, 94)))
        dd.line((0, y, BW * S, y), fill=c + (255,))
    for _ in range(26):
        x, y, l = rnd.uniform(130, 290) + dx, rnd.uniform(138, 165), rnd.uniform(3, 10)
        dd.line(P([(x, y), (x + l, y)]), fill=(104, 150, 160, 255), width=3)
    gat.paste(d, (0, 0), hol)

    # de dikte van de achterste stompen: vers hout onder de breuk, dan inkt
    G = ImageDraw.Draw(gat)
    for ra, rv in zip(achter_r, voor_r):
        G.polygon(P(ra + [(x + 1, y + 5) for x, y in ra[::-1]]), fill=VERS2)
        G.polygon(P(ra + [(x + .4, y + 2.4) for x, y in ra[::-1]]), fill=VERS)
        G.line(P(ra), fill=INK, width=5)
        G.line(P([(x + 1, y + 5) for x, y in ra]), fill=INK, width=4)
        if rv:
            G.line(P(rv), fill=INK, width=7)
    rand = ImageChops.subtract(hol.filter(ImageFilter.MaxFilter(7)), hol)
    gat.paste(Image.new('RGBA', gat.size, INK), (0, 0), rand)
    for a, b, va, _ in planken:                     # barsten die doorlopen in de stompen
        for u in (.3, .68):
            G.line(P([pt(a, b, u + r.uniform(-.04, .04), va - j * .09) for j in range(4) if va - j * .09 > 0]), fill=INK, width=4)

    # voor: alles van het dek dat voor het blad hoort
    vm = Image.new('L', gat.size)
    D = ImageDraw.Draw(vm)
    D.rectangle(((168 + dx) * S, (168 - Y0) * S, (284 + dx) * S, BH * S), fill=255)
    for (a, b, _, _), rv in zip(planken, voor_r):
        if rv:
            D.polygon(P(rv + [(seam(b, 1), 157), (seam(b, 1), 168), (seam(a, 1), 168), (seam(a, 1), 157)]), fill=255)
    voor.paste(base, (0, 0), vm)
    V = ImageDraw.Draw(voor)
    for rv in voor_r:
        if rv:
            V.polygon(P(rv + [(x + .3, y + 2.6) for x, y in rv[::-1]]), fill=VERS)
            V.line(P(rv), fill=INK, width=5)
            for x, y in rv[2:6:2]:
                V.line(P([(x, y + 2), (x + 4, y + 7), (x + 5, y + 11)]), fill=INK, width=3)
    return gat, voor


def bak_stuk(hout, b, l, dik, pieken, tint, zaad):
    """Een losse plankhelft: lang hout uit de onderbalk, met een kopse kant en een gerafelde top."""
    r, m, n = random.Random(zaad), 16, len(pieken) - 1
    im = Image.new('RGBA', ((b + dik + 2 * m) * S, (l + 2 * m) * S))

    def q(p):
        return [((x + m) * S, (y + m) * S) for x, y in p]

    top = [(b * i / n, pieken[i]) for i in range(n + 1)]
    ImageDraw.Draw(im).polygon(q([(b, pieken[-1]), (b + dik, pieken[-1] + 3), (b + dik, l - 2), (b, l)]), fill=(74, 60, 50, 255))
    laag = Image.new('RGBA', im.size)
    laag.paste(hout.crop((0, 0, min(67, b), min(130, l))).resize((b * S, l * S), Image.LANCZOS), (m * S, m * S))
    laag = Image.fromarray(np.clip(np.array(laag).astype(float) * [tint, tint, tint, 1], 0, 255).astype('uint8'))
    mk = Image.new('L', im.size)
    ImageDraw.Draw(mk).polygon(q(top + [(b, l), (0, l)]), fill=255)
    im.paste(laag, (0, 0), mk)
    d = ImageDraw.Draw(im)
    d.polygon(q(top + [(x, y + r.uniform(7, 15)) for x, y in top][::-1]), fill=VERS)       # vers hout langs de breuk
    for x, y in top[1:-1]:
        d.line(q([(x, y + 1), (x + r.uniform(-1, 1), y + r.uniform(12, 26))]), fill=VERS2, width=5)
        d.line(q([(x + 1.5, y + 6), (x + 1.2, y + r.uniform(16, 30))]), fill=INK, width=3)
    d.line(q(top), fill=INK, width=6, joint='curve')
    d.line(q([top[-1], (b, l), (0, l), top[0]]), fill=INK, width=6, joint='curve')
    d.line(q([(b, pieken[-1]), (b + dik, pieken[-1] + 3), (b + dik, l - 2), (b, l)]), fill=INK, width=5, joint='curve')
    d.line(q([(2.5, pieken[0] + 16), (2.5, l - 2)]), fill=(196, 174, 150, 150), width=5)
    return im


def wit(im):
    """De tint van Ishmul erin; het verse hout blijft iets warmer dan de rest en het water blauw."""
    p = np.array(im).astype(float)
    c = p[..., :3]
    koel = c @ matrix(TINT['wit']).T
    warm = c @ matrix({'sepia': .05, 'verzadig': .78, 'helder': 1.12}).T
    water = c @ matrix({'sepia': 0, 'verzadig': .95, 'helder': 1.05}).T
    koel = np.where(c[..., 2:3] > c[..., 0:1] + 6, water, koel)
    k = np.clip(((c[..., 0] - c[..., 2]) - 48) / 25, 0, 1)[..., None]
    p[..., :3] = np.clip(koel * (1 - k) + warm * k, 0, 255)
    p[p[..., 3] == 0] = 0
    return Image.fromarray(p.astype('uint8'))


def main():
    bron = Image.open(os.path.join(ROOT, 'design/stad/galerij.png')).convert('RGBA')
    hout = bron.crop((560, 190, 690, 257)).rotate(90, expand=True)                          # de nerf staand
    hout = Image.fromarray(np.clip(np.array(hout).astype(float) * [1.42, 1.38, 1.33, 1], 0, 255).astype('uint8'))
    delen = {}
    for v in (-1, 0, 1):
        delen[f'gat{v}'], delen[f'voor{v}'] = bak_gat(bron, v)
    delen['A'] = bak_stuk(hout, 34, 112, 7, [22, 4, 30, 10, 34, 0, 18, 8], 1.0, 1)
    delen['B'] = bak_stuk(hout, 30, 84, 7, [10, 26, 2, 20, 30, 6, 24], .93, 2)
    delen['C'] = bak_stuk(hout, 15, 72, 5, [16, 0, 20, 6, 14], 1.05, 4)
    delen['s1'] = bak_stuk(hout, 8, 46, 3, [14, 0, 18], 1.1, 5)
    delen['s2'] = bak_stuk(hout, 11, 28, 3, [8, 0, 12, 4], 1, 6)
    delen['s3'] = bak_stuk(hout, 5, 34, 2, [10, 0, 6], 1.15, 8)
    # bijgesneden en op rijen gelegd; alles op even maten, zodat de helft (klein/) precies uitkomt
    vel, x, y, rij, maten = Image.new('RGBA', (1024, 1024)), 4, 4, 0, {}
    for n, im in delen.items():
        im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        l, b, r, o = im.getchannel('A').point(lambda a: 255 if a > 2 else 0).getbbox()
        l, b, r, o = l // 2 * 2, b // 2 * 2, min(im.width, (r + 1) // 2 * 2), min(im.height, (o + 1) // 2 * 2)
        if x + r - l + 4 > vel.width:
            x, y, rij = 4, y + rij + 4, 0
        vel.paste(im.crop((l, b, r, o)), (x, y))
        maten[n] = [x, y, r - l, o - b, l, b]                                               # plek op het vel, en waar het hoort op zijn eigen doek
        x, rij = x + r - l + 4, max(rij, o - b)
    vel = vel.crop((0, 0, vel.width, (y + rij + 5) // 2 * 2))
    for map_, im in (('design/stad', vel), ('design/stad/tint_wit', wit(vel))):
        im.save(os.path.join(ROOT, map_, NAAM), optimize=True)
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(os.path.join(ROOT, 'klein', map_, NAAM), optimize=True)
    print('vel', vel.size)
    print('  vel: { ' + ', '.join(f"'{n}': {m}" if '-' in n else f'{n}: {m}' for n, m in maten.items()) + ' },')


if __name__ == '__main__':
    main()
