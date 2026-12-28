#!/usr/bin/env python3
"""Joyembe (missie 2 van de Mystery Mission): de gewone bandiet met een kaki hoofddoek (notities/joyembe.md).

Leest enemies/bandiet/ en schrijft enemies/bandiet_joyembe/, met dezelfde mappen, namen en maten, dus de ankers en
raakvlakken van sprites.json gelden ook voor hem. Alleen de sets die hij gebruikt: hij hurkt, vault en sluipsterft niet.

De hoofddoek heeft dezelfde blauwe tint als zijn gewaad. Per beeld staat hier daarom waar zijn hoofd zit: ANK (nek voor,
nek achter, de knoop; met de hand gezet, uit notities/mystery-mission/ketting_sjaal_raaf.md) of KOP (die punten ten
opzichte van het midden van zijn hoofd, dat hij zelf zoekt). De vlakken tussen de lijnen die daarbinnen vallen worden kaki.

Om zijn hals hangt een ketting van slangentanden (de tand uit design/winkel/), in het beeld gebakken: onder de rand van de
hoofddoek, achter handen, mouwen en klingen langs, en hij veert na op de beweging van zijn hals. De sjaal zit niet in de beelden:
dat is stof in het spel (joySjaal). Die hangt aan de knoop, en de plek daarvan per beeld schrijft dit script naar anker.json.

  python3 tools/joyembe_maak.py                 alles
  python3 tools/joyembe_maak.py blad.png        ook een vel met alle beelden om na te kijken

Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy en opencv.
"""
import os, sys, math, glob, json
from multiprocessing import Pool
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import naar_hsv, hertint

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAN, NAAR = os.path.join(W, 'enemies/bandiet'), os.path.join(W, 'enemies/bandiet_joyembe')
SETS = ['idle', 'idle_in', 'schouder_sta', 'walk', 'run', 'slag', 'worp', 'flinch', 'look', 'dood']
KAKI = dict(tint=46, verz=.36, laag=.13, hoog=.50)

