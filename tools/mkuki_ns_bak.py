#!/usr/bin/env python3
"""De ren zonder speer van Mkuki bakken (REN_KLEM.ns in het spel, notities/ren.md).

Uit bron/ren_ns/lijf/ (twaalf beelden van de Grok-clip op 1152 x 768, magenta eruit) maakt dit per frame
beweging/run/klem/leeg_NN met _lijf, de zonekaarten en de pleister voor het amulet, en de regels in los.json, lijst.json,
amulet/amulet.json en borst.json. Alles ook in klein/. De kleuren gaan per kledingstuk gelijk met de idle, zoals bij de klem-ren.

  python3 tools/mkuki_ns_bak.py [--knip clip.mp4]     --knip: eerst de lijven opnieuw uit de clip halen (ffmpeg)
  python3 tools/mkuki_huid_zone.py                    de huid als zevende zone (raakt ook oude kaarten: zet die terug met git checkout)
  python3 tools/gen-offline-manifest.py
"""
import glob, json, os, subprocess, sys, tempfile
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mkuki_klem_bak as kb
from amulet_masker import schrijf_amulet
R, UIT, KL, MAP, CW, CH = kb.R, kb.UIT, kb.KL, kb.MAP, kb.CW, kb.CH
BR = UIT + 'bron/ren_ns/lijf/'
NR = [72, 73, 74, 75, 76, 77, 78, 79, 80, 57, 82, 83]   # beelden van de clip op 24 per seconde; 57 is dezelfde houding als 81, maar schoner
H, W = 768, 1152
K = 49.5 / 140.4                                        # het hoofd even breed als in de klem-ren
kb.H, kb.W = H, W; kb.YY, kb.XX = np.mgrid[0:H, 0:W]; YY, XX = kb.YY, kb.XX
kb.MAT = np.float32([[K, 0, 273.1 - 422.5 * K], [0, K, 297.5 - 746 * K]])

# per frame met de hand: de riem (vanaf het midden van de zandkleurige band erboven), de schuine band, de ring en waar het amulet hangt
RIEM = [[(522,354),(575,338),(625,307),(646,338),(585,376),(531,388)], [(529,358),(580,343),(627,316),(646,340),(592,374),(538,390)], None,
        [(522,360),(575,345),(622,312),(643,340),(590,374),(533,390)], [(520,350),(570,333),(613,296),(632,322),(580,362),(527,378)],
        [(526,351),(575,335),(620,298),(640,322),(590,363),(535,380)], [(530,357),(580,342),(625,302),(645,330),(592,372),(537,384)],
        [(535,363),(585,345),(632,310),(650,337),(595,375),(541,391)], [(547,370),(600,350),(634,318),(655,345),(603,380),(545,395)],
        [(528,366),(580,350),(622,318),(645,325),(634,344),(620,358),(592,372),(543,392)], [(520,350),(570,333),(615,303),(632,325),(580,363),(528,378)],
        [(526,349),(575,332),(622,303),(643,328),(590,362),(536,377)]]
VOOR = lambda x, y: [(x+18,y-112),(x+33,y-112),(x+14,y+8),(x+32,y+64),(x+21,y+62),(x+1,y+20),(x-2,y-10),(x+6,y-50)]
RING = {0: (498, 280), 1: (501, 285), 2: (502, 295), 9: (486, 288), 10: (490, 277), 11: (500, 274)}
RUG = {3: [(503,186),(545,203),(585,238),(600,256)], 4: [(498,188),(545,198),(585,230),(600,254)], 5: [(503,187),(550,198),(590,232),(604,258)],
       6: [(505,190),(552,201),(592,232),(606,262)], 7: [(512,192),(560,204),(598,238),(614,268)], 8: [(522,190),(566,200),(602,238),(632,300)]}


def sleutel(im):
    """het magenta eruit, met een zachte rand zonder roze zweem"""
    f = im.astype(np.float32); bg = np.median(np.concatenate([f[20:200, 20:120].reshape(-1, 3), f[20:200, -120:-20].reshape(-1, 3)]), 0)
    m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]; mb = min(bg[0], bg[2]) - bg[1]
    al = np.clip(1 - (m - 22) / (mb * .6 - 22), 0, 1); a = al[..., None]; c = np.clip(np.where(a > .05, (f - (1 - a) * bg) / np.maximum(a, .05), 0), 0, 255)
    rand = cv2.dilate((al < .98).astype(np.uint8), np.ones((9, 9))) > 0; q = (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 6) & rand
    c[q] = np.minimum(c[q], c[q][:, 1:2] * 1.2 + 4)
    z = np.dstack([c, al * 255]).astype(np.uint8); n, l, s, _ = cv2.connectedComponentsWithStats((z[..., 3] > 110).astype(np.uint8))
    z[cv2.dilate((l == 1 + np.argmax(s[1:, 4])).astype(np.uint8), np.ones((3, 3))) == 0] = 0; return z


