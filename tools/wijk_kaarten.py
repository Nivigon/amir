#!/usr/bin/env python3
"""De plaatjes op het laadscherm van The Back Streets (WIJK in index.html): per straat de nieuwe bandiet, uit zijn eigen sprites.

    python3 tools/wijk_kaarten.py      schrijft design/wijk/kaart_1.webp tot en met kaart_7.webp en kaart_jasusi.webp
(kaart_7 is die van The Night Market, nu straat 8)

Draai daarna python3 tools/gen-offline-manifest.py. De zweepman en de schildbandiet bestaan uit lagen, dus die worden hier gelegd."""
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E = os.path.join(R, 'enemies')

def open_(p): return Image.open(os.path.join(E, p)).convert('RGBA')

def lagen(map_, ls):
    im = Image.new('RGBA', (1400, 1400))
    for l in ls:
        if not l: continue
        p = open_(map_ + '/' + l['src']).resize((round(l['w']), round(l['h'])))
        im.alpha_composite(p, (700 + round(l['dx']), 900 + round(l['dy'])))
    return im

def snij(im, h=460):
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)

def naast(ls, over=0.3):
    b = sum(round(i.width * (1 - over)) for i in ls) + round(ls[-1].width * over)
    h = max(i.height for i in ls); uit = Image.new('RGBA', (b, h)); x = 0
    for i in ls: uit.alpha_composite(i, (x, h - i.height)); x += round(i.width * (1 - over))
    return uit

zw = json.load(open(os.path.join(E, 'zweepman/zweepman.json')))['bewegingen']['idle']['frames'][0]
sb = json.load(open(os.path.join(E, 'schildbandiet/lagen.json')))['sets']['loop']['frames'][0]['metschild']
bandiet = snij(open_('bandiet/slag/slag_11.png'))
zweep = snij(lagen('zweepman', [zw.get('zweep'), zw['lijf']]), 340)
chaser = snij(open_('bandiet_as/walk/walk_05.png'))
schild = snij(lagen('schildbandiet', sb), 440)
kruis = snij(open_('kruisboog/mik/mik_10.png'), 330)
kooi = naast([snij(open_('kooiman/kooi/kooi.png'), 400), snij(open_('kooiman/duw/duw_09.png'), 300)], 0.12)
jas = snij(open_('jasusi/idle/idle_000.png'), 420)
allen = naast([snij(kooi, 300), snij(zweep, 260), snij(bandiet, 400), snij(chaser, 340), snij(schild, 340), snij(kruis, 250)], 0.3)
allen = naast([allen, snij(jas, 300)], 0.02)                                     # Jalusi sluit de rij, vrij van de anderen (Tom, 31-12-2026)
os.makedirs(os.path.join(R, 'design/wijk'), exist_ok=True)
for n, im in enumerate([bandiet, zweep, chaser, schild, kruis, kooi, allen], 1):
    im.save(os.path.join(R, 'design/wijk/kaart_%d.webp' % n), quality=88); print(n, im.size)
jas.save(os.path.join(R, 'design/wijk/kaart_jasusi.webp'), quality=88); print('jasusi', jas.size)
