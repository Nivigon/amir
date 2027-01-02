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
import subprocess
import sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOEL = os.path.join(ROOT, '.site')
MAX_BESTANDEN = 100_000            # grens van Cloudflare, betaald plan
MAX_GROOTTE = 25 * 1024 * 1024     # grens van Cloudflare per bestand
EXTRA = ['index.html', 'verhuis.html', 'sw.js', 'offline-assets.json']
# Vraagt het spel wel, maar staat niet in offline-assets.json (gevonden met de rooktest, 2-1-2027);
# de teksten zijn de licenties van de lettertypes en de missieplaten.
EXTRA_PATROON = [
    'design/tribes/tekens/*.svg',
    'items/shani/voorbeelden/tegengif_dubbel_*.png',
    'enemies/bandiet/sheet/sheet.json',
    'design/fonts/*.txt',
    'design/missie/*.txt',
]


def updates() -> list:
    """De laatste samengevoegde pull requests, uit de commits van main ("Titel (#123)")."""
    def log():
        uit = subprocess.run(['git', '-C', ROOT, 'log', '-60', '--first-parent', '--format=%cI%x09%s'],
                             capture_output=True, text=True).stdout
        regels = [r.split('\t', 1) for r in uit.splitlines() if '\t' in r]
        return [{'merged_at': t, 'title': re.sub(r'\s*\(#\d+\)$', '', s)} for t, s in regels if re.search(r'\(#\d+\)$', s)]
    lijst = log()
    if len(lijst) < 5:          # een ondiepe kloon: haal wat geschiedenis erbij, zonder de bestanden
        subprocess.run(['git', '-C', ROOT, 'fetch', '--quiet', '--deepen=30', '--filter=blob:none'], check=False)
        lijst = log()
    return lijst[:10]


def zet_versie() -> None:
    """Cloudflare stuurt geen Last-Modified mee, dus de tijd van de uitrol komt in de pagina en in versie.json."""
    tijd = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    pad = os.path.join(DOEL, 'index.html')
    with open(pad, encoding='utf-8') as f:
        html = f.read()
    kop = '<meta charset="utf-8">'
    assert kop in html, 'index.html zonder ' + kop
    os.unlink(pad)              # eerst los van de harde koppeling, anders verandert de echte index.html mee
    with open(pad, 'w', encoding='utf-8') as f:
        f.write(html.replace(kop, kop + '\n<meta name="versie" content="%s">' % tijd, 1))
    with open(os.path.join(DOEL, 'versie.json'), 'w', encoding='utf-8') as f:
        json.dump({'tijd': tijd, 'updates': updates()}, f, ensure_ascii=False)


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
    zet_versie()
    print('%d bestanden, %.2f GB in .site/' % (len(paden), totaal / 1e9))
    for r in fout[:20]:
        print('FOUT', r)
    return 1 if fout else 0


if __name__ == '__main__':
    sys.exit(main())
