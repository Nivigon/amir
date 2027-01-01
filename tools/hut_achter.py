#!/usr/bin/env python3
"""De achterkant van het savannedorp: hutten zonder deur en een stuk erfmuur (DORP, de tussenlaag).

Een hut in de tweede rij heeft geen deur, geen gat en geen ramen: een opening die je niet in kunt, klopt niet.
De deur (en het ronde gat van de koepel) gaat dicht met een stuk muur van ernaast, met een zachte rand.
Het erfmuurtje is de achtermuur van The Raid met dezelfde aarden kap erop, een paar keer naast elkaar
(om en om gespiegeld, zodat je geen herhaling ziet) en met afgebrokkelde, ronde einden, zodat een stuk
muur ergens mag ophouden.

Schrijft:
  design/savanne/hutten/hut_rond_achter.png
  design/savanne/hutten/hut_koepel_achter.png
  design/savanne/hutten/hut_koepel_hoog_achter.png
  design/savanne/wal/erfmuur.png

Daarna: python3 tools/gen-offline-manifest.py
"""
import math, os, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
HUT = os.path.join(ROOT, 'design/savanne/hutten')
WAL = os.path.join(ROOT, 'design/savanne/wal')


def dicht(bron, vakken, uit):
    """Zet elk vak (x0, y0, x1, y1, dx) dicht met de muur die dx verderop staat."""
    im = Image.open(os.path.join(HUT, bron)).convert('RGBA')
    for (x0, y0, x1, y1, dx) in vakken:
        stuk = im.crop((x0 + dx, y0, x1 + dx, y1))
        rand = Image.new('L', stuk.size, 0)
        ImageDraw.Draw(rand).rectangle([6, 6, stuk.width - 7, stuk.height - 7], fill=255)
        rand = rand.filter(ImageFilter.GaussianBlur(4))
        stuk.putalpha(im.crop((x0, y0, x1, y1)).getchannel('A'))   # de omtrek van de hut blijft
        im.paste(stuk, (x0, y0), rand)
    im.save(os.path.join(HUT, uit))
    print('geschreven:', uit)


def erfmuur(uit, tegels=5, hoog=150):
    # het lijf: de achtermuur zonder zijn ronde bovenhoeken; de kap: de dichte band van de aarden kap,
    # die over de bovenrand van het lijf heen hangt (zijn onderrand drapeert)
    muur = Image.open(os.path.join(WAL, 'achtermuur.png')).convert('RGBA')
    lijf = muur.crop((0, 70, muur.width, muur.height))
    kap = Image.open(os.path.join(WAL, 'achtermuur_kap.png')).convert('RGBA').crop((0, 18, muur.width, 104))
    een = Image.new('RGBA', (muur.width, 52 + lijf.height), (0, 0, 0, 0))
    een.alpha_composite(lijf, (0, 52))
    stap = een.width - 4
    lang = Image.new('RGBA', (stap * tegels + 4, een.height), (0, 0, 0, 0))
    for k in range(tegels):
        lang.alpha_composite(een if k % 2 == 0 else een.transpose(Image.FLIP_LEFT_RIGHT), (k * stap, 0))
    # de kap los erover, met zijn ronde uiteinden over elkaar, zodat hij doorloopt zonder deuk
    kstap = kap.width - 90
    for k in range(-1, int(lang.width / kstap) + 2):
        lang.alpha_composite(kap if k % 2 == 0 else kap.transpose(Image.FLIP_LEFT_RIGHT), (k * kstap, 0))
    # de einden brokkelen af: de bovenkant zakt in een boog weg, met een grillige rand
    W, H = lang.size
    m = Image.new('L', lang.size, 255)
    d = ImageDraw.Draw(m)
    rnd = random.Random(7)
    eind = int(W * 0.045)
    for kant in (0, 1):
        pts = []
        for i in range(eind + 1):
            t = i / eind                                   # 0 aan het uiteinde, 1 waar de muur heel is
            y = H * (0.55 * (1 - math.sin(t * math.pi / 2))) + rnd.uniform(-6, 6) * (1 - t)
            x = i if kant == 0 else W - 1 - i
            pts.append((x, max(0, y)))
        hoek = (0, 0) if kant == 0 else (W - 1, 0)
        d.polygon([hoek] + pts + [(pts[-1][0], 0)], fill=0)
        # het uiteinde zelf is schuin, niet recht afgesneden
        zij = [(0, 0), (int(eind * 0.18), H * 0.55), (int(eind * 0.1), H), (0, H)] if kant == 0 else \
              [(W - 1, 0), (W - 1 - int(eind * 0.18), H * 0.55), (W - 1 - int(eind * 0.1), H), (W - 1, H)]
        d.polygon(zij, fill=0)
    m = m.filter(ImageFilter.GaussianBlur(2))
    a = lang.getchannel('A')
    lang.putalpha(ImageChops.darker(a, m))
    f = hoog / lang.height
    lang = lang.resize((int(lang.width * f), hoog), Image.LANCZOS)
    lang.save(os.path.join(WAL, uit))
    print('geschreven:', uit, lang.size)


if __name__ == '__main__':
    # de deur van de rieten hut, en de deur en het ronde gat van de koepel (maten in het bronplaatje)
    dicht('hut_rond.png', [(305, 405, 470, 672, -170)], 'hut_rond_achter.png')
    dicht('hut_koepel_groot.png', [(268, 325, 470, 632, -210), (535, 400, 625, 490, -120)], 'hut_koepel_achter.png')
    dicht('hut_koepel_hoog.png', [(252, 500, 408, 762, -152)], 'hut_koepel_hoog_achter.png')   # de binnenplaats van de ravenboom
    erfmuur('erfmuur.png')
