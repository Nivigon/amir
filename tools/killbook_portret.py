#!/usr/bin/env python3
"""De beelden in het Kill Book (KB in index.html): per vijand een frame uit zijn eigen sprites, vrij en op maat.

    python3 tools/killbook_portret.py      schrijft design/killbook/portret/<id>.webp

Het zwarte silhouet maakt het spel zelf (een filter). Draai daarna python3 tools/gen-offline-manifest.py.
De Stoneglow heeft geen eigen plaatjes: die wordt hier omgekleurd zoals fosforMaak in het spel."""
import colorsys, json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E, UIT = os.path.join(R, 'enemies'), os.path.join(R, 'design/killbook/portret')
MAX = (460, 440)

def open_(p): return Image.open(os.path.join(E, p)).convert('RGBA')

def lagen(map_, ls):
    im = Image.new('RGBA', (1400, 1400))
    for l in ls:
        if l: im.alpha_composite(open_(map_ + '/' + l['src']).resize((round(l['w']), round(l['h']))), (700 + round(l['dx']), 900 + round(l['dy'])))
    return im

def snij(im):
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
    s = min(MAX[0] / im.width, MAX[1] / im.height, 2)
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)

def spiegel(im): return im.transpose(Image.FLIP_LEFT_RIGHT)

def fosfor(im):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); h *= 360
            k = ((0.30 * r + 0.59 * g + 0.11 * b) / 255) ** 1.2
            if s > 0.55 and 30 <= h < 70 and v > 0.5: px[x, y] = (205, 255, 70, a)
            elif s > 0.45 and h < 25 and v > 0.2:
                z = min(1, v * 1.4); px[x, y] = (round(120 + z * 95), round(170 + z * 85), round(20 + z * 50), a)
            elif 70 < h < 330 or (s < 0.12 and v < 0.25): continue
            else: px[x, y] = (round(16 + k * 50), round(30 + k * 78), round(14 + k * 28), a)
    return im

def kooi():
    a, b = open_('kooiman/kooi/kooi.png'), open_('kooiman/duw/duw_09.png')
    a, b = [i.crop(i.getchannel('A').getbbox()) for i in (a, b)]
    b = b.resize((round(b.width * a.height * 0.75 / b.height), round(a.height * 0.75)), Image.LANCZOS)
    uit = Image.new('RGBA', (round(a.width * 0.88) + b.width, a.height))
    uit.alpha_composite(a, (0, 0)); uit.alpha_composite(b, (round(a.width * 0.88), a.height - b.height))
    return uit

def mfezi():                                         # de Gilded Spitter: haar eerste staande beeld uit het vel
    a = json.load(open(os.path.join(E, 'mfezi_elite/mfezi.json')))['anims']['sta']; x, y, w, h = a['kad'][0]
    return open_('mfezi_elite/sta.webp').crop((x, y, x + w, y + h))

zw = json.load(open(os.path.join(E, 'zweepman/zweepman.json')))['bewegingen']['idle']['frames'][0]
sb = json.load(open(os.path.join(E, 'schildbandiet/lagen.json')))['sets']['loop']['frames'][0]['metschild']
BEELD = {
    'sand': spiegel(open_('slang1_zand/idle_1.png')), 'nightfang': spiegel(open_('slang2_roet/idle_1.png')),
    'moonwind': spiegel(open_('slang1_knock/idle_1.png')), 'stoneglow': spiegel(fosfor(open_('slang1_zand/idle_1.png'))),
    'scorpion': spiegel(open_('schorpioen1/schorpioen_walk_12/walk_01.png')), 'hyena': open_('hyena/dreigen/dreigen_04.png'),
    'bandit': open_('bandiet/slag/slag_11.png'), 'whip': lagen('zweepman', [zw.get('zweep'), zw['lijf']]),
    'chaser': open_('bandiet_as/walk/walk_05.png'), 'shield': lagen('schildbandiet', sb),
    'crossbow': open_('kruisboog/mik/mik_10.png'), 'cage': kooi(), 'jasusi': open_('jasusi/idle/idle_000.png'),
    'guard': open_('bandiet_elite/slag/slag_11.png'), 'reinier': open_('reinier/d0.webp'), 'nondo': open_('nando/beeld/a112.webp'), 'mfezi': mfezi(),
}
os.makedirs(UIT, exist_ok=True)
for k, im in BEELD.items():
    im = snij(im); im.save(os.path.join(UIT, k + '.webp'), quality=88, method=6); print(k, im.size)