def tint(z, m, kleur):
    """de kleurtoon gelijk, licht en donker blijven"""
    f = z[..., :3].astype(np.float32); L = (f * [.3, .59, .11]).sum(-1); t = np.array(kleur, np.float32); t /= (t * [.3, .59, .11]).sum()
    w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)[..., None]; z[..., :3] = np.clip(f * (1 - w) + L[..., None] * t * w, 0, 255)


def zones(z, i):
    f = z[..., :3].astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]; L = .3*r + .59*g + .11*b; a = z[..., 3] > 40; m = np.zeros((H, W), np.uint8); pol = kb.pol
    broek = a & (r <= 1.16 * b + 5) & (L < 100) & (L > 12) & (YY > 372); m[broek] = 1
    if i == 9: m[a & (YY > 440) & (YY < 648) & (XX > 440) & (XX < 672) & (L < 80) & (L > 12) & (r < 1.5 * g)] = 1       # de groene en bruine veeg op zijn knie
    m[a & (r - b > 38) & (L >= 74) & (YY > 292) & (((XX > 505) & (XX < 655) & ((YY > 340) | (XX > 560))) | (YY > 345)) & ((XX > 480) | (YY > 385)) & (r > 105)] = 2
    m[a & (r > 1.9 * g) & (r > 1.7 * b) & (r > 75) & (YY > 140) & (YY < 265) & (XX > 415) & (XX < 535)] = 5
    kop = a & (r - b > 55) & (r > 112) & (g < .74 * r) & ((YY < 372) | (XX < 440)) & (YY < 396) & ~((XX > 560) & (XX < 655) & (YY > 292)) & ~((XX > 600) & (YY > 345)) & ~((XX > 505) & (XX < 562) & (YY > 325) & (i != 2)) & (m != 5)
    x = RING.get(i)
    if x: kop &= np.hypot(XX - x[0], YY - x[1]) > 26
    if i in (2, 9):
        p = pol([(571,364),(600,344),(614,374),(594,400)] if i == 2 else [(628,346),(638,312),(669,316),(662,352)]); kop |= p & a & (L > 60)
    n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(kop.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5)))); ok = np.zeros_like(kop)
    for j in range(1, n):
        if st[j, 4] > 220: ok |= lb == j
    m[ok & a & (L > 25)] = 6
    if RIEM[i]: m[pol(RIEM[i]) & a & (L < 74) & (L > 12) & (m != 6)] = 3
    band = pol(VOOR(*x)) if x else np.zeros((H, W), bool)
    if i in RUG: q = np.zeros((H, W), np.uint8); cv2.polylines(q, [np.int32(RUG[i])], False, 1, 15); band = q > 0
    m[band & a & (m == 0) & (L < 100) & (L > 12)] = 4
    for c in (1, 2, 5):
        n, lb, st, _ = cv2.connectedComponentsWithStats((m == c).astype(np.uint8))
        for j in range(1, n):
            if st[j, 4] < 40: m[lb == j] = 0
    return m


