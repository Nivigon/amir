#!/usr/bin/env python3
"""Maakt de kleine spriteset in klein/: dezelfde mappen en bestandsnamen als het
origineel, maar op de helft (of een eigen factor per doel, zie DOELEN). Het spel
kiest bij het starten welke set het laadt (zie "Beeld" in het startmenu): een
telefoon krijgt klein, een laptop groot.
De tekencode rekt elk plaatje naar vaste maten, dus beide sets werken met
dezelfde code.

Draai dit opnieuw zodra je sprites toevoegt of vervangt, en daarna de
manifestgenerator:

    python3 tools/gen-klein.py
    python3 tools/tint_bak.py             (de witte stad, als er een plaat van de stad bij zat)
    python3 tools/decor_webp.py           (het decor van Ishmul gaat als webp het spel in, ook uit klein/)
    python3 tools/gen-offline-manifest.py

Welke plaatjes meedoen staat hieronder in DOELEN, en dat is met opzet een korte
lijst. Een plaatje halveren mag alleen als het op een telefoon nog steeds groter
is dan het stukje scherm waar het op terechtkomt. Dat is per familie gemeten door
drawImage af te luisteren in een echt level op een telefoonscherm (852x393, waar
het spel op 1,5 canvaspixel per schermpixel tekent) en de bronmaat te delen door
de getekende maat in apparaatpixels. Die factor staat achter elk doel.

Alles onder de ongeveer 2x is bewust NIET opgenomen, want dan levert halveren een
plaatje op dat kleiner is dan het scherm vraagt, en dat zie je meteen:

    de boom (1,0x) en de struik (1,2x) staan al vrijwel precies op maat
    het doornbos (0,9x) is zelfs al krap
    de dorpshutten (ongeveer 1,8x) en de voorgrondhut (1,2x) vallen af
    de klif (1,9x) en de grondrand (2,0x) zitten op de grens
    Amir zelf (1,7x) en de dorpelinge (1,9x) ook

Vereist Pillow: pip install pillow
"""

import os
import re
import shutil
import sys

import decor_webp

try:
    from PIL import Image
except ImportError:
    sys.exit('Pillow ontbreekt: pip install pillow')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = 'klein'

FACTOR = 0.5           # zoveel kleiner, per zijde (de standaard; een doel kan een eigen factor hebben)
MIN_H_STANDAARD = 400  # frames lager dan dit blijven zoals ze zijn

