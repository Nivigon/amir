#!/usr/bin/env python3
# De kooiman zonder kooi: de sets na de kooibreuk (enemies/kooiman/<set>/), uit vijf Grok-clips in
# enemies/kooiman/bron/gebogen/ (19-12-2026, Tom: "hij loopt vrij recht op terwijl hij in de andere animaties een
# gebogen rug heeft"). Alles in zijn eigen gebogen houding: ronde rug, laag door de knieen, hoofd naar voren.
#
#   bang    lus       achteruit weglopen met de handen afwerend omhoog. Grok liet hem vooruit lopen, dus de lus speelt
#                     ACHTERSTEVOREN. Clip dd01044b-b145-4218-8fd4-4a1e2ef3dc61, frames 75..21.
#   fluit   eenmalig  vanuit de handen omhoog de hand naar de mond, twee vingers erin. Grok kon de vingers niet tekenen
#                     als hij ze erin moest brengen, wel als hij ze eruit haalde: clip 58e8c04e-5fb8-4cd6-9120-1756a1e58ac6
#                     (vanaf de goedgekeurde fluitpose 992cb272-b1f6-4321-b086-125a7afda9c5) ACHTERSTEVOREN, 72..8.
#   vecht   eenmalig  van het fluiten naar de vechthouding (vuisten laag). Clip c4707585-a4af-4e55-b623-41fb1465f764,
#                     16..44.
#   vfluit  eenmalig  vanuit de vechthouding weer fluiten: vecht achterstevoren.
#   bidle   lus       wachten in de vechthouding, ademen, voeten plat. Clip 1ef63e45-5162-4456-82be-665bf3e60e40, 72..134.
#   vloop   lus       naar voren lopen in de vechthouding. Clip 4c50f4a7-6bc6-4e85-90f7-597f4a59c25e, 78..125.
#   vterug  lus       achteruit in de vechthouding: vloop achterstevoren.
#   dood_bang eenmalig  de dood zonder kooi: dood frames 15..23, de kooi eruit geknipt.
#
# Maat: bang op 0,64 (de oude maat, gemeten op de tulband tegen duwen en herstellen); de andere clips komen elk in een
# eigen grootte uit Grok, dus ze worden aan elkaar gekoppeld op de pose die ze delen (zelfde silhouethoogte).
# Kleur: de clips van 960 x 960 hebben een paarse waas over de donkere delen (handen en sandalen werden zwart): hun
# kleuren worden eerst gelijkgetrokken met de loopclip (histogram per kanaal, alleen op de figuur). Daarna keyen, de
# schaduw die Grok onder de voeten tekende weg (sterk magenta maar donker), en het bandietpalet (jas marineblauw,
# broek kaki). Alle sets op een canvas: 680 x 500, grondlijn 482, anker-x 440.
#
# Gebruik: python3 tools/kooiman_bang.py   (daarna gen-klein.py en gen-offline-manifest.py)
import os, sys, json, glob, subprocess, tempfile, shutil
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import naar_hsv, hertint

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(HIER, 'enemies/kooiman')
BRON = os.path.join(ROOT, 'bron/gebogen')
CANVAS = (680, 500)
GROND = 482
ANKER = 440
CLIPS = {   # clipnaam: bestand, en of de kleuren gelijkgetrokken moeten worden
    'loop':  ('kooiman_gebogen_loop_dd01044b-b145-4218-8fd4-4a1e2ef3dc61.mp4', False),
    'fluit': ('kooiman_gebogen_fluit_omgekeerd_58e8c04e-5fb8-4cd6-9120-1756a1e58ac6.mp4', True),
    'vecht': ('kooiman_fluit_naar_vechthouding_c4707585-a4af-4e55-b623-41fb1465f764.mp4', True),
    'idle':  ('kooiman_vechthouding_idle_1ef63e45-5162-4456-82be-665bf3e60e40.mp4', True),
    'vloop': ('kooiman_vechthouding_loop_4c50f4a7-6bc6-4e85-90f7-597f4a59c25e.mp4', True),
}
SETS = {    # set: clip, bronframes (0-based, 24 fps), lus
    'bang':   ('loop',  list(range(75, 20, -1)), True),
    'fluit':  ('fluit', list(range(72, 7, -1)), False),
    'vecht':  ('vecht', list(range(16, 45)), False),
    'bidle':  ('idle',  list(range(72, 135)), True),
    'vloop':  ('vloop', list(range(78, 126)), True),
}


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


