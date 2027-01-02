#!/usr/bin/env python3
"""Snijdt de lege lucht van sprites en zet het resultaat in snij/ (zelfde mappen en namen), met de plek in snij/maten.js.

Een browser pakt een plaatje uit tot breedte x hoogte x 4 bytes, ook waar niets op staat. Bij Amir met de speer was
driekwart daarvan doorzichtig. Het spel laadt daarom het bijgesneden plaatje en tekent het op precies dezelfde plek
(SNIJ in index.html); alle andere code ziet nog steeds de volle maat. De pixels veranderen niet: er gaat alleen weg wat
helemaal doorzichtig is (alfa 0), en het origineel blijft de bron.

    python3 tools/gen-snij.py            maakt wat nieuw of veranderd is, en ruimt op wat weg is
    python3 tools/gen-snij.py --check    alleen nakijken: elk beeld terug op zijn volle maat is gelijk aan het origineel

gen-offline-manifest.py draait hem vanzelf, dus los draaien hoeft bijna nooit. Uitleg: notities/snijden.md.
"""
import hashlib
import json
import os
import shutil
import sys
from multiprocessing import Pool

try:
    from PIL import Image, ImageChops
except ImportError:
    Image = None                         # alleen nodig om te snijden; docscheck.py op GitHub heeft geen Pillow en kijkt alleen hashes na

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UIT = 'snij'
MAPPEN = ['karakters', 'enemies', 'amir runc/amir_sprites/design', 'klein']
OVERSLAAN = ('bron', 'bronnen')          # mappen met bronnen: die laadt het spel niet
STAP = 16                                # de snede ligt op een veelvoud hiervan: dan verkleint de videokaart hem net zo
RAND = 2                                 # zoveel lege pixels blijven er minstens om de tekening staan
DEEL = 0.75                              # alleen als er hooguit dit deel van het plaatje overblijft
WINST = 30000                            # en er minstens zoveel pixels af gaan
LOONT = 6                                # en elke byte erbij op schijf minstens zoveel bytes geheugen scheelt
BOEK = os.path.join(UIT, 'bron.json')    # pad -> [hash van de bron, maten of null], zodat alleen het nieuwe opnieuw gaat


def naam(pad, m):
    """Het gesneden bestand. De plek staat in de naam: past een oude snij/maten.js (cache) niet meer bij het bestand, dan bestaat het niet
    en neemt het spel het volle plaatje, in plaats van de sprite op de verkeerde plek te tekenen."""
    return '%s/%s.%d_%d_%d_%d.png' % (UIT, pad[:-4], m[0], m[1], m[4], m[5])


def paden():
    for m in MAPPEN:
        for d, mappen, namen in os.walk(os.path.join(ROOT, m)):
            mappen[:] = sorted(x for x in mappen if x not in OVERSLAAN and not x.startswith('bron_'))
            for n in sorted(namen):
                if n.endswith('.png'):
                    yield os.path.relpath(os.path.join(d, n), ROOT).replace(os.sep, '/')


