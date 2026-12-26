#!/usr/bin/env python3
"""De flinch van Amir (FLINCH in het spel): van de uitgeknipte beelden naar speelframes, voor Mkuki en voor de stokken.

Bron (karakters/amir/flinch/bron/): uitgeknipt/<wie>/<wie>_NN.png (1480 x 1280, lege vuisten) en plaatsing.json (waar de
speer en de stokken liggen, op een canvas van 740 x 640). Frame 11 is hetzelfde beeld als 00 en gaat niet mee.

Per frame:
  - de kleuren gelijk aan de rest van het spel (DOEL): huid, broek, schort en vacht krijgen elk een eigen factor per kanaal,
    per frame gemeten, want Grok gaf elk frame een iets andere broek en dan flikkert hij
  - verkleind op zijn hoofd (S), zodat hij even groot is als in de idle, met de voeten op de grond van het canvas 594 x 301
Uit:
  mkuki     karakters/amir/mkuki_spel/flinch/flinch_NN.png (met de gewone speer) en flinch_ns_NN.png (zonder), met _lijf,
            de zonekaarten voor de outfits en de huid (_zones, _lijf_zones) en de pleister voor de gesp (_gesp, voor het
            amulet); los.json en lijst.json bijgewerkt, en dezelfde frames als gewoon frame in karakters/amir/flinch/
            (daar vraagt het spel ze op, de skin komt er vanzelf voor in de plaats). Ook de helft in klein/
  stokken   karakters/amir/stokken/bron/lijf/flinch_NN.png en de set flinch in stokken/plaatsing.json
  amulet    de plek per frame in karakters/amir/amulet/amulet.json (MK_AMU, ST_AMU)

  python3 tools/flinch_bak.py
Daarna:  de opdrachten in notities/flinch.md (stok_bak, de winkelstokken, Kovu, de maskers, het manifest)
"""
import json, math, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from amulet_masker import schrijf_amulet
from mkuki_huid_zone import huid

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(REPO, 'karakters/amir')
BRON = os.path.join(A, 'flinch/bron')
SKIN = os.path.join(A, 'mkuki_spel')
N = 11
W, H, GROND = 594, 301, 297                 # het canvas van de idle, ook dat van de lijven van de stokken
S = 0.245                                   # uitgeknipt beeld naar spelmaat (zijn hoofd 200 px -> 49)
TX = {'mkuki': 154, 'bhubesi': 144}         # zo ver naar rechts op het canvas: het lijf op de plek van de idle en van staan
TY = GROND - round(1164 * S)
SPEER_W = 0.4613                            # de lengte van de speer in de idle, als deel van het canvas
KL = [(0, 0, 255), (255, 255, 0), (255, 0, 0), (0, 255, 0), (0, 255, 255), (255, 128, 0)]
BROEK, SCHORT, RIEM, BAND, KRALEN, ARMBAND = range(6)
HUID = (255, 0, 255)
# de mediaan van elk deel in de bestaande frames (idle_sp van Mkuki, staan van de stokken)
DOEL = {'mkuki': {'huid': (78, 48, 38), 'broek': (63, 61, 64), 'schort': (184, 139, 97)},
        'bhubesi': {'huid': (83, 53, 42), 'broek': (91, 72, 114), 'vacht': (214, 177, 136)}}
# de schuine band van Mkuki (schouder, gesp, riem), in pixels van het uitgeknipte beeld, met de hand gemeten: zijn kleur ligt te
# dicht bij de huid
RIEMPJE = [[(660, 383), (612, 498), (570, 598)], [(648, 405), (610, 535), (582, 613)], [(618, 408), (607, 552), (602, 630)],
           [(578, 425), (610, 548), (617, 625)], [(560, 440), (595, 578), (603, 630), (619, 655)], [(582, 395), (606, 535), (614, 608)],
           [(614, 420), (626, 567), (632, 645)], [(616, 415), (607, 567), (603, 622)], [(638, 405), (618, 532), (606, 638)],
           [(662, 398), (613, 525), (582, 610)], [(670, 400), (620, 515), (583, 625)]]
