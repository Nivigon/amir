#!/usr/bin/env python3
# Reinier v1 opgeschoond (01-12-2026, optie 1 uit de kleurproef): zijn ontwerp blijft, maar hij oogt minder dof.
#
# - Het kleed: in de klaarstand, de kap en een deel van de andere sets was het grijslila, in de draaizwaai crème. Nu is
#   het overal crème (de kleur van zijn tulband), met de helderheid van het origineel, zodat de plooien blijven.
# - De jas: alleen de grote groene vlakken (niet de groene wikkels en ranken van de bijl) iets voller en lichter.
# - Licht en contrast: de lichten opgetild, iets meer contrast, de schaduwen blijven.
# - Scherpte: een unsharp mask en een donkere contour van 2 px langs het silhouet, zoals Amir en de bandiet.
# - De bijl blijft met rust: het staal, het bot en de groene wikkels en ranken krijgen hun oorspronkelijke kleur terug
#   (de groene gloed komt in losse plaatjes uit tools/rei_gloed.py, en dat zoekt de bijl in bron/, niet in de
#   opgeschoonde frames: op die frames vond het hem in 16 frames niet terug). Alleen de contour loopt er ook langs.
#
# - De huid (03-12-2026): de sets komen uit verschillende Grok-clips en de huid verschilde (de idle en de loop roodbruin,
#   de ren en de draai valer en geler). Per frame gaat de huid naar die van de vechtidle (`HUID`: tint, verzadiging en
#   helderheid, gemeten als mediaan in bron/i*.webp), met een zacht masker zodat er geen naad komt.
# - Het kleed was op plekken half doorzichtig (u17 tot u30, alpha rond 185, de grond schemerde erdoor): binnen het
#   silhouet is alles nu dicht, alleen de rand blijft zacht.
#
# De frames van voor deze stap staan in enemies/reinier/bron/ (de eerste keer zet het script ze daar neer). Het script
# schrijft altijd vanuit bron/, dus opnieuw draaien frist niet dubbel op. Een nieuw of vervangen frame van Reinier v1:
# zet het in bron/ en draai dit script, daarna tools/rei_speer_anker.py en tools/gen-offline-manifest.py.
# hoop.png doet niet mee (net als bij de opfrisbeurt van 29-11-2026).
#
# python3 tools/rei_opfris.py               alle frames
# python3 tools/rei_opfris.py --proef map   voor en na naast elkaar voor een paar frames, zonder iets weg te schrijven
import os, sys, glob, shutil
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'enemies', 'reinier')
BRON = os.path.join(ROOT, 'bron')

W = {
    'creme': (238, 224, 194),   # de kleur van het kleed (de tulband)
    'cremeL': 1.07,             # het kleed iets lichter dan het lila was
    'jasS': 1.18, 'jasV': 1.12, # de jas: verzadiging en helderheid
    'contrast': 1.10, 'midden': 0.45,
    'licht': 0.20, 'lichtVanaf': 0.30,   # lichten optillen boven deze helderheid
    'kleur': 1.06,              # de rest iets voller
    'straal': 1.6, 'procent': 110, 'drempel': 1,
    'rand': 2, 'randDonker': 0.45,
    'dichtVanaf': 2.5,          # px van de rand: daarbinnen is het silhouet dicht
}

# De huid van de vechtidle (mediaan van tint, verzadiging en helderheid in bron/i*.webp), en het masker: roodbruin,
# niet het donkerrode hout van de bijl (tint onder 0,015) en niet het kleed of de jas.
HUID = {'h': 0.035, 's': 0.625, 'v': 0.455,
        'hVan': 0.015, 'hTot': 0.11, 'sVan': 0.28, 'sTot': 0.75, 'vVan': 0.18, 'vTot': 0.80, 'zacht': 0.02}

def ramp(x, lo, hi, z):
    return np.clip((x - lo) / z + 0.5, 0, 1) * np.clip((hi - x) / z + 0.5, 0, 1)

def huidGelijk(rgb, vast):
    h, s, v = rgb_hsv(rgb); H = HUID
    m = vast & (h > H['hVan']) & (h < H['hTot']) & (s > H['sVan']) & (s < H['sTot']) & (v > H['vVan']) & (v < H['vTot'])
    if m.sum() < 50: return rgb
    dh = H['h'] - np.median(h[m]); fs = H['s'] / np.median(s[m]); fv = H['v'] / np.median(v[m])
    w = ramp(h, H['hVan'], H['hTot'], H['zacht']) * ramp(s, H['sVan'], H['sTot'], 0.08) * ramp(v, H['vVan'], H['vTot'], 0.08) * vast
    w = np.minimum(w, zacht(w, 0.7) * 1.3)
    h2 = h + dh * w; s2 = np.clip(s * (1 + (fs - 1) * w), 0, 1); v2 = np.clip(v * (1 + (fv - 1) * w), 0, 1)
    return hsv_rgb(h2 % 1, s2, v2)

def rgb_hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = rgb.max(-1); mn = rgb.min(-1); d = mx - mn; dd = np.where(d == 0, 1, d)
    h = np.zeros_like(mx)
    h = np.where(mx == b, (r - g) / dd + 4, h); h = np.where(mx == g, (b - r) / dd + 2, h)
    h = np.where(mx == r, ((g - b) / dd) % 6, h); h = np.where(d == 0, 0, h) / 6
    s = np.where(mx == 0, 0, d / np.where(mx == 0, 1, mx))
    return h, s, mx

