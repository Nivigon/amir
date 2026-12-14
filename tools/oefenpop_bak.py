#!/usr/bin/env python3
"""De oefenpop van The Blind Strike (TUT_4, zie notities/tutorial.md): de kleren van een bandiet op een stok.

Neemt het eerste idle-frame van de bandiet (enemies/bandiet/idle/idle_00.png), houdt alleen het blauwe gewaad, de
hoofddoek en de rode sjerp (huid, broek, zwaard en voeten gaan eruit), zet er een kop van jute onder de hoofddoek in en
een paal met een dwarslat achter. Uit: design/tutorial/oefenpop.png (en de halve maat in klein/).

    python3 tools/oefenpop_bak.py            bakken
    python3 tools/oefenpop_bak.py --blad x   ook een groot proefbeeld op een grijze ondergrond naar x
"""
import colorsys, os, random, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = os.path.join(ROOT, 'enemies/bandiet/idle/idle_00.png')
UIT = os.path.join(ROOT, 'design/tutorial/oefenpop.png')
KLEIN = os.path.join(ROOT, 'klein/design/tutorial/oefenpop.png')
GROND = 555                                   # de voetlijn van de idle-set (BAN_IDLE_GEO)
HOUT, HOUT_D, HOUT_L = (112, 78, 44), (58, 38, 20), (150, 110, 66)
JUTE, JUTE_D = (176, 146, 98), (118, 92, 58)


SJERP = (200, 330, 240, 395)                  # waar de sjerp hangt: rood daarbuiten is huid
ZOOM = 462                                    # de zoom van het gewaad: daaronder alleen de paal (geen voeten)


def kleed(x, y, r, g, b, a):
    """True als dit een pixel van de kleren is: het blauw (en zijn donkere lijn) of het rood van de sjerp."""
    if a < 20 or y > ZOOM or (x < 174 and 300 < y < 349):   # ook niet de losse mouwzoom van de uitgestoken hand
        return False
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    h *= 360
    if 205 <= h <= 275 and s > 0.18:            # gewaad, hoofddoek en hun omlijning
        return True
    if (h < 18 or h > 335) and s > 0.45 and v > 0.25 and SJERP[0] <= x <= SJERP[2] and SJERP[1] <= y <= SJERP[3]:   # de sjerp
        return True
    return False


def bak():
    bron = Image.open(BRON).convert('RGBA')
    w, h = bron.size
    px = bron.load()
    kleren = Image.new('RGBA', (w, h))
    kp = kleren.load()
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            if kleed(x, y, *p):
                kp[x, y] = p
    # losse kruimels (een pixel blauw in de huid) eruit: alleen wat bij een groter stuk hoort
    m = kleren.split()[3].point(lambda a: 255 if a > 0 else 0).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5))
    kleren.putalpha(Image.composite(kleren.split()[3], Image.new('L', (w, h)), m))

    uit = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(uit)
    cx = 196                                   # het midden van het lijf in het frame
    # de paal: van onder de hoofddoek tot in de grond, met een lichte kant en een donkere omlijning
    d.rectangle([cx - 9, 205, cx + 9, GROND + 4], fill=HOUT_D)
    d.rectangle([cx - 6, 205, cx + 6, GROND + 4], fill=HOUT)
    d.rectangle([cx - 6, 205, cx - 2, GROND + 4], fill=HOUT_L)
    for y in range(230, GROND, 23):            # nerven
        d.line([cx - 1, y, cx + 3, y + 9], fill=HOUT_D, width=1)
    # de dwarslat op schouderhoogte, door de mouwen
    d.rectangle([cx - 78, 262, cx + 74, 276], fill=HOUT_D)
    d.rectangle([cx - 76, 264, cx + 72, 273], fill=HOUT)
    d.line([cx - 76, 265, cx + 72, 265], fill=HOUT_L, width=2)
    # touw waar paal en lat elkaar kruisen
    for i in range(4):
        d.line([cx - 11, 258 + i * 5, cx + 11, 266 + i * 5], fill=(196, 170, 120), width=2)
    # de kop: een zak jute onder de hoofddoek, met een gestikte mond en twee kruisjes als ogen
    kop = [cx - 30, 168, cx + 26, 238]
    d.ellipse(kop, fill=JUTE_D)
    d.ellipse([kop[0] + 3, kop[1] + 3, kop[2] - 3, kop[3] - 3], fill=JUTE)
    rnd = random.Random(7)
    for _ in range(260):                       # het weefsel
        x = rnd.randint(kop[0] + 6, kop[2] - 6); y = rnd.randint(kop[1] + 6, kop[3] - 6)
        d.point((x, y), fill=JUTE_D if rnd.random() < 0.5 else (196, 168, 118))
    for ox in (cx - 18, cx - 2):               # de ogen (hij kijkt naar links, net als de bandiet)
        d.line([ox - 4, 204, ox + 4, 212], fill=(40, 28, 18), width=3)
        d.line([ox - 4, 212, ox + 4, 204], fill=(40, 28, 18), width=3)
    for i in range(5):                         # de gestikte mond, deels onder de doek
        x = cx - 22 + i * 7
        d.line([x, 224, x + 4, 224], fill=(60, 42, 26), width=2)
    # waar de schede zat zit een gat in het gewaad: daar een lap jute, met grove steken
    d.polygon([(208, 334), (240, 338), (242, 392), (210, 390)], fill=(30, 30, 60))
    d.polygon([(213, 342), (236, 345), (237, 384), (215, 382)], fill=JUTE_D)
    d.polygon([(215, 344), (234, 347), (235, 382), (217, 380)], fill=JUTE)
    for y in range(348, 382, 7):
        d.line([212, y, 218, y + 2], fill=(40, 28, 18), width=2)
        d.line([233, y + 1, 239, y + 3], fill=(40, 28, 18), width=2)
    uit.alpha_composite(kleren)
    # alleen het stuk met de pop erin, met wat ruimte: het anker staat in de code (OEFENPOP)
    bb = uit.getbbox()
    print('bbox', bb, 'grond', GROND, 'midden', cx)
    os.makedirs(os.path.dirname(UIT), exist_ok=True)
    uit.save(UIT)
    os.makedirs(os.path.dirname(KLEIN), exist_ok=True)
    uit.resize((w // 2, h // 2), Image.LANCZOS).save(KLEIN)
    if '--blad' in sys.argv:
        blad = Image.new('RGBA', (w * 2, h * 2), (150, 140, 120, 255))
        blad.alpha_composite(uit.resize((w * 2, h * 2), Image.LANCZOS))
        blad.save(sys.argv[sys.argv.index('--blad') + 1])


if __name__ == '__main__':
    bak()