def main():
    if '--knip' in sys.argv:
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[sys.argv.index('--knip') + 1], '-vf', 'fps=24', '-start_number', '0', t + '/%03d.png'], check=True); os.makedirs(BR, exist_ok=True)
            for i, n in enumerate(NR, 1): Image.fromarray(sleutel(np.array(Image.open(f'{t}/{n:03d}.png').convert('RGB'))), 'RGBA').save(BR + f'lijf_{i:02d}.png', optimize=True)
    Z = [np.array(Image.open(BR + f'lijf_{i:02d}.png').convert('RGBA')) for i in range(1, 13)]; M = []
    for i, z in enumerate(Z):
        m = zones(z, i); f = z[..., :3].astype(int); L = .3*f[..., 0] + .59*f[..., 1] + .11*f[..., 2]
        huid = (z[..., 3] > 0) & (m == 0) & (L < 100) & (L > 8) & ~((np.abs(f[..., 0] - f[..., 2]) < 12) & (YY < 200))
        if x := RING.get(i): huid &= np.hypot(XX - x[0], YY - x[1]) > 24
        tint(z, huid, (82, 52, 41)); tint(z, m == 1, (40, 42, 50)); tint(z, (m == 2) & ((f[..., 1] < .66 * f[..., 0]) | (f[..., 2] > .62 * f[..., 0])), (188, 132, 80))
        tint(z, (z[..., 3] > 0) & (m == 0) & (L >= 74) & (YY > 330), (82, 52, 41)); M.append(m)
    los = json.load(open(UIT + 'los.json')); lt = open(UIT + 'lijst.json').read(); lijst = json.loads(lt); AM = json.load(open(R + 'karakters/amir/amulet/amulet.json')); borst = {}
    kl = [kb.klein(z) for z in Z]; zk = [kb.zkaart(m) for m in M]; som = {c: [] for c in range(1, 8)}
    for l, zl in zip(kl, zk):
        p = l[..., :3].astype(float); r, g, b = p[..., 0], p[..., 1], p[..., 2]
        for c in som: som[c].append(p[((l[..., 3] > 250) & (zl[..., 3] == 0) & (r >= g) & (g >= b - 6) & ((r - b) > .12 * r) & (r > 40)) if c == 7 else (zl == (*kb.KLEUR[c], 255)).all(-1)])
    G = {c: np.clip(kb.REF[c] / np.median(np.concatenate(som[c]), 0), .7, 1.5) for c in som}; G[6] = np.clip(np.array([205, 122, 76]) / np.median(np.concatenate(som[6]), 0), .7, 1.6)
    print({c: G[c].round(2) for c in G})
    for i, z in enumerate(Z):
        n = f'leeg_{i+1:02d}'; p = MAP + n; zl = zk[i]; lijf = kb.gelijk(kb.scherp(kl[i]), zl, G)
        for e in ('.png', '_lijf.png'): kb.bewaar(lijf, p + e)
        for e in ('_zones.png', '_lijf_zones.png'): kb.bewaar(zl, p + e, True)
        for basis, k in ((R + 'karakters/amir/', 1), (R + 'klein/karakters/amir/', 2)):
            im = Image.fromarray(lijf, 'RGBA'); (im if k == 1 else im.resize((CW//2, CH//2), Image.LANCZOS)).save(basis + p + '.png', optimize=True)
        los['frames'][p + '.png'] = {'s': None}
        if p + '.png' not in lijst: lijst.append(p + '.png')
        # het amulet: onder de kralen; van achteren gezien hangt het voor zijn borst, dus achter het lijf langs
        ky, kx = np.nonzero((zl == (0, 255, 255, 255)).all(-1)); x = RING.get(i)
        AM['frames'][p] = {'x': round((kx[ky >= ky.max() - 1].mean() + (3.5 if x else 1)) / CW, 4), 'y': round((ky.max() + 4) / CH, 4), 'w': .0515, 'r': round(7 * float(np.cos(4 * np.pi * (i - 3) / 12)) - 4, 1), 'l': 'o' if x else 'a'}
        if x:
            AM['frames'][p]['z'] = 1; f = z[..., :3].astype(int); lum = f.sum(-1) / 3
            gm = cv2.dilate(((np.hypot(XX - x[0], YY - x[1]) < 25) & (lum > 80) & (f[..., 0] - f[..., 2] > 28)).astype(np.uint8), np.ones((7, 7))); pl = z.copy(); pl[..., :3] = cv2.inpaint(z[..., :3].copy(), gm, 4, cv2.INPAINT_TELEA)
            pk = kb.gelijk(kb.scherp(kb.klein(pl)), zl, G); aa = cv2.warpAffine(cv2.GaussianBlur(cv2.dilate(gm, np.ones((5, 5))).astype(np.float32), (0, 0), 1.4), kb.MAT, (CW, CH)); pk[..., 3] = np.minimum((np.clip(aa * 1.3, 0, 1) * 255).astype(np.uint8), lijf[..., 3]); pk[pk[..., 3] < 12] = 0
            band = cv2.warpAffine(kb.pol(VOOR(*x)).astype(np.float32), kb.MAT, (CW, CH)) > .5; gz = np.zeros((CH, CW, 4), np.uint8); t = pk[..., 3] > 0; gz[t] = (255, 0, 255, 255); gz[t & band] = (0, 255, 0, 255)
            for d in (UIT, KL): Image.fromarray(pk, 'RGBA').save(d + p + '_gesp.png', optimize=True); Image.fromarray(gz, 'RGBA').save(d + p + '_gesp_zones.png', optimize=True)
        b = np.mean(RUG[i][1:3], 0) - (30, -40) if i in RUG else np.array(x) + (8, 5); q = kb.MAT @ [b[0], b[1], 1]; borst[n] = [round(float(q[0]) / CW, 3), round(float(q[1]) / CH, 3)]
    json.dump(los, open(UIT + 'los.json', 'w'), separators=(',', ':'))
    json.dump(lijst, open(UIT + 'lijst.json', 'w'), **({'separators': (',', ':')} if '\n' not in lt[:80] else {'indent': 0}))
    schrijf_amulet(R + 'karakters/amir/amulet/amulet.json', AM)
    P = R + 'karakters/amir/borst.json'; O = json.load(open(P)); O['karakters/amir/beweging/run/klem'].update(borst)
    with open(P, 'w') as f: json.dump(O, f, separators=(',', ':'), sort_keys=True); f.write('\n')


if __name__ == '__main__':
    main()
