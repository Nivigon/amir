"""De kleigrond van de savanne (savGrond): grondtegel, ondervloer en de losse dingetjes erin.

Bron: de Ishmul-straat (design/stad/straat.png en straat_onder.png) omgekleurd naar het gemiddelde van
grondrand.png, met zachte lagen (detail en laagcontrast x0,45), en bovenin de ronde kleirand uit Grok
(design/savanne/grond/bron/rand.png, 1572x400, al met de alfa van het loopvlak).

Uit:
  design/savanne/grond/grond.png    1572x335, zelfde maten en looplijn als grondrand.png; onderaan zacht weg
  design/savanne/grond/onder.png    de ondervloer, naadloos in beide richtingen (straatOnderVul, SG_ONDER)
  design/savanne/grond/strooi_*.png losse dingetjes, al verzonken en naar de aarde gekleurd (sgStrooi)

Daarna: python3 tools/gen-offline-manifest.py
"""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
D = os.path.join(ROOT, 'design')
UIT = os.path.join(D, 'savanne', 'grond')
W = 1572
WALK = 95
FADE = (300, 335)          # de grondtegel vervaagt onderaan, de ondervloer neemt het over (SG_ONDER.van..tot)


def rgba(p):
    return Image.open(p).convert('RGBA')


# ---- kleur: zoals de proef, het gemiddelde van de gewone savannegrond ----
gr = np.array(rgba(os.path.join(D, 'grondrand.png'))).astype(float)
SAV = gr[gr[..., 3] > 200][:, :3].mean(0)

straat = rgba(os.path.join(D, 'stad', 'straat.png'))
onder = rgba(os.path.join(D, 'stad', 'straat_onder.png'))
onder = onder.resize((W, int(round(onder.height * W / onder.width))), Image.LANCZOS)

# de statistiek van de hele stapel (straat plus twee keer de onderlaag), zoals in de proef
stapel = np.concatenate([np.array(straat)[:305], np.array(onder), np.array(onder)], 0).astype(float)
m = stapel[..., 3] > 10
MU, SD = stapel[m][:, :3].mean(0), stapel[m][:, :3].std(0)


def kleur_over(a, sat=1.25):
    a = a.astype(float).copy()
    px = a[..., :3]
    rel = (px - MU) / np.maximum(SD, 1)
    dsd = SD.mean()
    rm = rel.mean(-1, keepdims=True)
    nieuw = SAV + rm * dsd + (rel - rm) * dsd * 0.35
    g = nieuw.mean(-1, keepdims=True)
    a[..., :3] = np.clip(g + (nieuw - g) * sat, 0, 255)
    return a


# de uiteindelijke kleur (keuze F, stoffig roodbruin): minder licht en minder fel dan de omgekleurde straat,
# een vleugje rood, zodat de grond onder de hutten donkerder en aardser is dan de leem van de hutten
F = {'licht': 0.66, 'verz': 0.55, 'tint': (1.06, 0.94, 0.92), 'loopvlak': (45, 150, 170, 0.86)}


def kleur_f(rgb):
    l = rgb.mean(-1, keepdims=True)
    return np.clip((l * F['licht'] + (rgb - l) * F['verz']) * np.array(F['tint']), 0, 255)


def blur_wrap(arr, r):
    """Gaussisch vervagen alsof de tegel zich herhaalt (naadloos)."""
    h, w = arr.shape[:2]
    big = np.tile(arr, (3, 3, 1))
    im = Image.fromarray(big.clip(0, 255).astype('uint8'))
    b = np.array(im.filter(ImageFilter.GaussianBlur(r))).astype(float)
    return b[h:2 * h, w:2 * w]


# ---- de ondervloer: een periode van de onderlaag, zacht gemaakt (versie 1) ----
O = kleur_over(np.array(onder))[..., :3]
# de hele hoogte: straat_onder.png herhaalt zich naadloos op zijn eigen hoogte
low, vlak = blur_wrap(O, 10), blur_wrap(O, 45)
V1 = vlak + (low - vlak) * 0.45 + (O - low) * 0.45
ond = Image.fromarray(kleur_f(V1).astype('uint8'), 'RGB')
ond.save(os.path.join(UIT, 'onder.png'), optimize=True)

# ---- de grondtegel: de kleirand, onderaan zacht weg ----
rand = np.array(rgba(os.path.join(UIT, 'bron', 'rand.png'))).astype(float)[:335]
rand[..., :3] = kleur_f(rand[..., :3])
a0, a1, a2, lv = F['loopvlak']                  # het loopvlak iets minder licht, zacht overlopend in de rand
for y in range(a0, a2):
    rand[y, :, :3] *= lv if y <= a1 else lv + (1 - lv) * (y - a1) / (a2 - a1)
