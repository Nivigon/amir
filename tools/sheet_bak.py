#!/usr/bin/env python3
"""Sprite sheets bakken: de losse frames van een animatie samen op een vel.

Proef (4-12-2026), alleen voor de gewone bandiet. Per set (run, slag, look, ...) komt er een vel
in <map>/sheet/<set>.png, en een lijstje <map>/sheet/sheet.json met per frame waar het op het vel
staat. Elk frame wordt eerst bijgesneden tot wat er echt op staat (de lege rand eromheen kost
anders ruimte), en het lijstje onthoudt waar het in het oorspronkelijke canvas hoort (dx, dy), zodat
het spel het frame op precies dezelfde plek terugzet.

Het vel blijft hooguit MAX px breed en hoog (een grafische kaart wil niet groter). Past een set
niet op een vel, dan gaat de rest op een tweede (pagina's: <set>.png, <set>_1.png, ...).

Draai het na een nieuwe of aangepaste bandietframe, voor groot en klein tegelijk:

    python3 tools/sheet_bak.py              de bandiet (enemies/bandiet en klein/enemies/bandiet)
    python3 tools/sheet_bak.py --map enemies/bandiet_elite

daarna tools/gen-offline-manifest.py.
"""
import argparse, json, os, re, sys
from PIL import Image

MAX = 4096          # de grootste maat van een vel
NAAD = 2            # lege pixels tussen twee frames, zodat filteren niet van de buurman bloedt
SETS = ['run', 'slag', 'look', 'worp', 'dood', 'hurk_in', 'hurk_idle', 'schouder', 'spot', 'vault',
        'walk', 'idle', 'idle_in', 'schouder_sta', 'flinch']   # de sets van BAN.n die in de gewone bandietmap staan


def frames_van(map_, k):
    pat = re.compile(re.escape(k) + r'_(\d\d)\.png$')
    nrs = sorted(int(m.group(1)) for f in os.listdir(map_) if (m := pat.match(f)))
    if nrs != list(range(len(nrs))):
        sys.exit(f'FOUT: {map_} mist een frame (gevonden {nrs})')
    return [os.path.join(map_, f'{k}_{i:02d}.png') for i in nrs]


def pak(beelden):
    """Plankjes: van links naar rechts, vol is een nieuwe rij, te hoog is een nieuw vel."""
    paginas, plek = [[]], []
    x = y = rij = 0
    for im in beelden:
        w, h = im.size
        if x + w > MAX:
            x, y, rij = 0, y + rij + NAAD, 0
        if y + h > MAX:
            paginas.append([]); x = y = rij = 0
        paginas[-1].append((im, x, y))
        plek.append((len(paginas) - 1, x, y))
        x += w + NAAD; rij = max(rij, h)
    return paginas, plek


def bak_set(bron, uit, k):
    paden = frames_van(os.path.join(bron, k), k)
    canvas, beelden, vakken = None, [], []
    for p in paden:
        im = Image.open(p).convert('RGBA')
        canvas = canvas or im.size
        if im.size != canvas:
            sys.exit(f'FOUT: {p} is {im.size}, de rest {canvas}')
        doos = im.getbbox() or (0, 0, 1, 1)          # een leeg frame: een pixel, zodat het toch een vak heeft
        beelden.append(im.crop(doos)); vakken.append(doos)
    paginas, plek = pak(beelden)
    namen = []
    for i, pag in enumerate(paginas):
        bw = max(x + im.size[0] for im, x, y in pag)
        bh = max(y + im.size[1] for im, x, y in pag)
        vel = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
        for im, x, y in pag:
            vel.paste(im, (x, y))
        naam = f'{k}.png' if i == 0 else f'{k}_{i}.png'
        vel.save(os.path.join(uit, naam), optimize=True)
        namen.append(naam)
    fr = [[pg, x, y, d[2] - d[0], d[3] - d[1], d[0], d[1]] for (pg, x, y), d in zip(plek, vakken)]
    oud = sum(os.path.getsize(p) for p in paden)
    nieuw = sum(os.path.getsize(os.path.join(uit, n)) for n in namen)
    return {'w': canvas[0], 'h': canvas[1], 'vellen': namen, 'f': fr}, len(paden), oud, nieuw


def bak_map(bron):
    uit = os.path.join(bron, 'sheet')
    os.makedirs(uit, exist_ok=True)
    lijst, n_tot, oud_tot, nieuw_tot = {}, 0, 0, 0
    for k in SETS:
        if not os.path.isdir(os.path.join(bron, k)):
            continue
        lijst[k], n, oud, nieuw = bak_set(bron, uit, k)
        n_tot += n; oud_tot += oud; nieuw_tot += nieuw
        print(f'  {k:13s} {n:3d} frames -> {len(lijst[k]["vellen"])} vel(len), {oud/1024:7.0f} KB -> {nieuw/1024:7.0f} KB')
    with open(os.path.join(uit, 'sheet.json'), 'w') as f:
        # per frame: [vel, x, y, w, h, dx, dy]: waar het op het vel staat, en waar het in het canvas hoort
        json.dump({'naad': NAAD, 'sets': lijst}, f, separators=(',', ':'))
    vellen = sum(len(v['vellen']) for v in lijst.values())
    print(f'{bron}: {n_tot} losse bestanden -> {vellen} vellen + 1 json, {oud_tot/1048576:.1f} MB -> {nieuw_tot/1048576:.1f} MB')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--map', default='enemies/bandiet')
    m = a.parse_args().map.rstrip('/')
    for bron in (m, os.path.join('klein', m)):
        if os.path.isdir(bron):
            bak_map(bron)


if __name__ == '__main__':
    main()
