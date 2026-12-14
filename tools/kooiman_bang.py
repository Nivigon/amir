#!/usr/bin/env python3
# De kooiman zonder kooi: de sets na de kooibreuk (enemies/kooiman/<set>/), uit vier Grok-clips in
# enemies/kooiman/bron/bang/ plus de bron van de dood.
#
#   bang      lus   achteruit weglopen, handen afwerend, kijkt naar links. Grok liet hem vooruit lopen (naar het
#                   gevaar), dus de lus speelt ACHTERSTEVOREN: dan stapt hij achteruit naar rechts.
#                   Clip 9efb54b1-7b71-46fb-ad75-be15dd0f7d08, frames 115..74 (twee passen).
#   bidle     lus   paraat staan en licht door de knieen veren. Clip 259ffb36-acfb-4715-af3c-1043cf1c82e0, 51..71.
#   fluit     eenmalig  de hand naar de mond, twee vingers erin, fluiten (hold op het laatste frame).
#                   Clip b0882f03-fbb2-430c-8027-90244e37ecac, 18..78.
#   wijs      eenmalig  de vingers eruit, wijzen en schreeuwen ("Get him!"), terug naar de idle.
#                   Clip b7e25ffc-f948-4c0e-978e-e6c00d73b15b, 0..27 en 81..112 (de lange wijs-hold eruit).
#   dood_bang eenmalig  de dood zonder kooi: dood frames 15..23 (op de knieen, voorover), de kooi eruit geknipt.
#
# Schaal: de duw-set is de maat. De startpose (Grok cefa32e5-f388-4d2c-b7f4-e60411afaacc) kwam uit een duw-frame dat
# 2,555 keer vergroot was, Grok gaf hem terug op 1,047 keer, en de clips staan op VH/1152 van dat beeld.
# Keyen: smalle ramp, alleen despill (zoals brutus_sprong.py). Daarna het bandietpalet van kooiman_kleur.py (de jas
# marineblauw, de broek kaki), net als slepen, slaan, herstellen en de dood: hij moet op de breuk niet van kleur wisselen.
# Alle sets op een canvas: 680 x 500, grondlijn 482, anker-x 440 (het midden van zijn voeten), met de maat uit GROOT.
#
# Gebruik: python3 tools/kooiman_bang.py [map met de vier mp4's]   (daarna gen-klein.py en gen-offline-manifest.py)
import os, sys, json, glob, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import maak as bandietpalet   # dezelfde kleuren als slepen, slaan en herstellen (de bandietjas)

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(HIER, 'enemies/kooiman')
CANVAS = (680, 500)
GROND = 482
ANKER = 440
# Zijn maat (14-12-2026, Tom: "kijk kritisch naar zijn formaat"): de clips kwamen ruim 20 procent te klein uit tegen
# duwen en herstellen, de sets waar hij vandaan komt. Gemeten op de breedte van de tulband (de breedste rij in de
# bovenste 45 px): duw 101, herstel 103, slepen 113, slaan 118; de clips 79 tot 86. Per set een factor naar ~103.
GROOT = {'bang': 1.21, 'bidle': 1.20, 'fluit': 1.30, 'wijs': 1.32}
CLIPS = {
    'bang':  ('kooiman_achteruit_9efb54b1-7b71-46fb-ad75-be15dd0f7d08.mp4', list(range(115, 73, -1)), True),
    'bidle': ('kooiman_idle_259ffb36-acfb-4715-af3c-1043cf1c82e0.mp4', list(range(51, 72)), True),
    'fluit': ('kooiman_naar_fluiten_b0882f03-fbb2-430c-8027-90244e37ecac.mp4', list(range(18, 79)), False),
    'wijs':  ('kooiman_wijzen_terug_b7e25ffc-f948-4c0e-978e-e6c00d73b15b.mp4', list(range(0, 28)) + list(range(81, 113)), False),
}
SMEER = {'wijs': {19, 20}}   # vegerige frames (de hand in de snelle uitslag): overslaan


