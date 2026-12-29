#!/usr/bin/env python3
"""Bakt de portretjes van de vijanden voor de lobby van Co-op (de iconen onder Enemies, MP_SOORTEN).

Per vijand een staand beeld uit zijn eigen sprites: mensen als borstbeeld (het bovenste deel van de omtrek),
dieren heel. Elk icoon is ICOON x ICOON, transparant, en komt in design/vijanden/<k>.png (k zoals in MP_SOORTEN).
Daarna gen-offline-manifest.py draaien.

    python3 tools/vijand_iconen.py              alle iconen
    python3 tools/vijand_iconen.py --blad f.png ook een contactblad om na te kijken
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UIT = os.path.join(ROOT, 'design', 'vijanden')
ICOON = 112
E = lambda *p: os.path.join(ROOT, 'enemies', *p)

# k: (bron, borst): borst is het deel van de hoogte (van boven) dat in beeld komt, 1 is heel
BRON = {
    'slang':     (E('slang1_zand', 'move_3.png'), 1),
    'scorp':     (E('schorpioen1', 'schorpioen_walk_12', 'walk_01.png'), 1),
    'hyena':     (E('hyena', 'loop', 'loop_03.png'), 1),
    'bandiet':   (E('bandiet', 'idle', 'idle_00.png'), 0.55),
    'chaser':    (E('bandiet_as', 'idle', 'idle_00.png'), 0.55),
    'schildman': ('schild', 0.62),
    'kooiman':   (E('kooiman', 'parry', 'parry_00.png'), 0.62),
    'zweepman':  (E('zweepman', 'lagen', 'loop_064.png'), 0.75),
    'kruisboog': (E('kruisboog', 'mik', 'mik_00.png'), 0.7),
    'jasusi':    (E('jasusi', 'idle', 'idle_000.png'), 0.7),
    'reinier':   (E('reinier', 'f1.webp'), 0.8),
    'nando':     ('nando', 1),
}

def schildman():
    """lijf en schild samen, uit lagen.json (het eerste beeld van de loop, met schild)"""
    d = json.load(open(E('schildbandiet', 'lagen.json')))
    lagen = d['sets']['loop']['frames'][0]['metschild']
    c = Image.new('RGBA', (d['canvas']['w'], d['canvas']['h']), (0, 0, 0, 0))
    ax, gy = d['anchorX'], d['groundLine']
    for l in lagen:
        im = Image.open(E('schildbandiet', l['src'])).convert('RGBA').resize((l['w'], l['h']), Image.LANCZOS)
        c.alpha_composite(im, (ax + l['dx'], gy + l['dy']))
    return c

def nando():
    """het eerste beeld van zijn stilstaan, uit nando.json"""
    d = json.load(open(E('nando', 'nando.json')))
    return Image.open(E('nando', 'beeld', d['anims']['stil'][0][0] + '.webp')).convert('RGBA').crop((97, 0, 347, 250))   # zijn hoofd, romp en zwaard

def icoon(k):
    bron, borst = BRON[k]
    im = schildman() if bron == 'schild' else nando() if bron == 'nando' else Image.open(bron).convert('RGBA')
    im = im.crop(im.getbbox())
    if borst < 1:
        im = im.crop((0, 0, im.width, max(1, round(im.height * borst))))
    im.thumbnail((ICOON, ICOON), Image.LANCZOS)
    uit = Image.new('RGBA', (ICOON, ICOON), (0, 0, 0, 0))
    # dieren staan op de bodem, een borstbeeld hangt aan de bovenkant
    y = ICOON - im.height if borst == 1 else 0
    uit.alpha_composite(im, ((ICOON - im.width) // 2, y))
    return uit

def main():
    os.makedirs(UIT, exist_ok=True)
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    vel = Image.new('RGBA', (len(BRON) * (ICOON + 8), ICOON + 8), (44, 27, 14, 255)) if blad else None
    for i, k in enumerate(BRON):
        im = icoon(k)
        im.save(os.path.join(UIT, k + '.png'), optimize=True)
        if vel: vel.alpha_composite(im, (4 + i * (ICOON + 8), 4))
        print('design/vijanden/' + k + '.png')
    if vel: vel.save(blad)

if __name__ == '__main__':
    main()
