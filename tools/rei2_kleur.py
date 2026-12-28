#!/usr/bin/env python3
# Reinier v2 in de kleuren van de oude Reinier (War Veteran: Test 1): de gele tulband wordt crème, de blauwe jas donkergroen,
# het oranje kleed lichtbeige, de rode broek donker olijf, de lichtblauwe windsels donkerrood en de groenblauwe riem
# bruin leer. Huid, ooglap, bijl en schouderstuk blijven zoals ze zijn.
# De frames in de oude kleuren staan in enemies/reinier2/bron/ (eerste keer: daarheen verplaatst); dit script schrijft
# steeds opnieuw vanuit bron, dus het mag vaker draaien. Daarna: python3 tools/gen-offline-manifest.py
# python3 tools/rei2_kleur.py [--proef map] [--midden]   --proef: alleen een vel met een paar frames voor en na
# --midden: schrijft per beeld het midden onder zijn voeten in reinier2.json (midden), na een nieuwe export
# Vlak voor het wegschrijven krijgt elk beeld de opfrisstap van tools/rei2_opfris.py (ook de bijl in de grond, zodat hij
# gelijk oogt met de bijl in zijn hand). Bron blijft onopgefrist, dus opnieuw draaien frist niet dubbel op.
import sys, os, glob, shutil, colorsys
import numpy as np
from scipy import ndimage
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rei2_opfris import opfris

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'enemies', 'reinier2')
BRON = os.path.join(ROOT, 'bron')

# per klasse: een strenge kern (alleen pixels die zeker die stof zijn), een ruime rand (ook schaduw en randjes), de doelkleur.
# Een pixel van de rand hoort bij de dichtstbijzijnde kern binnen BIJ pixels: zo pakt de broek geen rode vlekjes op de
# huid, en worden de schaduwen van de lichtblauwe windsels geen groene jas.
def zacht(x, lo, hi, rand):
    """1 binnen [lo, hi], zakt lineair naar 0 over rand erbuiten"""
    return np.clip(np.minimum(x - lo + rand, hi + rand - x) / rand, 0, 1)

def tussen(h, lo, hi):
    return (h >= lo) & (h <= hi)

BIJ = 7
KLASSEN = [
    ('tulband', lambda h, s, v: tussen(h, 40, 58) & (s > 0.55) & (v > 0.7),
                lambda h, s, v: tussen(h, 33, 66) & (s > 0.3) & (v > 0.35), (226, 212, 178)),
    ('kleed',   lambda h, s, v: tussen(h, 18, 36) & (s > 0.75) & (v > 0.8),
                lambda h, s, v: tussen(h, 10, 40) & (s > 0.55) & (v > 0.45), (200, 188, 166)),
    ('jas',     lambda h, s, v: tussen(h, 212, 240) & (s > 0.6) & (v < 0.75),
                lambda h, s, v: tussen(h, 195, 250) & (s > 0.3) & (v > 0.08), (42, 84, 56)),
    # windsels: helderder rood dan de oude Reinier, anders verdwijnen ze tegen zijn huid en de grond; de ruime rand pakt
    # ook de bleke groenblauwe randjes mee (die bleven anders als een groene zoom staan)
    ('windsel', lambda h, s, v: tussen(h, 183, 204) & (s > 0.4) & (v > 0.7),
                lambda h, s, v: tussen(h, 150, 225) & (s > 0.12) & (v > 0.3), (160, 52, 50)),
    ('riem',    lambda h, s, v: tussen(h, 165, 182) & (s > 0.4),
                lambda h, s, v: tussen(h, 150, 192) & (s > 0.25), (112, 72, 42)),
    ('broek',   lambda h, s, v: (tussen(h, 0, 7) | tussen(h, 352, 360)) & (s > 0.7) & (v > 0.45),
                lambda h, s, v: (tussen(h, 0, 14) | tussen(h, 340, 360)) & (s > 0.5) & (v > 0.2), (78, 84, 60)),
]

def hsv(a):
    rgb = a[..., :3].astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1); d = mx - mn
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm = m & (mx == r); gm = m & (mx == g) & ~rm; bm = m & ~rm & ~gm
    h[rm] = ((g - b)[rm] / d[rm]) % 6
    h[gm] = (b - r)[gm] / d[gm] + 2
    h[bm] = (r - g)[bm] / d[bm] + 4
    h = h * 60
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    return h, s, mx