def key(rgb):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    k = np.minimum(R, B) - G
    bg = np.median(np.concatenate([rgb[:20].reshape(-1, 3), rgb[:, :20].reshape(-1, 3)]), 0)
    kbg = min(bg[0], bg[2]) - bg[1]
    a = np.clip((0.92 * kbg - k) / (0.30 * kbg), 0, 1)
    lab, n = ndimage.label(a > 0.5)
    if n:
        s = ndimage.sum(a > 0.5, lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool); keep[1:] = s > 80
        a = a * ndimage.binary_dilation(keep[lab], iterations=2)
    aa = np.maximum(a, 0.05)[..., None]
    F = np.where(a[..., None] < 0.99, (rgb - (1 - aa) * bg) / aa, rgb)
    F = np.clip(F, 0, 255)
    sp = (np.minimum(F[..., 0], F[..., 2]) - F[..., 1] > 6) & (a > 0.3) & (F[..., 0] > F[..., 2] * 0.75)
    gr = np.clip(F[..., 1] * 1.1 + 6, 0, 255)
    F = np.where(sp[..., None], gr[..., None] * np.array([1.0, 0.98, 1.0]), F)
    F = np.where((a < 0.9)[..., None], F * 0.35, F)
    return F, a


def lees(d, i):
    return key(np.array(Image.open(os.path.join(d, f'{i + 1:03d}.png')).convert('RGB')).astype(np.float32))


def voeten(a):
    """midden-x en onderkant van de voeten (de onderste 30 px van het silhouet)"""
    ys, xs = np.nonzero(a > 0.5)
    y1 = ys.max(); sel = ys > y1 - 30
    return xs[sel].mean(), y1


def plaats(F, a, s, dx, dy):
    im = Image.fromarray(np.dstack([F, a * 255]).astype(np.uint8), 'RGBA')
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    cv = Image.new('RGBA', CANVAS, (0, 0, 0, 0))
    cv.paste(im, (round(dx), round(dy)), im)
    return cv


def schrijf(meta, set_, beelden, loop, ticks=None, extra=None, geo=True, kleur=True):
    uit = os.path.join(ROOT, set_)
    os.makedirs(uit, exist_ok=True)
    for f in glob.glob(os.path.join(uit, '*.png')): os.remove(f)
    fr = []
    for i, (im, bron) in enumerate(beelden):
        naam = f'{set_}_{i:02d}.png'
        (bandietpalet(im) if kleur else im).save(os.path.join(uit, naam))
        fr.append({'file': f'{set_}/{naam}', 'ticks': (ticks or {}).get(i, 1), 'bron': bron})
    s = {'loop': loop}
    if geo: s.update({'canvas': list(CANVAS), 'groundline': GROND, 'anchor_x': ANKER})
    s.update(extra or {}); s['frames'] = fr
    meta['sets'][set_] = s
    print(set_, len(fr), 'frames')


