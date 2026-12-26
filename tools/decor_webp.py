#!/usr/bin/env python3
"""Maakt de webp-versies van het decor van Ishmul (en van alles wat dezelfde platen gebruikt: Kofara, Sandville,
The Heist, The Caravan). Het spel laadt alleen de webp; de png ernaast is en blijft de bron.

    python3 tools/decor_webp.py            maakt wat nieuw of veranderd is
    python3 tools/decor_webp.py --alles    maakt alles opnieuw
    python3 tools/decor_webp.py --check    maakt niets; meldt elke png die nieuwer is dan zijn webp (of geen webp heeft)

Waarom webp en alleen hier: een geverfde plaat van een muur wordt als webp rond een vijfde van de png, en er wordt er
maar een keer per level een uitgepakt. Frames van animaties en de figuren blijven png (notities/besluiten.md, 26-12-2026).

Kwaliteit 92 voor de kleur; de doorzichtigheid is verliesvrij, zodat randen en de plek van een plaat precies gelijk blijven.

"Nieuwer" gaat op inhoud, niet op de datum van het bestand: git bewaart geen datums, dus na een verse kopie van de repo
lijken alle bestanden even oud. tools/decor_webp.json onthoudt per webp de hash van de png waar hij uit komt. De controle
draait ook mee in tools/docscheck.py (dus voor elke commit en bij elke pull request) en in tools/gen-offline-manifest.py.

Volgorde na een nieuwe of vervangen decorplaat:
    gen-klein.py (staat hij in de kleine set) -> tint_bak.py (heeft hij een witte versie) -> dit script -> gen-offline-manifest.py

Een nieuwe plaat in een van de mappen hieronder doet vanzelf mee; het spel vraagt hem dan met .webp in het pad.
Vereist Pillow, behalve voor --check.
"""

import glob
import hashlib
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIJST = os.path.join(ROOT, 'tools', 'decor_webp.json')
KWALITEIT = 92

# De platen (geen mappen eronder). Van elk komen de witte versie (tint_*/) en de kleine versie (klein/) vanzelf mee.
PLATEN = [
    'design/stad/*.png', 'design/stad/binnen/*.png', 'design/stad/gordijn/*.png', 'design/stad/verte/*.png',
    'design/stad/waterhof/*.png', 'design/stad/ton/*.png', 'design/stad/wapenrek/wapenrek.png',
    'design/stad/aanbouw/aanbouw_b.png', 'design/stad/kelder_voor/dicht.png', 'design/boog/hek.png',
    'design/cliff_rustig.png',
    'design/savanne/vegetatie/acacia_jong.png', 'design/savanne/vegetatie/gras12w_A_still.png',
    'design/savanne/vegetatie/gras12w_C_still.png', 'design/savanne/vegetatie/struik12_C_still.png',
    'design/savanne/grond/*.png', 'design/savanne/grond/kop/*.png',
    'design/shani/werkplek/spel/*.png', 'design/gerard1/paneel.png',
    'design/winkel_ui/doek.png', 'design/winkel_ui/hout.png', 'design/winkel_ui/knop.png', 'design/winkel_ui/label.png',
    'design/winkel_ui/leer.png',
]
# Witte versies waarvan het origineel png blijft (de grondrand en het stofwolkje van het menu en de andere levels)
TINT_LOS = ['design/tint_*/*.png']


def bronnen():
    """Alle png's die een webp horen te hebben, als pad vanaf de root."""
    uit = set()
    for p in PLATEN:
        d, n = os.path.split(p)
        for basis in (d, 'klein/' + d):
            for patroon in (basis + '/' + n, basis + '/tint_*/' + n):
                uit.update(glob.glob(patroon, root_dir=ROOT))
    for p in TINT_LOS:
        for basis in (p, 'klein/' + p):
            uit.update(glob.glob(basis, root_dir=ROOT))
    return sorted(p.replace(os.sep, '/') for p in uit)


def webp_van(png):
    return png[:-4] + '.webp'


def hash_van(rel):
    with open(os.path.join(ROOT, rel), 'rb') as fh:
        return hashlib.sha1(fh.read()).hexdigest()[:12]


def lees():
    try:
        with open(LIJST, encoding='utf-8') as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return {}


def controle():
    """Regels met wat er niet klopt; leeg is goed. Zonder Pillow, zodat elke controle hem kan aanroepen."""
    fouten, oud, br = [], lees(), bronnen()
    for png in br:
        w = webp_van(png)
        if not os.path.isfile(os.path.join(ROOT, w)):
            fouten.append(png + ': heeft nog geen webp')
        elif oud.get(png) != hash_van(png):
            fouten.append(png + ': is nieuwer dan zijn webp, het spel laat de oude plaat zien')
    for png in sorted(set(oud) - set(br)):
        fouten.append(png + ': de bron is weg, maar staat nog in tools/decor_webp.json')
    return fouten


def maak(png):
    from PIL import Image
    im = Image.open(os.path.join(ROOT, png))
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA') or 'transparency' in im.info else 'RGB')
    doel = os.path.join(ROOT, webp_van(png))
    im.save(doel, 'WEBP', quality=KWALITEIT, method=6, alpha_quality=100, use_sharp_yuv=True)
    return png, hash_van(png), os.path.getsize(os.path.join(ROOT, png)), os.path.getsize(doel)


def main():
    if '--check' in sys.argv:
        fouten = controle()
        for f in fouten:
            print('LET OP: ' + f)
        if fouten:
            print('Draai: python3 tools/decor_webp.py en daarna python3 tools/gen-offline-manifest.py')
            return 1
        print(f'decor_webp: {len(bronnen())} platen, elke webp hoort bij zijn png')
        return 0

    from concurrent.futures import ProcessPoolExecutor
    oud, br = lees(), bronnen()
    doen = [p for p in br if '--alles' in sys.argv or oud.get(p) != hash_van(p)
            or not os.path.isfile(os.path.join(ROOT, webp_van(p)))]
    nieuw = {p: oud[p] for p in br if p in oud}
    a = b = 0
    with ProcessPoolExecutor() as ex:
        for png, h, van, naar in ex.map(maak, doen, chunksize=4):
            nieuw[png] = h
            a += van
            b += naar
    # een plaat die weg is: zijn webp ook weg, anders blijft het spel hem laten zien
    for png in sorted(set(oud) - set(br)):
        w = os.path.join(ROOT, webp_van(png))
        if os.path.isfile(w):
            os.remove(w)
            print('verwijderd (de bron is weg):', webp_van(png))
    with open(LIJST, 'w', encoding='utf-8') as fh:
        json.dump(nieuw, fh, indent=0, sort_keys=True)
        fh.write('\n')
    print(f'{len(doen)} van {len(br)} platen gemaakt'
          + (f': {a / 1048576:.1f} MB png werd {b / 1048576:.1f} MB webp' if doen else ', er was niets veranderd'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