# Elk doel is een map of een los bestand, met de gemeten overmaat erachter. Het
# tweede getal is de hoogtedrempel: frames die lager zijn worden ongewijzigd
# gekopieerd, zodat de set compleet blijft en het spel nooit hoeft terug te vallen.
# Een optioneel derde getal is de factor voor dat doel (standaard FACTOR, 0,5): voor een
# familie die ook op de helft nog ruim te groot is. Het spel moet dan weten hoeveel keer
# kleiner het plaatje is: zet die familie in KLEIN_BRON in de HTML (het script print
# die lijst aan het eind), anders tekent hij het op de halve maat in plaats van de hele.
DOELEN = [
    # (pad, drempel) of (pad, drempel, factor)
    ('karakters/amir', 400),            # de sprong-, buk- en zwaaiframes (647 hoog); de
                                        # loop- en staframes zijn 301 hoog en blijven heel
    ('enemies/hyena', 400),             # 2,3x
    ('enemies/hyena_wit', 400),
    ('enemies/blackpanther', 400),      # 2,5x   veruit de grootste post: 97 frames, twee vachten
    ('enemies/panter_wit', 400),
    ('enemies/schorpioen1', 400),       # 3,5x
                                        # op een canvas van 1150x981; de figuur zelf is 800 hoog
                                        # en wordt op Amir zijn hoogte getekend
    ('enemies/bandiet', 400),           # 95 frames op een canvas van 461x504; de figuur is 351
                                        # hoog en wordt op iets boven Amir zijn hoogte getekend
    ('enemies/bandiet_elite', 400),     # de elite-garde (omgekleurd uit bandiet), zelfde maat en canvas
    ('enemies/bandiet_duin', 400),      # de Duinwacht (omgekleurd uit bandiet), zelfde maat en canvas
    # enemies/bandiet_hout staat hier niet: tools/bandiet_hout.py maakt zijn halve maat zelf
    ('enemies/bandiet_as', 400),        # de chaser (Asloper, omgekleurd uit bandiet plus de galerijsprong), zelfde maat
    ('enemies/bandiet_joyembe', 400),   # Joyembe (tools/joyembe_maak.py, omgekleurd uit bandiet), zelfde maat
    ('enemies/brutus/frames', 60),     # Brutus (brutus.json): bijgesneden frames, de figuur ~340 hoog; halveren voor de telefoon
    ('enemies/brutus/frames_donker', 60),  # Nyundo donker (tools/brutus_donker.py), dezelfde frames
    ('enemies/zweepman/lagen', 60),  # de zweepman (zweepman.json): bijgesneden lagen, de figuur ~313 hoog; halveren voor de telefoon
    ('enemies/jasusi', 60),             # Jasusi de spion (jasusi.json): canvas 464 tot 480, de figuur ~313 tot 352
                                        # hoog; bron/ blijft erbuiten. Halveren voor de telefoon, net als de zweepman
    ('enemies/schildbandiet/lagen', 60),  # de schildbandiet (lagen.json): de figuur is 340 hoog op een canvas van
                                        # 544x860, maar elk stuk is bijgesneden tot zijn eigen randen (het schild
                                        # 266 hoog, een lijf rond 330), dus onder de gewone drempel; even veilig te
                                        # halveren als complete frames, want het is dezelfde tekening op dezelfde
                                        # schaal. dx, dy, w en h in de json blijven ongewijzigd, het spel rekt het
                                        # halve plaatje naar die maat
    ('enemies/schildbandiet/wacht1', 60),  # de twee lijfwachten van Joyembe (tools/joyembe_wachten.py): dezelfde lagen,
    ('enemies/schildbandiet/wacht2', 60),  # andere kleuren
    ('enemies/schildbandiet/leer', 60),    # hun leren schild (tools/joyembe_schild.py)
    ('enemies/schildbandiet/executie/lagen', 60),  # de dood en de executie (executie.json): knielen, wankel, val en de
                                        # special execution, ook bijgesneden lagen (Amir rond 190 tot 265 hoog, een
                                        # lijf rond 330, een wond 123), dus dezelfde lage drempel
    ('enemies/kooiman', 400),           # 81 frames op een canvas van 726x648; de gebukte figuur is 301
                                        # hoog en wordt op ongeveer Amir zijn hoogte getekend
    ('enemies/vogel', 400),             # de secretarisvogel uit de kooi: 50 frames op 536x405,
                                        # klein getekend (ongeveer Amir-grootte met wings)
    ('design/tutorial/gids', 0),        # de gids van The First Hunt: de halve set bouwt tools/gids_bouw.py zelf
                                        # (voorvermenigvuldigde alfa, schone randen); hier alleen laten staan (EIGEN)
    ('enemies/baviaan', 400),           # 2,5x in het gevecht, 2,25x in de afzet, val en landing (daar maakt
                                        # BAV_GROEI hem 1,12 keer groter), 4,0x aan de rotswand (hang_idle).
                                        # 385 frames op canvassen van 493x592 tot 900x800; bron/ blijft erbuiten.
                                        # De tekencode rekent in bronpixels via bronW en bronH, dus het halve
                                        # frame komt op dezelfde maat en plek
    ('karakters/dorpeling1', 400),      # 2,5x
    ('amir runc/amir_sprites/design/amir', 400),    # de speerworp (814 hoog); het
                                        # projectiel is 67 hoog en wordt ongewijzigd gekopieerd
    ('design/vegetatie/drygrass_sheet.png', 400),
    ('design/drygrass.png', 400),       # 4,7x
    ('design/drygrass_sneeuw.png', 400),
    ('design/boulder.png', 400),        # 2,6x
    ('design/boulder_sneeuw.png', 400),
    ('design/villeaghut_sneeuw.png', 400),     # 2,3x  staat altijd als ver decor, dus op 60 procent
    ('design/botten', 60),              # 6,4x  losse botten, allemaal klein
    ('design/grot', 60),                # 7,3x  de grotset: het plafond, de hoekstukken en
                                        # de wandtegels zijn met afstand de grootste bronnen
                                        # van het spel, en ze worden tot een tiende getekend.
                                        # De keien zijn klein maar zitten er nog altijd ruim
                                        # vier keer boven, vandaar dezelfde lage drempel als
                                        # bij de botten. De tekencode rekent met de maten uit
                                        # grot.json en rekt elk stuk naar die maat, dus de
                                        # ankerpunten blijven op hun plek staan.
    # De stad, per bestand (gemeten in Stad 1 tot en met 4 op 852x393, krapste stand). De tekencode
    # rekent met stadQ en bronW/bronH, dus het halve plaatje komt op dezelfde maat en plek.
    # straat.png (2,5x) staat er bewust niet bij: die gaat als bodemPic door de gewone grondcode,
    # die met de echte plaatmaat rekent, dus een halve tegel zou half zo groot getekend worden.
    # De leemplaatjes (4,1x) zijn al klein genoeg om te laten staan.
    ('design/stad/gevel.png', 60),      # 2,7x  de voorgevels; de huizen in de verte bakken op 0,4
    ('design/stad/gevel_relief.png', 60),   # de huistypes (tools/gevel_soorten.py)
    ('design/stad/gevel_koopman.png', 60),
    ('design/stad/gevel_pilaren.png', 60),
    ('design/stad/gevel_vervallen.png', 60),
    ('design/stad/gevel_toren.png', 60),
    ('design/stad/gevel_ruine.png', 60),
    ('design/stad/gevel_ruine2.png', 60),
    ('design/stad/gevel_winkel.png', 60),
    ('design/stad/gevel_winkel_dicht.png', 60),
    ('design/stad/gevel_winkel_deur.png', 60),
    ('design/stad/balkon_voor.png', 60),   # de balustrades van het ingebouwde balkon (tools/balkon_knip.py)
    ('design/stad/balkon_zij.png', 60),
    ('design/stad/takel_arm.png', 60),     # de takel (tools/takel_knip.py)
    ('design/stad/takel_mand.png', 60),
    ('design/stad/raam_spitsboog.png', 60),      # de andere ramen (tools/ramen_knip.py)
    ('design/stad/raam_doek.png', 60),
    ('design/stad/raam_dicht.png', 60),
    ('design/stad/raam_luiken.png', 60),
    ('design/stad/raam_tralie.png', 60),
    ('design/stad/raam_pot.png', 60),
    ('design/stad/paleis.png', 60),     # 2,9x  voorgebakken met nevel
    ('design/stad/kraam_riet.png', 60), # 6,5x
    ('design/stad/kraam_doek.png', 60), # 5,6x
    ('design/stad/galerij.png', 60),    # 3,7x  (293 hoog, vandaar de lage drempel)
    ('design/stad/brug_plank.png', 60), # de brekende plank (tools/brug_plank_bak.py, dat zet ook de witte versie in klein/)
    ('design/stad/voetdecor.png', 60),  # 3,8x
    ('design/stad/trap.png', 60),       # 4,7x
    # de poorten tussen de straten (Oaktown): tekencode rekent met naturalWidth, dus de halve plaat komt op dezelfde maat
    ('design/stad/poort_recht.png', 60),
    # de koereiger (KOE): de vellen, als webp; blad.png blijft groot (op een Chromebook zijn er geen blaadjes)
    *[('design/koereiger/%s.webp' % k, 60) for k in ('idle', 'poetsen', 'eten', 'schrik', 'vlucht')],
    # de raaf (RAAF): zelfde motor, zelfde vorm
    *[('design/raaf/%s.webp' % k, 60) for k in ('idle', 'poetsen', 'kra', 'schrik', 'opzij', 'camera', 'duik', 'klim', 'bocht', 'land')],
    *[('design/raaf/rosa/%s.webp' % k, 60) for k in ('idle', 'poetsen', 'kra', 'schrik', 'opzij')],   # Rosa, rood gekleurd (tools/rosa_kleur.py)
    # het plein: de put en de pleinwand (de tekencode rekt ze naar vaste maten); plein.png niet, net als straat.png
    ('design/stad/put.png', 60),
    ('design/stad/pleinwand.png', 60),
]