# de riem om zijn middel (zonder de vuist ervoor), ook met de hand, vanaf (540, 560)
RIEMVLAK = [[(27, 62), (90, 66), (150, 58), (180, 30), (197, 65), (145, 92), (85, 99), (25, 90)],
            [(47, 94), (100, 97), (160, 85), (205, 55), (213, 88), (160, 115), (105, 124), (45, 116)],
            [(70, 95), (120, 97), (180, 82), (205, 70), (210, 100), (185, 113), (120, 122), (68, 118)],
            [(75, 95), (125, 98), (140, 110), (200, 108), (215, 75), (262, 45), (270, 80), (205, 118), (140, 128), (72, 118)],
            [(88, 90), (130, 97), (185, 100), (210, 70), (262, 35), (276, 72), (205, 110), (140, 126), (85, 115)],
            [(72, 67), (110, 73), (125, 82), (165, 80), (190, 55), (240, 20), (258, 45), (200, 80), (145, 97), (72, 87)],
            [(88, 97), (130, 105), (170, 115), (200, 95), (258, 65), (272, 92), (215, 118), (150, 135), (85, 125)],
            [(75, 90), (130, 97), (150, 115), (195, 120), (215, 90), (240, 60), (262, 92), (205, 122), (130, 132), (72, 120)],
            [(63, 82), (120, 88), (180, 75), (185, 92), (180, 118), (115, 128), (60, 115)],
            [(43, 80), (90, 87), (150, 75), (210, 50), (215, 78), (155, 105), (95, 120), (42, 112)],
            [(33, 77), (90, 85), (155, 75), (205, 45), (207, 75), (160, 100), (95, 118), (30, 105)]]
# het midden van het amulet per frame (x, y, hoek), in pixels van het uitgeknipte beeld
MK_AMU = [(562, 500, 0), (560, 548, 2), (556, 575, 4), (556, 610, 6), (556, 640, 4), (552, 565, -2), (566, 600, -3), (556, 578, -2),
          (562, 548, -1), (566, 524, 0), (566, 520, 0)]
ST_AMU = [(575, 512, 0), (580, 540, 2), (588, 578, 4), (602, 598, 6), (566, 580, 4), (582, 565, -2), (580, 535, -3), (586, 570, -2),
          (582, 545, -1), (585, 525, 0), (582, 506, 0)]


def lees(wie, f):
    return np.array(Image.open(f'{BRON}/uitgeknipt/{wie}/{wie}_{f:02d}.png').convert('RGBA')).astype(float)


def glad(a):
    """De kleuren zonder de zwarte lijntjes en het korreltje, om op te sorteren."""
    return np.array(Image.fromarray(a[..., :3].astype(np.uint8)).filter(ImageFilter.MedianFilter(9))).astype(float)


def groot(m, minst):
    lab, n = nd.label(m)
    if not n: return m
    return np.isin(lab, 1 + np.flatnonzero(nd.sum(m, lab, range(1, n + 1)) >= minst))


def zones_mkuki(a, f):
    q = glad(a); al = a[..., 3] > 20
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    gr, br = g / np.maximum(r, 1), b / np.maximum(r, 1)
    z = np.full(al.shape, -1)
    yy = np.indices(al.shape)[0]
    broek = al & (br > 0.85) & (r > 25) & (yy > 560)
    schort = al & (r > 105) & (gr > 0.66) & (br < 0.62) & (yy > 540)
    armband = al & (r > 105) & (gr >= 0.5) & (gr <= 0.66) & (br < 0.48)
    kralen = al & (r > 70) & (gr < 0.36) & (br < 0.36)
    R = Image.new('L', (al.shape[1], al.shape[0]), 0); ImageDraw.Draw(R).polygon([(x + 540, y + 560) for x, y in RIEMVLAK[f]], fill=255)
    vlak = np.array(R) > 0
    riem = al & vlak & ~schort & ~broek
    armband &= ~vlak
    for k, m, n in ((RIEM, riem, 500), (SCHORT, schort, 120), (BROEK, broek, 2000), (ARMBAND, nd.binary_closing(armband, iterations=4), 900), (KRALEN, nd.binary_closing(kralen, iterations=3), 250)):
        z[groot(m & al, n) & ~((k == RIEM) & (z >= 0))] = k
    L = Image.new('L', (al.shape[1], al.shape[0]), 0); ImageDraw.Draw(L).line(RIEMPJE[f], fill=255, width=19, joint='curve')
    ring = (r > 105) & (gr > 0.62)
    band = (np.array(L) > 0) & al & (z == -1) & ~nd.binary_dilation(ring, iterations=2)
    z[band] = BAND
    # de zwarte lijntjes en randen: bij het deel dat er het dichtst bij ligt, zodat er in een andere outfit geen rand overblijft
    huidvlak = al & (z == -1) & (r > 55) & (r < 135)
    zeker = (z >= 0) | huidvlak
    d, (iy, ix) = nd.distance_transform_edt(~zeker, return_indices=True)
    los = al & ~zeker & (d < 9)
    z[los] = z[iy[los], ix[los]]
    return z


