#!/usr/bin/env python3
"""De lapjes die de vier andere mensen op de looprand van de arena weghalen (Tom, 28-12-2026).

Op design/arena/achter4.webp staan zeven mensen op de looprand geschilderd. In het spel lopen die nu echt (ARN_VOLK), dus
de geschilderde moeten weg. De drie in het midden haalt design/arena/bres_volk.webp al weg (arena_bres_volk.py); dit script
doet de man links (volk_l.webp) en de drie vrouwen rechts (volk_r.webp). Waar zij stonden komt de steen van
achter4_leeg.webp. Het publiek op de tribune erachter blijft staan: wie half achter een hoofd stond, wordt aangevuld met
dezelfde figuur verderop in de rij (gezocht op het deel dat wel te zien is, ook gespiegeld).

Gebruik: python3 tools/arena_rand_volk.py [--blad controle.png]
Schrijft de twee lapjes en meldt hun plek voor ARN_META.volk in de HTML. Daarna gen-offline-manifest.py.
"""
import argparse
import cv2
import numpy as np
from PIL import Image

D = 'design/arena/'
VOL, LEEG = D + 'achter4.webp', D + 'achter4_leeg.webp'
VLOER, ONDER = 598, 672                         # vanaf de muurvoet gaat de hele strook mee
DREMPEL = 14
RIJ = (404, 512)                                # de onderste rij van het publiek
# per lapje: naam, x0, y0, x1, y1; de omtrek van de mensen (plaatpixels, ruim, maar vrij van wie erachter zichtbaar is);
# en de vakken [x0, y0, x1, y1] van wie er half achter staat
LAPJES = [
    ('volk_l', 700, 440, 950, [[(708, 604), (708, 580), (756, 540), (800, 536), (830, 536), (830, 604)],   # het metselwerk achter zijn zak, anders houdt dat recht op
        [(842, 452), (858, 449), (872, 456), (873, 486), (881, 498), (884, 520), (900, 575), (902, 640), (893, 660), (800, 660), (800, 560), (818, 500), (838, 484), (841, 470)]],
     [(832, 418, 874, 510)]),
    ('volk_r', 2375, 430, 2790, [
        [(2448, 458), (2462, 450), (2478, 458), (2482, 480), (2494, 494), (2503, 520), (2508, 600), (2500, 660), (2412, 660), (2412, 590), (2424, 505), (2434, 494), (2446, 484)],
        [(2570, 460), (2580, 450), (2598, 450), (2605, 462), (2605, 486), (2612, 500), (2616, 540), (2632, 660), (2555, 660), (2540, 560), (2546, 510), (2562, 490), (2572, 484), (2568, 476)],
        [(2685, 466), (2694, 448), (2716, 448), (2724, 462), (2724, 486), (2740, 500), (2745, 530), (2760, 580), (2756, 660), (2662, 660), (2660, 580), (2666, 520), (2674, 502), (2676, 482), (2692, 478)]],
     [(2436, 408, 2472, 510), (2540, 416, 2580, 510), (2598, 436, 2620, 510), (2642, 416, 2682, 510), (2708, 410, 2748, 510)]),
]


def zoek(vol, leeg, mens, vak, verboden):
    """dezelfde figuur elders in de rij: (fout, x, dy, gespiegeld), vergeleken op wat er van hem te zien is"""
    x0, y0, x1, y1 = vak
    t = vol[y0:y1, x0:x1]; w = x1 - x0
    zicht = (mens[y0:y1, x0:x1] == 0) & (np.arange(y0, y1)[:, None] > 424)
    figuur = zicht & (np.abs(t - leeg[y0:y1, x0:x1]).max(2) > DREMPEL)
    beste = None
    for flip in (False, True):
        for dy in range(-4, 5):
            for x in range(262, vol.shape[1] - 262 - w):
                if any(x < b and x + w > a for a, b in verboden):
                    continue
                q = vol[y0 + dy:y1 + dy, x:x + w]
                if flip:
                    q = q[:, ::-1]
                e = float(np.abs(q[figuur][::5] - t[figuur][::5]).mean())
                if beste is None or e < beste[0]:
                    beste = (e, x, dy, flip)
    return beste


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--blad')
    a = ap.parse_args()
    vol = np.asarray(Image.open(VOL).convert('RGB')).astype(np.float32)
    leeg = np.asarray(Image.open(LEEG).convert('RGB')).astype(np.float32)
    H, W = vol.shape[:2]
    alle = np.zeros((H, W), np.uint8)
    for _, _, _, _, om, _ in LAPJES:
        for p in om:
            cv2.fillPoly(alle, [np.array(p, np.int32)], 255)
    verboden = [(790, 910), (1330, 1650), (1784, 2218), (2410, 2762), (985, 1215), (2805, 3035)]
    blad = Image.open(VOL).convert('RGBA')
    for naam, X0, Y0, X1, om, half in LAPJES:
        nieuw = leeg.copy()
        for vak in half:
            e, x, dy, flip = zoek(vol, leeg, alle, vak, verboden)
            x0, y0, x1, y1 = vak
            q, l = vol[y0 + dy:y1 + dy, x:x + x1 - x0], leeg[y0 + dy:y1 + dy, x:x + x1 - x0]
            if flip:
                q, l = q[:, ::-1], l[:, ::-1]
            m = cv2.morphologyEx((np.abs(q - l).max(2) > DREMPEL).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
            m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.6)[..., None]
            nieuw[y0:y1, x0:x1] = nieuw[y0:y1, x0:x1] * (1 - m) + q * m
            print('  %s: van x %d, dy %d%s, verschil %.1f' % (vak, x, dy, ', gespiegeld' if flip else '', e))
        s = slice(Y0, ONDER), slice(X0, X1)
        m = np.zeros((H, W), np.uint8)
        for p in om:
            cv2.fillPoly(m, [np.array(p, np.int32)], 255)
        mens = ((np.abs(vol - leeg).max(2) > DREMPEL) & (m > 0)).astype(np.uint8) * 255
        mens = cv2.morphologyEx(mens, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
        mens = cv2.min(cv2.dilate(mens, np.ones((3, 3), np.uint8), iterations=2), cv2.dilate(m, np.ones((3, 3), np.uint8)))[s]
        alfa = cv2.GaussianBlur(mens, (0, 0), 0.8).astype(np.float32) / 255
        alfa[mens > 0] = np.maximum(alfa[mens > 0], 0.98)
        h, w = mens.shape
        y = np.arange(h)[:, None]; x = np.arange(w)[None, :]
        strook = np.clip((y - (VLOER - Y0)) / 4, 0, 1) * np.clip((h - 1 - y) / 6, 0, 1) * np.clip((x - 1) / 8, 0, 1) * np.clip((w - 2 - x) / 8, 0, 1)
        alfa = np.maximum(alfa, strook)
        im = Image.fromarray(np.dstack([nieuw[s], alfa * 255]).round().clip(0, 255).astype(np.uint8), 'RGBA')
        im.save(D + naam + '.webp', quality=92, method=6)
        blad.alpha_composite(Image.open(D + naam + '.webp').convert('RGBA'), (X0, Y0))
        print('["%s",%d,%d,%d,%d]' % (naam, X0, Y0, w, h))
    if a.blad:
        b = Image.new('RGB', (1660, 1480))
        b.paste(blad.crop((740, 390, 990, 680)).convert('RGB').resize((750, 870)), (0, 0))
        b.paste(blad.crop((2375, 390, 2790, 680)).convert('RGB').resize((1660, 1160)).crop((0, 0, 1660, 600)), (0, 880))
        b.save(a.blad)


main()
