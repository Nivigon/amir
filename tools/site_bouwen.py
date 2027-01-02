#!/usr/bin/env python3
"""Zet in .site/ klaar wat online moet: het spel en alleen de bestanden die het gebruikt.

    python3 tools/site_bouwen.py

De lijst is offline-assets.json (tools/gen-offline-manifest.py), plus de SHELL uit sw.js en EXTRA.
Bronnen, notities en tools blijven dus vanzelf van de site. Het zijn harde koppelingen, geen kopieen.
Uitleg: notities/cloudflare.md
"""
import glob
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOEL = os.path.join(ROOT, '.site')
MAX_BESTANDEN = 100_000            # grens van Cloudflare, betaald plan
MAX_GROOTTE = 25 * 1024 * 1024     # grens van Cloudflare per bestand
EXTRA = ['index.html', 'sw.js', 'offline-assets.json']
# Vraagt het spel wel, maar staat niet in offline-assets.json (gevonden met de rooktest, 2-1-2027);
# de teksten zijn de licenties van de lettertypes en de missieplaten.
EXTRA_PATROON = [
    'design/tribes/tekens/*.svg',
    'items/shani/voorbeelden/tegengif_dubbel_*.png',
    'enemies/bandiet/sheet/sheet.json',
    'design/fonts/*.txt',
    'design/missie/*.txt',
]


def main() -> int:
    with open(os.path.join(ROOT, 'offline-assets.json'), encoding='utf-8') as f:
        paden = set(json.load(f)['assets'])
    with open(os.path.join(ROOT, 'sw.js'), encoding='utf-8') as f:
        shell = re.search(r'const SHELL = \[(.*?)\];', f.read(), re.S).group(1)
    paden.update(p for p in re.findall(r"^\s*'\./([^']+)'", shell, re.M))
    paden.update(EXTRA)
    for patroon in EXTRA_PATROON:
        paden.update(os.path.relpath(p, ROOT).replace(os.sep, '/') for p in glob.glob(os.path.join(ROOT, patroon)))

    if os.path.isdir(DOEL):
        shutil.rmtree(DOEL)
    fout, totaal = [], 0
    for rel in sorted(paden):
        van, naar = os.path.join(ROOT, rel), os.path.join(DOEL, rel)
        if not os.path.isfile(van):
            fout.append('ontbreekt: ' + rel)
            continue
        grootte = os.path.getsize(van)
        if grootte > MAX_GROOTTE:
            fout.append('te groot voor Cloudflare: ' + rel)
        totaal += grootte
        os.makedirs(os.path.dirname(naar), exist_ok=True)
        os.link(van, naar)
    if len(paden) > MAX_BESTANDEN:
        fout.append('te veel bestanden: %d' % len(paden))
    print('%d bestanden, %.2f GB in .site/' % (len(paden), totaal / 1e9))
    for r in fout[:20]:
        print('FOUT', r)
    return 1 if fout else 0


if __name__ == '__main__':
    sys.exit(main())
