#!/usr/bin/env python3
"""Schrijft offline-assets.json: de lijst die de service worker binnenhaalt
als je in het startmenu op "Download voor offline" drukt.

Draai dit opnieuw zodra je sprites of geluiden toevoegt, weghaalt of vervangt:

    python3 tools/gen-offline-manifest.py

Per bestand staat er een korte hash van de inhoud in ('hashes', in de volgorde
van 'assets'), en de versie is een hash over alle paden en die hashes. Verandert
er iets aan de assets, dan verandert de versie, en de service worker gooit alleen
de bestanden uit de cache waarvan de hash veranderd is (of die weg zijn). Zo hoeft
een tester na een update niet alles opnieuw te downloaden, alleen wat anders is.
"""

import hashlib
import importlib
import json
import os
import re
import sys

import decor_webp

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
gen_snij = importlib.import_module('gen-snij')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Mappen die het spel tijdens het spelen inlaadt. klein/ is de halve spriteset
# van Amir en de hyena (tools/gen-klein.py); die hoort erbij zodat het spel ook
# offline nog van set kan wisselen.
# 'amir runc' is de oude mappenstructuur; daar staan de speerworpframes.
# items/ (de drinkkalebas) en ravijn/assets/ (de wand en de stenen van het ravijn)
# zaten er lang niet in, en dan ontbraken ze offline in elk level met een ravijn.
ASSET_DIRS = ('amir runc', 'design', 'enemies', 'items', 'karakters', 'klein', 'music', 'ravijn', 'sounds')

# Alleen deze extensies; de rest is bronmateriaal of documentatie. De json hoort
# erbij omdat het spel enemies/hyena/metadata.json tijdens het laden opvraagt.
KEEP_EXT = ('.png', '.jpg', '.jpeg', '.mp3', '.wav', '.json', '.woff2', '.webp', '.webm')   # webm: de filmpjes van de gids. webp: Reinier, de arena, de kamers, het vuur; een nieuwe extensie ook in isAsset van sw.js. woff2: het lettertype van de winkel (design/fonts/); wav: de naadloze loops van de kar (sounds/karavaan/)

# Bronmateriaal dat het spel nooit opvraagt: sprite sheets, previews en de
# magenta-werkbestanden. De gras-sheet van de oude polletjes staat wel letterlijk in de
# HTML, dus die hoort er wel bij (de savanne vegetatie in design/savanne/vegetatie/ heet
# geen _sheet en gaat vanzelf mee).
SHEETS_IN_USE = (
    'design/vegetatie/drygrass_sheet.png',
)


def is_source_material(rel: str) -> bool:
    name = os.path.basename(rel)
    # De halve set spiegelt de mappen van het origineel, dus dezelfde regels gelden
    # daar. Zonder dit zou klein/design/vegetatie/drygrass_sheet.png als bronmateriaal
    # gelden en uit de lijst vallen, terwijl het spel hem op een telefoon juist gebruikt.
    kaal = rel[len('klein/'):] if rel.startswith('klein/') else rel
    # docs-mappen zijn leesvoer bij de assets: readme's en previews, niets voor het spel
    if '/docs/' in rel:
        return True
    # bron-mappen bewaren aangeleverde frames waar een script de speelversie van maakt
    # (tools/baviaan_run_fix.py); het spel laadt alleen die speelversie
    # behalve de speer in de hand van Mkuki: die tekent het spel los uit bron/ (mkLosBeeld, de vier
    # speersoorten amirspeer, ar, pf en sp per hoek). Ontbrak hij, dan was hij offline weg, en kwam hij
    # na elke update opnieuw van het net omdat de service worker zijn hash niet kende.
    if kaal.startswith('karakters/amir/mkuki_spel/bron/') and name.endswith('.png'):
        return False
    if '/bron/' in rel or '_bron/' in rel:   # ook karakters/duka/kovu_bron/ (de clips van Duka en Kovu)
        return True
    # proef-mappen: proefbeelden van een asset in een schermbeeld (design/stad/kelder_voor/proef/), alleen om te kijken
    if '/proef/' in rel:
        return True
    # de kruisboogbandiet met de hoorn is uit het spel (29-12-2026): zijn frames blijven op schijf, niemand laadt ze
    if kaal.startswith(('enemies/kruisboog/opbergen/', 'enemies/kruisboog/rol_hoorn/')):
        return True
    # voorbeelden-mappen: mock-ups van een ontwerp (design/tas_ui/voorbeelden/), alleen om te kijken
    if '/voorbeelden/' in rel:
        return True
    # het huis van het dorpshoofd: het spel laadt het hele huis heel en per stand alleen het deurstuk; de volle
    # standen, het huis zonder deur en de deur van voren (deur/) zijn de bron van tools/hoofdhuis_bak.py
    if kaal.startswith('design/savanne/hoofdhuis/') and not (name == 'hoofdhuis_heel.png' or name.startswith('deurstuk_')):
        return True
    if '_magenta' in name or '_preview' in name:
        return True
    # ravijn/assets/ heeft twee werkbestanden van de module naast de platen die het spel laadt
    if name in ('referentie_frames.png', 'grond_strip.png'):
        return True
    if 'sheet' in name and kaal not in SHEETS_IN_USE:
        return True
    return False


