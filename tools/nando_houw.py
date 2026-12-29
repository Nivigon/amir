#!/usr/bin/env python3
"""N'dondo: drie beelden voor de houw van boven (k92, k93, k94; N'dondo: Test 4, NAN_FIX). Ze komen uit de clip van de grote
zwaardworp (u92 tot u94), waar hij het zwaard net loslaat: dit script legt het zwaard weer in zijn vuist, onder zijn hand, en zet de
beelden en de lijn van het blad in enemies/nando/nando.json. Nog een keer draaien geeft hetzelfde.
python3 tools/nando_houw.py            daarna python3 tools/gen-offline-manifest.py"""
import json, math, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'enemies', 'nando')
P = os.path.join(R, 'nando.json')
d = json.loads(open(P, encoding='utf-8').read())
Z = Image.open(os.path.join(R, 'zwaard.png')).convert('RGBA')      # de punt naar links
GREEP, PLAAT, SCHAAL = 172, 134, 0.83                               # in zwaard.png: het midden van de greep en de stootplaat; de maat op de beelden
# beeld: (bron, de vuist in het beeld, de hoek van het blad: 0 is recht vooruit, 90 omhoog, wat er links van deze kolom weg moet)
MAAK = {'k92': ('u92', (30, 17), 62, 13), 'k93': ('u93', (24, 97), 14, 0), 'k94': ('u94', (22, 118), -20, 0)}
RAND = 150
for naam, (bron, (hx, hy), hoek, weg) in MAAK.items():
    im = Image.open(os.path.join(R, 'beeld', bron + '.webp')).convert('RGBA')
    if weg:
        a = np.array(im); a[:45, :weg] = 0; im = Image.fromarray(a)    # het stompje van het zwaard dat hij al loslaat
    doek = Image.new('RGBA', (im.width + 2 * RAND, im.height + 2 * RAND))
    z = Z.resize((round(Z.width * SCHAAL), round(Z.height * SCHAAL)), Image.LANCZOS)
    veld = Image.new('RGBA', (400, 400)); veld.alpha_composite(z, (200 - round(GREEP * SCHAAL), 200 - z.height // 2))
    veld = veld.rotate(-hoek, Image.BICUBIC)                          # om de greep
    ox, oy = hx + RAND - 200, hy + RAND - 200
    doek.alpha_composite(veld.crop((max(0, -ox), max(0, -oy), 400, 400)), (max(0, ox), max(0, oy)))
    doek.alpha_composite(im, (RAND, RAND))
    k = doek.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); uit = doek.crop(k)
    uit.save(os.path.join(R, 'beeld', naam + '.webp'), quality=90, method=6)
    bx, by = d['beeld'][bron][0] + k[0] - RAND, d['beeld'][bron][1] + k[1] - RAND
    d['beeld'][naam] = [bx, by, uit.width, uit.height]
    c, s = math.cos(math.radians(hoek)), math.sin(math.radians(hoek))
    def punt(px): r = (GREEP - px) * SCHAAL; return [round((d['beeld'][bron][0] + hx - c * r) / d['schaal'], 1), round((d['beeld'][bron][1] + hy - s * r) / d['schaal'], 1)]
    d['blad'][naam] = punt(PLAAT) + punt(0)
    print(naam, d['beeld'][naam], d['blad'][naam])
open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
