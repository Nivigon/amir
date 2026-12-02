#!/usr/bin/env python3
"""De spawnrots van The Raid: knippen uit de Grok-platen.

Bron (deze map, aan elkaar geplakt uit schermtegels op schaal 1 met plak_tegels.py):
- rots_4bcc4d28.jpg: de rots met de openingen (Grok 4bcc4d28, een edit van 60ec51b5, die weer een edit is van de177b23).
  De bovenste laag met de opening op het plateau tekende Grok te klein (de opening 0,7 Amir); dit script rekt die laag
  (alles boven de achterrand van het plateau) 1,2 keer breder en 1,45 keer hoger op, staand op dezelfde plek.
- kei_b298f815.jpg: de losse ronde kei (Grok b298f815).
- trede_4934cdd6.jpg: de lage rotstrede, de linker van twee blokken (Grok 4934cdd6), alleen dat stuk bewaard.
- achtergrond_8917fe4c.jpg: de rotsmassa achter de rots (Grok 8917fe4c, een edit van spawnrots.png op wit met ruimte
  erboven en een beetje opzij), nauwelijks breder dan de rots. Grok tekende de rots zelf kleiner na; de plaat wordt zo
  geschaald en verschoven dat zijn rots precies onder spawnrots.png valt (ingemeten op de twee openingen onderin en de
  grondlijn: schaal ACHTER_S, verschuiving ACHTER_T).
- gruis_34551e20.jpg: het gruis waar de kei lag, een hoopje brokken met stof (Grok 34551e20).
- gruis_plat_2bc214a2.jpg: een eerdere, platte versie (Grok 2bc214a2); afgekeurd, ingame leest hij als een zwevende schijf.

Uit (design/savanne/spawnrots/):
- spawnrots.png, kei_rond.png: wit weg, warm gemaakt zoals de andere rotsen (rots_warm.py, met de dunnere buitenrand).
- trede.png: de lage rotstrede, looplijn op TREDE_LOOP Amir: met een sprong te halen. Daarna omgekleurd naar de steen van
  de rots (gemiddelde en spreiding per kleurkanaal), zodat hij dezelfde kleur heeft.
- achtergrond.png: de rotsformatie die achter spawnrots.png komt, warm gemaakt; Grok tekende hem al iets lichter en zachter (verder weg). Teken
  hem eerst en de rots erop; waar hij staat ten opzichte van de rots staat in maten.json (achtergrond.dx, dy).
- kei.png: de kei zoals hij voor de opening ligt, KEI_ZAK px in het zand (de onderkant eraf). Rolt hij weg, dan
  kei_rond.png, de hele bal.
- kei_gruis.png: zachter gekeyd (afstand tot wit), zodat de losse steentjes en het stof blijven.
Alles op AMIR px per Amir-hoogte (259, de maat van de opdracht).
Draaien vanuit de root van de repo: python3 design/savanne/spawnrots/bron/spawnrots_knip.py
Daarna: python3 tools/gen-offline-manifest.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HIER = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HIER)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(D)))
src = open(os.path.join(ROOT, 'tools/rots_warm.py')).read().split('\nfor basis')[0]
rw = {'__file__': os.path.join(ROOT, 'tools/rots_warm.py')}; exec(src, rw)   # alleen warm(), zonder de lus

AMIR = 259            # px per Amir in de uitvoer
BRON_AMIR = 310       # px per Amir in de Grok-plaat van de rots: de bovenste richel komt dan op 1,7 Amir
KEI_HOOG = 1.60       # de kei in Amir: ruim groter dan de linkeropening
KEI_ZAK = 95          # zoveel px zakt hij in het zand: de onderkant is niet meer rond, en hij dekt de opening nog
TREDE_LOOP = 0.65     # looplijn van de trede in Amir (een sprong haalt veilig zo'n 0,7)
TREDE_TOP = (100, 160)   # bovenvlak van de trede in de Grok-plaat (achterrand, voorrand), voor de looplijn
ACHTER_S = 1.281      # achtergrond: px van spawnrots.png per px van de Grok-plaat
ACHTER_T = (-294, -717)   # en de verschuiving: rots-x = ACHTER_S * grok-x + ACHTER_T[0], net zo voor y
ACHTER_WAAS = (0.0, (236, 224, 204))   # menging met een lichte waas: uit, met 0,12 las hij als een losse rots
GRUIS_BREED = 1.0     # het gruis in Amir: dan is het hoopje zo'n 0,4 Amir hoog, met het stof erboven


def witweg(im, drempel=20, klein=300):
    a = np.array(im.convert('RGB')).astype(int); bgc = (255 - a).max(axis=2) <= drempel
    lab, n = ndimage.label(bgc); sz = ndimage.sum(bgc, lab, range(1, n + 1)); bg = np.zeros_like(bgc)
    for i, s in enumerate(sz):
        if s >= klein: bg |= lab == i + 1
    return ~bg


def rots_samen():
    """De rots met de bovenste laag opgerekt (zie boven), op wit, met ruimte erboven."""
    im = Image.open(os.path.join(HIER, 'rots_4bcc4d28.jpg')).convert('RGB')
    P, SX, SY, CUT, CX = 140, 1.2, 1.45, 360, 958        # CUT: net boven de achterrand van het plateau
    c = Image.new('RGB', (im.width, im.height + P), 'white'); c.paste(im, (0, P))
    a = np.array(c); x0, x1, y0 = 585, 1335, 40 + P
    laag = c.crop((x0, y0, x1, CUT + P))
    m = ndimage.binary_fill_holes((255 - np.array(laag).astype(int)).max(2) > 20)
    t = laag.convert('RGBA'); t.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.6)))
    t = t.resize((round(t.width * SX), round(t.height * SY)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
    a[y0:CUT + P, x0:x1][m] = 255                         # de oude laag weg
    c = Image.fromarray(a)
    c.paste(t, (round(CX - (CX - x0) * SX), CUT + P + 4 - t.height), t)
    return c


def knip_massief(naam, bron, schaal):
    im = rots_samen() if bron is None else Image.open(os.path.join(HIER, bron)).convert('RGB')
    fg = witweg(im); lab, n = ndimage.label(fg); sz = ndimage.sum(fg, lab, range(1, n + 1))
    groot = 1 + int(np.argmax(sz))                                   # alleen het grootste stuk, geen spikkels
    m = ndimage.binary_fill_holes(lab == groot)
    m = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    p = im.convert('RGBA'); p.putalpha(m); p = p.crop(m.getbbox())
    p = p.resize((round(p.width * schaal), round(p.height * schaal)), Image.LANCZOS)
    tmp = os.path.join(D, naam + '_tmp.png'); p.save(tmp)
    uit = os.path.join(D, naam + '.png')
    rw['warm'](tmp, uit, rand=True)
    # warm() maakt alles onder 22% licht effen bruin (de oude zwarte lijnen). In de openingen moet het donker juist
    # diepte houden: daar het origineel terug, alleen iets warmer getint.
    o = np.array(Image.open(tmp)).astype(float); w_ = np.array(Image.open(uit)).astype(float)
    Lo = o[..., :3].mean(2) / 255
    t = np.clip((0.34 - Lo) / 0.14, 0, 1)[..., None]
    w_[..., :3] = w_[..., :3] * (1 - t) + (o[..., :3] * np.array([1.10, 1.0, 0.86])) * t
    Image.fromarray(w_.clip(0, 255).astype('uint8')).save(uit)
    os.remove(tmp)


def knip_gruis(naam, bron, breed):
    im = Image.open(os.path.join(HIER, bron)).convert('RGB')
    a = np.array(im).astype(float)
    afst = (255 - a).max(axis=2)
    al = np.clip((afst - 30) / 40, 0, 1)                             # zacht: 30 nog weg, 70 vol
    p = np.dstack([a, al * 255]).astype('uint8'); p = Image.fromarray(p, 'RGBA')
    p = p.crop(Image.fromarray((al > 0.05).astype('uint8') * 255).getbbox())
    s = breed * AMIR / p.width
    p = p.resize((round(p.width * s), max(1, round(p.height * s))), Image.LANCZOS)
    tmp = os.path.join(D, naam + '_tmp.png'); p.save(tmp)
    rw['warm'](tmp, os.path.join(D, naam + '.png'), rand=False); os.remove(tmp)


knip_massief('spawnrots', None, AMIR / BRON_AMIR)
kei = Image.open(os.path.join(HIER, 'kei_b298f815.jpg')).convert('L')
kh = np.where((np.array(kei) < 225).any(axis=1))[0]; kh = kh.max() - kh.min()
knip_massief('kei_rond', 'kei_b298f815.jpg', KEI_HOOG * AMIR / kh)
def kei_voet(k):
    # geen strakke snijlijn onderaan: de onderste rand donkerder (contactschaduw, waar hij het zand in gaat) en een
    # licht grillige snede; het zandheuveltje ervoor (kei_zand.png) dekt de snede af
    a = np.asarray(k.convert('RGBA')).astype(np.float32)
    h, w = a.shape[:2]
    y = np.arange(h)[:, None]
    donker = 1 - 0.30 * np.clip(1 - (h - y) / 45.0, 0, 1)
    a[..., :3] *= donker[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def kei_zand(breed=560, hoog=70):
    # een zandheuveltje tegen de voet van de kei, uit het bovenvlak van de kleigrond van de savanne (grond.png), zodat
    # het dezelfde korrel en kleur heeft als de grond van The Raid. Bol in het midden, plat naar de randen, zachte top.
    g = np.asarray(Image.open(os.path.join(D, '../grond/grond.png')).convert('RGBA')).astype(np.float32)
    bron = g[60:60 + hoog, 300:300 + breed].copy()
    x = np.arange(breed) / (breed - 1) * 2 - 1
    top = hoog * (1 - 0.92 * (1 - x ** 2) ** 0.7) + 4 * np.sin(np.arange(breed) / 11.0) + 3 * np.sin(np.arange(breed) / 4.3)
    y = np.arange(hoog)[:, None]
    alfa = np.clip((y - top[None, :]) / 6.0, 0, 1)
    licht = 1.06 - 0.16 * np.clip((y - top[None, :]) / hoog, 0, 1)   # de kruin licht, naar onder iets donkerder
    bron[..., :3] *= licht[..., None]
    bron[..., 3] = 255 * alfa
    return Image.fromarray(bron.clip(0, 255).astype(np.uint8))


# de kei zoals hij voor de opening ligt: KEI_ZAK px in het zand gezakt, dus de onderkant afgesneden (plat op de grond)
k = Image.open(os.path.join(D, 'kei_rond.png')).crop((0, 0, 414, 416 - KEI_ZAK))
kei_voet(k).save(os.path.join(D, 'kei.png'))
kei_zand().save(os.path.join(D, 'kei_zand.png'))
tr = Image.open(os.path.join(HIER, 'trede_4934cdd6.jpg')).convert('L')
rij = np.where((np.array(tr) < 225).any(axis=1))[0]
loop_hoog = rij.max() - (200 + sum(TREDE_TOP) / 2)          # looplijn boven de onderkant, in px van de plaat
knip_massief('trede', 'trede_4934cdd6.jpg', TREDE_LOOP * AMIR / loop_hoog)
# dezelfde kleur als de rots: per kanaal het gemiddelde en de spreiding van de steen van de rots (zonder de donkere openingen)
rots = np.array(Image.open(os.path.join(D, 'spawnrots.png'))).astype(float)
steen = rots[(rots[..., 3] > 200) & (rots[..., :3].mean(2) > 70)][:, :3]
tp = os.path.join(D, 'trede.png'); t = np.array(Image.open(tp)).astype(float)
vol = t[..., 3] > 200; tv = t[vol][:, :3]
t[..., :3] = (t[..., :3] - tv.mean(0)) / tv.std(0) * steen.std(0) + steen.mean(0)
Image.fromarray(t.clip(0, 255).astype('uint8')).save(tp)
knip_gruis('kei_gruis', 'gruis_34551e20.jpg', GRUIS_BREED)
# de achtergrond
im = Image.open(os.path.join(HIER, 'achtergrond_8917fe4c.jpg')).convert('RGB')
fg = witweg(im); lab, n = ndimage.label(fg); sz = ndimage.sum(fg, lab, range(1, n + 1))
m = ndimage.binary_fill_holes(lab == 1 + int(np.argmax(sz)))
m = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
p = im.convert('RGBA'); p.putalpha(m); bb = m.getbbox(); p = p.crop(bb)
p = p.resize((round(p.width * ACHTER_S), round(p.height * ACHTER_S)), Image.LANCZOS)
tmp = os.path.join(D, 'achtergrond_tmp.png'); p.save(tmp)
uit = os.path.join(D, 'achtergrond.png'); rw['warm'](tmp, uit, rand=True); os.remove(tmp)
a = np.array(Image.open(uit)).astype(float); f, kl = ACHTER_WAAS
a[..., :3] = a[..., :3] * (1 - f) + np.array(kl) * f
Image.fromarray(a.clip(0, 255).astype('uint8')).save(uit)
print('achtergrond: linksboven ten opzichte van spawnrots.png', round(ACHTER_S * bb[0] + ACHTER_T[0]), round(ACHTER_S * bb[1] + ACHTER_T[1]))
for f in ['achtergrond.png', 'spawnrots.png', 'kei.png', 'kei_rond.png', 'kei_zand.png', 'kei_gruis.png', 'trede.png']:
    print(f, Image.open(os.path.join(D, f)).size)