def delen_bhubesi(a):
    q = glad(a); al = a[..., 3] > 200
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    return {'broek': al & (b > r + 8), 'vacht': al & (r > 120) & (g > r * 0.62), 'huid': al & (r > g) & (g >= b) & (r > 50) & (r < 120) & (g < r * 0.62)}


def kleur(a, delen, doel):
    """Elk deel maal een factor per kanaal, zodat zijn mediaan op het doel uitkomt; de overgang is zacht."""
    k = np.ones(a.shape[:2] + (3,))
    som = np.zeros(a.shape[:2])
    for naam, m in delen.items():
        kern = m & (a[..., 3] > 240)
        gain = np.array(doel[naam]) / np.median(a[kern][:, :3], 0)
        w = nd.gaussian_filter(m.astype(float), 1.5)
        k += w[..., None] * (gain - 1); som += w
    a = a.copy(); a[..., :3] = np.clip(a[..., :3] * k, 0, 255)
    return a


def klein_maken(a, tx, zacht=True):
    """Naar de spelmaat op het canvas, met de kleur vooraf maal de dekking (geen donkere of lichte rand)."""
    p = a.copy(); p[..., :3] *= p[..., 3:] / 255
    nw, nh = round(a.shape[1] * S), round(a.shape[0] * S)
    d = np.dstack([np.array(Image.fromarray(p[..., i].astype(np.float32)).resize((nw, nh), Image.LANCZOS)) for i in range(4)])
    al = np.clip(d[..., 3:], 0, 255)
    rgb = np.where(al > 0.5, d[..., :3] * 255 / np.maximum(al, 0.5), 0)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al]).round().astype(np.uint8))
    uit = Image.new('RGBA', (W, H)); uit.alpha_composite(im.crop((0, 0, nw, H - TY)), (tx, TY))
    return uit


def zonekaart(z, lijf, tx):
    """Per spelpixel het deel dat er het meest in zit, plus de huid (mkuki_huid_zone)."""
    nw, nh = round(z.shape[1] * S), round(z.shape[0] * S)
    st = np.stack([np.array(Image.fromarray((z == k).astype(np.float32)).resize((nw, nh), Image.BOX)) for k in range(6)])
    best, hoe = st.argmax(0), st.max(0)
    out = np.zeros((H, W, 4), np.uint8)
    hh = min(nh, H - TY)
    for k, c in enumerate(KL):
        m = np.zeros((H, W), bool); m[TY:TY + hh, tx:tx + nw] = ((best == k) & (hoe >= 0.45))[:hh]
        out[m] = c + (255,)
    px = np.array(lijf).astype(int)
    out[px[..., 3] == 0] = 0
    out[huid(px, out.astype(int))] = HUID + (255,)
    return Image.fromarray(out)