def hsv_rgb(h, s, v):
    i = (np.floor(h * 6) % 6).astype(int); f = h * 6 - np.floor(h * 6)
    p = v * (1 - s); q = v * (1 - f * s); t = v * (1 - (1 - f) * s)
    return np.stack([np.choose(i, [v, q, p, p, t, v]), np.choose(i, [t, v, v, q, p, p]),
                     np.choose(i, [p, p, t, v, v, q])], -1)

def zacht(m, r):
    return ndimage.gaussian_filter(m.astype(float), r)

def lum(c):
    return 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]

def opschoon(im, w=W):
    a = np.asarray(im.convert('RGBA')).astype(float) / 255
    al = a[..., 3]
    dicht = ndimage.distance_transform_edt(al > 0.08) > w['dichtVanaf']
    al = np.where(dicht, 1.0, al)                                   # het half doorzichtige kleed dicht
    vast = al > 0.5
    orig = a[..., :3]
    rgb0 = huidGelijk(orig, vast)
    h, s, v = rgb_hsv(rgb0)
    # de bijl: staal (grijs), bot (licht, bijna kleurloos, klein) en groen buiten de grote jasvlakken
    groen = vast & (h > 0.30) & (h < 0.55) & (s > 0.12)
    jas = groen & (zacht(groen, 6) > 0.55)
    staal = vast & (s < 0.10) & (v > 0.30)
    bijlGroen = groen & ~jas
    bijl = ndimage.binary_dilation(staal | bijlGroen, iterations=1)
    bijlW = np.clip(zacht(bijl, 0.8) * 1.5, 0, 1)
    # het kleed: lila en roze, licht -> crème (huid en sandalen niet)
    huid = vast & (h < 0.13) & (s > 0.30)
    kleed = vast & ((h > 0.60) | (h < 0.13)) & (s < 0.30) & (s > 0.06) & (v > 0.40) & ~huid & ~bijl
    # rond het kleed ook de lichte, zwak gekleurde plekjes meenemen (anders blijven er roze vlekjes staan)
    zone = ndimage.binary_dilation(ndimage.binary_closing(kleed, iterations=3), iterations=3)
    kleed = kleed | (zone & vast & ~huid & ~bijl & ~groen & (v > 0.30) & (s < 0.45) & ((h > 0.55) | (h < 0.12)))
    kw = np.clip(zacht(kleed, 1.5) * 1.8, 0, 1) * vast * ~huid * ~bijl
    creme = np.array(w['creme']) / 255
    rgb = rgb0 * (1 - kw[..., None]) + np.clip(creme / lum(creme) * lum(rgb0)[..., None] * w['cremeL'], 0, 1) * kw[..., None]
    h, s, v = rgb_hsv(rgb)
    s = np.where(jas, np.minimum(1, s * w['jasS']), np.minimum(1, s * w['kleur']))
    v = np.where(jas, np.minimum(1, v * w['jasV']), v)
    v = np.clip((v - w['midden']) * w['contrast'] + w['midden'], 0, 1)
    lv = w['lichtVanaf']
    v = np.where(v > lv, v + (1 - v) * w['licht'] * ((v - lv) / (1 - lv)), v)
    rgb = hsv_rgb(h, s, v)
    rgb = rgb * (1 - bijlW[..., None]) + orig * bijlW[..., None]   # de bijl zoals hij was (ook zonder huidcorrectie)
    uit = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), al]) * 255).round().astype(np.uint8), 'RGBA')
    sc = uit.convert('RGB').filter(ImageFilter.UnsharpMask(w['straal'], w['procent'], w['drempel']))
    x = np.asarray(sc).astype(float)
    x = x * (1 - bijlW[..., None]) + np.asarray(uit)[..., :3] * bijlW[..., None]   # ook niet verscherpt
    m = al > 0.5
    rand = m & (ndimage.distance_transform_edt(m) <= w['rand'])
    x[rand] *= w['randDonker']
    return Image.fromarray(np.dstack([np.clip(x, 0, 255).astype(np.uint8), (al * 255).round().astype(np.uint8)]), 'RGBA')

def bron_klaar():
    if os.path.isdir(BRON) and glob.glob(os.path.join(BRON, '*.webp')):
        return
    os.makedirs(BRON, exist_ok=True)
    for f in glob.glob(os.path.join(ROOT, '*.webp')):
        shutil.copy2(f, BRON)
    print('de frames van voor het opschonen staan nu in', os.path.relpath(BRON))

def proef(map_):
    os.makedirs(map_, exist_ok=True)
    bron = BRON if glob.glob(os.path.join(BRON, '*.webp')) else ROOT
    for n in ['i0', 'k20', 'v3', 'u5', 'd24', 'h5', 'q5', 'x10']:
        p = os.path.join(bron, n + '.webp')
        if not os.path.exists(p): continue
        voor = Image.open(p).convert('RGBA'); na = opschoon(voor)
        c = Image.new('RGBA', (voor.width * 2 + 20, voor.height), (196, 160, 112, 255))
        c.alpha_composite(voor, (0, 0)); c.alpha_composite(na, (voor.width + 20, 0))
        c.convert('RGB').save(os.path.join(map_, f'opschoon_{n}.png'))
    print('proef in', map_)

if __name__ == '__main__':
    if '--proef' in sys.argv:
        proef(sys.argv[sys.argv.index('--proef') + 1]); sys.exit()
    bron_klaar()
    n = 0
    for p in sorted(glob.glob(os.path.join(BRON, '*.webp'))):
        opschoon(Image.open(p)).save(os.path.join(ROOT, os.path.basename(p)), 'WEBP', quality=90, method=4)
        n += 1
    print(n, 'frames opgeschoond')
