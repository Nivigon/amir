#!/usr/bin/env python3
"""Zet de frames van een figuur om van volle kleur (32 bits) naar een eigen palet van 256 kleuren per frame, met behoud van
de doorzichtige randen. Zo staan Duka, Kivuli en de stadswachten er al op; een frame wordt er twee tot
drie keer zo klein van en pakt sneller uit, en het blijft gewoon png onder dezelfde naam.

    python3 tools/figuur_palet.py                       de figuren uit MAPPEN, groot en klein
    python3 tools/figuur_palet.py enemies/iemand        een andere map
    python3 tools/figuur_palet.py --check               verandert niets, meldt frames die nog in volle kleur staan

Het palet komt uit imagequant (de motor van pngquant), niet uit FASTOCTREE van Pillow: die geeft kleinere bestanden, maar
zijn afwijking is drie keer zo groot. Gemeten op Jasusi: gemiddeld minder dan 1 op 255 per pixel, tegen bijna 3.
Een frame dat al een palet heeft slaat hij over, dus vaker draaien kan geen kwaad. Komt er een frame op meer dan GEM_MAX
gemiddeld uit, dan blijft hij zoals hij was en staat hij in de lijst.

Volgorde na nieuwe frames: gen-klein.py -> dit script -> gen-offline-manifest.py. De volle kleur van de frames van Jasusi
staat in de geschiedenis van git (voor 26-12-2026) en komt uit de clips in enemies/jasusi/bron/.

Vereist, behalve voor --check: pip install pillow numpy imagequant
"""

import glob
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAPPEN = ['enemies/jasusi', 'klein/enemies/jasusi']
GEM_MAX = 2.0


def frames(mappen):
    uit = []
    for m in mappen:
        for p in glob.glob(os.path.join(ROOT, m, '**', '*.png'), recursive=True):
            if '/bron/' not in p.replace(os.sep, '/'):
                uit.append(p)
    return sorted(uit)


def volle_kleur(p):
    with open(p, 'rb') as fh:
        kop = fh.read(26)
    return kop[25] != 3            # het kleurtype in de kop van een png; 3 is een palet


def controle(mappen=MAPPEN):
    return [os.path.relpath(p, ROOT) for p in frames(mappen) if volle_kleur(p)]


def zet_om(p):
    import io
    import imagequant
    import numpy as np
    from PIL import Image
    im = Image.open(p).convert('RGBA')
    q = imagequant.quantize_pil_image(im, dithering_level=0.0, max_colors=256, min_quality=0, max_quality=100)

    def maal_alfa(i):
        a = np.asarray(i.convert('RGBA')).astype(np.float32)
        return np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]])
    a, b = maal_alfa(im), maal_alfa(q)
    m = (a[..., 3] > 0) | (b[..., 3] > 0)
    gem = float(np.abs(a - b)[m].mean()) if m.any() else 0.0
    buf = io.BytesIO()
    q.save(buf, 'PNG', optimize=True)
    van, naar = os.path.getsize(p), len(buf.getvalue())
    if gem <= GEM_MAX and naar < van:
        with open(p, 'wb') as fh:
            fh.write(buf.getvalue())
        return p, van, naar, gem, True
    return p, van, van, gem, False


def main():
    mappen = [a.rstrip('/') for a in sys.argv[1:] if not a.startswith('--')] or MAPPEN
    if '--check' in sys.argv:
        open_ = controle(mappen)
        for p in open_:
            print('LET OP: nog in volle kleur:', p)
        print(f'{len(frames(mappen))} frames, {len(open_)} nog in volle kleur')
        return 1 if open_ else 0
    from concurrent.futures import ProcessPoolExecutor
    doen = [p for p in frames(mappen) if volle_kleur(p)]
    if not doen:
        print('alle frames hebben al een palet')
        return 0
    with ProcessPoolExecutor() as ex:
        r = list(ex.map(zet_om, doen, chunksize=8))
    for p, _, _, gem, ok in r:
        if not ok:
            print(f'overgeslagen: {os.path.relpath(p, ROOT)} (afwijking {gem:.2f})')
    print(f'{sum(x[4] for x in r)} van {len(doen)} frames omgezet: {sum(x[1] for x in r) / 1048576:.1f} MB werd '
          f'{sum(x[2] for x in r) / 1048576:.1f} MB, gemiddelde afwijking {sum(x[3] for x in r) / len(r):.2f} van 255, '
          f'slechtste frame {max(x[3] for x in r):.2f}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
