#!/usr/bin/env python3
"""Het hijgen van Reinier 1 na de draaizwaai (03-12-2026): de lus uit Grok klaarmaken als set `hijg` (w0 tot w35).

Bron: enemies/reinier/bron/hijg/hijg_lus/h00.webp tot h35.webp (de Grok-lus, 638x637, de bijl nog fel groen, zie
LEESMIJ.md daar). Per beeld:
- de groene bijl eruit: wat buiten zijn lijf lag wordt doorzichtig, wat in zijn lijf lag (voor de jas langs) wordt
  ingekleurd uit de rand (cv2.inpaint), en de groene zweem op de rand gaat weg;
- de echte bijl erin (enemies/reinier/gloed/bron/bijl.png, de tandenknots) op de maat van de andere frames
  (`BIJL_SCHAAL` in spritepixels), langs de lijn van de groene steel, met zijn hand om de steel (`GREEP`), onder het
  lijf, zodat de vuist en het lijf ervoor blijven;
- verkleind naar spritepixels (`SCHAAL`, gemeten op de tulband: 95 px in de lus tegen 58 tot 61 in i0 en u30);
- allemaal op een canvas (de vereniging van de silhouetten), zodat de voeten niet verspringen.

Uit: enemies/reinier/bron/w<i>.webp (daarna maakt tools/rei_opfris.py er de speelframes van: crème kleed, huid, contour)
en in enemies/reinier/reinier.json de set `hijg` en `hijgDisp`. De voeten staan midden onder die van v20 (het eind van
de volle draai), en `hijgDisp` is hoever het anker na het hijgen opschuift, zodat de klaarstand uitR (en de vechtidle)
op dezelfde plek staat.

Daarna: tools/rei_opfris.py, tools/rei_speer_anker.py, tools/rei_gloed.py, tools/gen-offline-manifest.py.
  python3 tools/rei_hijg.py             alles
  python3 tools/rei_hijg.py --blad map  ook een contactblad om na te kijken
Nodig: opencv-python-headless, numpy, pillow, scipy.
"""
import glob, json, os, sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
REI = os.path.join(ROOT, 'enemies', 'reinier')
LUS = os.path.join(REI, 'bron', 'hijg', 'hijg_lus')
BIJL = os.path.join(REI, 'gloed', 'bron', 'bijl.png')

SCHAAL = 0.62          # lus -> spritepixels
BIJL_SCHAAL = 0.30     # bijl.png -> spritepixels (gemeten met rei_gloed.pas op i0, u30, k20: 0,30)
GREEP = (330, 245)     # waar zijn hand de steel vasthoudt in bijl.png (tussen de witte wikkel en de ijzeren ring, op de as)
PAD = 420              # ruimte om het lusbeeld voor de bijl