# De arena-set: wat de Arena modus van de sandbox nodig heeft, zodat de speler alleen dat kan
# downloaden (de knop "Alleen de Arena modus" onder Instellingen) in plaats van het hele spel.
# De basis (ARENA_MAPPEN, per voorvoegsel zonder klein/; de kleine set volgt vanzelf): Amir, het
# decor van de arena van de koning, wat de knoppen in de wizard kunnen oproepen (bloed, doornbos,
# water, kalebassen, de abilities), het gif van de slangen (dat laadt het spel altijd), alle
# geluiden en alle muziek (de speler kiest zelf een nummer). De losse bestanden in design/ horen
# er allemaal bij: het spel laadt ze bij het opstarten. Daarbovenop per soort uit SB_ARENA_SOORTEN
# zijn frames (ARENA_SOORTEN): het spel vraagt alleen de soorten die in de arena aan staan, zodat
# een speler die alleen tegen de schildman wil vechten alleen de schildman ophaalt.
#
# tools/arena-assets.js meet dit na: hij speelt de arena en meldt FOUT op elk bestand dat het
# spel opvraagt en hier niet in staat. Draai hem na een wijziging aan deze lijsten of aan de arena.
ARENA_MAPPEN = (
    'karakters/amir/', 'karakters/amir_vacht/', 'amir runc/', 'items/', 'ravijn/', 'sounds/', 'music/',   # amir_vacht: de kleurmaskers van de stokken, de laadpoort wacht erop (KLEURMOET)
    # wat het spel bij het opstarten laadt, los van een level: het gif van de slangen en de dolk van de
    # bandiet. Wat het menu voor het gekozen levelkaartje alvast laadt (laadLevel, bij het opstarten de
    # nieuwste test) hoort hier niet bij: offline ontbreekt dat zonder gevolgen, het level wordt niet gespeeld
    'enemies/slang2/venom.png', 'enemies/slang1_knock/venom.png', 'enemies/bandiet/dolk/',
    'design/speer/', 'design/doornbos/', 'design/fakkel/', 'design/grot/', 'design/water/', 'design/vegetatie/',
    'design/schilden/', 'design/klimmen/', 'design/tribes/', 'design/menu/', 'design/bloed/', 'design/botten/',
    'design/mes/', 'design/zwart/', 'design/golf/', 'design/bg/', 'design/rotsdecor/',
    # later erbij gekomen (nagemeten 24-12-2026): de savannegrond, de losse slangenkoppen, de avondwolken, en wat de
    # pagina zelf vraagt (de tas, de knoppen, de mantel van Kivuli)
    'design/savanne/grond/', 'design/savanne/hutten/hut_rond.png', 'design/stad/verte/avondwolk_', 'enemies/slang_kop/',
    'design/tas_ui/tas_basis.png', 'design/tas_ui/vak', 'design/winkel_ui/', 'design/worn_ui/', 'design/kivuli/mantel.png',
)
# per soort (de sleutel uit SB_ARENA_SOORTEN in de HTML) de mappen met zijn frames; de bandiet met
# zijn elite en de Duinwacht (knoppen in de wizard), de kooiman met zijn vogel, de fosfor tekent
# met de frames van de zandslang
ARENA_SOORTEN = {
    'scorp': ('enemies/schorpioen1/',),
    'groen': ('enemies/slang1_zand/',),
    'zwart': ('enemies/slang2_roet/', 'enemies/slang2/'),
    'knock': ('enemies/slang1_knock/',),
    'fosfor': ('enemies/slang1_zand/',),
    'hyena1': ('enemies/hyena/',),
    'panter': ('enemies/blackpanther/',),
    'bandiet': ('enemies/bandiet/', 'enemies/bandiet_elite/', 'enemies/bandiet_duin/'),
    'schildman_makkelijk': ('enemies/schildbandiet/',),
    'schildman': ('enemies/schildbandiet/',),
    'kooiman': ('enemies/kooiman/', 'enemies/vogel/'),
}
# wat binnen die mappen toch niet meegaat: het skelet en het speerteken (levels), en de
# sneeuwversies van het uitzicht (de arena is nooit winter)
ARENA_NIET = ('design/botten/skelet/', 'design/botten/speerteken/')
# en wat bij geen soort van de arena hoort: de lijfwachten van Joyembe (alleen in zijn testlevel)
SOORT_NIET = ('enemies/schildbandiet/wacht1/', 'enemies/schildbandiet/wacht2/', 'enemies/schildbandiet/leer/')