def luma(rgb):
    return 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]

# referentie: hoe licht is een klasse in de bron gemiddeld (zo blijft de schaduw de schaduw)
REF = {}

def klasMaskers(a, naam=None):
    h, s, v = hsv(a); al = a[..., 3] > 20
    kern = [k(h, s, v) & al for _, k, _, _ in KLASSEN]
    ruim = [r(h, s, v) & al for _, _, r, _ in KLASSEN]
    # afstand tot elke kern; een ruime pixel gaat naar de dichtstbijzijnde kern van een klasse waar hij ruim bij hoort
    afst = np.stack([ndimage.distance_transform_edt(~k) if k.any() else np.full(k.shape, 1e9) for k in kern])
    afst = np.where(np.stack(ruim), afst, 1e9)
    keus = afst.argmin(0); beste = afst.min(0)
    maskers = [(keus == i) & (beste <= BIJ) for i in range(len(KLASSEN))]
    # windsels op hoogte: in de kap, de greep en de worp zijn ze verzadigder blauw (tint 205 tot 215, net als de jas) en
    # vielen ze buiten de kern, dus bleven ze half blauw of werden ze jas. Een los blauw stuk onderin het silhouet is altijd
    # windsel: de jas komt nooit zo laag (gemeten over alle frames: windsels midden 0,8 tot 0,95, top onder 0,7)
    ws = windselOnder(a, h, s, v, al)
    if naam in WINDSEL_VAK:
        x0, x1, y0, y1 = WINDSEL_VAK[naam]; vak = np.zeros_like(al); vak[y0:y1, x0:x1] = True
        ws = ws | (vak & al & tussen(h, 150, 260) & (s > 0.08))
    if ws.any():
        wi = [k[0] for k in KLASSEN].index('windsel')
        maskers = [(m | ws) if i == wi else (m & ~ws) for i, m in enumerate(maskers)]
    return maskers

# met de hand: de zool van de opgetrokken achterste voet in de bovenhandse kap zit los van de rest van het windsel (een bruin
# enkelknobbeltje ertussen) en hangt aan de zoom van de jas; geen regel scheidt hem daar van de jas. Vak in bronpixels
# (x0, x1, y0, y1), alleen het blauw erin wordt windsel.
WINDSEL_VAK = {'k38': (193, 213, 448, 482), 'k39': (158, 186, 446, 486)}

def windselOnder(a, h, s, v, al):
    ys = np.where(al.any(1))[0]
    if not len(ys): return np.zeros_like(al)
    y0, hoog = ys[0], max(ys[-1] - ys[0], 1)
    blauw = al & tussen(h, 170, 255) & (s > 0.15) & (v > 0.15)
    lab, n = ndimage.label(blauw)
    uit = np.zeros_like(al)
    for i in range(1, n + 1):
        yy = np.where(lab == i)[0]
        if len(yy) < 30: continue
        if (yy.mean() - y0) / hoog >= 0.78 and (yy.min() - y0) / hoog >= 0.66: uit |= lab == i
    # een voet die raakt aan de zoom van de jas (de opgetrokken voet in de ren) zit in hetzelfde blauwe stuk: daar zaait
    # het lichtere, groenere blauw van de windsels (tint tot 214, helder) en groeit het een paar pixels in het blauw eromheen
    onder = np.zeros_like(al); onder[y0 + int(hoog * 0.55):] = True
    # (de achterste voet in de bovenhandse kap, k38 tot k42, is paarser blauw maar veel lichter dan de jas: zaait op
    # helderheid). De groei loopt niet de donkere, volle jas in.
    zaad = ndimage.binary_opening(al & onder & (s > 0.15) & ((tussen(h, 180, 214) & (v > 0.75)) |
                                                            (tussen(h, 214, 255) & (s > 0.3) & (v > 0.85))), iterations=2)
    if zaad.any():
        jasDonker = (s > 0.9) & (v < 0.62) & tussen(h, 212, 245)
        uit |= ndimage.binary_dilation(zaad, iterations=8, mask=al & onder & tussen(h, 150, 260) & (s > 0.08) & ~jasDonker)
    # de bleke randjes erom (te weinig kleur voor de blauwe maat) horen er ook bij
    if uit.any():
        uit |= ndimage.binary_dilation(uit, iterations=2) & al & tussen(h, 150, 260) & (s > 0.05)
    return uit