def main():
    bron = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'bron/bang')
    pj = os.path.join(ROOT, 'sprites.json')
    meta = json.load(open(pj))
    for set_, (mp4, idx, loop) in CLIPS.items():
        d = tempfile.mkdtemp()
        subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(bron, mp4), os.path.join(d, '%03d.png')], check=True)
        vh = Image.open(os.path.join(d, '001.png')).height
        s = GROOT[set_] / (2.555 * 1.047 * (vh / 1152))
        sk = [i for i in idx if i not in SMEER.get(set_, set())]
        vx, vy = voeten(lees(d, sk[0])[1])
        drift = 0.0
        if set_ == 'bang':                      # de lus op zijn plek houden: de drift van het lijf eruit (lineair)
            ca = np.nonzero(lees(d, 74)[1] > 0.5)[1].mean()
            cb = np.nonzero(lees(d, 116)[1] > 0.5)[1].mean()
            drift = (cb - ca) / 42.0            # per bronframe, in clip-pixels (frame 116 valt weer op 74)
        beelden = []
        for i in sk:
            F, a = lees(d, i)
            ox = vx + drift * (i - sk[0])
            beelden.append((plaats(F, a, s, ANKER - ox * s, GROND - vy * s), i))
        ticks, extra = None, None
        if set_ == 'fluit': ticks = {len(beelden) - 1: 14}                        # het fluiten even vasthouden
        if set_ == 'wijs':
            ticks = {sk.index(27): 12}                                            # het wijzen even vasthouden
            extra = {'roep_frame': sk.index(18), 'note': 'op roep_frame komen zijn roep en de bandiet'}
        if set_ == 'bang': extra = {'root_motion_px_per_frame': round(6.6 * GROOT['bang'], 1),   # 6,6 gemeten op de oude maat
                                   'note': 'clip achterstevoren: hij stapt naar rechts'}
        schrijf(meta, set_, beelden, loop, ticks, extra)
    # uitlijnen: de sets schakelen in elkaar over, dus per set een vaste verschuiving zodat het lijf op de overgang
    # stil blijft staan (maximale overlap van het silhouet). bidle is de maat; fluit sluit aan op bidle, wijs op het
    # einde van fluit, bang op bidle.
    def masker(set_, i):
        L = sorted(glob.glob(os.path.join(ROOT, set_, '*.png')))
        return np.array(Image.open(L[i]))[..., 3] > 128
    def beste(a, b):
        best = (-1, 0)
        for dx in range(-110, 111):
            bb = np.roll(b, dx, axis=1)
            iou = (a & bb).sum() / max(1, (a | bb).sum())
            if iou > best[0]: best = (iou, dx)
        return best[1]
    schuif = {'bidle': 0}
    schuif['fluit'] = beste(masker('bidle', 0), masker('fluit', 0))
    schuif['bang'] = beste(masker('bidle', 0), masker('bang', 0))
    for set_ in ('fluit', 'bang'):
        for f in glob.glob(os.path.join(ROOT, set_, '*.png')):
            im = Image.open(f); cv = Image.new('RGBA', CANVAS, (0, 0, 0, 0)); cv.paste(im, (schuif[set_], 0)); cv.save(f)
    schuif['wijs'] = beste(masker('fluit', -1), masker('wijs', 0))
    for f in glob.glob(os.path.join(ROOT, 'wijs', '*.png')):
        im = Image.open(f); cv = Image.new('RGBA', CANVAS, (0, 0, 0, 0)); cv.paste(im, (schuif['wijs'], 0)); cv.save(f)
    print('verschuiving per set (px):', schuif)
    # de dood zonder kooi: bron/dood 15..23, alleen het deel met zijn hoofd (de kooi ligt los rechts van hem)
    beelden = []
    for i in range(15, 24):
        A = np.array(Image.open(os.path.join(ROOT, f'dood/dood_{i:02d}.png')).convert('RGBA'))
        al = A[..., 3] > 40
        lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=3))
        grootte = ndimage.sum(al, lab, range(1, n + 1))
        delen = [j + 1 for j in range(n) if grootte[j] > 400]
        man = min(delen, key=lambda j: np.nonzero(lab == j)[1].mean())    # hij kijkt naar links: de kooi ligt rechts van hem
        A[..., 3] = np.where(lab == man, A[..., 3], 0)
        beelden.append((Image.fromarray(A, 'RGBA'), i))
    tk = [8, 1, 2, 1, 1, 1, 1, 2, 1]
    schrijf(meta, 'dood_bang', beelden, False, {k: t for k, t in enumerate(tk)},
            {'note': 'de dood zonder kooi (dood 15..23, kooi weggeknipt), op het sleep-canvas'}, geo=False, kleur=False)
    json.dump(meta, open(pj, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