ANK = {'walk':{0: ((175.0, 270.0), (231.0, 242.0), (223.0, 201.0)), 1: ((174.5, 267.5), (230.5, 239.5), (222.5, 198.5)), 2: ((176.0, 266.0), (232.0, 238.0), (224.0, 197.0)), 3: ((176.0, 264.5), (232.0, 236.5), (224.0, 195.5)), 4: ((174.0, 266.0), (230.0, 238.0), (222.0, 197.0)), 5: ((174.0, 268.5), (230.0, 240.5), (222.0, 199.5)), 6: ((172.0, 271.0), (228.0, 243.0), (220.0, 202.0)), 7: ((173.0, 272.0), (229.0, 244.0), (221.0, 203.0)), 8: ((173.5, 269.5), (229.5, 241.5), (221.5, 200.5)), 9: ((171.5, 267.5), (227.5, 239.5), (219.5, 198.5)), 10: ((171.5, 265.5), (227.5, 237.5), (219.5, 196.5)), 11: ((171.5, 265.0), (227.5, 237.0), (219.5, 196.0)), 12: ((175.5, 267.0), (231.5, 239.0), (223.5, 198.0)), 13: ((174.0, 269.0), (230.0, 241.0), (222.0, 200.0)), 14: ((175.0, 271.0), (231.0, 243.0), (223.0, 202.0)), 15: ((175.0, 269.5), (231.0, 241.5), (223.0, 200.5))},
'idle':{0:((177,270),(227,242),(222,195)),14:((177,270),(227,242),(222,195))},
'run':{0:((200,237),(230,220),(235,172)),1:((205,227),(240,210),(235,165)),2:((200,222),(252,202),(235,157)),3:((197,220),(247,200),(235,156)),4:((200,227),(247,200),(235,159)),5:((200,222),(247,205),(235,167)),6:((197,230),(250,212),(235,170)),7:((197,235),(235,212),(235,172)),8:((200,227),(230,210),(235,167)),9:((197,222),(225,200),(232,157)),10:((197,220),(225,198),(232,150)),11:((197,222),(225,200),(235,155)),12:((198,224),(226,204),(235,155)),13:((200,230),(230,212),(235,170))},
'slag':{0:((275,232),(325,220),(327,165)),1:((257,240),(320,222),(312,175)),2:((235,250),(295,245),(282,202)),3:((222,282),(287,260),(264,215)),4:((220,280),(285,265),(264,215)),5:((220,277),(292,262),(272,212)),6:((227,277),(292,255),(286,212)),7:((227,275),(292,255),(292,210)),8:((232,272),(295,255),(297,210)),12:((232,272),(295,255),(297,210)),14:((227,275),(290,257),(282,212)),16:((222,280),(280,260),(271,212)),18:((222,282),(287,262),(263,215)),20:((222,285),(287,262),(259,217)),24:((225,285),(285,265),(256,217)),26:((225,265),(287,245),(266,197)),28:((230,240),(292,227),(277,177)),30:((230,232),(297,215),(286,165)),32:((230,215),(295,205),(291,152))},
'worp':{0:((329,142),(377,120),(376,82)),10:((330,142),(381,120),(381,82)),20:((329,142),(379,122),(376,82)),28:((329,140),(380,122),(381,82)),30:((330,140),(381,122),(383,82)),33:((329,142),(385,122),(383,85)),35:((330,140),(386,127),(385,85)),37:((331,135),(387,125),(374,88)),40:((330,135),(388,122),(388,88)),50:((318,147),(371,140),(374,100)),52:((292,165),(357,142),(351,110)),53:((280,170),(332,140),(327,110)),54:((257,165),(315,142),(309,111)),55:((252,165),(287,137),(282,110)),57:((240,165),(285,140),(272,115)),60:((237,165),(282,140),(265,120)),65:((252,165),(300,140),(287,117)),70:((297,145),(347,127),(337,95)),75:((325,140),(372,122),(369,82)),80:((330,140),(380,122),(378,82))},
'dood':{0:((198,117),(250,92),(246,46)),6:((194,125),(247,97),(234,57)),8:((199,122),(252,97),(241,56)),10:((212,110),(280,100),(292,80)),11:((222,105),(290,102),(305,97)),12:((230,105),(302,105),(310,105)),16:((242,112),(312,105),(310,118)),20:((245,112),(312,105),(314,118)),28:((247,120),(315,117),(317,125)),32:((257,132),(322,130),(325,140)),36:((265,147),(335,155),(337,160)),40:((282,180),(347,199),(350,200)),42:((289,202),(354,224),(357,226)),44:((293,240),(358,261),(361,262)),46:((302,293),(360,312),(368,312)),48:((306,315),(359,345),(378,345)),50:((305,303),(358,345),(380,350)),52:((305,308),(357,351),(385,352)),56:((309,318),(359,358),(388,357)),62:((308,321),(358,361),(388,360))}}
DOOD_KOP = {0:(218,42),6:(205,65),8:(213,65),10:(268,50),11:(300,65),12:(310,70),16:(318,78),20:(322,80),28:(333,90),32:(340,107),36:(350,137),40:(362,165),42:(362,195),44:(370,232),46:(372,280),48:(374,325),50:(376,325),52:(374,330),56:(379,333),62:(383,337)}
# nek voor, nek achter, knoop (None: die zit achter zijn hoofd), ten opzichte van het midden van zijn hoofd
KOP = {
    'look': {0: ((-29, 44), (32, 40), (-32, 2)), 36: ((-30, 44), (34, 34), (-32, 2)), 40: ((-22, 42), (44, 36), (30, 0)), 42: ((-18, 40), (50, 42), (35, -6)), 47: ((-10, 46), (52, 26), (32, -8))},
    'flinch': {0: ((-8, 42), (40, 30), (30, -8)), 1: ((5, 42), (42, 10), (32, -20)), 3: ((5, 42), (42, 10), (32, -20)), 4: ((0, 44), (44, 18), (30, -16)), 5: ((-4, 58), (50, 22), (32, -16)), 6: ((-10, 60), (46, 30), (33, -9)), 7: ((-8, 50), (44, 38), (34, -10)), 8: ((-12, 54), (40, 42), (33, -7))},
    'idle_in': {0: ((-13, 68), (37, 43), (34, -4)), 9: ((-13, 68), (37, 43), (34, -4))},
    'schouder_sta': {0: ((-13, 68), (37, 43), (34, -4)), 13: ((-13, 68), (37, 43), (34, -4))},
}

BIJ = {('slag', 6): (0, -7), ('slag', 2): (-6, 0)}   # hier zat het midden van zijn hoofd er iets naast


