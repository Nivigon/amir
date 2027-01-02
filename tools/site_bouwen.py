#!/usr/bin/env python3
"""Zet in .site/ klaar wat online moet: het spel en alleen de bestanden die het gebruikt.

    python3 tools/site_bouwen.py

Eerst maakt tools/gen-offline-manifest.py de bijgesneden sprites (snij/, staat niet in de repo) en een verse lijst.
De lijst is offline-assets.json, plus de volle plaatjes achter snij/ (de terugval), de SHELL uit sw.js en EXTRA.
Bronnen, notities en tools blijven dus vanzelf van de site. Het zijn harde koppelingen, geen kopieen.
Uitleg: notities/cloudflare.md
"""
import glob
import hashlib
import http.client
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOEL = os.path.join(ROOT, '.site')
MAX_BESTANDEN = 100_000            # grens van Cloudflare, betaald plan
MAX_GROOTTE = 25 * 1024 * 1024     # grens van Cloudflare per bestand
ADRES = 'amir.esthaan.workers.dev'  # waar de vorige uitrol staat: daar halen we de sneden op die nog kloppen
EXTRA = ['index.html', 'verhuis.html', 'windows.html', 'sw.js', 'offline-assets.json', 'snij/bron.json']
# Vraagt het spel wel, maar staat niet in offline-assets.json (gevonden met de rooktest, 2-1-2027);
# de teksten zijn de licenties van de lettertypes en de missieplaten.
EXTRA_PATROON = [
    'design/tribes/tekens/*.svg',
    'items/shani/voorbeelden/tegengif_dubbel_*.png',
    'enemies/bandiet/sheet/sheet.json',
    'design/fonts/*.txt',
    'design/missie/*.txt',
]


def snij_maker() -> str:
    """Verandert de maker van de sneden, dan zijn de oude sneden niet meer te gebruiken."""
    with open(os.path.join(ROOT, 'tools', 'gen-snij.py'), 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()


def haal_snij() -> None:
    """Alle sneden opnieuw maken kost minuten. Staat er nog niets, haal dan de vorige op van de site zelf; gen-snij.py maakt
    daarna alleen wat nieuw of veranderd is. Lukt dit niet, dan maakt hij gewoon alles."""
    if os.path.exists(os.path.join(ROOT, 'snij', 'bron.json')):
        return
    start = time.time()

    def haal(lijn, rel):
        lijn.request('GET', '/' + urllib.parse.quote(rel), headers={'User-Agent': 'site-bouwen'})
        antwoord = lijn.getresponse()
        inhoud = antwoord.read()
        if antwoord.status != 200:
            raise OSError('%d bij %s' % (antwoord.status, rel))
        return inhoud

    def deel(paden):
        lijn, goed = http.client.HTTPSConnection(ADRES, timeout=20), 0
        for rel in paden:
            try:
                inhoud = haal(lijn, rel)
            except (OSError, http.client.HTTPException):
                lijn.close()        # deze maakt gen-snij.py dan zelf
                continue
            if hashlib.sha1(inhoud).hexdigest()[:8] != hashes[rel]:
                continue
            doel = os.path.join(ROOT, rel)
            os.makedirs(os.path.dirname(doel), exist_ok=True)
            with open(doel, 'wb') as f:
                f.write(inhoud)
            goed += 1
        lijn.close()
        return goed

    try:
        lijn = http.client.HTTPSConnection(ADRES, timeout=20)
        if json.loads(haal(lijn, 'versie.json')).get('snij') != snij_maker():
            print('sneden: de vorige uitrol heeft geen bruikbare, alles opnieuw')
            return
        boek = haal(lijn, 'snij/bron.json')
        json.loads(boek)
        lijst = json.loads(haal(lijn, 'offline-assets.json'))
        lijn.close()
    except (OSError, ValueError, http.client.HTTPException) as e:
        print('sneden: ophalen lukt niet (%s), alles opnieuw' % e)
        return
    hashes = {a: h for a, h in zip(lijst['assets'], lijst['hashes'])
              if re.fullmatch(r'snij/[^.].*\.png', a) and '..' not in a}
    paden = list(hashes)
    with ThreadPoolExecutor(32) as pool:
        goed = sum(pool.map(deel, [paden[i::32] for i in range(32)]))
    os.makedirs(os.path.join(ROOT, 'snij'), exist_ok=True)
    with open(os.path.join(ROOT, 'snij', 'bron.json'), 'wb') as f:
        f.write(boek)
    print('sneden: %d van %d opgehaald in %d s' % (goed, len(paden), time.time() - start))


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
        json.dump({'tijd': tijd, 'updates': updates(), 'snij': snij_maker()}, f, ensure_ascii=False)
    import windows_bouwen       # waar de knop Update in het Windows-programma naar kijkt (notities/windows.md)
    windows_bouwen.site_app(DOEL, tijd)
    windows_bouwen.site_zip(DOEL)


def main() -> int:
    if importlib.util.find_spec('PIL') is None:     # de bouwmachine van Cloudflare heeft Pillow niet
        subprocess.run([sys.executable, '-m', 'pip', 'install', '--quiet', 'Pillow==13.0.0'], check=True)
    haal_snij()
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'gen-offline-manifest.py')], check=True)
    with open(os.path.join(ROOT, 'offline-assets.json'), encoding='utf-8') as f:
        paden = set(json.load(f)['assets'])
    # de bijgesneden versie staat in de lijst in plaats van het volle plaatje; een <img> en de terugval laden dat volle
    with open(os.path.join(ROOT, 'snij', 'bron.json'), encoding='utf-8') as f:
        paden.update(json.load(f))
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