def palet(im):
    """het bandietpalet (zoals kooiman_kleur.maak), met een broekmasker dat ook de donkere plooien meeneemt"""
    arr = np.array(im).astype(float); rgb = arr[..., :3]; al = arr[..., 3]
    h, s, v = naar_hsv(rgb); op = al > 128
    blauw = op & (s > 0.25) & (h >= 160) & (h < 258)
    groen = op & (h >= 55) & (h < 160) & (s > 0.06) & ~blauw
    groen = ndimage.binary_opening(groen, iterations=1)
    lab, n = ndimage.label(groen)
    if n:
        sz = ndimage.sum(groen, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[1:] = sz > 150; groen = keep[lab]
    groen = ndimage.binary_closing(groen, iterations=3) & op & ~blauw & (v > 0.04)
    rgb = hertint(rgb, blauw, tint=242, verz=0.46, laag=0.09, hoog=0.30)   # bandietjas #201f3c
    rgb = hertint(rgb, groen, tint=41, verz=0.28, laag=0.22, hoog=0.46)    # bandietbroek #534b39
    arr[..., :3] = rgb
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]; mag = np.clip(np.minimum(r, b) - g, 0, None)
    arr[..., 0] = r - mag; arr[..., 2] = b - mag
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


MAP = {}
def ruw(c, i): return np.array(Image.open(os.path.join(MAP[c], f'{i + 1:03d}.png')).convert('RGB')).astype(np.float32)
def figuur(A):
    bg = np.median(np.concatenate([A[:20].reshape(-1, 3), A[:, :20].reshape(-1, 3)]), 0)
    return np.abs(A - bg).sum(-1) > 120
REFQ = None
def gelijk(A):
    m = figuur(A); B = A.copy()
    for c in range(3):
        src = A[..., c][m]; q = np.argsort(np.argsort(src)) / max(1, len(src) - 1)
        B[..., c][m] = np.interp(q, np.linspace(0, 1, len(REFQ[c])), REFQ[c])
    return B
def lees(c, i):
    A = ruw(c, i)
    r, g, b = A[..., 0], A[..., 1], A[..., 2]
    schaduw = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1) > 0.72   # donker magenta: de schaduw van Grok
    if CLIPS[c][1]: A = gelijk(A)
    F, a = key(A)
    a = np.where(schaduw, 0, a)
    return F, a
def hoogte(a): ys = np.nonzero(a > 0.5)[0]; return ys.max() - ys.min()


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
        (palet(im) if kleur else im).save(os.path.join(uit, naam))
        fr.append({'file': f'{set_}/{naam}', 'ticks': (ticks or {}).get(i, 1), 'bron': bron})
    s = {'loop': loop}
    if geo: s.update({'canvas': list(CANVAS), 'groundline': GROND, 'anchor_x': ANKER})
    s.update(extra or {}); s['frames'] = fr
    meta['sets'][set_] = s
    print(set_, len(fr), 'frames')