def tussen(d, n):
    k = sorted(d)
    return np.array([[np.interp(n, k, [d[q][p][c] for q in k]) for c in (0, 1)] for p in range(3)])


def kop(blauw):
    """Het midden van zijn hoofd: de bol van het bovenste grote blauwe vlak."""
    b = cv2.morphologyEx(blauw.astype('uint8'), cv2.MORPH_OPEN, np.ones((15, 15)))
    _, lab, st, _ = cv2.connectedComponentsWithStats(b); m = lab == min((i for i in range(1, len(st)) if st[i, 4] > 700), key=lambda i: st[i, 1])
    top = np.nonzero(m.any(1))[0][0]; x = np.nonzero(m[top + 4])[0].mean()
    for _ in range(4):                                 # de rijen bij zijn voorhoofd, zonder de knoop
        r = np.nonzero(m[top + 26])[0]; r = r[np.abs(r - x) < 36]; x = (r.min() + r.max()) / 2
    return np.array([x, top + 36.])


# ---- de ketting ----
FPS = {'walk': 20, 'run': 24, 'slag': 26, 'worp': 32, 'dood': 30, 'look': 24, 'flinch': 20}   # alleen voor het naveren
RONDE = ('walk', 'run', 'idle')
KET_BIJ = {'look': ((4, 10), (-4, 10)), 'idle_in': ((0, 3), (0, 0)), 'schouder_sta': ((0, 1), (0, 0))}   # de rand van de hoofddoek ligt daar lager dan het ankerpunt
KET_WEG = {('run', n) for n in range(8, 13)} | {('flinch', n) for n in range(1, 5)}   # zijn bovenarm zit ervoor
TAND = Image.open(os.path.join(W, 'design/winkel/tand.png')).convert('RGBA').crop((0, 60, 85, 220))
TANDEN = ((.2, 12.5), (.8, 12.5), (.31, 16), (.69, 16), (.41, 20), (.59, 20), (.5, 23.5))   # plek op het koord en lengte in pixels


def sjerp_hoek(a, M):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    y, x = np.nonzero((r > 70) & (g < r * .35) & (b < r * .4) & (a[..., 3] > 200))
    return math.atan2(np.median(y) - M[1], np.median(x) - M[0]) if len(x) > 150 else None


def baan(s, punten, hoeken):
    """Per beeld de richting van hals naar sjerp, en hoe ver de ketting uitzwaait."""
    n = len(punten); idx = [i for i, h in enumerate(hoeken) if h is not None]
    ho = np.interp(range(n), idx, np.unwrap([hoeken[i] for i in idx])) if idx else np.full(n, 1.45)
    ho = np.convolve(np.pad(ho, 2, 'edge'), np.ones(5) / 5, 'valid')
    M = np.array([(p[0] + p[1]) / 2 for p in punten]); zw = np.zeros((n, 2)); x = np.zeros(2); v = np.zeros(2); dt = 1 / FPS.get(s, 12) / 4; pv = np.zeros(2)
    for ronde in range(4 if s in RONDE else 1):        # een ronde set loopt tot hij op zichzelf aansluit
        for i in range(n):
            d = M[i] - M[i - 1] if i or s in RONDE else np.zeros(2); d = np.clip(d * FPS.get(s, 12), -700, 700)
            for _ in range(4):
                acc = d - pv; pv = pv + acc * .35; v = v + (-x * 160 - v * 9) * dt - acc * .035; x = np.clip(x + v * dt, -13, 13)
            zw[i] = x
    return ho, zw