def meet(paden):
    som = {k[0]: [0.0, 0.0] for k in KLASSEN}
    for p in paden:
        a = np.array(Image.open(p).convert('RGBA')).astype(float); L = luma(a[..., :3])
        for (naam, *_), m in zip(KLASSEN, klasMaskers(a)):
            som[naam][0] += L[m].sum(); som[naam][1] += m.sum()
    for k, (t, n) in som.items(): REF[k] = t / max(n, 1)

def kleur(a, frame=None):
    a = a.astype(float); L = luma(a[..., :3]); uit = a[..., :3].copy()
    for (naam, _, _, doel), m in zip(KLASSEN, klasMaskers(a, frame)):
        if not m.any(): continue
        w = ndimage.gaussian_filter(m.astype(float), 0.6)       # zachte naad met de buren
        doel = np.array(doel, float)
        k = np.clip(L / REF[naam], 0.15, 1.6)[..., None]
        nieuw = np.where(k <= 1, doel * k, doel + (255 - doel) * np.clip((k - 1) * 0.55, 0, 1))
        uit = uit * (1 - w[..., None]) + nieuw * w[..., None]
    a[..., :3] = np.clip(uit, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def midden():
    # per beeld het midden onder zijn voeten (exportpixels t.o.v. het anker), voor het wisselen van beeld zonder dat hij
    # verspringt (de dood). 'voet' in de json volgt niet steeds dezelfde voet, dit wel het midden van de onderste rijen
    import json
    jp = os.path.join(ROOT, 'reinier2.json'); m = json.load(open(jp))
    m['midden'] = {}
    for n, f in m['f'].items():
        a = np.array(Image.open(os.path.join(ROOT, n + '.webp')).convert('RGBA'))[..., 3] > 128
        ys = np.where(a.any(1))[0]
        if not len(ys): continue
        onder = a[max(ys[-1] - int(a.shape[0] * 0.06), 0):ys[-1] + 1].any(0)
        xs = np.where(onder)[0]; sc = f[2] / a.shape[1]
        m['midden'][n] = round(f[0] + (xs[0] + xs[-1]) / 2 * sc, 1)
    json.dump(m, open(jp, 'w'))
    print('midden voor', len(m['midden']), 'beelden')

def main():
    if '--midden' in sys.argv: midden(); return
    proef = sys.argv[sys.argv.index('--proef') + 1] if '--proef' in sys.argv else None
    os.makedirs(BRON, exist_ok=True)
    for p in glob.glob(os.path.join(ROOT, '*.webp')):
        b = os.path.join(BRON, os.path.basename(p))
        if not os.path.exists(b): shutil.copy2(p, b)
    paden = sorted(glob.glob(os.path.join(BRON, '*.webp')))
    meet([p for p in paden if os.path.basename(p)[0] in 'ir'])
    print('referentie', {k: round(v) for k, v in REF.items()})
    if proef:
        os.makedirs(proef, exist_ok=True)
        namen = ['i0', 'r3', 'k40', 't30', 'g30', 'g50', 'pi10', 'po1']
        vel = []
        for n in namen:
            a = Image.open(os.path.join(BRON, n + '.webp')).convert('RGBA'); b = kleur(np.array(a))
            hh = 360; a = a.resize((int(a.width * hh / a.height), hh)); b = b.resize(a.size)
            vel += [a, b]
        W = sum(x.width for x in vel) + 10 * len(vel)
        c = Image.new('RGBA', (W, 360), (190, 190, 190, 255)); x = 0
        for im in vel: c.alpha_composite(im, (x, 0)); x += im.width + 10
        c.save(os.path.join(proef, 'rei2_kleur.png')); print('vel:', os.path.join(proef, 'rei2_kleur.png')); return
    from multiprocessing import Pool
    with Pool(max(1, os.cpu_count() or 1), initializer=REF.update, initargs=(dict(REF),)) as pool:
        pool.map(eenFrame, paden)
    print(len(paden), 'frames omgekleurd en opgefrist')

def eenFrame(p):
    n = os.path.basename(p)
    im = Image.open(p).convert('RGBA')
    im = im if n.startswith('bijl') else kleur(np.array(im), n[:-5])  # de bijl houdt zijn kleur
    opfris(im).save(os.path.join(ROOT, n), 'WEBP', quality=90, method=4)

if __name__ == '__main__':
    main()