def groen_masker(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (a[..., 3] > 40) & (g > 110) & (g - r > 60) & (g - b > 45)


def steel_lijn(m):
    """De lijn van de groene steel: (x, y) van het eind bij de hand en de hoek (radialen, 0 = naar rechts)."""
    ys, xs = np.nonzero(m)
    x0, x1 = xs.min(), xs.max()
    kol, my = [], []
    for x in range(x0, int(x0 + 0.45 * (x1 - x0)) + 1):     # alleen het dunne deel: de steel, niet de kop
        c = ys[xs == x]
        if len(c): kol.append(x); my.append(np.median(c))
    a, b = np.polyfit(kol, my, 1)
    return (float(x0), float(a * x0 + b)), float(np.arctan(a))


def bijl_vervang(a, bijl):
    a = a.copy()
    gm = groen_masker(a)
    (gx, gy), hoek = steel_lijn(gm)
    weg = cv2.dilate(gm.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    lijf = (a[..., 3] > 128) & ~weg
    binnen = ndimage.binary_fill_holes(ndimage.binary_closing(lijf, iterations=6)) & weg   # het groen voor zijn lijf langs
    rgb = np.ascontiguousarray(a[..., :3])
    rgb = cv2.inpaint(rgb, binnen.astype(np.uint8), 5, cv2.INPAINT_TELEA)
    a[..., :3] = rgb
    a[..., 3] = np.where(weg & ~binnen, 0, np.where(binnen, 255, a[..., 3]))
    rand = cv2.dilate(weg.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0       # de groene zweem op de rand
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    a[..., 1] = np.where(rand, np.minimum(g, np.maximum(r, b) + 8), g).astype(np.uint8)
    # de echte bijl: draaien om de greep, schalen naar lusmaat, de greep op het eind van de groene steel (net in de vuist)
    k = BIJL_SCHAAL / SCHAAL
    gr = (gx - 6 * np.cos(hoek), gy - 6 * np.sin(hoek))
    c, s = np.cos(hoek) * k, np.sin(hoek) * k
    M = np.float32([[c, -s, 0], [s, c, 0]])
    M[0, 2] = gr[0] + PAD - (c * GREEP[0] - s * GREEP[1])
    M[1, 2] = gr[1] + PAD - (s * GREEP[0] + c * GREEP[1])
    H, W = a.shape[0] + 2 * PAD, a.shape[1] + 2 * PAD
    onder = cv2.warpAffine(bijl, M, (W, H), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0)).astype(float) / 255
    boven = np.zeros((H, W, 4)); boven[PAD:PAD + a.shape[0], PAD:PAD + a.shape[1]] = a.astype(float) / 255
    ab = boven[..., 3:]; ao = onder[..., 3:]
    uitA = ab + ao * (1 - ab)
    uitC = (boven[..., :3] * ab + onder[..., :3] * ao * (1 - ab)) / np.maximum(uitA, 1e-6)
    return (np.dstack([uitC, uitA]) * 255).round().astype(np.uint8), lijf


def voeten(alpha):
    ys, xs = np.nonzero(alpha > 128)
    b = ys.max(); sel = ys > b - 0.05 * (b - ys.min())
    return (xs[sel].min() + xs[sel].max()) / 2, b


def main():
    bijl = np.array(Image.open(BIJL).convert('RGBA'))
    paden = sorted(glob.glob(os.path.join(LUS, 'h*.webp')))
    beelden, lijven = [], []
    for p in paden:
        b, lijf = bijl_vervang(np.array(Image.open(p).convert('RGBA')), bijl)
        im = Image.fromarray(b).resize((round(b.shape[1] * SCHAAL), round(b.shape[0] * SCHAAL)), Image.LANCZOS)
        beelden.append(np.array(im))
        lijven.append(cv2.resize(np.pad(lijf, PAD).astype(np.uint8) * 255, (im.width, im.height), interpolation=cv2.INTER_AREA))
    al = np.max([b[..., 3] for b in beelden], 0) > 8
    ys, xs = np.nonzero(al)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    vx, vy = voeten(lijven[0][y0:y1, x0:x1])                        # de voeten van het lijf zonder bijl
    m = json.load(open(os.path.join(REI, 'reinier.json')))
    v20 = m['draai360'][str(len(m['draai360']) - 1)]
    v20im = np.array(Image.open(os.path.join(REI, v20[0] + '.webp')).convert('RGBA'))[..., 3]
    hx = v20[1] + voeten(v20im)[0]                                   # midden van de voeten van v20, ankerruimte
    dx, dy = round(hx - vx), round(-vy)
    lijst = []
    for i, b in enumerate(beelden):
        n = f'w{i}'
        Image.fromarray(b[y0:y1, x0:x1]).save(os.path.join(REI, 'bron', n + '.webp'), 'WEBP', quality=92, method=4)
        lijst.append([n, dx, dy, int(x1 - x0), int(y1 - y0)])
    u = m['uitR']
    uim = np.array(Image.open(os.path.join(REI, u[0] + '.webp')).convert('RGBA'))[..., 3]
    ux = u[1] - m['uitDisp'] + voeten(uim)[0]                         # uitR zoals reiLaad hem neerzet na de correctie
    m['hijg'] = lijst
    m['hijgDisp'] = round(float(hx - ux), 1)
    with open(os.path.join(REI, 'reinier.json'), 'w') as f:
        json.dump(m, f, separators=(',', ':'))
    print(len(lijst), 'beelden, canvas', x1 - x0, 'x', y1 - y0, 'dx', dx, 'dy', dy, 'hijgDisp', m['hijgDisp'])
    if '--blad' in sys.argv:
        uit = sys.argv[sys.argv.index('--blad') + 1]; os.makedirs(uit, exist_ok=True)
        t = [Image.fromarray(beelden[i][y0:y1, x0:x1]) for i in (0, 9, 18, 27)]
        c = Image.new('RGBA', (sum(x.width for x in t), t[0].height), (196, 160, 112, 255)); x = 0
        for im in t: c.alpha_composite(im, (x, 0)); x += im.width
        c.convert('RGB').save(os.path.join(uit, 'hijg_blad.png')); print('blad in', uit)


if __name__ == '__main__':
    main()