# Hiervan vraagt het spel altijd de grote versie, ook met de kleine spriteset (AMIR_GROOT in de HTML): het voorbeeld van
# Amir in de lobby en de rig waarmee hij mikt. Een toestel met de kleine set haalt ze dus allebei binnen.
GROOT_OOK = ('karakters/amir/idle/idle_sp/', 'karakters/amir/mkuki_spel/idle/idle_sp/', 'karakters/amir/stokken/staan/staan_00.png',
             'karakters/amir/mikrig/')


# Wat alleen in testlevels en de vrije sandbox zit: een speler die geen designer is kan daar niet komen (het Test Lab
# is alleen voor de designer), dus zijn "Download for offline" slaat het over (deel 'spel', voorDeel in sw.js); de
# designer haalt alles. Per map (zonder klein/) het patroon waarmee een level hem gebruikt. tools/docscheck.py geeft een
# FOUT als een gewoon level zo'n patroon krijgt: haal de map dan hier weg en draai dit script opnieuw.
# design/regenwoud/ hoort hier niet bij: The First Hunt heeft een holle stam uit die map.
ALLEEN_TEST = {
    'enemies/baviaan/': r'^\s*baviaan:\s*\{',
    'enemies/reina/': r"\b(k|kind):\s*'reina'",
    'enemies/hyena_baas/': r'^\s*murg:\s*\{',
    'enemies/brutus/': r'^\s*brutus:\s*\{',
    'enemies/hyena_wit/': r'^\s*winter:\s*true',
    'enemies/panter_wit/': r'^\s*winter:\s*true',
    'enemies/reinier2/': r"k:\s*'reinier'.*\bv2:\s*true",
    'karakters/andre/': r"^\s*andre:\s*(true|'vast')",
    'karakters/martine/': r'^\s*martine:\s*\{',
}


def zonder_snij(rel: str) -> str:
    """Een bijgesneden sprite (tools/gen-snij.py) hoort bij hetzelfde als zijn volle plaatje: snij/a/b.16_0_594_301.png is a/b.png"""
    return re.sub(r'\.\d+_\d+_\d+_\d+\.png$', '.png', rel[len('snij/'):]) if rel.startswith('snij/') else rel


def kaal_pad(rel: str) -> str:
    rel = zonder_snij(rel)
    return rel[len('klein/'):] if rel.startswith('klein/') else rel


def in_arena(rel: str) -> bool:
    kaal = kaal_pad(rel)
    if kaal.startswith(ARENA_NIET):
        return False
    if kaal.startswith('design/bg/') and '_sneeuw' in os.path.basename(kaal):
        return False
    if kaal.startswith(ARENA_MAPPEN):
        return True
    # de metadata (json) en de geluiden (mp3) van de vijanden laadt het spel bij het opstarten, allemaal
    if kaal.startswith('enemies/') and kaal.lower().endswith(('.json', '.mp3')):
        return True
    # de losse bestanden direct in design/
    return kaal.startswith('design/') and '/' not in kaal[len('design/'):]


def in_soort(rel: str, soort: str) -> bool:
    kaal = kaal_pad(rel)
    return kaal.startswith(ARENA_SOORTEN[soort]) and not kaal.startswith(SOORT_NIET)


def collect():
    files = []
    alleen_bron = set(decor_webp.bronnen())   # het decor van Ishmul: het spel laadt de webp, de png is de bron
    for top in ASSET_DIRS:
        base = os.path.join(ROOT, top)
        if not os.path.isdir(base):
            continue
        for dirpath, dirnames, filenames in os.walk(base):
            dirnames.sort()
            for name in sorted(filenames):
                abspath = os.path.join(dirpath, name)
                rel = os.path.relpath(abspath, ROOT).replace(os.sep, '/')
                if not rel.lower().endswith(KEEP_EXT):
                    continue
                if is_source_material(rel) or rel in alleen_bron:
                    continue
                files.append((rel, os.path.getsize(abspath)))
    return files


def met_snij(files):
    """Waar een bijgesneden versie van is, laadt het spel die (SNIJ): dan hoort die in de lijst, en het volle plaatje niet."""
    boek = os.path.join(ROOT, 'snij', 'bron.json')
    if not os.path.exists(boek):
        return files
    with open(boek, encoding='utf-8') as fh:
        m = json.load(fh)
    uit = {}
    for rel, size in files:
        e = m.get(rel)
        doel = rel if not (e and e[1]) else gen_snij.naam(e[2] if len(e) > 2 else rel, e[1])
        uit[doel] = size if doel == rel else os.path.getsize(os.path.join(ROOT, doel))
    return sorted(uit.items())