def main():
    global REFQ
    pj = os.path.join(ROOT, 'sprites.json')
    meta = json.load(open(pj))
    for c, (mp4, _) in CLIPS.items():
        d = tempfile.mkdtemp(); MAP[c] = d
        subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(BRON, mp4), os.path.join(d, '%03d.png')], check=True)
    ref = ruw('loop', 21); m = figuur(ref); REFQ = [np.sort(ref[..., k][m]) for k in range(3)]
    h = lambda c, i: hoogte(lees(c, i)[1])
    sc = {'bang': 0.64}
    hb = np.mean([h('loop', i) for i in range(21, 76, 6)])
    sc['fluit'] = sc['bang'] * hb / h('fluit', 8)               # het einde van fluit (achterstevoren: frame 8) = handen omhoog
    sc['vecht'] = sc['fluit'] * h('fluit', 72) / h('vecht', 8)  # het begin van vecht = de vingers in de mond
    sc['bidle'] = sc['vecht'] * h('vecht', 47) / h('idle', 72)  # het einde van vecht = de vechthouding
    sc['vloop'] = sc['bidle'] * h('idle', 0) / h('vloop', 0)    # beide clips beginnen op de vechthoudingspose
    print('schaal', {k: round(float(v), 3) for k, v in sc.items()})
    beelden = {}
    for set_, (c, idx, loop) in SETS.items():
        F0, a0 = lees(c, idx[0]); vx, vy = voeten(a0); drift = 0.0
        if set_ in ('bang', 'vloop'):        # de lus op zijn plek houden: de drift van het lijf eruit (lineair)
            ca = np.nonzero(lees(c, idx[0])[1] > 0.5)[1].mean(); cb = np.nonzero(lees(c, idx[-1])[1] > 0.5)[1].mean()
            drift = (cb - ca) / (len(idx) - 1)
        bb = []
        for k, i in enumerate(idx):
            F, a = lees(c, i)
            bb.append((plaats(F, a, sc[set_], ANKER - (vx + drift * k) * sc[set_], GROND - vy * sc[set_]), i))
        beelden[set_] = bb
    # uitlijnen op de overgangen: maximale overlap van het silhouet, bidle is de maat
    def m_(im): return np.array(im)[..., 3] > 128
    def beste(a, b):
        best = (-1, 0)
        for dx in range(-120, 121, 2):
            r = np.roll(b, dx, axis=1); iou = (a & r).sum() / max(1, (a | r).sum())
            if iou > best[0]: best = (iou, dx)
        return best[1]
    def schuif(set_, dx):
        out = []
        for im, i in beelden[set_]:
            cv = Image.new('RGBA', CANVAS, (0, 0, 0, 0)); cv.paste(im, (dx, 0), im); out.append((cv, i))
        beelden[set_] = out
    sch = {'bidle': 0}
    sch['vecht'] = beste(m_(beelden['bidle'][0][0]), m_(beelden['vecht'][-1][0])); schuif('vecht', sch['vecht'])
    sch['fluit'] = beste(m_(beelden['vecht'][0][0]), m_(beelden['fluit'][-1][0])); schuif('fluit', sch['fluit'])
    sch['bang'] = beste(m_(beelden['fluit'][0][0]), m_(beelden['bang'][0][0])); schuif('bang', sch['bang'])
    sch['vloop'] = beste(m_(beelden['bidle'][0][0]), m_(beelden['vloop'][0][0])); schuif('vloop', sch['vloop'])
    print('verschuiving per set (px):', sch)
    # root motion: gemeten aan de voet die op de grond staat. Per frame de linker- en rechterrand van de voeten (onderste
    # 16 px); de rand die gelijkmatig met het lijf mee schuift is de staande voet, en zijn snelheid is wat het lijf in
    # het spel moet reizen, dan glijden de voeten niet
    def staand(set_):
        sn = []
        for kant in (0, 1):
            r = []
            for im, _ in beelden[set_]:
                a = m_(im); ys, xs = np.nonzero(a)
                sel = ys > ys.max() - 16
                r.append(xs[sel].min() if kant == 0 else xs[sel].max())
            d = np.abs(np.diff(np.array(r, float)))
            d = d[(d > 0.5) & (d < 20)]                    # sprongen (voet wisselt) eruit
            if len(d): sn.append(float(np.median(d)))
        return max(sn) if sn else 4.0
    for set_ in ('bang', 'vloop'):
        stap = round(staand(set_), 2)
        print(set_, 'root motion', stap, 'px per frame')
        beelden[set_ + '_stap'] = stap
    for oud in ('wijs',):
        meta['sets'].pop(oud, None); shutil.rmtree(os.path.join(ROOT, oud), ignore_errors=True)
    schrijf(meta, 'bang', beelden['bang'], True, None, {'root_motion_px_per_frame': beelden['bang_stap'],
            'note': 'clip achterstevoren: hij stapt achteruit naar rechts, handen omhoog'})
    schrijf(meta, 'fluit', beelden['fluit'], False, {len(beelden['fluit']) - 1: 12},
            {'note': 'clip achterstevoren; op het laatste frame (de vingers in de mond) klinkt het fluitje en komt de bandiet'})
    schrijf(meta, 'vecht', beelden['vecht'], False, None, {'note': 'van het fluiten naar de vechthouding'})
    schrijf(meta, 'vfluit', beelden['vecht'][::-1], False, {len(beelden['vecht']) - 1: 12},
            {'note': 'vecht achterstevoren: vanuit de vechthouding weer fluiten'})
    schrijf(meta, 'bidle', beelden['bidle'], True, None, {'note': 'wachten in de vechthouding'})
    schrijf(meta, 'vloop', beelden['vloop'], True, None, {'root_motion_px_per_frame': beelden['vloop_stap'],
            'note': 'naar voren in de vechthouding'})
    schrijf(meta, 'vterug', beelden['vloop'][::-1], True, None, {'root_motion_px_per_frame': beelden['vloop_stap'],
            'note': 'vloop achterstevoren: achteruit in de vechthouding'})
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
