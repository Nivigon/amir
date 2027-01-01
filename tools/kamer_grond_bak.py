"""Bakt de grond onder de winkels en de trap van Kofara (notities/kamers.md, "De grond onder de vloer"), alles uit beelden die er al zijn.
  grond_stad, grond_kofara   de lagen van de straat van Ishmul (straat, straat_onder), in het grijze of het oker leem
  grond_savanne              de klei van de savanne met losse stenen en botten, voor de hutten van The Raid
  trap_hoog                  de zijkant van de trap uit winkel2.webp, doorgetrokken tot het hoge plafond, zonder de twee platte treden
  opstapje                   een brede trede van het plateau van de tempel
Daarna: python3 tools/gen-offline-manifest.py. Drukt de rijen voor KAMER_SPUL af.   python3 tools/kamer_grond_bak.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D, UIT, Z = 'design/', 'design/kamer/', 0.893                 # Z: een pixel van de grond in kamerpixels
O = lambda n: Image.open(D + n + '.webp').convert('RGBA')


def kleur(im, f):
    a = np.array(im).astype(float)
    a[..., :3] *= np.array(f)
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def breed(im, b, over=120):
    """dezelfde laag op breedte b, met een zachte naad zodat hij weer herhaalt"""
    if im.width == b:
        return im
    a = np.array(im).astype(float)
    rij = np.concatenate([a, a], 1)[:, :b + over]
    t = np.linspace(0, 1, over)[None, :, None]
    rij[:, :over] = rij[:, :over] * t + rij[:, b:b + over] * (1 - t)
    return Image.fromarray(rij[:, :b].clip(0, 255).astype('uint8'))


def grond(naam, boven, onder, f, van, tot, begin, strooi=()):
    b, h = boven.width, 360
    boven, onder = kleur(boven, f), breed(kleur(onder, f), b)
    uit = Image.new('RGBA', (b, h), (0, 0, 0, 0))
    for y in range(begin - van + 5, h, onder.height):
        uit.paste(onder, (0, y))
    a = np.array(boven.crop((0, van - 5, b, tot + 9)))
    if tot + 9 <= 318:                                        # de onderkant van de straat gaat zacht over in de laag eronder
        a[-9:, :, 3] = (a[-9:, :, 3] * np.linspace(.9, .1, 9)[:, None]).astype('uint8')
    a[:5, :, 3] = a[:5, :, 3] // 2
    top = Image.new('RGBA', uit.size, (0, 0, 0, 0))
    top.paste(Image.fromarray(a), (0, 0))
    leeg = np.array(uit)
    leeg[:5] = 0
    uit = Image.alpha_composite(Image.fromarray(leeg), top)
    for n, x, d, q, hoek in strooi:
        i = O('savanne/grond/strooi_' + n)
        i = i.resize((round(i.width * q / Z), round(i.height * q / Z)), Image.LANCZOS).rotate(-np.degrees(hoek), expand=True, resample=Image.BICUBIC)
        i.putalpha(i.getchannel('A').point(lambda v: int(v * .85)))
        uit.alpha_composite(i, (x, max(0, round(d / Z) - i.height // 2)))
    a = np.array(uit).astype(float)
    y = np.arange(h) * Z                                      # naar onder toe donkerder, en helemaal onderaan weg in het zwart
    k = (np.clip((y - 24) / 205, 0, 1) * .5)[:, None, None]
    a[..., :3] = a[..., :3] * (1 - k) + np.array([24, 14, 8]) * k
    a[..., 3] *= (1 - np.clip((y - 230) / 85, 0, 1))[:, None]
    Image.fromarray(a.clip(0, 255).astype('uint8')).save(UIT + naam + '.webp', quality=88, method=6)


WIT = np.array([0xe2, 0xc8, 0xae]) / 255
grond('grond_stad', O('stad/tint_wit/straat'), O('stad/tint_wit/straat_onder'), WIT, 148, 308, 307)
grond('grond_kofara', O('stad/straat'), O('stad/straat_onder'), (.95,) * 3, 148, 308, 307)
grond('grond_savanne', O('savanne/grond/grond'), O('savanne/grond/onder'), (1,) * 3, 138, 326, 300,
      [('bot_1', 150, 101, .5, .2), ('steen_2', 400, 129, .45, 0), ('groot_1', 700, 117, .75, -.15), ('bot_3', 980, 94, .45, .4), ('kei_2', 1180, 135, .6, 0), ('tak_2', 1380, 99, .6, .1)])

# de trap van Kofara: een lemen zijkant die als opstapje begint en vloeiend de helling in loopt. Alles in X van de kamer, hoogte in Amir
U, PX = 3.6, 3.6 * 85.7                                        # pixels per X, per Amir
TRAP = dict(l=32, X0=90, X1=552, r=508, top=3.53, stap=.2, hoog=3.55, rand=.34, boog=430)   # l, X0, X1, stap: `trap` van duka_kofara; hoog: KW.trapHoog
LI, VOET = 46, round(.12 * PX)                                 # ruimte links en onder voor de schaduw
W, H = LI + round((TRAP['r'] - TRAP['l']) * U), round(TRAP['top'] * PX) + VOET
GY = H - VOET                                                  # de vloer
xs = (np.arange(W) - LI) / U + TRAP['l']
t = np.clip((xs - TRAP['X0'] + 20) / 190, 0, 1)
lijn = TRAP['hoog'] * (xs - TRAP['X0']) / (TRAP['X1'] - TRAP['X0']) + TRAP['rand'] * t * t * (3 - 2 * t)
z = .07
rand = TRAP['stap'] + z * np.logaddexp(0, (lijn - TRAP['stap']) / z)   # het opstapje gaat rond over in de helling
rand -= (rand[LI] - TRAP['stap'])
ry = GY - rand * PX                                            # de bovenrand in pixels
yy, xx = np.mgrid[0:H, 0:W].astype(float)
diep = (yy - ry[None]) * np.cos(np.arctan(np.gradient(ry)))[None]   # hoe ver onder de rand


def verweer(naam, box):
    """de verwering van de hofmuur van Kofara als verhouding tot zijn eigen grondkleur"""
    a = Image.open(D + 'stad/verfhof/hof/' + naam).convert('RGB').crop(box)
    k = a.resize((a.width // 4, a.height // 4), Image.LANCZOS)
    ref = k.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.RankFilter(21, int(21 * 21 * .72))).filter(ImageFilter.GaussianBlur(9)).resize(a.size, Image.BICUBIC)
    return np.clip(np.array(a.filter(ImageFilter.MedianFilter(3))).astype(float) / np.maximum(np.array(ref).astype(float), 1), .5, 1.12)


def leg(stukken, f, over=130):
    som, gew = np.zeros((H, W, 3)), np.zeros((H, W, 1))
    for r, x, y, sp in stukken:
        b, h = round(r.shape[1] * f), round(r.shape[0] * f)
        q = np.stack([np.array(Image.fromarray(r[..., c].astype('float32')).resize((b, h), Image.BICUBIC)) for c in range(3)], -1)
        q = q[:, ::-1] if sp else q
        m = np.clip(np.minimum(np.arange(b), np.arange(b)[::-1]) / over, .001, 1)[None] * np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / over, .001, 1)[:, None]
        x0, x1, y0, y1 = max(0, x), min(W, x + b), max(0, y), min(H, y + h)
        if x1 > x0 and y1 > y0:
            som[y0:y1, x0:x1] += (q * m[..., None])[y0 - y:y1 - y, x0 - x:x1 - x]
            gew[y0:y1, x0:x1] += m[y0 - y:y1 - y, x0 - x:x1 - x, None]
    return np.where(gew > 0, som / np.maximum(gew, 1e-6), 1)


r1, r2 = verweer('hof_luikblok.webp', (110, 40, 1390, 350)), verweer('hof_muur_rechts.webp', (10, 10, 885, 268))
V = leg([(r1, -260, H - 560, 0), (r2, 380, H - 980, 1), (r1, 560, H - 1390, 1), (r2, 1180, H - 620, 0), (r1, 1400, H - 1000, 0), (r2, -700, H - 620, 1)], 1.9)
leem = np.array([221, 160, 104.]) * (1 + (V - 1) * .8)
g = np.random.default_rng(7).normal(0, 1, (H // 2 + 1, W // 2 + 1)).astype('float32')
leem *= 1 + np.array(Image.fromarray(g).resize((W, H), Image.BICUBIC))[..., None] * .012
leem *= (1 - np.clip((yy - GY + 190) / 190, 0, 1) * .13)[..., None]   # naar de vloer toe iets donkerder
leem *= (1 + .17 * np.exp(-((diep - 8) / 8) ** 2) - .16 * np.exp(-np.maximum(diep, 0) / 2.2) - .07 * np.exp(-((diep - 34) / 20) ** 2))[..., None]   # een ronde rand

oud = np.array(O('kamer/winkel2').crop((0, 0, 1428, 1394))).astype(float)   # de ronde balkjes, de nis en het metselwerk komen uit de oude trap


def plak(vak, x, y, masker, f=PX / 420):
    s = Image.fromarray(oud[vak[1]:vak[3], vak[0]:vak[2]].astype('uint8')).resize((round((vak[2] - vak[0]) * f), round((vak[3] - vak[1]) * f)), Image.LANCZOS)
    s = np.array(s).astype(float)
    m = masker(*np.mgrid[0:s.shape[0], 0:s.shape[1]] / f)[..., None]
    y, x = round(y), round(x)
    stuk = leem[y:y + s.shape[0], x:x + s.shape[1]]
    m, s = m[:stuk.shape[0], :stuk.shape[1]], s[:stuk.shape[0], :stuk.shape[1]]
    stuk[:] = stuk * (1 - m) + s[..., :3] * m


cirkel = lambda cx, cy, r: lambda q, p: np.clip(r + .5 - np.hypot(p - cx, q - cy), 0, 1)
for i in range(1, 8):                                          # de ronde balkjes, evenwijdig aan de helling
    x = LI + (TRAP['X0'] + 42 + i * 48 - TRAP['l']) * U
    if x > W - 40:
        break
    y = np.interp(x, np.arange(W), ry) + 74
    leem *= (1 - .36 * np.exp(-(((xx - x - 2) / 20) ** 2 + ((yy - y - 20) / 24) ** 2) ** 1.5))[..., None]
    plak((825, 582, 882, 639), x - 28 * PX / 420, y - 28 * PX / 420, cirkel(28, 28, 22.5))
bx = LI + (TRAP['boog'] - TRAP['l']) * U
plak((805, 850, 1200, 1344), bx - 197 * PX / 420, GY - 494 * PX / 420, lambda q, p: np.where(q < 200, np.clip(190.5 - np.hypot(p - 195, (q - 200) * .99), 0, 1), np.clip(190.5 - np.abs(p - 195), 0, 1)))
for n, X, h, f in (('steen4_o', 205, 0, .5), ('steen5_o', 352, 1.42, .3), ('steen1_o', 120, 0, .22)):
    s = O('kamer/bron/winkel2/' + n)
    s = np.array(s.resize((round(s.width * f * PX / s.height), round(f * PX)), Image.LANCZOS)).astype(float)
    x0, y0 = round(LI + (X - TRAP['l']) * U - s.shape[1] / 2), round(GY - h * PX - s.shape[0])
    m = s[..., 3:] / 255
    leem[y0:y0 + s.shape[0], x0:x0 + s.shape[1]] = leem[y0:y0 + s.shape[0], x0:x0 + s.shape[1]] * (1 - m) + s[..., :3] * m
ho = 9                                                         # de hoek van het opstapje is afgerond
vorm = np.clip(diep + .5, 0, 1) * np.clip(GY - yy + .5, 0, 1) * np.clip(xx - LI + .5, 0, 1)
hk = (xx < LI + ho) & (yy < ry[LI] + ho)
vorm[hk] = np.clip(ho + .5 - np.hypot(xx - LI - ho, yy - ry[LI] - ho), 0, 1)[hk]
leem *= (1 - .22 * np.exp(-np.maximum(xx - LI, 0) / 5))[..., None]
sch = Image.fromarray((np.clip(vorm, 0, 1) * 255).astype('uint8'))  # de schaduw op de muur erachter en op de vloer
sch = np.array(sch.filter(ImageFilter.GaussianBlur(17))).astype(float) / 255 * .85
sch[:, :LI] *= np.clip(xx[:, :LI] / 30, 0, 1)
voet = np.exp(-(np.maximum(yy - GY, 0) / 15) ** 2) * (yy > GY - 30) * np.clip((xx - 8) / 60, 0, 1) * .5 * np.clip((H - 2 - yy) / 8, 0, 1)
sch = np.where(yy >= GY, voet, sch)
A = vorm + sch * (1 - vorm)
rgb = (leem * vorm[..., None] + np.array([26, 14, 6]) * (sch * (1 - vorm))[..., None]) / np.maximum(A, 1e-6)[..., None]
trap = Image.fromarray(np.dstack([rgb, A * 255]).clip(0, 255).astype('uint8'))
trap.save(UIT + 'trap_hoog.webp', quality=90, method=6)

# het blad van het opstapje (uit het plateau van de tempel), achter de voorrand: daar staat Amir met zijn voeten op
BH, BB = round(.17 * PX), round((TRAP['X0'] + 75 - TRAP['l']) * U)
k = BH / 50
tp = Image.open(D + 'savanne/tempel/tempel_plateau.png').convert('RGBA').crop((340, 7, 340 + round(BB / k) + 1, 54))
blad = np.array(tp.resize((BB, BH), Image.LANCZOS)).astype(float)
q, p = np.mgrid[0:BH, 0:BB].astype(float)
blad[..., :3] *= np.array([1.2, 1.09, .96]) * (1 - .3 * np.clip((p - (TRAP['X0'] - TRAP['l'] - 4) * U) / 90, 0, 1))[..., None]
blad[..., 3] = 255 * np.clip(p - (BH - q) * .68 - 3, 0, 1)
op = np.zeros((BH + round(TRAP['stap'] * PX) + VOET, BB + LI, 4))  # zelfde voet en linkerkant als de zijkant, dus ze sluiten op elkaar aan
op[6:BH + 6, LI:] = blad
Image.fromarray(op.clip(0, 255).astype('uint8')).save(UIT + 'opstapje.webp', quality=90, method=6)

for n, b, h in (('trap_hoog', W, H), ('opstapje', op.shape[1], op.shape[0])):
    print(f"  {{ k: '{n}', v: '{n}', h: {h / PX:.3f}, s: 'vloer', b: 0, x: 0, y: 0, w: {b}, u: {h} }},   X {TRAP['l'] + (b / 2 - LI) / U:.1f}, h -0.12")
