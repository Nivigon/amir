#!/usr/bin/env python3
"""Kleurt Reina (de Rubywarden) om naar het palet Indigo.

Gekozen door de opdrachtgever (07-12-2026): een beenwitte hoofddoek, een verwassen indigo shirt, een diep indigo
rok, roestkleurige lappen, en haar huid lichter en warmer (zodat haar gezicht niet wegvalt). De schilden en de
robijnen blijven zoals ze zijn: alleen haar lijf wordt omgekleurd.

Gebruik (na een nieuwe bak, als laatste stap, zie notities/reina.md):
  python3 tools/reina_kleur.py                  alle animaties in enemies/reina/, in place
  python3 tools/reina_kleur.py uitmap [anim ...]  een andere map (de uitmap van bak.py), of alleen deze animaties
  python3 tools/reina_kleur.py --blad bestand   een contactblad van een paar beelden, om na te kijken (schrijft niets)

Hoe: per beeld zoekt het welk stuk lijf waar zit (de lijflagen in bron/, zonder schilden, en de schilden die voor
haar lijf liggen, zoals bak.py ze tekent), en deelt elk pixel van haar lijf in: hoofddoek, shirt, rok, lappen of
huid (zachte gewichten, zodat er geen harde randen komen). De rok en haar huid zijn in de Grok-kleuren bijna
hetzelfde bruin; de rok is wat geler (groen boven blauw) en vooral breed: per rij een stuk lijf breder dan 45 px
onder het shirt is rok, een been of arm niet. Elke klas krijgt een verloop (donker, midden, licht) op de
lichtheid van het oude pixel, zodat de schaduwen blijven.

Een keer: reina.json krijgt "kleur": "indigo", en een map die al indigo is slaat het over (anders kleurt het
dubbel). Een nieuwe bak schrijft een verse reina.json zonder dat veld.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = os.path.join(ROOT, 'enemies/reina/bron')
sys.path.insert(0, BRON)
import bak  # noqa: E402  (staat() en schildLaag(): de schilden zoals de schildentool ze tekent)

PALET = 'indigo'
# per klas het verloop: donker, midden, licht (RGB)
INDIGO = {
    'huid': [(34, 20, 16), (96, 60, 42), (156, 108, 78)],
    'doek': [(120, 110, 96), (196, 186, 164), (236, 228, 210)],
    'top':  [(26, 32, 58), (64, 80, 122), (112, 130, 170)],
    'rok':  [(22, 24, 40), (44, 48, 74), (78, 84, 112)],
    'lap':  [(70, 32, 20), (128, 66, 38), (170, 104, 64)],
}
# de lichtheid van de oude kleuren per klas (laag, hoog): dat bereik loopt over het verloop
BEREIK = {'huid': (0.06, 0.34), 'rok': (0.10, 0.42), 'top': (0.04, 0.26), 'doek': (0.18, 0.55), 'lap': (0.10, 0.34)}
BREED = 45          # een stuk lijf in een rij breder dan dit (px) is rok, smaller is een been of arm
OVERSLAAN = ('hoek',)   # de oude tweede aanval: het spel laadt hem niet

HD = json.load(open(os.path.join(BRON, 'hd.json')))
_sch = json.load(open(os.path.join(BRON, 'schilden.json')))
SCH = _sch.get('anims', _sch)
ROT = Image.open(os.path.join(BRON, 'rot_c.webp')).convert('RGBA')
_vel = {}


def lijf(nm, f):
    """Het lijf zonder schilden, uit de vellen in bron/."""
    h = HD[nm]
    k = (nm, f // h['per'])
    if k not in _vel:
        _vel[k] = Image.open(os.path.join(BRON, h['sheets'][f // h['per']].replace('.webp', '_ng.webp'))).convert('RGBA')
    q = f % h['per']
    x0, y0 = (q % h['cols']) * h['fw'], (q // h['cols']) * h['fh']
    return _vel[k].crop((x0, y0, x0 + h['fw'], y0 + h['fh']))


def voorSchild(nm, f):
    """Hoe dicht de schilden die voor haar lijf liggen elk pixel bedekken (0 tot 1)."""
    h = HD[nm]
    keys = SCH.get(nm, {})
    out = Image.new('RGBA', (h['fw'], h['fh']), (0, 0, 0, 0))
    for w in ('voor', 'achter'):
        st = bak.staat(keys, w, f)
        if st['laag'] != 'achter' and st['zicht']:
            out.alpha_composite(bak.schildLaag(st, ROT, h['fw'], h['fh']))
    return np.asarray(out)[..., 3] / 255


def hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn + 1e-9
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(mx > 0, d / (mx + 1e-9), 0), mx


def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def blur(x, r):
    return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255


def breedte(m):
    """Per rij: 1 waar een aaneengesloten stuk lijf breder is dan BREED."""
    br = np.zeros(m.shape)
    for y in range(m.shape[0]):
        rij = m[y]
        if not rij.any():
            continue
        d = np.diff(np.concatenate(([0], rij.astype(int), [0])))
        for x0, x1 in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            if x1 - x0 > BREED:
                br[y, x0:x1] = 1
    return br


def klassen(a, lijfA):
    """Zachte gewichten per klas voor elk pixel van haar lijf."""
    rgb = a[..., :3] / 255
    h, s, v = hsv(rgb)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    warm = ((h < 55) | (h > 290)).astype(float)
    W = {}
    W['lap'] = ((h >= 55) & (h < 170)).astype(float) * ss(0.04, 0.12, s)
    W['top'] = ((h >= 190) & (h < 285)).astype(float) * ss(0.12, 0.25, s)
    W['doek'] = ((h < 17) | (h > 340)).astype(float) * ss(0.38, 0.48, s) * ss(0.3, 0.38, v)   # de rok is geler (22 tot 27)
    gb = (g - b) / (r + 0.02)                        # de rok is geler dan haar huid (groen boven blauw)
    rest = warm * (1 - W['doek']) * ss(0.06, 0.14, s)
    ruw = rest * ss(0.10, 0.17, gb)
    alfa = blur(lijfA > 0.5, 5) + 1e-3
    dicht = blur(ruw, 5) / alfa                      # hoeveel rok er om dit punt heen zit
    ty = np.where(W['top'] > 0.5)[0]
    yy = np.arange(a.shape[0])[:, None] * np.ones((1, a.shape[1]))
    if len(ty) > 50:
        y85 = np.percentile(ty, 85)
        onder = ss(y85 - 5, y85 + 25, yy)
    else:
        onder = np.ones_like(yy)
    breed = blur(breedte(lijfA > 0.5), 3)
    # een been of voet onder de zoom is roder en donkerder dan de rok (gemeten in de ren: huid v 0,22, rok 0,31 tot 0,35)
    geen_been = np.maximum(ss(0.02, 0.10, gb) * ss(0.21, 0.26, v), ss(0.14, 0.2, gb))
    # rok is breed (geen been of arm), of duidelijk rokkleurig (de punten van de gerafelde zoom: geel en licht)
    zeker = np.maximum(blur(breed, 4), ss(0.17, 0.24, gb) * ss(0.27, 0.32, v))
    rokP = np.clip(np.maximum(ruw * 0.5 + ss(0.38, 0.62, dicht) * 0.7, onder * breed) * geen_been * zeker, 0, 1)
    W['rok'] = rest * rokP
    W['huid'] = rest * (1 - rokP)
    d2 = W['doek'] * rokP                            # rood in de rok is geen hoofddoek
    W['doek'] -= d2
    W['rok'] += d2
    return W


def verloop(t, stops):
    st = np.array(stops, float)
    t = np.clip(t, 0, 1)[..., None]
    lo = st[0] + (st[1] - st[0]) * np.clip(t * 2, 0, 1)
    hi = st[1] + (st[2] - st[1]) * np.clip(t * 2 - 1, 0, 1)
    return np.where(t < 0.5, lo, hi)


def kleur(beeld, nm, f, pal=INDIGO):
    a = np.asarray(beeld.convert('RGBA')).astype(float)
    lijfA = np.asarray(lijf(nm, f))[..., 3] / 255
    zicht = lijfA * (1 - voorSchild(nm, f))           # alleen haar lijf, niet de schilden ervoor
    W = klassen(a, lijfA)
    L = (a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11) / 255
    nieuw = np.zeros(a.shape[:2] + (3,))
    tot = np.zeros(a.shape[:2])
    for k, stops in pal.items():
        w = blur(W[k], 1.2) * zicht
        lo, hi = BEREIK[k]
        nieuw += w[..., None] * verloop((L - lo) / (hi - lo), stops)
        tot += w
    tot = np.clip(tot, 0, 1)
    out = a.copy()
    out[..., :3] = a[..., :3] * (1 - tot[..., None]) + nieuw
    return Image.fromarray(np.clip(out, 0, 255).round().astype('uint8'), 'RGBA')


def blad(pad):
    from PIL import ImageDraw
    reeks = [('idle', 0), ('jab', 40), ('dunk', 66), ('run', 7), ('brul', 30), ('dash', 40), ('zwaar', 20), ('dood', 120)]
    map_ = os.path.join(ROOT, 'enemies/reina')
    cel = 260
    out = Image.new('RGBA', (cel * len(reeks), cel * 2), (225, 205, 160, 255))
    for i, (nm, f) in enumerate(reeks):
        oud = Image.open(os.path.join(map_, nm, f'{nm}_{f:03d}.png')).convert('RGBA')
        for j, im in enumerate((oud, kleur(oud, nm, f))):
            im = im.crop(oud.getbbox())
            sc = min(cel / im.width, cel / im.height)
            im = im.resize((int(im.width * sc), int(im.height * sc)), Image.LANCZOS)
            out.alpha_composite(im, (i * cel + (cel - im.width) // 2, j * cel + cel - im.height))
    ImageDraw.Draw(out)
    out.convert('RGB').save(pad)
    print('blad:', pad)


def main():
    args = sys.argv[1:]
    if args[:1] == ['--blad']:
        blad(args[1] if len(args) > 1 else 'reina_kleur_blad.png')
        return
    map_ = args[0] if args else os.path.join(ROOT, 'enemies/reina')
    alleen = args[1:]
    jp = os.path.join(map_, 'reina.json')
    meta = json.load(open(jp))
    if meta.get('kleur') == PALET and not alleen:
        print('al', PALET, '(reina.json): niets te doen. Na een nieuwe bak is dit veld weg.')
        return
    for nm in meta['anims']:
        if nm in OVERSLAAN or (alleen and nm not in alleen) or nm not in HD:
            continue
        for f in range(meta['anims'][nm]['n']):
            p = os.path.join(map_, nm, f'{nm}_{f:03d}.png')
            kleur(Image.open(p), nm, f).save(p, optimize=True)
        print(nm, meta['anims'][nm]['n'])
    if not alleen:
        meta['kleur'] = PALET
        json.dump(meta, open(jp, 'w'), indent=1)


if __name__ == '__main__':
    main()