# Bronmateriaal dat het spel nooit opvraagt. Een bestand dat hierboven bij naam
# staat wordt altijd verwerkt, ook als het "sheet" heet.
SKIP_DIRS = ('preview', 'docs', 'bron')   # bron bewaart aangeleverde frames; de speelversie staat ernaast
SKIP_NAME = ('_magenta', '_preview', 'sheet', 'startframe')
KEEP_EXT = ('.png',)


def is_source_material(rel):
    parts = rel.split('/')
    if any(p in SKIP_DIRS for p in parts[:-1]):
        return True
    return any(s in parts[-1] for s in SKIP_NAME)


def bestanden(pad):
    """Alle png's onder een doel: een los bestand, of alles in een map."""
    vol = os.path.join(ROOT, pad)
    if os.path.isfile(vol):
        yield pad, True            # bij naam genoemd: altijd meenemen
        return
    if not os.path.isdir(vol):
        print('bestaat niet, overgeslagen:', pad)
        return
    for dirpath, dirnames, filenames in os.walk(vol):
        dirnames.sort()
        for name in sorted(filenames):
            if not name.lower().endswith(KEEP_EXT):
                continue
            rel = os.path.relpath(os.path.join(dirpath, name), ROOT).replace(os.sep, '/')
            if is_source_material(rel):
                continue
            yield rel, False


