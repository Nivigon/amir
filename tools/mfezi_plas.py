#!/usr/bin/env python3
"""De gifplas van de Mfezi: een lus van 24 beelden (plas.webp) en een verdroogde, smeulende vlek.

  python3 tools/mfezi_plas.py [uitmap]

Alles wordt hier getekend, in de kleuren van haar gif (GIF in mfezi_kleur.py): een dikke donkere rand van weggevreten steen, een vloed die langzaam
draait, grote bellen die zwellen en knappen, en een natte glans vooraan. In het spel is een plas maar ~170 beeldpunten breed, dus weinig en grote vormen.
Raster: 6 kolommen van 400 x 150. Het midden van de plas ligt op (200, 92), halve breedte 178.
"""
import sys, os, numpy as np, cv2
from PIL import Image
N, B, H, S = 24, 400, 150, 2
CX, CY, RX, RY = 200, 92, 160, 41
c = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
DONKER, LAAG, MID, GIF, GLANS = map(c, ('#4f4508', '#857714', '#bbac21', '#e8d327', '#fbf2a0'))
LIJN, STEEN, STEEN2 = c('#1d150c'), c('#3b2c1b'), c('#66502f')
yy, xx = np.mgrid[:H * S, :B * S].astype(np.float32) / S
th = np.arctan2((yy - CY) / RY, (xx - CX) / RX); rr = (np.abs((xx - CX) / RX) ** 2.5 + np.abs((yy - CY) / RY) ** 2.5) ** .4   # iets hoekiger dan een ovaal, zodat de zijkanten rond blijven
rnd = np.random.RandomState(7)
def golf(t, K, seed):                                     # een grillige omtrek
    r = np.random.RandomState(seed); return sum(a * np.cos(k * t + f) for k, a, f in zip(K, r.uniform(.5, 1, len(K)), r.uniform(0, 6.28, len(K))))
def ruis(sch, seed, fase):                                # zachte ruis die in een lus terugkomt
    r = np.random.RandomState(seed); uit = np.zeros_like(xx)
    for _ in range(9):
        k = r.uniform(.5, 1.5) * sch; h = r.uniform(0, 6.28); n = r.choice([-1, 1]); uit += np.cos((xx * np.cos(h) + yy * 3.2 * np.sin(h)) * k + r.uniform(0, 6.28) + n * fase)
    return uit / 4.2
st = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1))
def over(beeld, al, kleur, m):
    m = np.clip(m, 0, 1)[..., None]; k = np.broadcast_to(kleur, beeld.shape); na = al + m * (1 - al); beeld[:] = np.where(na > 0, (k * m + beeld * al * (1 - m)) / np.maximum(na, 1e-6), 0); al[:] = na
