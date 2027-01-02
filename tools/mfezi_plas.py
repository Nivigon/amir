#!/usr/bin/env python3
"""De gifplassen van de Mfezi: drie vormen, elk een lus van 16 beelden (plas1.webp, plas2.webp, plas3.webp).

  python3 tools/mfezi_plas.py [uitmap] [vorm ...]

Alles wordt hier getekend, in de kleuren van haar gif (GIF in mfezi_kleur.py). Een vorm is een paar ellipsen die in elkaar vloeien (VORM): een brede plas,
een lange veeg en twee plassen die elkaar raken. De straat hoort bij het geschilderde decor, dus geen dikke inktlijn: een zachte natte schroeirand, een dunne
bruine rand en een ondiepe zoom waar de stenen doorheen schemeren. De vloed draait langzaam, de bellen zwellen en knappen. In het spel is een plas maar
~170 beeldpunten breed, dus weinig en grote vormen. Raster: 4 kolommen van 400 x 150, het midden op (200, 92).
"""
import sys, os, numpy as np, cv2
from PIL import Image
N, B, H, S = 16, 400, 150, 2
CX, CY, RX, RY = 200, 92, 160, 41
c = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
DONKER, LAAG, MID, GIF, GLANS = map(c, ('#4f4508', '#857714', '#bbac21', '#e8d327', '#fbf2a0'))
RAND, STEEN = c('#33260f'), c('#3a2c1a')
yy, xx = np.mgrid[:H * S, :B * S].astype(np.float32) / S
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
# een vorm: ellipsen (x, y, halve breedte, halve hoogte) die samenvloeien, en losse spetters (x, y, straal)
VORM = {
 1: dict(el=[(178, 90, 118, 34), (262, 97, 84, 27), (120, 101, 74, 22), (226, 74, 72, 20)], spat=[(28, 108, 6), (44, 122, 3.5), (376, 92, 5), (362, 110, 7), (340, 66, 3.5), (150, 138, 4.5)], rust=3),
 2: dict(el=[(120, 92, 82, 27), (206, 88, 78, 20), (286, 94, 62, 16), (348, 90, 26, 9), (72, 98, 46, 17)], spat=[(384, 96, 5), (396, 86, 2.5), (20, 88, 4.5), (250, 120, 5.5), (176, 62, 4), (310, 68, 3)], rust=8),
 3: dict(el=[(116, 84, 82, 27), (262, 101, 96, 30), (186, 94, 40, 13), (322, 86, 46, 17)], spat=[(196, 66, 5.5), (212, 56, 3), (26, 96, 5), (380, 112, 5), (150, 126, 6.5), (134, 136, 3.5)], rust=5) }
K = 2.7
def veld(el):                                             # 1 op de rand, 0 in het midden; ellipsen vloeien in elkaar
    F = sum(np.exp(-K * (((xx - x) / a) ** 2 + ((yy - y) / b) ** 2)) for x, y, a, b in el); return np.sqrt(np.maximum(0, -np.log(np.maximum(F, 1e-30)) / K))
def zet(v):
    global rr, ny, BEL, SPAT
    V = VORM[v]; rr = veld(V['el']); n1, n2 = ruis(.10, v * 7, 0), ruis(.26, v * 7 + 1, 0); rr = rr + .085 * n1 + .03 * n2      # een grillige rand, niet rond
    g = np.gradient(rr); ny = g[0] / (np.hypot(*g) + 1e-6); SPAT = V['spat']; r = np.random.RandomState(V['rust']); BEL = []; iy, ix = np.where(rr < .62)
    for q, R in enumerate((21, 17, 13, 10, 9, 8, 7, 7, 6)):                                                     # bellen waar het diep is, niet over elkaar
        for _ in range(400):
            n = r.randint(len(iy)); x, y = ix[n] / S, iy[n] / S
            if all(np.hypot(x - c[0], (y - c[1]) * 2.2) > (R + c[2]) * 1.15 for c in BEL): BEL.append((x, y + 2, R * r.uniform(.85, 1.1), (q * .382 + r.uniform(0, .1)) % 1, r.uniform(.42, .7))); break