# Doelen waarvan een eigen script de kleine set maakt: die blijft staan zoals hij is (niet opnieuw verkleind, niet weg).
EIGEN = ('design/tutorial/gids/',)


def verwerk(rel, drempel, factor=FACTOR):
    src = os.path.join(ROOT, rel)
    dst = os.path.join(ROOT, OUT, rel)
    if rel.startswith(EIGEN):
        if not os.path.isfile(dst):
            print('LET OP: geen kleine versie van', rel, '(draai het script dat hem bouwt)')
        return False
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src)
    if im.height <= drempel:
        shutil.copyfile(src, dst)
        return False
    w = max(1, round(im.width * factor))
    h = max(1, round(im.height * factor))
    if im.mode not in ('RGBA', 'LA'):
        im = im.convert('RGBA')
    im.resize((w, h), Image.LANCZOS).save(dst, **({'quality': 88, 'method': 6} if rel.endswith('.webp') else {'optimize': True}))
    return True


def main():
    klein = kopie = 0
    bytes_in = bytes_uit = 0
    gezien = set()
    for doel in DOELEN:
        pad, drempel = doel[0], doel[1]
        factor = doel[2] if len(doel) > 2 else FACTOR
        for rel, genoemd in bestanden(pad):
            if rel in gezien:
                continue
            gezien.add(rel)
            if verwerk(rel, drempel, factor):
                klein += 1
            else:
                kopie += 1
            bytes_in += os.path.getsize(os.path.join(ROOT, rel))
            uit = os.path.join(ROOT, OUT, rel)
            bytes_uit += os.path.getsize(uit) if os.path.isfile(uit) else 0

    # Plaatjes die er eerder in stonden en nu niet meer bij een doel horen: weg,
    # anders blijft het spel een verouderde kleine versie laden.
    weg = 0
    basis = os.path.join(ROOT, OUT)
    for dirpath, dirnames, filenames in os.walk(basis, topdown=False):
        for name in filenames:
            abspad = os.path.join(dirpath, name)
            rel = os.path.relpath(abspad, basis).replace(os.sep, '/')
            # de webp naast een kleine png (decor_webp.py) en de witte versie (tint_bak.py) horen bij hun origineel
            bron = re.sub(r'/tint_[^/]+/', '/', rel)
            if rel not in gezien and bron not in gezien and bron[:-5] + '.png' not in gezien:
                os.remove(abspad)
                weg += 1
        if not os.listdir(dirpath) and dirpath != basis:
            os.rmdir(dirpath)

    print(f'{klein} frames verkleind, {kopie} ongewijzigd gekopieerd'
          + (f', {weg} verouderde verwijderd' if weg else ''))
    print(f'{bytes_in / 1048576:.1f} MB origineel, {bytes_uit / 1048576:.1f} MB in {OUT}/')

    # In de HTML staat dezelfde lijst onder KLEIN_FAM. Die bepaalt voor welke paden
    # het spel de kleine map probeert; staat er iets niet bij, dan blijft die familie
    # stilletjes de grote versie laden. Hier afdrukken, zodat je kunt vergelijken.
    print('\nKLEIN_FAM in index.html hoort te zijn:')
    webp = set(decor_webp.bronnen())
    for doel in DOELEN:
        pad = doel[0]
        vol = os.path.join(ROOT, pad)
        print(f"  '{pad}/'," if os.path.isdir(vol) else f"  '{decor_webp.webp_van(pad) if pad in webp else pad}',")

    # De doelen met een eigen factor: het spel leest hoeveel keer kleiner het plaatje is
    # uit KLEIN_BRON (bronW en bronH rekenen daarmee terug naar de maat van het origineel).
    # Een doel met de standaardfactor hoort er niet in, dat is de standaard (2).
    print('\nKLEIN_BRON in index.html hoort te zijn:')
    for doel in DOELEN:
        if len(doel) > 2 and doel[2] != FACTOR:
            pad = doel[0]
            vol = os.path.join(ROOT, pad)
            print(f"  '{pad}{'/' if os.path.isdir(vol) else ''}': {round(1 / doel[2])},")


if __name__ == '__main__':
    main()
