#!/usr/bin/env python3
# De kooiman zonder kooi: de sets na de kooibreuk (enemies/kooiman/<set>/), uit vier Grok-clips in
# enemies/kooiman/bron/gebogen/ (19-12-2026, tweede ronde). De eerste gebogen clips hadden te lange benen en een te
# klein hoofd (Tom: "zijn de benen in de nieuwe animatie ook niet langer?"). Deze ronde begint bij zijn eigen
# slepen-frame met de kooi eruit geknipt (kooiman_basis_slepen_zonder_kooi.png), zodat hij dezelfde korte, gedrongen
# bouw heeft als met kooi. Poses: vechthouding dc26861d-de9f-4865-a93c-2ec44844486f, fluitpose
# e4b74126-40bc-4329-89b1-2ed591164e35.
#
#   bidle   lus       wachten in de vechthouding, zwaar ademen, voeten plat. Clip 897926c2-5cfb-4635-83e5-46c5fdb7bc93,
#                     frames 96..134.
#   vloop   lus       naar voren lopen in de vechthouding. Clip e4489aaf-e8c1-4e70-b6f0-e732d00f2e53, frames 83..129.
#   vterug  lus       achteruit in de vechthouding: vloop achterstevoren (ook het weglopen na de kooibreuk).
#   vecht   eenmalig  van de fluitpose naar de vechthouding. Clip 4876f508-62e6-4064-ac33-e93e5bde1bec, frames 6..66.
#   vfluit  eenmalig  vanuit de vechthouding naar de fluitpose: vecht achterstevoren.
#   fluit   eenmalig  de fluitbeweging: inademen, hard blazen (het geluid doet het fluiten), terug in de pose.
#                     Clip 2f7b7b73-0a4b-4024-9544-7af8a6b5d7c3, frames 0..84; het blaasmoment staat als fluit_frame
#                     in sprites.json.
#   dood_bang eenmalig  de dood zonder kooi: dood frames 15..23, de kooi eruit geknipt.
#
# Maat: het hoofd in de wacht-lus wordt gemeten tegen zijn hoofd in slepen en slaan (tools/kooiman_maat.py), zo
# komt hij even groot als met kooi. De clips van 960 x 960 (overgang, fluiten) zijn anders gekadreerd dan die van
# 928 x 928 (wachten, lopen): die worden op de vechthouding aan elkaar gelegd (schaal en verschuiving op de grootste
# overlap). Kleur: keyen, de schaduw van Grok onder de voeten weg, en het bandietpalet (jas marineblauw, broek kaki).
# Alle sets op een canvas: 680 x 500, grondlijn 482, anker-x 440. Na het bouwen: python3 tools/kooiman_maat.py moet
# voor elke set rond 1,00 geven.
#
# Gebruik: python3 tools/kooiman_bang.py   (daarna gen-klein.py en gen-offline-manifest.py)
import os, sys, json, glob, subprocess, tempfile, shutil
import numpy as np
from PIL import Image
from scipy import ndimage
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import naar_hsv, hertint
import kooiman_maat

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(HIER, 'enemies/kooiman')
BRON = os.path.join(ROOT, 'bron/gebogen')
CANVAS = (680, 500)
GROND = 482
ANKER = 440
CLIPS = {   # clipnaam: bestand, en of de kleuren gelijkgetrokken moeten worden
    'idle':  ('kooiman_vechthouding_idle_897926c2-5cfb-4635-83e5-46c5fdb7bc93.mp4', False),
    'loop':  ('kooiman_vechthouding_loop_e4489aaf-e8c1-4e70-b6f0-e732d00f2e53.mp4', False),
    'over':  ('kooiman_fluit_naar_vechthouding_4876f508-62e6-4064-ac33-e93e5bde1bec.mp4', False),
    'actie': ('kooiman_fluitactie_2f7b7b73-0a4b-4024-9544-7af8a6b5d7c3.mp4', False),
}
SETS = {    # set: clip, bronframes (0-based, 24 fps), lus
    'bidle': ('idle',  list(range(96, 135)), True),
    'vloop': ('loop',  list(range(83, 130)), True),
    'vecht': ('over',  list(range(6, 67)), False),
    'fluit': ('actie', list(range(0, 85)), False),
}
FLUIT_BLAAS = 49        # bronframe in de fluitclip waar hij hard gaat blazen: daar klinkt het fluitje
REF = ('idle', 96)      # de vechthouding waar alles op wordt gelegd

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