def beeld(i):
    f = i / N; fa = 2 * np.pi * f; A = np.zeros((H * S, B * S, 3)); al = np.zeros((H * S, B * S, 1)); aa = .012
    for x, y, r in SPAT:
        g = np.hypot(xx - x, (yy - y) / .45); over(A, al, STEEN, st(g, r + 5, r) * .5); over(A, al, RAND, st(g, r + 1.3, r + .2)); over(A, al, MID, st(g, r, r - 1)); over(A, al, GIF, st(np.hypot(xx - x + r * .15, (yy - y) / .45 + r * .25), r * .75, r * .5))
    hob = ruis(.3, 11, 0); over(A, al, STEEN, st(rr + .05 * hob, 1.42, 1.02) ** 1.6 * .72)                       # de straat eromheen is nat en geschroeid
    rand = 1 + .010 * np.sin(xx * .045 + fa) + .008 * np.sin(xx * .08 - fa)
    over(A, al, RAND, st(rr, rand + .045, rand + .005)); bin = st(rr, rand, rand - .03)
    vl = (ruis(.045, 21, fa) + .6 * ruis(.085, 22, fa)) * .5 + (yy - CY) / RY * .34 + .12                       # de trage draaiing, in drie tinten
    k = np.broadcast_to(LAAG, A.shape) * 1.
    for (a, b), q in (((-.35, -.02), MID), ((.18, .5), GIF)): m = st(vl, a, b)[..., None]; k = k * (1 - m) + q * m
    diep = st(rr, .70, .98) * st(-ny, -.1, .6); k = k * (1 - .66 * diep[..., None]) + DONKER * .66 * diep[..., None]     # de wand achterin, in de schaduw
    zoom = st(rr, .74, 1.0) * st(ny, -.2, .5); k = k * (1 - .35 * zoom[..., None]) + LAAG * .35 * zoom[..., None]
    over(A, al, k, bin * (1 - .30 * zoom))                                                                      # vooraan ondiep: de stenen schemeren erdoor
    ad = np.abs(vl - .72); over(A, al, GLANS, bin * st(ad, .10, .05) * st(rr, .86, .7) * .75)                  # lichte aders
    lip = st(np.abs(rr - .90), .035, .012) * st(ny, .35, .75) * st(np.sin(xx * .055 + 1 + .5 * np.sin(fa)), .1, .6); over(A, al, GLANS, lip * .9)   # natte rand vooraan
    lucht = st(np.abs(rr - .55 - .1 * np.sin(xx * .03)), .07, .02) * st(-ny, .3, .8) * st(np.sin(xx * .04 + 2 - .4 * np.sin(fa)), .25, .7); over(A, al, GLANS, lucht * .45)   # de lucht die erin spiegelt
    for x, y, r0, b0, d in sorted(BEL, key=lambda q: q[1]):
        u = ((f - b0) % 1) / d
        if u >= 1.25: continue
        if u < 1:
            r = r0 * (min(1, u / .72) ** .6) * (1 + .05 * np.sin(u * 20)) * (1.07 if u > .93 else 1); Y = y + r * .18; dx, dy = xx - x, yy - Y; bol = np.where(dy < 0, np.hypot(dx, dy / .98), np.hypot(dx, dy / .36))
            over(A, al, RAND, st(bol, r + 1.7, r + .6)); over(A, al, LAAG, st(bol, r, r - 1.2)); b2 = np.hypot(dx + r * .14, np.where(dy < 0, dy + r * .12, dy / .4 + r * .1)); over(A, al, GIF, st(b2, r * .86, r * .66) * st(bol, r - .4, r - 1.6))
            over(A, al, GLANS, st(np.hypot((dx + r * .36) / 1.3, dy + r * .55), r * .25, r * .14)); over(A, al, MID + 20, st(np.abs(bol - r * .8), r * .12, r * .03) * st(dx / r + dy / r, .15, .5) * .8)
        else:
            q = (u - 1) / .25; R = r0 * (1 + .9 * q); e = np.hypot(xx - x, (yy - y) / .36); over(A, al, GLANS, st(np.abs(e - R), 2.6, 1) * (1 - q) * bin); over(A, al, DONKER, st(e, r0 * .8 * (1 - q), r0 * .8 * (1 - q) - 2) * .7)
            for j in range(4):
                h = (-2.7, -2.05, -1.3, -.55)[j]; X = x + np.cos(h) * r0 * (1.3, 1.9, 1.5, 1.2)[j] * (q + .2); Y = y - r0 * .5 + np.sin(h) * r0 * (1.3, 1.9, 1.5, 1.2)[j] * (q + .2) + 16 * q * q; g = np.hypot(xx - X, yy - Y); w = (3.4, 2.4, 3.8, 2.6)[j] * (1 - .5 * q); over(A, al, RAND, st(g, w + 1.2, w + .4)); over(A, al, GIF, st(g, w, w - .8))
    im = np.concatenate([A, al * 255], -1); im[..., :3] *= al; im = cv2.resize(im, (B, H), interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:] / 255, 1e-4); return np.clip(im + .5, 0, 255).astype(np.uint8)
uit = sys.argv[1] if len(sys.argv) > 1 else 'enemies/mfezi_elite'
for v in [int(q) for q in sys.argv[2:]] or VORM:
    zet(v); V = np.zeros((4 * H, 4 * B, 4), np.uint8)
    for i in range(N): V[i // 4 * H:i // 4 * H + H, i % 4 * B:i % 4 * B + B] = beeld(i)
    Image.fromarray(V, 'RGBA').save(os.path.join(uit, 'plas%d.webp' % v), quality=90, method=5)
