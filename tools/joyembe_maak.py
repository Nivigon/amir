#!/usr/bin/env python3
"""Joyembe (missie 2 van de Mystery Mission): de gewone bandiet met een kaki hoofddoek (notities/joyembe.md).

Leest enemies/bandiet/ en schrijft enemies/bandiet_joyembe/, met dezelfde mappen, namen en maten, dus de ankers en
raakvlakken van sprites.json gelden ook voor hem. Alleen de sets die hij gebruikt: hij hurkt, vault en sluipsterft niet.

De hoofddoek heeft dezelfde blauwe tint als zijn gewaad. Per beeld staat hier daarom waar zijn hoofd zit: ANK (nek voor,
nek achter, de knoop; met de hand gezet, uit notities/mystery-mission/ketting_sjaal_raaf.md) of KOP (die punten ten
opzichte van het midden van zijn hoofd, dat hij zelf zoekt). De vlakken tussen de lijnen die daarbinnen vallen worden kaki.

Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy en opencv.
"""
import os, sys, math, glob
from multiprocessing import Pool
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image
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


def beeld(s, n):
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
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def een(q):
    s, n = q; beeld(s, n).save(f'{NAAR}/{s}/{s}_{n:02d}.png', optimize=True)


def main():
    werk = []
    for s in SETS:
        os.makedirs(f'{NAAR}/{s}', exist_ok=True)
        werk += [(s, n) for n in range(len(glob.glob(f'{VAN}/{s}/{s}_*.png')))]
    with Pool() as p:
        p.map(een, werk)
    print(len(werk), 'beelden naar', NAAR)


if __name__ == '__main__':
    main()
