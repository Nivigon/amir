#!/usr/bin/env python3
"""De kleuren van de Mfezi als elite: kleurt de amberkleurige vellen om naar de keuze van Tom (1-1-2027, artifact "Kleuren voor Mfezi").

  python3 tools/mfezi_kleur.py <map met de amberkleurige vellen> <uitmap> [vel ...] [--plaat check.png] [--goud A|B|C|geen]

--goud: hoeveel aan haar verguld is. A: buik en stekels, B: ook een rand om elke donkere vlek, C: alle lichte schubben, geen: alleen tabak. Zonder --goud
geldt GOUD_STAND. Een andere kiezen is dus een keer dit script draaien over alle vellen.
De amberkleurige vellen staan in de projectmap (snake-oil/elite/kleur/amber) en in git voor deze wijziging. Het rekent net als het artifact: elk
beeldpunt houdt zijn eigen licht, alleen de kleur wisselt. Lijf en banden elk met een verloop; het oog (gevonden met het oog uit `sta` als
sjabloon) krijgt zijn eigen kleur, de tanden, de bek en de kruik blijven zoals ze zijn. Het gif staat in gif.webp.
"""
import sys, os, json, numpy as np, cv2
from PIL import Image
LIJF = [(.33, '#24190f'), (.57, '#49321e'), (.79, '#6b4a2c'), (.95, '#a99378')]
BAND = [(.27, '#100b08'), (.57, '#221810'), (.83, '#372a20'), (1, '#6a5e52')]
GIF = [(.28, '#655c12'), (.55, '#bbac21'), (.78, '#f0dc2a'), (.97, '#f6e670')]
OOG = '#d4b411'
GOUD = [(.25, '#33200a'), (.5, '#87580f'), (.72, '#c98f22'), (.87, '#f2c452'), (1, '#fff0b4')]
GOUD_STAND = 'B'                                    # voorlopig, Tom kiest nog (1-1-2027)
# ogen die het sjabloon niet vindt (een andere kop of van voren), met de hand aangewezen in de cel: beeld -> (x, y, halve breedte, halve hoogte)
HAND = {'kruik': {6: (107, 28, 6, 5), 7: (110, 28, 6, 5), 8: (111, 28, 6, 5), 9: (111, 26, 6, 5), 10: (110, 23, 6, 5), 11: (110, 22, 6, 5), 12: (100, 26, 6, 5), 13: (92, 26, 6, 5), 14: (81, 26, 6, 5),
  15: (74, 27, 6, 5), 16: (76, 29, 6, 5), 17: (107, 37, 6, 5), 18: (139, 45, 7, 5), 19: (148, 50, 7, 5), 20: (149, 48, 7, 5), 21: (150, 47, 7, 5), 22: (151, 47, 7, 5), 23: (151, 47, 7, 5), 24: (151, 47, 7, 5),
  25: (192, 94, 7, 5), 26: (232, 137, 7, 5), 27: (278, 180, 7, 5), 28: (320, 202, 7, 5), 29: (374, 194, 7, 5), 30: (419, 177, 7, 6), 31: (449, 153, 7, 6)}, 'zwiep': {5: (309, 107, 4, 6), 6: (310, 103, 4, 6), 7: (275, 112, 4, 6)}}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
LICHT = np.array([255, 247, 226.])
def trap(P, k=1):
    p = [(a * k, rgb(c) if isinstance(c, str) else c) for a, c in P]
    if p[0][0] > 0: p.insert(0, (0, p[0][1] * .2))
    v = np.arange(256) / 255; return np.stack([np.interp(v, [a for a, _ in p], [c[i] for _, c in p]) for i in range(3)], 1)
