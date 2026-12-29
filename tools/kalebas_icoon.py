"""De kalebas van Torch en zijn drie upgrades: dezelfde kalebas, elke stap een andere kleur en luxer (KAL).
Maakt uit kalebas_dicht en kalebas_open (karakters/amir/vuur/items) per stap de beelden in zijn hand (kalebas_dicht_1..3 en kalebas_open_1..3,
met een dikkere buik) en de winkelplaatjes (items/winkel: vuurdrank en vuurdrank_1..3 voor het bijvullen, kalgroot, kalpunt, dauw, helolie).
python3 tools/kalebas_icoon.py      Daarna: python3 tools/gen-offline-manifest.py"""
from PIL import Image, ImageDraw, ImageFilter
import math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = os.path.join(R, 'karakters/amir/vuur/items')
lees = lambda n: Image.open(os.path.join(B, n + '.png')).convert('RGBA')
S, BREED = 4, 171                                   # BREED: het doek van stap 1 tot 3; KAL.buik in index.html is BREED / 143
MIN = 46                                            # zoveel hoger is de dichte (de stop), dus zoveel schuift de open versie op

# per stap: de kleur van de huid (donker, midden, licht), van de ingekerfde lijnen (en of ze gloeien) en van het metaal en de steen
STAP = [
    dict(huid=((58, 14, 12), (150, 44, 30), (226, 110, 74)), lijn=(246, 214, 150), gloed=0, metaal=((92, 44, 18), (206, 120, 58), (255, 206, 150)), steen=None),
    dict(huid=((16, 12, 14), (56, 44, 46), (128, 104, 98)), lijn=(255, 140, 30), gloed=1, metaal=((96, 58, 12), (222, 158, 48), (255, 236, 160)), steen=((255, 120, 20), (120, 20, 6))),
    dict(huid=((8, 26, 56), (24, 88, 140), (112, 190, 224)), lijn=(196, 244, 255), gloed=1, metaal=((120, 92, 34), (240, 204, 96), (255, 250, 214)), steen=((150, 230, 255), (24, 84, 140)), ringen=((72, 4, 2), (219, 5, 10), (124, 6, 3))),
]


# Snake Oil van Jeradi (helolie): dezelfde kalebas in amber, met slanggroene ringen, een groene steen en gifgroene druppels. Alleen een winkelplaatje, niet in zijn hand
OLIE = dict(huid=((74, 30, 4), (204, 112, 14), (255, 214, 96)), lijn=(196, 240, 110), gloed=1, metaal=((14, 40, 22), (52, 112, 58), (170, 220, 130)), steen=((196, 255, 120), (52, 120, 20)))


def tint(k, u):
    a, b, t = (k[0], k[1], u * 2) if u < .5 else (k[1], k[2], u * 2 - 1)
    return [a[i] + (b[i] - a[i]) * t for i in range(3)]