def inhoud_hash(rel: str) -> str:
    """Acht tekens sha1 over de inhoud: genoeg om een vervangen bestand te herkennen."""
    h = hashlib.sha1()
    with open(os.path.join(ROOT, rel), 'rb') as fh:
        for stuk in iter(lambda: fh.read(1 << 20), b''):
            h.update(stuk)
    return h.hexdigest()[:8]


def main():
    for f in decor_webp.controle():
        print('LET OP: ' + f + ' (python3 tools/decor_webp.py)')
    # eerst de lege randen van nieuwe of vervangen sprites (snij/): het spel laadt de gesneden versie, dus een oude snede zou de
    # oude tekening laten zien. Ongewijzigde plaatjes slaat hij over, dat kost een paar tellen.
    gen_snij.main()
    assets = met_snij(collect())

    # de inhoud telt, niet alleen de grootte: een vervangen sprite van precies dezelfde grootte
    # gaf vroeger geen nieuwe versie, en bleef dan oud in de cache hangen
    hashes = [inhoud_hash(rel) for rel, _ in assets]
    digest = hashlib.sha256()
    for (rel, _), h in zip(assets, hashes):
        digest.update(f'{rel}:{h}\n'.encode())

    # Van een deel van de sprites staat er een halve versie in klein/. Een toestel
    # speelt er maar één van, dus de service worker haalt ook maar één set binnen.
    # Hier alvast uitrekenen hoeveel bytes dat per set is, zodat het startmenu de
    # juiste download kan noemen.
    klein = {zonder_snij(rel)[len('klein/'):] for rel, _ in assets if zonder_snij(rel).startswith('klein/')}

    def in_set(rel, set_naam):
        rel = zonder_snij(rel)
        is_klein = rel.startswith('klein/')
        if set_naam == 'groot':
            return not is_klein
        return is_klein or rel not in klein or rel.startswith(GROOT_OOK)

    arena = [(rel, size) for rel, size in assets if in_arena(rel)]
    soorten = {k: [rel for rel, _ in assets if in_soort(rel, k)] for k in ARENA_SOORTEN}

    payload = {
        'version': digest.hexdigest()[:12],
        'bytes': sum(size for _, size in assets),
        'bytesSet': {
            naam: sum(size for rel, size in assets if in_set(rel, naam))
            for naam in ('klein', 'groot')
        },
        # de delen: een naam en de bestanden die erbij horen (een deel van 'assets'); de arena is de
        # basis, de service worker legt er de soorten bij die het spel noemt
        'delen': {'arena': [rel for rel, _ in arena]},
        'soorten': soorten,
        # begin van het pad: de grote versie hoort ook bij de kleine set (voorSet in sw.js)
        'grootOok': list(GROOT_OOK),
        # begin van het pad (zonder klein/): alleen voor testlevels, dus niet in het deel 'spel' (voorDeel in sw.js)
        'alleenTest': list(ALLEEN_TEST),
        'assets': [rel for rel, _ in assets],
        # de grootte per bestand, in dezelfde volgorde als 'assets', zodat de service worker voor elke
        # keuze (set, deel, soorten) kan uitrekenen hoeveel er te halen is
        'groottes': [size for _, size in assets],
        # de inhoudshash per bestand, ook in die volgorde: de service worker gooit bij een nieuwe versie
        # alleen de bestanden weg waarvan die veranderd is
        'hashes': hashes,
    }

    out = os.path.join(ROOT, 'offline-assets.json')
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(payload, fh, indent=0, ensure_ascii=False)
        fh.write('\n')

    b = payload['bytesSet']
    print(f"{len(assets)} bestanden, {payload['bytes'] / 1048576:.1f} MB, versie {payload['version']}")
    print(f"  download per set: klein {b['klein'] / 1048576:.1f} MB, groot {b['groot'] / 1048576:.1f} MB")
    def mb(lijst, naam):
        return sum(size for rel, size in lijst if in_set(rel, naam)) / 1048576
    spel = [(rel, size) for rel, size in assets if not kaal_pad(rel).startswith(tuple(ALLEEN_TEST))]
    print(f"  zonder de testlevels (geen designer): {len(spel)} bestanden, klein {mb(spel, 'klein'):.1f} MB, groot {mb(spel, 'groot'):.1f} MB")
    print(f"  alleen de arena, de basis: {len(arena)} bestanden, klein {mb(arena, 'klein'):.1f} MB, groot {mb(arena, 'groot'):.1f} MB")
    for k, paden in soorten.items():
        lijst = [(rel, size) for rel, size in assets if rel in set(paden)]
        print(f"    + {k}: {len(lijst)} bestanden, klein {mb(lijst, 'klein'):.1f} MB, groot {mb(lijst, 'groot'):.1f} MB")
    print(f'geschreven naar {out}')


if __name__ == '__main__':
    main()