def pleister(a, f):
    """Een lapje van de schuine band over de gesp: hetzelfde stuk van de band, iets hoger."""
    p0, p1 = np.array(RIEMPJE[f][0], float), np.array(RIEMPJE[f][1], float)
    u = (p0 - p1) / np.hypot(*(p0 - p1)); x, y = p1
    p2 = np.array(RIEMPJE[f][2], float); v = (p2 - p1) / np.hypot(*(p2 - p1))
    yy, xx = np.indices(a.shape[:2]).astype(float)
    dx, dy = xx - x, yy - y
    # boven de gesp langs het bovenste stuk van de band, eronder langs het onderste
    lt = dx * u[0] + dy * u[1]; dw = -dx * u[1] + dy * u[0]
    lo = dx * v[0] + dy * v[1]; dwo = -(-dx * v[1] + dy * v[0])
    boven = lt >= lo
    langs = np.where(boven, lt, lo)
    bx = np.where(boven, x + u[0] * (langs + 27) - u[1] * dw, x + u[0] * (langs + 27) - u[1] * dwo)
    by = np.where(boven, y + u[1] * (langs + 27) + u[0] * dw, y + u[1] * (langs + 27) + u[0] * dwo)
    out = np.dstack([nd.map_coordinates(a[..., i], [by, bx], order=1, mode='nearest') for i in range(3)] + [np.zeros(a.shape[:2])])
    out[..., 3] = np.clip((25 - np.hypot(dx, dy)) / 3, 0, 1) * 255 * (a[..., 3] > 200)
    return out


