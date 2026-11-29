"""Lange vacht (cape) uit het ontwerp onder de figuur, met natuurlijke beweging.

De ruige vachtstaart uit Grok d2fe7961 (cape_hr_bron.png) als vaste laag op hoge resolutie, aan de bovenrug gehangen.
Per frame: het ophangpunt volgt het hoofd (zelfde draaiing en verschuiving als de ontwerpkop), de vacht buigt van een
basishoek naar de zwaartekracht toe, en een veer-demper laat hem achter de beweging van het ophangpunt aan zwaaien; de
punt loopt een paar frames achter op de bovenkant (een golf door de vacht). Getekend in stroken (4x supersampling),
onder het lijf, dus het bovenstuk verdwijnt achter de rug en alleen wat uitsteekt is te zien.

python3 cape.py INMAP UITMAP
"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw
import scipy.ndimage as nd
from matplotlib.colors import rgb_to_hsv

W = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'karakters/amir/tau1/bron/')
INMAP, UITMAP = sys.argv[1], sys.argv[2]
P = dict(schaal=0.235, anker=(306, 244), hoek=42.0, zwaar=24.0, k=60.0, c=7.0, duw=0.9, lag=3.0, fps=12.0)
P.update(json.loads(os.environ.get('CAPE', '{}')))
SS = 4

# bron: de vachtstaart, top-midden en punt (as), polygoon (coordinaten in cape_hr_bron.png)
TOP, PUNT = (326.0, 216.0), (370.0, 548.0)
POLY = [(288, 216), (362, 216), (380, 250), (405, 300), (432, 360), (425, 415), (420, 465), (405, 515), (380, 552),
        (358, 552), (330, 520), (305, 465), (298, 420), (290, 400), (286, 300)]
# kop-transformaties per frame (r, dx, dy) t.o.v. sluipen_00, uit ontwerpkop.py; draaipunt C
T = {0: (0, 0, 0), 1: (0, 2, 2), 2: (0, 4, 2), 3: (-1, 5, 0), 4: (-1, 6, -1), 5: (-1, 6, -1), 6: (0, 4, 2), 7: (0, 2, 5),
     8: (-1, 1, 7), 9: (0, 2, 4), 10: (-3, 4, 0), 11: (-1, 4, 5), 12: (0, 3, 8), 13: (0, 1, 6), 14: (0, 0, 3), 15: (0, 2, 2),
     16: (0, 3, 0), 17: (0, 4, 0), 18: (-1, 5, 0), 19: (-1, 5, 0), 20: (-1, 5, 1), 21: (0, 5, 2), 22: (0, 4, 2), 23: (0, 3, 2),
     24: (0, 3, 2), 25: (0, 3, 6), 26: (0, 2, 10), 27: (-1, 1, 5)}
C = (248.0, 221.0)


def bron():
    im = np.asarray(Image.open(W + 'cape_hr_bron.png').convert('RGB')).astype(float)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, np.maximum(r, b))
    vg = np.clip((0.55 - mag) / 0.35, 0, 1)
    pm = Image.new('L', (im.shape[1], im.shape[0]), 0); ImageDraw.Draw(pm).polygon(POLY, fill=255)
    pm = np.asarray(pm).astype(float) / 255
    a = vg * pm
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (1 - vg)
    rgb = im.copy(); rgb[..., 0] -= spill; rgb[..., 2] -= spill
    L = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
    x0, y0 = int(min(p[0] for p in POLY)) - 2, int(TOP[1])
    x1, y1 = int(max(p[0] for p in POLY)) + 3, int(max(p[1] for p in POLY)) + 2
    return Image.fromarray(L).crop((x0, y0, x1, y1)), x0, y0


def anker(k):
    r, dx, dy = T[k]; th = math.radians(-r)
    x, y = P['anker'][0] - C[0], P['anker'][1] - C[1]
    return np.array([C[0] + x * math.cos(th) - y * math.sin(th) + dx, C[1] + x * math.sin(th) + y * math.cos(th) + dy])


def dynamiek(n):
    """uitwijking (graden) per frame: veer-demper op de versnelling van het ophangpunt, drie lussen ingeslingerd."""
    pos = np.array([anker(k) for k in range(n)]); dt = 1 / P['fps']
    d, v, uit = 0.0, 0.0, []
    sub = 8
    for lus in range(4):
        for k in range(n):
            a = (pos[(k + 1) % n] - 2 * pos[k] + pos[k - 1]) / dt ** 2       # versnelling van het ophangpunt (px/s2)
            for _ in range(sub):
                acc = -P['k'] * d - P['c'] * v + P['duw'] * (a[0] * 0.25 - a[1] * 0.08)   # naar links versnellen: vacht zwaait naar rechts
                v += acc * dt / sub; d += v * dt / sub
            if lus == 3: uit.append(d)
    return np.array(uit)


def teken(src, sx0, sy0, k, dyn, shape):
    H, Wd = shape[:2]
    big = Image.new('RGBA', (Wd * SS, H * SS), (0, 0, 0, 0))
    n = len(dyn); L = PUNT[1] - TOP[1]
    src_hoek = math.degrees(math.atan2(PUNT[0] - TOP[0], PUNT[1] - TOP[1]))   # hoek van de as in de bron t.o.v. verticaal
    s_sc = P['schaal'] * SS
    pos = anker(k) * SS
    stap = 3                                                                 # strookhoogte in bronpixels
    for y in range(0, src.height, stap):
        s = y / L                                                            # 0 boven, 1 punt
        lagk = s * P['lag']
        d = np.interp((k - lagk) % n, np.arange(n + 1), np.append(dyn, dyn[0]))
        hoek = P['hoek'] - P['zwaar'] * s ** 2 + d * (0.3 + 0.7 * s)
        # midden van de strook op de gebogen as: integreer de richting van 0 tot s
        ss = np.linspace(0, s, 12)
        hh = np.radians(P['hoek'] - P['zwaar'] * ss ** 2 + np.array([np.interp((k - t * P['lag']) % n, np.arange(n + 1), np.append(dyn, dyn[0])) * (0.3 + 0.7 * t) for t in ss]))
        ds = s * L / 11 if s > 0 else 0
        cx = pos[0] + s_sc * np.sum(np.sin(hh[1:])) * ds
        cy = pos[1] + s_sc * np.sum(np.cos(hh[1:])) * ds
        strook = src.crop((0, y, src.width, min(src.height, y + stap + 1)))
        if strook.getbbox() is None: continue
        ax = TOP[0] + (PUNT[0] - TOP[0]) * s - sx0                           # as-x in de strook
        w2, h2 = round(strook.width * s_sc), max(1, round(strook.height * s_sc))
        st = strook.resize((w2, h2), Image.BILINEAR)
        rot = st.rotate(hoek - src_hoek, resample=Image.BILINEAR, expand=True)
        # na expand: het draaipunt ligt niet meer op (ax*s_sc, 0); reken het om
        th = math.radians(-(hoek - src_hoek))
        # PIL draait tegen de klok in voor positieve hoek; plaats via het middelpunt van de strook
        mx, my = w2 / 2, h2 / 2
        vx, vy = mx - ax * s_sc, my - 0
        ca, sa = math.cos(math.radians(hoek - src_hoek)), math.sin(math.radians(hoek - src_hoek))
        rx, ry = vx * ca + vy * sa, -vx * sa + vy * ca                       # middelpunt t.o.v. de as na draaien (tegen de klok in)
        big.alpha_composite(rot, (int(round(cx + rx - rot.width / 2)), int(round(cy + ry - rot.height / 2))))
    sm = np.asarray(big).astype(float)
    pre = sm.copy(); pre[..., :3] *= pre[..., 3:] / 255
    pre = pre.reshape(H, SS, Wd, SS, 4).mean((1, 3))
    a = pre[..., 3:] / 255
    rgb = np.where(a > 1e-3, pre[..., :3] / np.maximum(a, 1e-3), 0)
    return np.dstack([rgb, a[..., 0] * 255])


def main():
    src, sx0, sy0 = bron()
    n = 28; dyn = dynamiek(n)
    print('uitwijking (graden):', np.round(dyn, 1).tolist())
    os.makedirs(UITMAP, exist_ok=True)
    for k in range(n):
        fr = np.asarray(Image.open(INMAP + '/sluipen_%02d.png' % k).convert('RGBA')).astype(float)
        cape = teken(src, sx0, sy0, k, dyn, fr.shape)
        a1 = fr[..., 3:] / 255; a0 = cape[..., 3:] / 255
        ao = a1 + a0 * (1 - a1)
        rgb = (fr[..., :3] * a1 + cape[..., :3] * a0 * (1 - a1)) / np.maximum(ao, 1e-6)
        Image.fromarray(np.dstack([rgb, ao * 255]).clip(0, 255).astype(np.uint8)).save(UITMAP + '/sluipen_%02d.png' % k)


if __name__ == '__main__':
    main()