def vak(im):
    """De snede [x, y, b, h], of None als snijden niet loont."""
    W, H = im.size
    b = im.convert('RGBA').getchannel('A').getbbox() or (0, 0, 1, 1)
    x0, y0 = max(0, b[0] - RAND) // STAP * STAP, max(0, b[1] - RAND) // STAP * STAP
    # rechts en onder mag de snede voorbij het oude canvas steken (lege pixels), zodat ook zijn maat een veelvoud is: anders
    # schuift een verkleind beeld per frame een andere fractie van een pixel. Alleen niet als de tekening de rand raakt.
    x1 = -(-(b[2] + RAND) // STAP) * STAP if b[2] < W else W
    y1 = -(-(b[3] + RAND) // STAP) * STAP if b[3] < H else H
    w, h = x1 - x0, y1 - y0
    return [x0, y0, w, h] if w * h <= DEEL * W * H and W * H - w * h >= WINST else None


def gelijk(a, b):
    """Zijn twee beelden gelijk waar ze te zien zijn (de kleur onder alfa 0 telt niet)?"""
    a, b = a.convert('RGBA'), b.convert('RGBA')
    if a.size != b.size or ImageChops.difference(a.getchannel('A'), b.getchannel('A')).getbbox():
        return False
    leeg = Image.new('RGBA', a.size)
    vol = a.getchannel('A').point(lambda v: 255 if v else 0)
    return not ImageChops.difference(Image.composite(a, leeg, vol).convert('RGB'), Image.composite(b, leeg, vol).convert('RGB')).getbbox()


def terug(pad, m):
    with Image.open(os.path.join(ROOT, naam(pad, m))) as k:
        heel = Image.new('RGBA', (m[4], m[5]))
        if k.size != (m[2], m[3]):
            return None
        heel.paste(k.convert('RGBA'), (m[0], m[1]))      # wat voorbij het oude canvas steekt valt weg
    return heel


def hashvan(pad):
    with open(os.path.join(ROOT, pad), 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:10]


def snij(taak):
    pad, oud = taak
    h = hashvan(pad)
    if oud and oud[0] == h and (oud[1] is None or os.path.exists(os.path.join(ROOT, naam(pad, oud[1])))):
        return pad, oud[0], oud[1], False
    with Image.open(os.path.join(ROOT, pad)) as im:
        im.load()
        if im.mode not in ('RGBA', 'P', 'LA') or 'icc_profile' in im.info or 'gamma' in im.info:
            return pad, h, None, False
        v = vak(im)
        if not v:
            return pad, h, None, False
        if im.mode == 'P' and (v[0] + v[2] > im.width or v[1] + v[3] > im.height):   # voorbij de rand: een doorzichtige paletkleur
            tr = im.info.get('transparency')
            leeg = (tr.find(0) if isinstance(tr, bytes) else tr) if tr is not None else -1
            if leeg < 0:
                return pad, h, None, False
            k = Image.new('P', (v[2], v[3]), leeg)
            k.putpalette(im.getpalette('RGB'))
            k.paste(im.crop((v[0], v[1], min(im.width, v[0] + v[2]), min(im.height, v[1] + v[3]))), (0, 0))
        else:
            k = im.crop((v[0], v[1], v[0] + v[2], v[1] + v[3]))
        m = v + list(im.size)
        doel = os.path.join(ROOT, naam(pad, m))
        os.makedirs(os.path.dirname(doel), exist_ok=True)
        extra = {'transparency': im.info['transparency']} if 'transparency' in im.info else {}
        k.save(doel, optimize=True, **extra)
        t = terug(pad, m)
        if t is None or not gelijk(im, t):
            raise SystemExit('snij: %s is na het snijden niet gelijk aan het origineel' % pad)
        if (m[4] * m[5] - m[2] * m[3]) * 4 < LOONT * os.path.getsize(doel):
            os.remove(doel)
            return pad, h, None, False
    return pad, h, m, True


def keur(taak):
    pad, m, bron = taak
    with Image.open(os.path.join(ROOT, pad)) as im:
        t = terug(bron, m)
        return pad if t is None or not gelijk(im, t) else None


def controle(namen):
    """Van deze bestanden de sprites waarvan de snede niet meer bij het plaatje hoort (voor tools/docscheck.py)."""
    boek = os.path.join(ROOT, BOEK)
    oud = json.load(open(boek)) if os.path.exists(boek) else {}
    return [p for p in namen if p in oud and oud[p][1] and (not os.path.exists(os.path.join(ROOT, p)) or hashvan(p) != oud[p][0])]


def main():
    if Image is None:
        sys.exit('Pillow ontbreekt: pip install pillow')
    boek = os.path.join(ROOT, BOEK)
    oud = json.load(open(boek)) if os.path.exists(boek) else {}
    if '--check' in sys.argv:
        taken = [(p, m[1], m[2] if len(m) > 2 else p) for p, m in oud.items() if m[1]]
        anders = [p for p, m in oud.items() if not os.path.exists(os.path.join(ROOT, p)) or hashvan(p) != m[0]]
        with Pool() as P:
            fout = [p for p in P.imap_unordered(keur, [t for t in taken if t[0] not in set(anders)], 32) if p]
        for p in anders[:10]:
            print('VEROUDERD', p)
        for p in fout[:10]:
            print('ONGELIJK', p)
        print('%d beelden nagekeken, %d ongelijk, %d verouderd' % (len(taken), len(fout), len(anders)))
        sys.exit(1 if fout or anders else 0)
    # een beeld in klein/ dat hetzelfde bestand is als het grote, krijgt dezelfde snede: geen tweede kopie op schijf
    lijst = list(paden())
    dubbel = {}
    for p in lijst:
        g = p[6:] if p.startswith('klein/') else None
        if g and os.path.exists(os.path.join(ROOT, g)) and os.path.getsize(os.path.join(ROOT, g)) == os.path.getsize(os.path.join(ROOT, p)) and hashvan(g) == hashvan(p):
            dubbel[p] = g
    nieuw, n = {}, 0
    with Pool() as P:
        for pad, h, m, gemaakt in P.imap_unordered(snij, [(p, oud.get(p)) for p in lijst if p not in dubbel], 32):
            nieuw[pad] = [h, m]
            n += gemaakt
    for p, g in dubbel.items():
        if g in nieuw:
            nieuw[p] = nieuw[g][:2] + ([g] if nieuw[g][1] else [])
    # opruimen wat geen bron meer heeft of niet meer loont
    houd = {naam(p, m[1]) for p, m in nieuw.items() if m[1] and len(m) < 3}
    weg = 0
    for d, _, namen in os.walk(os.path.join(ROOT, UIT)):
        for x in namen:
            rel = os.path.relpath(os.path.join(d, x), ROOT).replace(os.sep, '/')
            if x.endswith('.png') and rel not in houd:
                os.remove(os.path.join(d, x))
                weg += 1
    os.makedirs(os.path.join(ROOT, UIT), exist_ok=True)
    with open(boek, 'w') as f:
        json.dump(nieuw, f, sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    # voor het spel: per map een regel met per plaatje "naam x y b h B H", en een * als het grote plaatje gebruikt wordt
    per = {}
    for p in sorted(nieuw):
        if nieuw[p][1]:
            d, x = p.rsplit('/', 1)
            per.setdefault(d + '/', []).append(x[:-4] + '|' + ' '.join(map(str, nieuw[p][1])) + ('|*' if len(nieuw[p]) > 2 else ''))
    with open(os.path.join(ROOT, UIT, 'maten.js'), 'w') as f:
        f.write('// gemaakt door tools/gen-snij.py, niet met de hand wijzigen\nwindow.SNIJ_MATEN={\n')
        f.write(',\n'.join(json.dumps(d, ensure_ascii=False) + ':' + json.dumps('\n'.join(r), ensure_ascii=False) for d, r in per.items()))
        f.write('\n};\n')
    px = sum(m[1][4] * m[1][5] for m in nieuw.values() if m[1])
    na = sum(m[1][2] * m[1][3] for m in nieuw.values() if m[1])
    kb = sum(os.path.getsize(os.path.join(ROOT, p)) for p in houd)
    print('%d plaatjes, %d gesneden (%d nieuw, %d opgeruimd), %d zonder kopie uit klein/' % (len(lijst), len(houd), n, weg, sum(len(m) > 2 for m in nieuw.values())))
    print('uitgepakt %d naar %d MB, op schijf %d MB erbij' % (px * 4 / 2**20, na * 4 / 2**20, kb / 2**20))


if __name__ == '__main__':
    main()
