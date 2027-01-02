#!/usr/bin/env python3
"""Bouwt Amir als programma voor Windows, zonder alles van de designer. Uitleg: notities/windows.md

    python3 tools/windows_bouwen.py                  het programma, in .windows/Amir/ en als zip (150 MB): de eerste start haalt de rest van de site
    python3 tools/windows_bouwen.py --heel           met het hele spel erin (1,8 GB), voor Steam of zonder internet
    python3 tools/windows_bouwen.py --geen-zip       alleen de map .windows/Amir/
    python3 tools/windows_bouwen.py --pak MAP        alleen de bestanden van het spel (voor tools/windows_test.js)

Nodig: eerst tools/gen-offline-manifest.py (bijgesneden sprites en een verse lijst). De zip van Electron haalt hij zelf op, met
controle van de hash. Het icoon en de naam in het exe-bestand zet tools/windows_icoon.js (npm i resedit).
"""
import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request
import zipfile
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ELECTRON = '45.8.3'
ELECTRON_SHA = 'ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600'
UIT = os.path.join(ROOT, '.windows')
DEEL = 24 * 1024 * 1024
KOP = '<meta charset="utf-8">'
# Volle plaatjes die een <img> in de pagina vraagt: daar geldt de bijgesneden versie niet voor (notities/snijden.md)
VOL_OOK = ()


def spelers_index(tijd: str) -> bytes:
    """index.html met het merk van de spelersversie en de tijd; het script zelf blijft gelijk (mpCode)."""
    with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as f:
        html = f.read()
    assert KOP in html, 'index.html zonder ' + KOP
    return html.replace(KOP, '%s\n<meta name="versie" content="%s">\n<meta name="spelersversie" content="1">' % (KOP, tijd), 1).encode('utf-8')


def paden() -> list:
    """Wat een speler nodig heeft: de lijst van het spel zonder wat alleen in testlevels zit."""
    from site_bouwen import EXTRA_PATROON
    with open(os.path.join(ROOT, 'offline-assets.json'), encoding='utf-8') as f:
        m = json.load(f)
    with open(os.path.join(ROOT, 'snij', 'bron.json'), encoding='utf-8') as f:
        bron = json.load(f)
    niet = tuple(m['alleenTest'])

    def kaal(p):
        for voor in ('snij/', 'klein/'):
            if p.startswith(voor):
                p = p[len(voor):]
        return p
    uit = {p for p in list(m['assets']) + [b for b in bron if b.startswith(VOL_OOK or ('\0',))] if not kaal(p).startswith(niet)}
    for patroon in EXTRA_PATROON:
        uit.update(os.path.relpath(p, ROOT).replace(os.sep, '/') for p in glob.glob(os.path.join(ROOT, patroon)))
    uit.update(('ravijn/ravijn-effect.js', 'snij/maten.js', 'manifest.webmanifest'))
    uit.update('icons/' + n for n in os.listdir(os.path.join(ROOT, 'icons')) if n.endswith('.png'))
    return sorted(uit)


def hash_van(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:20]


def maak_lijst(tijd: str, neem=None) -> tuple:
    """De lijst die het programma met de site vergelijkt: per pad de hash en de grootte. som: zonder de tijd in index.html, zodat een
    uitrol waarin voor de speler niets verandert geen update is. index.html staat op de site onder app/ (het derde veld)."""
    bestanden, som = {}, hashlib.sha256()
    for p in paden():
        with open(os.path.join(ROOT, p), 'rb') as f:
            data = f.read()
        h = hash_van(data)
        bestanden[p] = [h, len(data)]
        som.update(('%s:%s\n' % (p, h)).encode())
        if neem:
            neem(h, data, p)
    with open(os.path.join(ROOT, 'index.html'), 'rb') as f:
        som.update(f.read())
    index = spelers_index(tijd)
    bestanden['index.html'] = [hash_van(index), len(index), 'app/index.html']
    if neem:
        neem(bestanden['index.html'][0], index, 'index.html')
    return {'tijd': tijd, 'som': som.hexdigest()[:20], 'bestanden': bestanden}, index


def site_app(doel: str, tijd: str) -> None:
    """Voor site_bouwen.py: app/index.html en app/lijst.json, waar de knop Update in het programma naar kijkt."""
    os.makedirs(os.path.join(doel, 'app'), exist_ok=True)
    lijst, index = maak_lijst(tijd)
    with open(os.path.join(doel, 'app', 'index.html'), 'wb') as f:
        f.write(index)
    with open(os.path.join(doel, 'app', 'lijst.json'), 'w', encoding='utf-8') as f:
        json.dump(lijst, f, ensure_ascii=False, separators=(',', ':'))