LOB = .034 * golf(th, (3, 4, 6, 9), 12); vloei = 1 + LOB; steen = 1.07 + LOB + .016 * golf(th, (5, 9, 14), 5) + .02 * np.abs(np.cos(th * 11 + .6))
# bellen: (x, y, straal, begin, duur) in delen van de lus; ze zwellen, staan even en knappen
BEL = [(112, 96, 23, .02, .62), (228, 84, 18, .30, .60), (292, 98, 25, .55, .66), (172, 112, 19, .72, .55), (205, 76, 9, .12, .40), (262, 112, 10, .05, .42), (90, 84, 8, .48, .38), (150, 80, 10, .88, .45), (322, 88, 8, .28, .36), (226, 100, 8, .80, .34)]
SPAT = [(22, 112, 7), (36, 124, 4), (378, 108, 6), (366, 122, 4), (60, 60, 4), (338, 58, 5), (120, 143, 4.5), (288, 142, 5)]   # losse spetters eromheen
def beeld(i):
    f = i / N; fa = 2 * np.pi * f; A = np.zeros((H * S, B * S, 3)); al = np.zeros((H * S, B * S, 1)); aa = .012
    buit = steen
    for x, y, r in SPAT:
        g = np.hypot(xx - x, (yy - y) / .5); over(A, al, LIJN, st(g, r + 2.4, r + 1.3)); over(A, al, MID, st(g, r, r - 1)); over(A, al, GIF, st(np.hypot(xx - x + r * .15, (yy - y) / .5 + r * .25), r * .75, r * .5))
    over(A, al, LIJN, st(rr, buit + .045, buit + .045 - aa * 2)); hob = ruis(.16, 11, 0)
    over(A, al, STEEN * (1 + .12 * hob[..., None]), st(rr, buit, buit - aa * 2)); over(A, al, STEEN2, st(hob, .1, .5) * st(rr, buit - .01, buit - .03) * st(-np.sin(th), -.2, .5) * .8)
    rand = vloei + .010 * np.sin(3 * th + fa) + .008 * np.sin(5 * th - fa)
    over(A, al, LIJN, st(rr, rand + .03, rand + .03 - aa * 2))
    bin = st(rr, rand, rand - aa * 2)
    vl = (ruis(.045, 21, fa) + .6 * ruis(.085, 22, fa)) * .5 + (yy - CY) / RY * .34 + .12          # de trage draaiing, in drie vlakke tinten
    k = np.broadcast_to(LAAG, A.shape) * 1.; 
    for (a, b), q in (((-.35, -.12), MID), ((.2, .42), GIF)): m = st(vl, a, b)[..., None]; k = k * (1 - m) + q * m
    diep = st(rr, rand - .20, rand - .02) * st(-(yy - CY) / RY, -.15, .55); k = k * (1 - .62 * diep[..., None]) + DONKER * .62 * diep[..., None]     # de wand achterin, in de schaduw
    over(A, al, k, bin)
    ad = np.abs(vl - .72); over(A, al, GLANS, bin * st(ad, .10, .05) * st(rr, .86, .7) * .8)                                   # lichte aders
    lip = st(np.abs(rr - (rand - .075)), .03, .012) * st(np.sin(th), .25, .6) * st(np.cos(th * 2.5 + .9 + .25 * np.sin(fa)), -.1, .35); over(A, al, GLANS, lip)   # natte rand vooraan
    for x, y, r0, b0, d in sorted(BEL, key=lambda q: q[1]):
        u = ((f - b0) % 1) / d
        if u >= 1.25: continue
        if u < 1:
            r = r0 * (min(1, u / .72) ** .6) * (1 + .05 * np.sin(u * 20)) * (1.07 if u > .93 else 1); Y = y + r * .18; dx, dy = xx - x, yy - Y; bol = np.where(dy < 0, np.hypot(dx, dy / .98), np.hypot(dx, dy / .36))
            over(A, al, LIJN, st(bol, r + 2.0, r + 1.0)); over(A, al, LAAG, st(bol, r, r - 1.2)); b2 = np.hypot(dx + r * .14, np.where(dy < 0, dy + r * .12, dy / .4 + r * .1)); over(A, al, GIF, st(b2, r * .86, r * .66) * st(bol, r - .4, r - 1.6))
            over(A, al, GLANS, st(np.hypot((dx + r * .36) / 1.3, dy + r * .55), r * .25, r * .14)); over(A, al, MID + 20, st(np.abs(bol - r * .8), r * .12, r * .03) * st(dx / r + dy / r, .15, .5) * .8)
        else:
            q = (u - 1) / .25; R = r0 * (1 + .9 * q); e = np.hypot(xx - x, (yy - y) / .36); over(A, al, GLANS, st(np.abs(e - R), 2.6, 1) * (1 - q) * bin); over(A, al, DONKER, st(e, r0 * .8 * (1 - q), r0 * .8 * (1 - q) - 2) * .7)
            for j in range(4):
                h = (-2.7, -2.05, -1.3, -.55)[j]; X = x + np.cos(h) * r0 * (1.3, 1.9, 1.5, 1.2)[j] * (q + .2); Y = y - r0 * .5 + np.sin(h) * r0 * (1.3, 1.9, 1.5, 1.2)[j] * (q + .2) + 16 * q * q; g = np.hypot(xx - X, yy - Y); w = (3.4, 2.4, 3.8, 2.6)[j] * (1 - .5 * q); over(A, al, LIJN, st(g, w + 1.3, w + .5)); over(A, al, GIF, st(g, w, w - .8))
    im = np.concatenate([A, al * 255], -1); im[..., :3] *= al; im = cv2.resize(im, (B, H), interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:] / 255, 1e-4); return np.clip(im + .5, 0, 255).astype(np.uint8)
uit = sys.argv[1] if len(sys.argv) > 1 else 'enemies/mfezi_elite'; V = np.zeros((4 * H, 6 * B, 4), np.uint8)
for i in range(N): V[i // 6 * H:i // 6 * H + H, i % 6 * B:i % 6 * B + B] = beeld(i)
Image.fromarray(V, 'RGBA').save(os.path.join(uit, 'plas.webp'), quality=90, method=5)
