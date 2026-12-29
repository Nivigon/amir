#!/usr/bin/env python3
"""De elite speer met de Golden Opportunity (GS in index.html, notities/speer.md).

Uit de plaat van Tom (design/speer/gouden/bron/): speer.png (1510 bij 140, punt rechts, de as op y 69) en zwaard.png,
waar de koperen knop en ring vandaan komen. Het script
  1. zet de koperen knop en ring op het stokeinde en bindt de blauwe sjerp om de rode wikkeling (de losse einden tekent
     het spel zelf, want die waaien);
  2. bouwt jav.png op het doek van de Pathfinder (624 bij 69, de punt op y 34,5), iets dikker zodat de schacht even dik
     is als die van de gewone speer;
     en icoon.png voor de actiebalk;
  3. schrijft de speer in Amirs hand per hoek (karakters/amir/mkuki_spel/bron/gs_<hoek>.png), ook die van de klem-ren
     (gs_ren.png), en in los.json 'gs' waar op de lengte de groef begint en eindigt (g0, g1), waar de sjerp zit (b) en
     waar het blad begint (m), als deel van 0 (stokeinde) tot 1 (punt).

  python3 tools/gouden_speer.py
daarna tools/gen-offline-manifest.py.
"""
import json, math, os, re
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = os.path.join(ROOT, 'design/speer/gouden')
HAND = os.path.join(ROOT, 'karakters/amir/mkuki_spel')
KS = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3]
LS = [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8]
W, H, TIP_Y, Y = 624, 69, 34.5, 69          # het doek, en de as in de bron
DIKKER = 1.12
PLEK = {'g0': 1015, 'g1': 1335, 'b': 908, 'm': 1000}   # in px van de bron


def heel():
    """De speer met knop en gebonden sjerp, in bronpixels, met de punt helemaal rechts."""
    im = Image.open(os.path.join(MAP, 'bron/speer.png')).convert('RGBA')
    zw = Image.open(os.path.join(MAP, 'bron/zwaard.png')).convert('RGBA')
    uit = Image.new('RGBA', im.size); uit.alpha_composite(im)
    ring = zw.crop((325, 52, 343, 116)).resize((17, 58), Image.LANCZOS)
    for x in (88, 300): uit.alpha_composite(ring, (x, Y - 29))
    knop = zw.crop((2, 36, 92, 132)).resize((82, 88), Image.LANCZOS)
    uit.alpha_composite(knop, (6, Y - 44))
    d = ImageDraw.Draw(uit)
    for x0, y0, x1, y1, k in [(882, 38, 934, 100, '#10122a'), (887, 43, 929, 95, '#343a78'), (887, 50, 929, 58, '#6a72bd'), (887, 74, 929, 82, '#22264d')]:
        d.rectangle((x0, y0, x1, y1), fill=k)
    a = np.array(uit)[..., 3] > 60; xs = np.where(a.any(0))[0]
    return uit.crop((xs[0], 0, xs[-1] + 1, uit.height)), xs[0], xs[-1] + 1