def ketting(b, s, n, P, hoek, zwaai, doek):
    """Tekent de ketting op beeld b. doek: het masker van de hoofddoek, die ligt eroverheen."""
    if (s, n) in KET_WEG: return b
    a = np.array(b).astype(int); G = 4; d1, d2 = KET_BIJ.get(s, ((0, 0), (0, 0))); p1, p2 = P[0] + d1, P[1] + d2; mid = (p1 + p2) / 2
    ax = np.array([math.cos(hoek), math.sin(hoek)]); schuin = max(0, min(1, (ax[1] - .2) / .6)); ax = ax * (1 - schuin) + np.array([0, 1]) * schuin; ax /= np.hypot(*ax)
    br = np.hypot(*(p2 - p1)); u = np.linspace(0, 1, 31); c = np.outer(1 - u, p1) + np.outer(u, p2) + np.outer(4 * u * (1 - u), ax * (br * .42 + 6) + zwaai * .6)
    o = mid - 100; L = Image.new('RGBA', (200 * G, 200 * G)); d = ImageDraw.Draw(L); sc = lambda q: ((q[0] - o[0]) * G, (q[1] - o[1]) * G)
    d.line([sc(q) for q in c], fill=(18, 11, 9, 255), width=int(3.6 * G), joint='curve'); d.line([sc(q) for q in c], fill=(112, 76, 48, 255), width=int(1.8 * G), joint='curve')
    sl = np.cumsum(np.r_[0, np.hypot(*np.diff(c, axis=0).T)]); sl /= sl[-1]; bot = Image.new('RGBA', L.size); scha = Image.new('RGBA', L.size)
    for uu, h in TANDEN:
        j = np.array([np.interp(uu, sl, c[:, 0]), np.interp(uu, sl, c[:, 1])]); r = ax + zwaai * .04 + (j - mid) / (br + 1) * .35
        H = int(h * G); q = TAND.resize((int(H * .56), H), Image.LANCZOS); can = Image.new('RGBA', (2 * H + 40, 2 * H + 40)); can.paste(q, (H + 20 - q.width // 2, H + 20 - int(.08 * H)), q)
        can = can.rotate(math.degrees(math.atan2(r[0], r[1])), resample=Image.BICUBIC, center=(H + 20, H + 20)); x, y = sc(j); x, y = round(x - H - 20), round(y - H - 20)
        sd = Image.new('RGBA', can.size, (6, 6, 18, 0)); sd.putalpha(can.getchannel('A').point(lambda v: int(v * .55)))
        for doel, wat, e in ((scha, sd, 5), (bot, can, 0)):
            laag = Image.new('RGBA', L.size); laag.paste(wat, (x + e, y + e)); doel.alpha_composite(laag)
    scha.alpha_composite(L); scha.alpha_composite(bot); K = Image.new('RGBA', b.size); K.paste(scha.resize((200, 200), Image.LANCZOS), (round(o[0]), round(o[1])))
    # wat ervoor hoort: de hoofddoek, en grote vlakken die niet blauw zijn (handen, klingen), behalve het stuk borst in zijn hals
    R, Gr, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    nb = (((R > B + 12) | (np.minimum(np.minimum(R, Gr), B) > 85)) & (A > 120) & ~doek).astype('uint8')
    k, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(nb, np.ones((3, 3)))); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; borst = set()
    for q in (6, 14, 24): borst |= set(np.unique(lab[(xx - mid[0] - ax[0] * q) ** 2 + (yy - mid[1] - ax[1] * q) ** 2 < 80]))
    voor = doek.copy()
    for i in range(1, k):
        if st[i, 4] > 330 and (i not in borst or st[i, 4] > 1500): voor |= lab == i
    voor = cv2.GaussianBlur(cv2.dilate(voor.astype('uint8'), np.ones((3, 3))).astype(float), (3, 3), 0)
    ka = np.array(K).astype(float); ka[..., 3] *= (1 - voor) * (A / 255); K = Image.fromarray(ka.clip(0, 255).astype('uint8')); b = b.copy(); b.alpha_composite(K); return b


def beeld(s, n):
    """[het beeld met de kaki hoofddoek, het masker daarvan, de drie ankerpunten]"""
    a = np.array(Image.open(f'{VAN}/{s}/{s}_{n:02d}.png').convert('RGBA')).astype(float)
    h, sa, v = naar_hsv(a[..., :3]); bl = (a[..., 3] > 40) & (h > 195) & (h < 290) & (sa > .12)
    if s in KOP:
        C = kop(bl); P = tussen(KOP[s], n) + C
    else:
        P = tussen(ANK[s], n); M = (P[0] + P[1]) / 2
        if s == 'dood':
            k = sorted(DOOD_KOP); C = np.array([np.interp(n, k, [DOOD_KOP[i][c] for i in k]) for c in (0, 1)])
        else:
            r = math.atan2(*(P[2] - M)[::-1]) - math.atan2(-49, 28); c, q = math.cos(r), math.sin(r)
            C = M + np.array([[c, -q], [q, c]]) @ np.array([-2, -46])
    C = C + BIJ.get((s, n), (0, 0))
    M = (P[0] + P[1]) / 2; ax = M - C; ax = ax / np.hypot(*ax); hoek = np.linspace(0, 6.28, 40)
    knoop = s != 'dood' or n < 11
    bol = lambda r: [C + r * np.array([math.cos(t), math.sin(t)]) for t in hoek]
    def vlak(pts):
        z = np.zeros(bl.shape, 'uint8'); cv2.fillConvexPoly(z, cv2.convexHull(np.array(pts).astype('int32')), 1); return z
    kant = -1 if P[2][0] < C[0] and s in KOP else 1
    ruim = vlak(bol(37) + [P[0] + ax * 2, P[1], M + ax * 24] + ([P[2] + (30 * kant, -12), P[2] + (26 * kant, 28)] if knoop else []))
    ruim = cv2.dilate(ruim, np.ones((7, 7)))
    licht = (bl & (v > .17)).astype('uint8')
    c, lab, st, _ = cv2.connectedComponentsWithStats(licht, connectivity=4)
    deel = np.bincount(lab.ravel(), ruim.ravel(), c) / st[:, 4]; ok = deel > .72; ok[0] = False
    if s == 'worp' and 36 <= n <= 52:                  # hier steekt zijn mouw achter zijn hoofd boven de hoofddoek uit: die blijft blauw
        y, x = np.mgrid[:bl.shape[0], :bl.shape[1]]; ver = (np.hypot(x - C[0], y - C[1]) > 34) & (y < C[1])
        ok &= np.bincount(lab.ravel(), ver.ravel(), c) / st[:, 4] < .5
    m = ok[lab]
    nek = [P[0] + (2, -6)] if s == 'run' and n >= 8 else [P[0] + (P[1] - P[0]) * .1, P[0] + (P[1] - P[0]) * .8, M + ax * 13]
    m |= bl & (vlak(bol(33) + nek + ([P[2]] if knoop else [])) > 0)
    m = (cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5))) > 0) & bl
    m |= (cv2.dilate(m.astype('uint8'), np.ones((3, 3))) > 0) & bl & (v <= .17)
    a[..., :3] = hertint(a[..., :3], m, **KAKI)
    a[a[..., 3] == 0] = 0; return Image.fromarray(a.clip(0, 255).astype('uint8')), m, P


