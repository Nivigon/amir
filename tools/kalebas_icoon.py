"""De winkelplaatjes van de kalebas van Torch (items/winkel/vuurdrank, kalgroot, kalpunt, dauw), uit zijn eigen kalebas en vlam (karakters/amir/vuur/items).
python3 tools/kalebas_icoon.py      Daarna: python3 tools/gen-offline-manifest.py"""
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = os.path.join(R, 'karakters/amir/vuur/items')
dicht, open_, vlam = (Image.open(os.path.join(B, n + '.png')).convert('RGBA') for n in ('kalebas_dicht', 'kalebas_open', 'vlam_0'))
S = 4


def druppel(d, x, y, r, vul, rand):
    pts = [(x, y - 2.1 * r)] + [(x + r * dx, y + r * dy) for dx, dy in ((.45, -1.1), (.85, -.5), (1, 0), (.87, .5), (.5, .87), (0, 1), (-.5, .87), (-.87, .5), (-1, 0), (-.85, -.5), (-.45, -1.1))]
    d.polygon([(a * S, b * S) for a, b in pts], fill=vul); d.line([(a * S, b * S) for a, b in pts + pts[:1]], fill=rand, width=3 * S, joint='curve')
    d.ellipse([(x + .1 * r) * S, (y - .5 * r) * S, (x + .5 * r) * S, (y - .1 * r) * S], fill=(255, 255, 255, 210))


def maak(naam, kal, schaal=1, plek=(0, 0), hoek=0, druppels=(), kleur=None, erbij=None):
    c = Image.new('RGBA', (300, 340)); k = kal.resize((round(kal.width * schaal), round(kal.height * schaal)), Image.LANCZOS)
    if hoek: k = k.rotate(hoek, Image.BICUBIC, expand=True)
    c.alpha_composite(k, (round(150 - k.width / 2 + plek[0]), round(325 - k.height + plek[1])))
    if erbij: c.alpha_composite(erbij[0], erbij[1])
    if druppels:
        o = Image.new('RGBA', (c.width * S, c.height * S)); d = ImageDraw.Draw(o)
        for x, y, r in druppels: druppel(d, x, y, r, *kleur)
        c.alpha_composite(o.resize(c.size, Image.LANCZOS))
    c = c.crop(c.getbbox()); f = 256 / max(c.size); c = c.resize((round(c.width * f), round(c.height * f)), Image.LANCZOS)
    c.save(os.path.join(R, 'items/winkel', naam + '.png'), optimize=True); print(naam, c.size)


AMBER, WATER = ((233, 150, 40, 255), (92, 44, 10, 255)), ((150, 214, 240, 255), (38, 84, 116, 255))
koel = Image.merge('RGBA', (*[b.point(lambda v, k=k: min(255, round(v * k))) for b, k in zip(dicht.split()[:3], (.72, .98, 1.3))], dicht.split()[3]))
maak('vuurdrank', open_, 1.05, (-10, 0), 0, [(196, 62, 22), (232, 118, 15)], AMBER)
klein = dicht.resize((86, 180), Image.LANCZOS)
maak('kalgroot', dicht.resize((205, 312), Image.LANCZOS), 1)
v = vlam.resize((104, 166), Image.LANCZOS)
maak('kalpunt', dicht, 1, (-38, 0), 6, erbij=(v, (168, 160)))
maak('dauw', koel, 1, (0, 0), 0, [(62, 96, 17), (240, 70, 20), (254, 170, 14), (46, 210, 12)], WATER)