def site_zip(doel: str) -> None:
    """Voor site_bouwen.py: de kleine zip in delen (Cloudflare: hooguit 25 MiB per bestand) en app/zip.json, voor windows.html. Lukt het niet,
    dan gaat de site gewoon online zonder download; de naam van een deel is zijn hash, dus alleen wat anders is wordt opnieuw geupload."""
    try:
        if subprocess.run(['node', '-e', "require.resolve('resedit')"], cwd=ROOT, capture_output=True).returncode:
            n = os.path.join(UIT, 'n')
            os.makedirs(n, exist_ok=True)
            subprocess.run(['npm', 'i', '--silent', '--no-audit', '--no-fund', '--prefix', n, 'resedit@3.1.1'], check=True, timeout=120)
            os.environ['NODE_PATH'] = os.path.join(n, 'node_modules')
        with open(bouw(heel=False, zippen=True), 'rb') as f:
            data = f.read()
        delen = []
        for i in range(0, len(data), DEEL):
            stuk = data[i:i + DEEL]
            delen.append('%s.deel' % hash_van(stuk))
            with open(os.path.join(doel, 'app', delen[-1]), 'wb') as f:
                f.write(stuk)
        with open(os.path.join(doel, 'app', 'zip.json'), 'w', encoding='utf-8') as f:
            json.dump({'maat': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'delen': delen}, f)
        print('windows: %d delen' % len(delen))
    except (Exception, SystemExit) as e:        # de site gaat voor
        print('LET OP: geen Windows-download bij deze uitrol: %r' % e)


def pak(doel: str, heel: bool = True) -> None:
    """Alle bestanden achter elkaar in spel.bin: uitpakken van een paar grote bestanden gaat op Windows veel sneller dan van 36.000 kleine.
    Zonder heel alleen wat de site niet op dezelfde plek heeft, zoals index.html met het merk; de lijst is wel compleet."""
    os.makedirs(doel, exist_ok=True)
    plek, waar = {}, 0
    with open(os.path.join(ROOT, 'offline-assets.json'), encoding='utf-8') as f:
        op_site = set(json.load(f)['assets'])
    with open(os.path.join(doel, 'spel.bin'), 'wb') as bin_:
        def neem(h, data, p):
            nonlocal waar
            if h not in plek and (heel or p not in op_site):
                plek[h] = [waar, len(data)]
                waar += bin_.write(data)
        lijst, _ = maak_lijst(datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), neem)
    lijst['plek'] = plek
    with open(os.path.join(doel, 'lijst.json'), 'w', encoding='utf-8') as f:
        json.dump(lijst, f, ensure_ascii=False, separators=(',', ':'))
    print('spel: %d bestanden, %.2f GB' % (len(lijst['bestanden']), waar / 1e9))


def electron_zip() -> str:
    pad = os.path.join(UIT, 'electron-%s.zip' % ELECTRON)
    if not os.path.exists(pad):
        urllib.request.urlretrieve('https://github.com/electron/electron/releases/download/v%s/electron-v%s-win32-x64.zip' % (ELECTRON, ELECTRON), pad)
    with open(pad, 'rb') as f:
        if hashlib.sha256(f.read()).hexdigest() != ELECTRON_SHA:
            sys.exit('FOUT de zip van Electron klopt niet: ' + pad)
    return pad


def bouw(heel: bool, zippen: bool) -> str:
    os.makedirs(UIT, exist_ok=True)
    app = os.path.join(UIT, 'Amir')
    if os.path.isdir(app):
        shutil.rmtree(app)
    with zipfile.ZipFile(electron_zip()) as z:
        z.extractall(app)
    os.rename(os.path.join(app, 'electron.exe'), os.path.join(app, 'Amir.exe'))
    os.remove(os.path.join(app, 'resources', 'default_app.asar'))
    for f in glob.glob(os.path.join(app, 'locales', '*.pak')):      # de talen van Chromium zelf: Engels en Nederlands zijn genoeg
        if os.path.basename(f) not in ('en-US.pak', 'nl.pak'):
            os.remove(f)
    doel = os.path.join(app, 'resources', 'app')
    os.makedirs(doel)
    for n in ('main.js', 'preload.js', 'opslag.js', 'begin.html', 'package.json'):
        shutil.copy(os.path.join(ROOT, 'windows', n), doel)
    from PIL import Image
    icoon = os.path.join(UIT, 'icoon-256.png')
    Image.open(os.path.join(ROOT, 'icons', 'icon-512.png')).convert('RGBA').resize((256, 256), Image.LANCZOS).save(icoon)
    subprocess.run(['node', os.path.join(ROOT, 'tools', 'windows_icoon.js'), os.path.join(app, 'Amir.exe'), icoon], check=True)
    pak(os.path.join(app, 'resources', 'spel'), heel)
    if not zippen:
        return app
    naam = os.path.join(UIT, 'Amir-Windows-heel.zip' if heel else 'Amir-Windows.zip')
    with zipfile.ZipFile(naam, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        alle = [os.path.join(map_, n) for map_, _, namen in os.walk(app) for n in namen]
        for p in sorted(alle, key=lambda p: (os.sep + 'spel' + os.sep in p, p)):      # het spel achteraan en een vaste datum: dan blijft de rest gelijk
            info = zipfile.ZipInfo(os.path.relpath(p, UIT).replace(os.sep, '/'), (2027, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_STORED if heel and p.endswith('spel.bin') else zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(p, 'rb') as van, z.open(info, 'w', force_zip64=True) as naar:
                shutil.copyfileobj(van, naar, 1 << 20)
    print('%s, %.2f GB' % (naam, os.path.getsize(naam) / 1e9))
    return naam


def main() -> int:
    if '--pak' in sys.argv:
        pak(sys.argv[sys.argv.index('--pak') + 1], '--klein' not in sys.argv)
    else:
        bouw('--heel' in sys.argv, '--geen-zip' not in sys.argv)
    return 0


if __name__ == '__main__':
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    sys.exit(main())