def m_(im): return np.array(im)[..., 3] > 128


def main():
    pj = os.path.join(ROOT, 'sprites.json')
    meta = json.load(open(pj))
    for c, (mp4, _) in CLIPS.items():
        d = tempfile.mkdtemp(); MAP[c] = d
        subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(BRON, mp4), os.path.join(d, '%03d.png')], check=True)

    # 1. de maat: zijn hoofd in de wacht-lus tegen zijn hoofd met kooi
    def bgra(c, i):
        F, a = lees(c, i)
        return np.dstack([F[..., ::-1], a * 255]).astype(np.uint8)
    rel, n = kooiman_maat.meet([bgra('idle', i) for i in (96, 104, 112, 120, 128)])
    S = 1.0 / rel
    print('schaal wacht en lopen', round(S, 4), '(hoofd', round(rel, 3), 'n', n, ')')

    # 2. de vechthouding (REF) op het canvas: voeten op de grond, midden op het anker. Daarna de overgangsclips op de
    # vechthouding gelegd. Het hoofd wordt na het plaatsen nagemeten (het palet en het verkleinen schuiven de meting een
    # paar procent) en de maat een keer bijgesteld, tot wachten en het eind van de overgang allebei op 1,00 staan.
    def registreer(c, i, ref, schalen):
        """schaal en verschuiving waarmee frame i van clip c het best over de vechthouding valt (grootste overlap)"""
        F, a = lees(c, i); fx, fy = voeten(a); best = (-1, None)
        for s in schalen:
            for dx in range(-40, 41, 2):
                t = (s, ANKER - fx * s + dx, GROND - fy * s)
                m = m_(plaats(F, a, *t)); iou = (m & ref).sum() / max(1, (m | ref).sum())
                if iou > best[0]: best = (iou, t)
        return best

    def bouw(T):
        beelden = {}
        for set_, (c, idx, loop) in SETS.items():
            s, dx, dy = T[c]
            drift = 0.0
            if set_ == 'vloop':             # de lus op zijn plek houden: de drift van de voeten eruit (lineair)
                drift = (voeten(lees(c, idx[-1])[1])[0] - voeten(lees(c, idx[0])[1])[0]) / (len(idx) - 1)
            beelden[set_] = [(plaats(*lees(c, i), s, dx - drift * k * s, dy), i) for k, i in enumerate(idx)]
        return beelden

    def kop(lijst):
        return kooiman_maat.meet([cv2.cvtColor(np.array(palet(im)), cv2.COLOR_RGBA2BGRA) for im, _ in lijst])[0]

    F, a = lees(*REF); vx, vy = voeten(a)
    f_over = 1.0
    for ronde in range(3):
        T = {'idle': (S, ANKER - vx * S, GROND - vy * S)}
        T['loop'] = T['idle']               # zelfde startbeeld en kadrering als de wacht-lus (frame 0 van beide is gelijk)
        ref = m_(plaats(F, a, *T['idle']))
        if ronde == 0:
            iou, t = registreer('over', 66, ref, [S * f for f in np.arange(0.94, 1.065, 0.01)])
            f_over = t[0] / S
        iou, T['over'] = registreer('over', 66, ref, [S * f_over])
        T['actie'] = T['over']              # zelfde kadrering als de overgang (frame 0 van beide is pixel voor pixel gelijk)
        beelden = bouw(T)
        k_wacht = kop(beelden['bidle'][::5]); k_over = kop(beelden['vecht'][-11:])
        print(f'ronde {ronde}: schaal {S:.4f}, overgang x{f_over:.3f}, overlap {iou:.3f}, hoofd wachten {k_wacht:.3f}, '
              f'eind overgang {k_over:.3f}')
        if abs(k_wacht - 1) <= 0.01 and abs(k_over - 1) <= 0.01:
            break
        S /= k_wacht
        f_over *= k_wacht / k_over

    # de looplus draaien zodat hij begint op het frame dat het meest op de vechthouding lijkt: dan sluiten wachten en
    # lopen (en achteruit lopen, dat er achterstevoren van is) op elkaar aan
    w0 = m_(beelden['bidle'][0][0])
    ious = [(w0 & m_(im)).sum() / max(1, (w0 | m_(im)).sum()) for im, _ in beelden['vloop']]
    k0 = int(np.argmax(ious))
    beelden['vloop'] = beelden['vloop'][k0:] + beelden['vloop'][:k0]
    print('looplus begint op bronframe', beelden['vloop'][0][1], 'overlap met wachten', round(ious[k0], 3))

    # 3. root motion van lopen: gemeten aan de voet die op de grond staat, dan glijden de voeten niet
    def staand(set_):
        sn = []
        for kant in (0, 1):
            r = []
            for im, _ in beelden[set_]:
                a = m_(im); ys, xs = np.nonzero(a)
                sel = ys > ys.max() - 16
                r.append(xs[sel].min() if kant == 0 else xs[sel].max())
            d = np.abs(np.diff(np.array(r, float)))
            d = d[(d > 0.5) & (d < 20)]
            if len(d): sn.append(float(np.median(d)))
        return max(sn) if sn else 4.0
    stap = round(staand('vloop'), 2)
    print('vloop root motion', stap, 'px per frame')

    for oud in ('wijs', 'bang'):
        meta['sets'].pop(oud, None); shutil.rmtree(os.path.join(ROOT, oud), ignore_errors=True)
    schrijf(meta, 'bidle', beelden['bidle'], True, None, {'note': 'wachten in de vechthouding'})
    schrijf(meta, 'vloop', beelden['vloop'], True, None, {'root_motion_px_per_frame': stap,
            'note': 'naar voren in de vechthouding'})
    schrijf(meta, 'vterug', beelden['vloop'][::-1], True, None, {'root_motion_px_per_frame': stap,
            'note': 'vloop achterstevoren: achteruit in de vechthouding (ook het weglopen na de kooibreuk)'})
    schrijf(meta, 'vecht', beelden['vecht'], False, None, {'note': 'van de fluitpose naar de vechthouding'})
    schrijf(meta, 'vfluit', beelden['vecht'][::-1], False, None,
            {'note': 'vecht achterstevoren: vanuit de vechthouding naar de fluitpose'})
    fi = SETS['fluit'][1].index(FLUIT_BLAAS)
    schrijf(meta, 'fluit', beelden['fluit'], False, None,
            {'fluit_frame': fi, 'note': 'inademen, hard blazen (op fluit_frame klinkt het fluitje en komt de bandiet), terug'})
    # de dood zonder kooi: bron/dood 15..23, alleen het deel met zijn hoofd (de kooi ligt los rechts van hem)
    dood = []
    for i in range(15, 24):
        A = np.array(Image.open(os.path.join(ROOT, f'dood/dood_{i:02d}.png')).convert('RGBA'))
        al = A[..., 3] > 40
        lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=3))
        grootte = ndimage.sum(al, lab, range(1, n + 1))
        delen = [j + 1 for j in range(n) if grootte[j] > 400]
        man = min(delen, key=lambda j: np.nonzero(lab == j)[1].mean())
        A[..., 3] = np.where(lab == man, A[..., 3], 0)
        dood.append((Image.fromarray(A, 'RGBA'), i))
    tk = [8, 1, 2, 1, 1, 1, 1, 2, 1]
    schrijf(meta, 'dood_bang', dood, False, {k: t for k, t in enumerate(tk)},
            {'note': 'de dood zonder kooi (dood 15..23, kooi weggeknipt), op het sleep-canvas'}, geo=False, kleur=False)
    json.dump(meta, open(pj, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