def buik(im, dy):
    """dezelfde hals, een bredere buik: elke rij apart opgerekt"""
    uit = Image.new('RGBA', (BREED, im.height)); f = BREED / 143
    for y in range(im.height):
        t = max(0, min(1, (y + dy - 125) / 60)); t = t * t * (3 - 2 * t); w = round(143 * (1 + (f - 1) * t))
        uit.paste(im.crop((0, y, 143, y + 1)).resize((w, 1), Image.BICUBIC), ((BREED - w) // 2, y))
    return uit


def luxe(im, s, dy):
    im = buik(im, dy); p = im.load(); W, H = im.size
    grijs = im.convert('L'); zacht = grijs.filter(ImageFilter.GaussianBlur(9)); g, z = grijs.load(), zacht.load()
    gloed = Image.new('RGBA', im.size); gp = gloed.load()
    for y in range(H):
        Y = y + dy                                  # de hoogte in het dichte plaatje: stop tot 46, kralen rond 105, de band van 180 tot 260
        for x in range(W):
            r, gr, b, a = p[x, y]
            if a < 8: continue
            u = min(1, g[x, y] / 150)
            if 98 < Y < 114: continue               # de kralen blijven
            K = tint(s['huid'] if Y >= 46 else s['metaal'], u)
            rand = x < 6 or x > W - 7 or min(p[x - 6, y][3], p[x + 6, y][3]) < 200
            if 176 < Y < 268 and not rand:
                lijn = max(0, min(1, (z[x, y] - g[x, y] - 3) / 14)); K = [K[i] + (s['lijn'][i] - K[i]) * lijn for i in range(3)]
                if s['gloed'] and lijn > .5: gp[x, y] = (*s['lijn'], 150)
            p[x, y] = (*[round(v) for v in K], a)
    if s['gloed']:
        g2 = gloed.filter(ImageFilter.GaussianBlur(3)); m = im.getchannel('A'); im = Image.alpha_composite(im, g2); im.putalpha(m)
    # metalen ringen, gebogen om de vorm: een om de hals en twee om de buik
    o = Image.new('RGBA', (W * S, H * S)); d = ImageDraw.Draw(o); A = im.getchannel('A').load()
    for Y, dik, bol in s.get('ringen', ()) + ((56, 7, 2), (172, 6, 9), (268, 6, 9)):
        y = Y - dy; rij = [x for x in range(W) if A[x, y] > 128]
        if not rij: continue
        l, r = rij[0], rij[-1]; mid, h = (l + r) / 2, (r - l) / 2
        for i in range((r - l) * S):
            x = l + i / S; q = (x - mid) / h; yy = y + bol * math.sqrt(max(0, 1 - q * q)) - bol * .5
            licht = max(0, min(1, .62 - .55 * abs(q + .3) + .12 * math.sin(x * .9)))
            d.line([(x * S, (yy - dik / 2) * S), (x * S, (yy + dik / 2) * S)], fill=(28, 14, 8, 255), width=1)
            d.line([(x * S, (yy - dik / 2 + 1.2) * S), (x * S, (yy + dik / 2 - 1.2) * S)], fill=(*[round(v) for v in tint(s['metaal'], licht)], 255), width=1)
    if s['steen']:                                  # een steen op de bovenste ring
        cx, cy = W / 2, 178 - dy
        for rr, kl in ((13, (28, 14, 8)), (11.5, s['metaal'][1]), (8.5, s['steen'][1]), (7, s['steen'][0])): d.ellipse([(cx - rr) * S, (cy - rr) * S, (cx + rr) * S, (cy + rr) * S], fill=(*kl, 255))
        d.ellipse([(cx - 4) * S, (cy - 5) * S, (cx) * S, (cy - 1) * S], fill=(255, 255, 255, 225))
    ring = o.resize(im.size, Image.LANCZOS); m = im.getchannel('A'); im = Image.alpha_composite(im, ring); im.putalpha(m)
    return im


def druppel(d, x, y, r, vul, rand):
    pts = [(x, y - 2.1 * r)] + [(x + r * dx, y + r * dy) for dx, dy in ((.45, -1.1), (.85, -.5), (1, 0), (.87, .5), (.5, .87), (0, 1), (-.5, .87), (-.87, .5), (-1, 0), (-.85, -.5), (-.45, -1.1))]
    d.polygon([(a * S, b * S) for a, b in pts], fill=vul); d.line([(a * S, b * S) for a, b in pts + pts[:1]], fill=rand, width=3 * S, joint='curve')
    d.ellipse([(x + .1 * r) * S, (y - .5 * r) * S, (x + .5 * r) * S, (y - .1 * r) * S], fill=(255, 255, 255, 210))


def icoon(naam, kal, druppels=(), kleur=None):
    c = Image.new('RGBA', (300, 340)); c.alpha_composite(kal, (round(150 - kal.width / 2 - 10 * bool(druppels)), 325 - kal.height))
    if druppels:
        o = Image.new('RGBA', (c.width * S, c.height * S)); d = ImageDraw.Draw(o)
        for x, y, r in druppels: druppel(d, x, y, r, *kleur)
        c.alpha_composite(o.resize(c.size, Image.LANCZOS))
    c = c.crop(c.getbbox()); f = 256 / max(c.size); c = c.resize((round(c.width * f), round(c.height * f)), Image.LANCZOS)
    c.save(os.path.join(R, 'items/winkel', naam + '.png'), optimize=True); print(naam, c.size)


HELDER = ((134, 220, 62, 255), (34, 84, 12, 255))
AMBER, WATER = ((233, 150, 40, 255), (92, 44, 10, 255)), ((150, 214, 240, 255), (38, 84, 116, 255))
VUL = [(200, 62, 22), (238, 118, 15)]
dicht, open_ = lees('kalebas_dicht'), lees('kalebas_open')
icoon('vuurdrank', open_, VUL, AMBER)
for i, s in enumerate(STAP, 1):
    k, o = luxe(dicht, s, 0), luxe(open_, s, MIN)
    k.save(os.path.join(B, f'kalebas_dicht_{i}.png'), optimize=True); o.save(os.path.join(B, f'kalebas_open_{i}.png'), optimize=True)
    icoon(f'vuurdrank_{i}', o, VUL, AMBER)
    icoon(('kalgroot', 'kalpunt', 'dauw')[i - 1], k, [(46, 96, 17), (236, 70, 20), (258, 150, 13)] if i == 3 else (), WATER)
icoon('helolie', luxe(open_, OLIE, MIN), VUL, HELDER)
