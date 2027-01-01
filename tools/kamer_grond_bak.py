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

# de trap: plaat 420 px per Amir. De helling loopt door: het stuk erlangs, 150 naar rechts en 153 omhoog
TY, W, H, PX = 130, 1428, 1394 + 130, 420
basis = np.array(O('kamer/winkel2').crop((0, 0, 1428, 1394))).astype(float)
basis[:, :222, 3] = 0
basis[1345:, 222:330, 3] *= np.linspace(0, 1, 108)[None]      # de schaduw aan de voet begint zacht
e = np.zeros((H, W, 4))
e[TY:] = basis
ys, xs = np.mgrid[0:H, 0:W]
sy, sx = ys - TY + 153, xs - 150
ok = (sy >= 27) & (sy < 300) & (sx >= 0) & (xs >= 1100)
stuk = np.zeros_like(e)
stuk[ok] = basis[sy[ok], sx[ok]]
m = np.where(xs < 1180, 1, np.clip((ys - TY - 35) / 50, 0, 1))[..., None]
pa, pb = stuk[..., 3:] / 255 * (1 - m), e[..., 3:] / 255 * m
A = pa + pb
rgb = np.where(A > 0, (stuk[..., :3] * pa + e[..., :3] * pb) / np.maximum(A, 1e-6), 0)
trap = Image.fromarray(np.dstack([rgb, A.clip(0, 1) * 255]).clip(0, 255).astype('uint8')).crop((200, 0, W, H))
trap.save(UIT + 'trap_hoog.webp', quality=90, method=6)

# het opstapje: linkerkant en voorrand van het tempelplateau, 50 hoog (0,2 Amir), met het leem eronder en een zachte schaduw
tp = Image.open(D + 'savanne/tempel/tempel_plateau.png').convert('RGBA')
k = PX / 251
t = Image.new('RGBA', (212, 110), (0, 0, 0, 0))
t.paste(tp.crop((340, 4, 552, 76)), (0, 0))
t.paste(tp.crop((340, 76, 552, 114)), (0, 72))
a = np.array(t)
yy, xx = np.mgrid[0:110, 0:212]
a[((yy >= 72) & (xx < 5)) | ((yy < 50) & (xx < 7 + (50 - yy) * .68)) | ((yy >= 46) & (yy < 74) & (xx < 5)), 3] = 0
s = kleur(Image.fromarray(a).resize((round(212 * k), round(110 * k)), Image.LANCZOS), (1.22, 1.12, 1.02))
op = Image.new('RGBA', (s.width + 40, s.height + 50), (0, 0, 0, 0))
ImageDraw.Draw(op).ellipse((15, s.height - 16, op.width + 120, s.height + 26), fill=(20, 10, 4, 120))
op = op.filter(ImageFilter.GaussianBlur(12))
op.alpha_composite(s, (40, 0))
a = np.array(op).astype(float)                                # de schaduw van de zijkant van de trap op de trede
a[..., :3] *= 1 - np.clip((np.arange(op.width) - (op.width - 85)) / 45, 0, 1)[None, :, None] * .33
op = Image.fromarray(a.astype('uint8'))
op.save(UIT + 'opstapje.webp', quality=90, method=6)

X = lambda px: round((px - 714) * 85.7 / PX + 272.3, 1)       # plaatpixel van de oude trap naar X in de kamer
print(f"  {{ k: 'trap_hoog', v: 'trap_hoog', h: {H / PX:.3f}, s: 'vloer', b: 0, x: 0, y: 0, w: {trap.width}, u: {H} }},   X {X(200 + trap.width / 2)}, h -0.12")
links = 222 + 40 - s.width - 40
print(f"  {{ k: 'opstapje', v: 'opstapje', h: {op.height / PX:.3f}, s: 'vloer', b: 0, x: 0, y: 0, w: {op.width}, u: {op.height} }},   X {X(links + op.width / 2)}, trede van X {X(links + 40)}")