def bewaar(im, map_, naam, kaart=False):
    for basis, k in ((A, 1), (os.path.join(REPO, 'klein/karakters/amir'), 2)):
        d = os.path.join(basis, map_); os.makedirs(d, exist_ok=True)
        (im if k == 1 else im.resize((W // 2, H // 2), Image.NEAREST if kaart else Image.LANCZOS)).save(os.path.join(d, naam + '.png'), optimize=True)


def naar_canvas(L, tx):
    return (L['cx'] * 1480 * S + tx) / W, (L['cy'] * 1280 * S + TY) / H, L['w'] * 1480 * S / W


def mkuki(f):
    """Een frame van Mkuki: alle beelden wegschrijven, en teruggeven waar de speer ligt (los.json)."""
    tx = TX['mkuki']
    speer = Image.open(f'{SKIN}/bron/amirspeer_proj.png').convert('RGBA')
    L = json.load(open(f'{BRON}/plaatsing.json'))['frames']['mkuki'][f]['L']['speer']
    a = lees('mkuki', f); z = zones_mkuki(a, f)
    q = glad(a); r = q[..., 0]
    hd = (z == -1) & (a[..., 3] > 200) & (r > 50) & (r < 135) & (q[..., 1] > q[..., 2])
    a = kleur(a, {'huid': hd, 'broek': z == BROEK, 'schort': z == SCHORT}, DOEL['mkuki'])
    lijf = klein_maken(a, tx); kaart = zonekaart(z, lijf, tx)
    cx, cy, w = naar_canvas(L, tx)
    h = math.radians(L['rot']); half = (w - SPEER_W) * W / 2           # even lang als in de idle, de kont blijft op de grond
    cx -= half * math.cos(h) / W; cy -= half * math.sin(h) / H
    sw = SPEER_W * W; sp = speer.resize((round(sw), max(1, round(sw * speer.height / speer.width))), Image.LANCZOS).rotate(-L['rot'], resample=Image.BICUBIC, expand=True)
    vol = Image.new('RGBA', (W + 200, H + 200)); vol.alpha_composite(sp, (round(cx * W - sp.width / 2) + 100, round(cy * H - sp.height / 2) + 100))
    vol = vol.crop((100, 100, 100 + W, 100 + H)); vol.alpha_composite(lijf)
    lap = pleister(a, f); pl = klein_maken(lap, tx)
    yy, xx = np.indices(z.shape); gx, gy = RIEMPJE[f][1]
    opband = nd.binary_dilation(z == BAND, iterations=8) | (np.hypot(xx - gx, yy - gy) < 9)
    zpl = zonekaart(np.where((lap[..., 3] > 0) & opband, BAND, -1), pl, tx)
    for naam, beeld in ((f'flinch_{f:02d}', vol), (f'flinch_ns_{f:02d}', lijf)):
        bewaar(beeld, 'flinch', naam)
        m = 'mkuki_spel/flinch'
        bewaar(beeld, m, naam); bewaar(kaart, m, naam + '_zones', True)
        bewaar(lijf, m, naam + '_lijf'); bewaar(kaart, m, naam + '_lijf_zones', True)
        bewaar(pl, m, naam + '_gesp'); bewaar(zpl, m, naam + '_gesp_zones', True)
    return {'a': L['angle'], 'cx': round(cx, 5), 'cy': round(cy, 5), 'w': SPEER_W, 'r': L['rot'], 'f': 0, 'b': 1, 'op': 1}


def bhubesi(f):
    a = lees('bhubesi', f)
    klein_maken(kleur(a, delen_bhubesi(a), DOEL['bhubesi']), TX['bhubesi']).save(f'{A}/stokken/bron/lijf/flinch_{f:02d}.png', optimize=True)


def main():
    PL = json.load(open(f'{BRON}/plaatsing.json'))['frames']
    amu = json.load(open(f'{A}/amulet/amulet.json'))
    los = json.load(open(f'{SKIN}/los.json')); lijst = json.load(open(f'{SKIN}/lijst.json'))
    for k in [k for k in los['frames'] if k.startswith('flinch/')]: del los['frames'][k]
    lijst = [p for p in lijst if not p.startswith('flinch/')]
    with Pool() as p:                                   # de frames naast elkaar
        for f, s in enumerate(p.map(mkuki, range(N))):
            for naam, d in ((f'flinch_{f:02d}', {'s': s}), (f'flinch_ns_{f:02d}', {'s': None})):
                los['frames'][f'flinch/{naam}.png'] = d; lijst.append(f'flinch/{naam}.png')
                x, y, hoek = MK_AMU[f]
                amu['frames'][f'flinch/{naam}'] = {'x': round((x * S + TX['mkuki']) / W, 4), 'y': round((y * S + TY) / H, 4), 'w': 0.0515, 'r': float(hoek), 'l': 'o', 'z': 1}
        p.map(bhubesi, range(N))
    json.dump(los, open(f'{SKIN}/los.json', 'w'), separators=(',', ':'))
    open(f'{SKIN}/lijst.json', 'w').write('[\n' + ',\n'.join(json.dumps(p) for p in lijst) + '\n]')
    # ---- de stokken: het lijf en de plaatsing, voor tools/stok_bak.py ----
    tx = TX['bhubesi']; rij = []
    sj = f'{A}/stokken/plaatsing.json'
    P = json.load(open(sj))
    for f in range(N):
        fr = PL['bhubesi'][f]; uit = {'L': {}, 'im': {}, 'body': {'basis': []}}
        for sid, L in fr['L'].items():
            cx, cy, w = naar_canvas(L, tx)
            uit['L'][sid] = dict(L, cx=round(cx, 4), cy=round(cy, 4), w=round(w, 4))
        for st in fr['body']['basis']:
            uit['body']['basis'].append(dict(st, s=round(st['s'] * 1480 * S / W, 4), p=[[round((x * 1480 * S + tx) / W, 4), round((y * 1280 * S + TY) / H, 4)] for x, y in st['p']]))
        rij.append(uit)
        x, y, hoek = ST_AMU[f]; gx, gy = x * S + tx + 1, y * S + TY + 82        # van het lijf naar het canvas van STOK (511 x 384)
        amu['frames'][f'stokken/flinch/flinch_{f:02d}'] = {'x': round(gx / 511, 4), 'y': round(gy / 384, 4), 'w': 0.0567, 'r': float(hoek), 'l': 'v', 'k': [round((gx + 4) / 511, 4), round((gy - 5) / 384, 4)]}
    P['frames']['flinch'] = rij
    json.dump(P, open(sj, 'w'), separators=(',', ':'))
    schrijf_amulet(f'{A}/amulet/amulet.json', amu)
    print(N, 'frames van Mkuki (met en zonder speer) en', N, 'lijven voor de stokken')


if __name__ == '__main__':
    main()
