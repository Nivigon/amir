#!/usr/bin/env python3
"""Tijdelijke winkeliconen voor de upgrades van de Pathfinder (160x160, zoals items/winkel/ardhiroots.png).

pfmerk.png: Marked Prey, het rode vaantje (design/speer/pathfinder/vaantje_3.png) aan een stokje.
pfwond.png: Open Wound, een bloeddruppel met een glimlicht en een paar spatjes.
pfzweep.png: Lashproof, een opgerolde zweep met een rode streep erdoor.
Draaien: python3 tools/pf_upgrade_iconen.py, daarna python3 tools/gen-offline-manifest.py.
"""
from PIL import Image, ImageDraw, ImageFilter
import os

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HIER)
UIT = os.path.join(ROOT, 'items', 'winkel')
N = 160
S = 4                                   # supersampling, dan verkleinen voor zachte randen


def merk():
    im = Image.new('RGBA', (N * S, N * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # het stokje: donker hout met een lichte kant
    x0, y0, y1, w = 62 * S, 18 * S, 146 * S, 7 * S
    d.rounded_rectangle([x0, y0, x0 + w, y1], radius=3 * S, fill=(74, 47, 26, 255), outline=(38, 22, 10, 255), width=2 * S)
    d.line([x0 + 2 * S, y0 + 4 * S, x0 + 2 * S, y1 - 4 * S], fill=(120, 82, 48, 255), width=2 * S)
    vaan = Image.open(os.path.join(ROOT, 'design', 'speer', 'pathfinder', 'vaantje_3.png')).convert('RGBA')
    k = (100 * S) / vaan.height
    vaan = vaan.resize((round(vaan.width * k), round(vaan.height * k)), Image.LANCZOS)
    # het knoopje van stand 3 (PATHFINDER.vaan[2] in de HTML: 76.6, 4.3) aan de top van het stokje
    kx, ky = 76.6 * k, 4.3 * k
    im.alpha_composite(vaan, (round(x0 + w / 2 - kx), round(y0 + 6 * S - ky)))
    return im.resize((N, N), Image.LANCZOS)


def wond():
    im = Image.new('RGBA', (N * S, N * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, top, r = 80 * S, 18 * S, 40 * S
    cy = 104 * S
    # de druppel: een cirkel onderaan en een punt bovenaan
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(138, 16, 22, 255))
    d.polygon([(cx, top), (cx - r * 0.93, cy - r * 0.38), (cx + r * 0.93, cy - r * 0.38)], fill=(138, 16, 22, 255))
    rand = im.split()[3].filter(ImageFilter.MaxFilter(2 * S + 1))
    onder = Image.new('RGBA', im.size, (58, 6, 10, 255))
    onder.putalpha(rand)
    onder.alpha_composite(im)
    im = onder
    d = ImageDraw.Draw(im)
    # schaduw onderin en een glimlicht linksboven
    d.ellipse([cx - r * 0.55, cy + r * 0.15, cx + r * 0.75, cy + r * 0.85], fill=(104, 10, 16, 200))
    d.ellipse([cx - r * 0.55, cy - r * 0.55, cx - r * 0.2, cy - r * 0.05], fill=(240, 150, 150, 220))
    # spatjes
    for (x, y, rr) in [(34, 140, 6), (128, 136, 5), (122, 58, 4), (40, 70, 3)]:
        d.ellipse([(x - rr) * S, (y - rr) * S, (x + rr) * S, (y + rr) * S], fill=(138, 16, 22, 255), outline=(58, 6, 10, 255), width=S)
    return im.resize((N, N), Image.LANCZOS)


def zweep():
    im = Image.new('RGBA', (N * S, N * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # het handvat
    d.rounded_rectangle([28 * S, 98 * S, 46 * S, 146 * S], radius=5 * S, fill=(74, 47, 26, 255), outline=(38, 22, 10, 255), width=2 * S)
    d.line([33 * S, 104 * S, 33 * S, 140 * S], fill=(120, 82, 48, 255), width=2 * S)
    # het leer: een paar lussen die uitlopen in een dunne punt
    for (box, start, eind, w) in [((40, 40, 120, 110), 150, 400, 7), ((60, 52, 112, 98), 170, 420, 6), ((74, 62, 104, 90), 190, 440, 5)]:
        bx = [v * S for v in box]
        d.arc(bx, start, eind, fill=(38, 22, 10, 255), width=(w + 3) * S)
        d.arc(bx, start, eind, fill=(150, 98, 56, 255), width=w * S)
    d.line([37 * S, 98 * S, 46 * S, 84 * S], fill=(38, 22, 10, 255), width=9 * S)
    d.line([37 * S, 98 * S, 46 * S, 84 * S], fill=(150, 98, 56, 255), width=6 * S)
    # de rode streep: hij houdt je speer niet meer tegen
    d.line([30 * S, 30 * S, 132 * S, 132 * S], fill=(58, 6, 10, 255), width=17 * S)
    d.line([30 * S, 30 * S, 132 * S, 132 * S], fill=(200, 40, 30, 255), width=11 * S)
    return im.resize((N, N), Image.LANCZOS)


if __name__ == '__main__':
    merk().save(os.path.join(UIT, 'pfmerk.png'))
    wond().save(os.path.join(UIT, 'pfwond.png'))
    zweep().save(os.path.join(UIT, 'pfzweep.png'))
    print('items/winkel/pfmerk.png, pfwond.png en pfzweep.png gemaakt')