for y in range(FADE[0], 335):
    rand[y, :, 3] *= max(0.0, 1 - (y - FADE[0]) / (FADE[1] - FADE[0]))
Image.fromarray(rand.clip(0, 255).astype('uint8')).save(os.path.join(UIT, 'grond.png'), optimize=True)

# ---- losse dingetjes: verzonken in de aarde, naar de aarde gekleurd ----
GROND = V1.reshape(-1, 3).mean(0)


def bijsnijden(im):
    return im.crop(im.getbbox())


def takje(rng, lengte):
    w = int(lengte * 1.2) + 20
    im = Image.new('RGBA', (w, w), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    kleur = (70, 45, 25, 255)
    x, y = 10, w // 2
    hoek = rng.uniform(-0.4, 0.4)
    stappen = int(lengte / 8)
    for i in range(stappen):
        nx, ny = x + 8 * np.cos(hoek), y + 8 * np.sin(hoek)
        d.line([(x, y), (nx, ny)], fill=kleur, width=max(1, 4 - i * 3 // stappen))
        if rng.random() < 0.25:
            h2 = hoek + rng.choice([-1, 1]) * rng.uniform(0.5, 1.0)
            d.line([(nx, ny), (nx + 18 * np.cos(h2), ny + 18 * np.sin(h2))], fill=kleur, width=1)
        x, y = nx, ny
        hoek += rng.uniform(-0.25, 0.25)
    return bijsnijden(im)


def inbed(dec, maat, meng):
    """Op maat (langste zijde in bronpixels), kleur naar de aarde, en een zachte holte eromheen."""
    k = maat / max(dec.size)
    dec = dec.resize((max(4, int(dec.width * k)), max(4, int(dec.height * k))), Image.LANCZOS)
    a = np.array(dec).astype(float)
    g = GROND
    warm = a[..., :3].mean(-1, keepdims=True) / g.mean() * g
    a[..., :3] = (a[..., :3] * (1 - meng) + warm * meng) * 0.92
    a[..., :3] = kleur_f(a[..., :3])
    dec = Image.fromarray(a.clip(0, 255).astype('uint8'))
    pad = 14
    out = Image.new('RGBA', (dec.width + 2 * pad, dec.height + 2 * pad), (0, 0, 0, 0))
    msk = dec.split()[3].point(lambda v: 120 if v > 40 else 0)
    hol = Image.new('RGBA', dec.size, (40, 20, 8, 255)); hol.putalpha(msk)
    sh = Image.new('RGBA', out.size, (0, 0, 0, 0)); sh.alpha_composite(hol, (pad, pad + 3))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    out.alpha_composite(dec, (pad, pad))
    return out


rng = np.random.default_rng(13)
lijst = []
for i in (1, 3, 5, 7, 9):                                   # steentjes
    lijst.append(('steen', inbed(bijsnijden(rgba(os.path.join(D, 'stad', 'puin', 'puin_%02d.png' % i))), 34, 0.68)))
for i in (1, 3, 5, 7):                                      # keien
    lijst.append(('kei', inbed(bijsnijden(rgba(os.path.join(D, 'rotsdecor', 'kei_%02d.png' % i))), 70, 0.6)))
for n in range(3):                                          # takjes
    lijst.append(('tak', inbed(takje(rng, 70 + 25 * n), 100, 0.38)))
for n in ('bot_kort', 'bot_lang', 'bot_schuin', 'wervels'):  # botjes: nauwelijks gekleurd
    lijst.append(('bot', inbed(bijsnijden(rgba(os.path.join(D, 'botten', n + '.png'))), 80, 0.2)))
for n in ('skull_buffel', 'ribben'):                        # de grote vondst
    lijst.append(('groot', inbed(bijsnijden(rgba(os.path.join(D, 'botten', n + '.png'))), 150, 0.25)))

for f in os.listdir(UIT):
    if f.startswith('strooi_'):
        os.remove(os.path.join(UIT, f))
tel = {}
namen = []
for soort, im in lijst:
    tel[soort] = tel.get(soort, 0) + 1
    naam = 'strooi_%s_%d.png' % (soort, tel[soort])
    im.save(os.path.join(UIT, naam), optimize=True)
    namen.append(naam)
print('klaar:', 'grond.png', 'onder.png %dx%d' % ond.size, ', '.join(namen))