def main():
    im, x0, x1 = heel(); s = W / im.width
    h = round(im.height * s * DIKKER); klein = im.resize((W, h), Image.LANCZOS)
    jav = Image.new('RGBA', (W, H)); jav.alpha_composite(klein, (0, max(0, round(TIP_Y - (Y + .5) * s * DIKKER))))
    jav.save(os.path.join(MAP, 'jav.png'), optimize=True)
    kop = jav.crop((355, 0, W, H)).resize((140, 36), Image.LANCZOS).rotate(40, expand=True, resample=Image.BICUBIC)
    ic = Image.new('RGBA', (96, 96), (58, 34, 14, 255)); dx, dy = (kop.width - 96) // 2, (kop.height - 96) // 2
    ic.alpha_composite(kop.crop((dx, dy, dx + 96, dy + 96))); ic.save(os.path.join(MAP, 'icoon.png'), optimize=True)
    # Brother's Blade, het zwaard van N'dondo waar Duka de speer van maakt (DZWAARD): voor in zijn handen, en het tasicoon
    zw = Image.open(os.path.join(MAP, 'bron/zwaard.png')).convert('RGBA')
    zw.resize((640, 106), Image.LANCZOS).save(os.path.join(MAP, 'zwaard.png'), optimize=True)
    z = zw.rotate(45, expand=True, resample=Image.BICUBIC); z = z.crop(z.getbbox()); z.thumbnail((184, 184), Image.LANCZOS)
    zi = Image.new('RGBA', (192, 192)); zi.alpha_composite(z, ((192 - z.width) // 2, (192 - z.height) // 2)); zi.save(os.path.join(MAP, 'zwaard_icoon.png'), optimize=True)
    plek = {k: (v - x0) * s for k, v in PLEK.items()}; rek = (140, 330)   # het stuk schacht dat langer wordt
    uit = {}
    def bewaar(b, hid, f): b.save(os.path.join(HAND, 'bron/gs_%s.png' % hid), optimize=True); uit[hid] = {k: round(f(v), 4) for k, v in plek.items()}
    bewaar(jav, 'proj', lambda v: v / W)
    for k in KS: bewaar(jav.resize((round(W * k), H), Image.LANCZOS), 'k%02d' % round(k * 100), lambda v: v / W)
    for l in LS:
        e = round(W * (l - 1)); n = Image.new('RGBA', (W + e, H))
        n.paste(jav.crop((0, 0, rek[0], H)), (0, 0)); n.paste(jav.crop((rek[0], 0, rek[1], H)).resize((rek[1] - rek[0] + e, H), Image.LANCZOS), (rek[0], 0))
        n.paste(jav.crop((rek[1], 0, W, H)), (rek[1] + e, 0))
        bewaar(n, 'l%03d' % round(l * 100), lambda v: (v + e) / (W + e))
    # de klem-ren: dezelfde diepte als speerbeeld in tools/mkuki_klem_bak.py, met de maten daar vandaan
    bron = open(os.path.join(ROOT, 'tools/mkuki_klem_bak.py')).read()
    r = re.search(r'^DIEP,GRIP,LEN,DQ=(.*)$', bron, re.M).group(1).split(',')
    C = dict(zip(('DIEP', 'GRIP', 'LEN', 'DQ'), map(float, r)))
    g, D, sn, cs = C['GRIP'] * W, C['DQ'] * W, math.sin(math.radians(C['DIEP'])), math.cos(math.radians(C['DIEP']))
    def P(u, v): r = u - g; k = D / (D - r * sn); return r * cs * k, (v - TIP_Y) * k
    a, b, top, bot = P(0, 0)[0], P(W, 0)[0], min(P(0, 0)[1], P(W, 0)[1]) - 2, max(P(0, H)[1], P(W, H)[1]) + 2
    pf = Image.open(os.path.join(HAND, 'bron/pf_ren.png')); bw, bh = pf.size; S = 4
    top = P(0, 0)[1] - 2; ox, oy = 2 - a, -top
    hoek = [((P(u, v)[0] + ox) * S, (P(u, v)[1] + oy) * S, u, v) for u, v in ((0, 0), (W, 0), (W, H), (0, H))]
    A, B = [], []
    for x, y, u, v in hoek: A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    c = np.linalg.solve(np.array(A), np.array(B))
    r = jav.transform((bw * S, bh * S), Image.PERSPECTIVE, c, Image.BICUBIC).resize((bw, bh), Image.LANCZOS)
    bewaar(r, 'ren', lambda v: (P(v, 0)[0] + ox) / bw)
    p = os.path.join(HAND, 'los.json'); L = json.load(open(p)); L['gs'] = uit; json.dump(L, open(p, 'w'), separators=(',', ':'))
    print('groef, sjerp en blad op jav.png:', {k: round(v, 1) for k, v in plek.items()}, 'ren', uit['ren'])


if __name__ == '__main__':
    main()