def een(q):
    s, n = q; b, m, P = beeld(s, n); return b, m, P, sjerp_hoek(np.array(b).astype(int), (P[0] + P[1]) / 2)


def klaar(q):
    s, n, b, m, P, ho, zw = q; b = ketting(b, s, n, P, ho, zw, m); b.save(f'{NAAR}/{s}/{s}_{n:02d}.png', optimize=True); return b


def main():
    knoop, vel = {}, []
    with Pool() as p:
        for s in SETS:
            os.makedirs(f'{NAAR}/{s}', exist_ok=True); aantal = len(glob.glob(f'{VAN}/{s}/{s}_*.png'))
            v = p.map(een, [(s, n) for n in range(aantal)]); ho, zw = baan(s, [q[2] for q in v], [q[3] for q in v])
            uit = p.map(klaar, [(s, n, *v[n][:3], ho[n], zw[n]) for n in range(aantal)])
            knoop[s] = [[round(float(c), 1) for c in q[2][2]] for q in v]; vel += [(s, n, b, (v[n][2][0] + v[n][2][1]) / 2) for n, b in enumerate(uit)]
    with open(f'{NAAR}/anker.json', 'w') as f: f.write(json.dumps({'knoop': knoop}, separators=(',', ':')) + '\n')
    print(len(vel), 'beelden naar', NAAR)
    if len(sys.argv) > 1:
        B = Image.new('RGB', (20 * 150, -(-len(vel) // 20) * 190), (200, 150, 120)); d = ImageDraw.Draw(B)
        for j, (s, n, b, M) in enumerate(vel):
            c = b.crop((int(M[0] - 75), int(M[1] - 85), int(M[0] + 75), int(M[1] + 105))); B.paste(c, (j % 20 * 150, j // 20 * 190), c); d.text((j % 20 * 150 + 3, j // 20 * 190 + 3), f'{s} {n}', fill='black')
        B.save(sys.argv[1])


if __name__ == '__main__':
    main()