def van(c): c = rgb(c); return [(.33, c * .34), (.57, c * .68), (.79, c), (.95, c + (LICHT - c) * .42)]
def hsv(p):
    M, m = p.max(-1), p.min(-1); d = M - m; r, g, b = p[..., 0], p[..., 1], p[..., 2]
    with np.errstate(all='ignore'): h = np.where(M == r, ((g - b) / d) % 6, np.where(M == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return np.nan_to_num(h), np.where(M > 0, d / np.maximum(M, 1e-3), 0), M
kl = lambda v: np.clip(v, 0, 1)
def plat(f): a = f[..., 3:] / 255.; return (f[..., :3] * a + 120 * (1 - a)).astype(np.float32)
R, E0 = 17, (307, 33)
def sjablonen(sta, a):
    k = a['kad'][0]; f0 = plat(sta[k[1]:k[1] + k[3], k[0]:k[0] + k[2]]); uit = []
    for h in range(-60, 61, 10):
        for s in (.88, 1, 1.12):
            M = cv2.getRotationMatrix2D(E0, h, s); M[0, 2] += R - E0[0]; M[1, 2] += R - E0[1]; t = cv2.warpAffine(f0, M, (2 * R + 1, 2 * R + 1))
            uit += [(h, s, 1, t), (h, s, -1, t[:, ::-1].copy())]
    return uit
def delen(f, T):
    """gewicht van het oog en de tanden in een beeld, en hoe zeker dat is"""
    nul = np.zeros(f.shape[:2]); P = plat(f)
    if min(P.shape[:2]) < 2 * R + 2: return nul, nul, 0
    best = (-9,)
    for h, s, q, t in T:
        _, m, _, p = cv2.minMaxLoc(cv2.matchTemplate(P, t, cv2.TM_CCOEFF_NORMED))
        if m > best[0]: best = (m, h, s, q, p[0] + R, p[1] + R)
    m, h, s, q, ex, ey = best
    if m < .6: return nul, nul, m
    yy, xx = np.mgrid[:f.shape[0], :f.shape[1]]; c, n = np.cos(np.radians(h)), np.sin(np.radians(h)); dx, dy = (xx - ex) * q, yy - ey
    u, v = (dx * c - dy * n) / s, (dx * n + dy * c) / s; p = f[..., :3] / 255.; _, S, M = hsv(p); al = f[..., 3] / 255.
    o = kl((1.18 - (u / 6.2) ** 2 - ((v + .3) / 6.6) ** 2) / .3) * kl((M - .34) / .2) * (al > .5)
    z = ((u > 4) & (u < 34) & (v > 13) & (v < 40)) | ((u > -10) & (u < 4) & (v > 32) & (v < 46))
    return o, z * kl((.52 - S) / .14) * kl((M - .3) / .16) * (al > .2) * (p[..., 0] - p[..., 1] < .16), m
zacht = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
def verguld(M, al, w, stand):
    """waar in een beeld goud ligt (0 tot 1), en hoe licht het daar is"""
    if stand == 'C': return kl((M - .58) / .2) * (al > .24), np.clip(M * .86, 0, 1)
    e = kl((M - .44) / .16); rond = np.maximum(zacht(al * w, 2.6), .02)
    buik = kl((zacht(M * e * al * w, 2.6) / rond - .70) / .10) * kl((M - .40) / .15)            # grote lichte vlakken: de buikplaten
    vlak = np.maximum(buik, kl((.985 - zacht(al, 4.)) / .10) * (al > .5) * kl((M - .50) / .15)) * (al > .24)   # en de stekels langs haar omtrek
    if stand == 'A': return vlak, np.clip(M * .86 + .02, 0, 1)
    dicht = zacht(e * al * w, 2.2) / np.maximum(zacht(al * w, 2.2), .02)                        # 1 in het lijf, 0 in een vlek: halverwege ligt de rand
    return np.maximum(vlak, np.exp(-((dicht - .5) / .15) ** 2) * zacht(al, 2.) ** 2 * .95 * (al > .24)), np.where(vlak > .5, M * .86 + .02, M * .55 + .40).clip(0, 1)
def main():
    a = [x for x in sys.argv[1:]]; plaat = None
    if '--plaat' in a: i = a.index('--plaat'); plaat = a[i + 1]; del a[i:i + 2]
    stand = GOUD_STAND
    if '--goud' in a: i = a.index('--goud'); stand = a[i + 1]; del a[i:i + 2]
    bron, uit = a[:2]; d = json.load(open(os.path.join(bron, 'mfezi.json'))); V = lambda n: np.asarray(Image.open(os.path.join(bron, n + '.webp')).convert('RGBA')).astype(float)
    namen = a[2:] or [*d['anims'], 'gif']; namen = [n for n in namen if n != 'pot']; T = sjablonen(V('sta'), d['anims']['sta']); tL, tB, tG, tO = trap(LIJF), trap(BAND, .6), trap(GIF), trap(van(OOG)); vel = []
    for n in namen:
        im = V(n); p = im[..., :3] / 255.; H, S, M = hsv(p)
        if n == 'gif':
            w = np.ones(M.shape); x = np.arange(im.shape[1]); w[:, x >= 1732] = 0; r = (x >= 1523) & (x < 1732)
            q = np.maximum(kl((M - .8) / .12), kl((H - 11) / 4) * kl((75 - H) / 10) * kl((S - .35) / .2) * kl((M - .3) / .25)); w[:, r] = q[:, r]
            L = kl((p @ np.array([.3, .59, .11])) * 1.18 + .08); k = tG[(L * 255).astype(int)]; im[..., :3] = im[..., :3] * (1 - w[..., None]) + k * w[..., None]
        else:
            A = d['anims'][n]; w = kl((H - 6) / 3) * kl((75 - H) / 10) * kl((S - .12) / .12); e = kl((M - .44) / .16)[..., None]; L = (M * 255).astype(int); oud = im.copy(); O = np.zeros(M.shape); laag = []
            for i in range(A['n']):
                X, Y = i % A['kol'] * A['cw'], i // A['kol'] * A['ch']; k = A['kad'][i]; vak = np.s_[Y + k[1]:Y + k[1] + k[3], X + k[0]:X + k[0] + k[2]]
                o, t, m = delen(oud[vak], T); O[vak] = np.maximum(O[vak], o); w[vak] *= 1 - np.maximum(o, t); laag.append(round(float(m), 2))
                if i in HAND.get(n, {}):                           # het heldere vlek bij het aangewezen punt, los van de schubben eromheen
                    hx, hy, rx, ry = HAND[n][i]; c = np.s_[Y + hy - 9:Y + hy + 10, X + hx - 9:X + hx + 10]; q = oud[c]; hh, ss, mm = hsv(q[..., :3] / 255.); yy, xx = np.mgrid[-9:10, -9:10]
                    o2 = kl((1.15 - (xx / rx) ** 2 - (yy / ry) ** 2) / .3) * kl((mm - .5) / .15) * (hh > 30); nn, lab = cv2.connectedComponents((o2 > .3).astype(np.uint8)); af = np.where(o2 > .3, np.hypot(xx, yy), 99); g = lab == lab[np.unravel_index(af.argmin(), af.shape)]
                    o2 = o2 * cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)); O[c] = np.maximum(O[c], o2); w[c] *= 1 - o2
                if n == 'kruik':                                   # de kruik zelf: wat gelijk is aan het laatste beeld, daar staat hij leeg
                    j = A['n'] - 1; c = np.s_[Y:Y + A['ch'], X:X + 132]; l = np.s_[j // A['kol'] * A['ch']:j // A['kol'] * A['ch'] + A['ch'], j % A['kol'] * A['cw']:j % A['kol'] * A['cw'] + 132]
                    v = np.abs(oud[c] - oud[l]).max(-1); dek = oud[l][..., 3] > 20; kl5 = np.ones((5, 5), np.uint8); diep = (np.arange(A['ch']) > A['ch'] * .45)[:, None]   # onder de rand is alles kruik, erboven alleen wat precies gelijk is
                    los = cv2.morphologyEx(((v < 34) & dek).astype(np.uint8), cv2.MORPH_CLOSE, kl5); hq, _, mq = hsv(oud[c][..., :3] / 255.)
                    strak = cv2.medianBlur((((v < 16) | (v < 60) & (hq < 33) & (mq > .4)) & dek).astype(np.uint8), 5); zelf = np.where(diep, los, strak)
                    sq = hsv(oud[c][..., :3] / 255.)[1]; geel = cv2.medianBlur(((hq > 32) & (sq > .74) & (mq > .3)).astype(np.uint8), 3); w[c] *= 1 - zelf * (1 - geel)
            k = tL[L] * e + tB[L] * (1 - e)
            if stand in ('A', 'B', 'C'):
                for i in range(A['n']):                            # per cel, anders loopt het ene beeld in het andere
                    c = np.s_[i // A['kol'] * A['ch']:(i // A['kol'] + 1) * A['ch'], i % A['kol'] * A['cw']:(i % A['kol'] + 1) * A['cw']]
                    g, lg = verguld(M[c], oud[c][..., 3] / 255., w[c], stand); g = g[..., None]; k[c] = k[c] * (1 - g) + trap(GOUD)[(lg * 255).astype(int)] * g
            w = w[..., None]; im[..., :3] = oud[..., :3] * (1 - w) + k * w; O = O[..., None]; im[..., :3] = im[..., :3] * (1 - O) + tO[L] * O
            print(n, 'oog niet zeker:', [(i, m) for i, m in enumerate(laag) if m < .75])
            for i in range(0, A['n'], max(1, A['n'] // 8)): X, Y = i % A['kol'] * A['cw'], i // A['kol'] * A['ch']; c = im[Y:Y + A['ch'], X:X + A['cw']]; vel.append(cv2.copyMakeBorder(plat(c).astype(np.uint8), 0, 0, 0, max(0, 480 - A['cw']), cv2.BORDER_CONSTANT, value=(120, 120, 120))[:250, :480])
        im[im[..., 3] == 0] = 0; Image.fromarray(np.clip(im + .5, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(uit, n + '.webp'), quality=92, method=4, alpha_quality=100)
    if plaat and vel:
        K = 5; B = np.full((-(-len(vel) // K) * 250, K * 480, 3), 120, np.uint8)
        for i, c in enumerate(vel): B[i // K * 250:i // K * 250 + c.shape[0], i % K * 480:i % K * 480 + c.shape[1]] = c
        Image.fromarray(B).save(plaat)
main()
