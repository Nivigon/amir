#!/usr/bin/env python3
"""De zonekaarten van vuur-Amir: welke pixel bij welk deel van zijn kleding hoort, voor de outfits.

    python3 tools/vuuramir/zones.py [set ...]                      schrijft karakters/amir/vuur/zones/<set>.png
    python3 tools/vuuramir/zones.py --kijk <map> [outfit] [set ...]   gekleurde vellen om na te kijken (outfit: een id, of alle)
    python3 tools/vuuramir/zones.py --check                        passen de kaarten nog bij de vellen?

Draai het opnieuw na tools/vuuramir/bak.py. De kaart is een palet-png even groot als het vel: 0 is niets, 1 tot 6 de zones
broek, doek, gordel (met de rafels onderaan de broek), biezen, armband, steen. De kleuren staan in VUUR_OUTFIT in het spel.
Voor de vellen van scherp.py ligt er een gids in karakters/amir/vuur/bron/gids/<set>.png: welk kledingstuk een punt is volgens de hulpkleuren
van de Grok-clip (1 tot 6 zoals hier, 7 huid, 0 onbekend). Waar die er is, gaat hij voor.
Zie "Outfits" in notities/vuurspuwer.md.
"""
import json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np

DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../karakters/amir/vuur'))
O = json.loads(re.search(r'const VUUR_OUTFIT = (\{.*?\n\});', open(DIR + '/../../../index.html', encoding='utf-8').read(), re.S)[1])   # de kleuren staan in het spel
SETS = json.load(open(DIR + '/vuur.json'))['sets']; GREEP = 26     # zo dicht bij de greep van de fakkel (pixels) is een los donker stukje de oude steel
BROEK, DOEK, GORDEL, BIES, BAND, STEEN = range(1, 7)
ro = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
u8 = lambda m: m.astype(np.uint8)
dik = lambda m, n: cv2.dilate(u8(m), ro(n)) > 0
open_ = lambda m, n: cv2.morphologyEx(u8(m), cv2.MORPH_OPEN, ro(n)) > 0

def groot(m, n):                                  # alleen losse stukken vanaf n pixels
    k, L, S, _ = cv2.connectedComponentsWithStats(u8(m), connectivity=8)
    return (S[:, 4] >= n)[L] & m

# met de hand: waar twee zones dezelfde kleur hebben en over elkaar liggen (zone, hoeken in pixels van het vel). Na een nieuwe bak nakijken
HAND = {'slag2': [(BAND, [(1076, 596), (1094, 600), (1087, 619), (1071, 617)])],
        'rol': [(BAND, [(547, 88), (565, 89), (561, 116), (547, 113)]), (BIES, [(366, 284), (412, 284), (417, 300), (400, 298), (380, 320), (366, 318)]),
                (BIES, [(1272, 438), (1320, 438), (1320, 476), (1272, 490)])],
        'slok': [(BAND, [(1085, 101), (1118, 96), (1118, 114), (1087, 119)])]}

def zones(im, naam=''):
    b, g, r, a = [im[..., i].astype(np.float32) for i in range(4)]
    vol = a > 0; mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); d = np.maximum(mx - mn, 1)
    s = d / np.maximum(mx, 1)
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    Z = np.zeros(a.shape, np.uint8)
    # de armband: geler en minder verzadigd dan de broek; de steen is het rood dat erin ligt
    goud = groot(vol & (h >= 37) & (h < 62) & (s > .5) & (s < .82) & (mx > 105), 12)
    band = cv2.morphologyEx(u8(goud), cv2.MORPH_CLOSE, ro(9)) > 0
    steen = vol & dik(band, 3) & ((h < 16) | (h > 340)) & (s > .66) & (mx > 95)
    # het oranje: biezen zijn feller en smal, en liggen tegen het doek; de rest is broek
    warm = vol & ~goud & (h >= 21) & (h < 40) & (s > .68) & (mx > 60)
    grijs = vol & (mx < 82) & ((s < .3) | ((h > 190) & (h < 290) & (s < .45)))
    stof = groot(open_(grijs & (mx > 22), 3), 14); stof = groot(dik(stof, 5) & grijs, 20)
    doekz = open_(stof & (mx >= 46) & (b - r >= 4), 3)
    n1 = cv2.blur(u8(doekz).astype(np.float32), (7, 7)); n2 = cv2.blur(u8(stof & ~doekz & (mx > 22)).astype(np.float32), (7, 7))
    doek = stof & (n1 > n2 * .8) & dik(doekz, 7)
    fel = warm & (mx >= min(215, 1.1 * np.median(mx[warm]) if warm.any() else 215)) & (r - g > 78)
    bies = fel & dik(doek, 9)
    bies |= warm & dik(bies, 3) & (mx > 120) & ~open_(warm & ~fel, 5)
    # de broek is het dikke oranje en wat eraan vastzit; een los dun stukje is een bies (schouder, oksel, tussen de vingers),
    # of een beschaduwd stuk armband als het tegen het goud ligt
    kern = groot(open_(warm & ~bies, 9), 150); rest = warm & ~bies
    k, L = cv2.connectedComponents(u8(rest), connectivity=4); telt = np.bincount(L[kern], minlength=k) > 0; telt[0] = False
    broek = telt[L]; tak = broek & ~dik(kern, 13)
    n, T, S, _ = cv2.connectedComponentsWithStats(u8(tak), connectivity=4)      # een dunne tak aan de broek die langs het doek loopt
    langs = np.bincount(T[tak & dik(doek, 7)], minlength=n) / np.maximum(S[:, 4], 1)
    tak &= (langs > .5)[T]; bies |= tak | (rest & ~broek); broek &= ~tak
    # maar een los stuk zo donker als de broek en niet tegen het doek is toch broek (een been dat tussen de armen door komt)
    med = np.median(mx[broek]) if broek.any() else 200
    n, T, S, _ = cv2.connectedComponentsWithStats(u8(bies), connectivity=8); T1 = np.where(bies, T, 0)
    licht = np.bincount(T1.ravel(), weights=(mx > med * 1.13).ravel(), minlength=n) / np.maximum(S[:, 4], 1)
    raakt = np.bincount(T1[dik(doek, 5)], minlength=n) / np.maximum(S[:, 4], 1); breed = np.zeros(n); np.maximum.at(breed, T1.ravel(), cv2.distanceTransform(u8(bies), cv2.DIST_L2, 5).ravel())
    been = (licht < .5) & (raakt < .3) & (breed > 3.4); been[0] = False
    # een los stuk dat veel donkerder is dan de broek is huid met een zweem oranje (de schouderstoot, waar de stok over zijn arm lag)
    helder = np.bincount(T1.ravel(), weights=(mx * (T1 > 0)).ravel(), minlength=n) / np.maximum(S[:, 4], 1); huid = helder < med * .56; huid[0] = False
    bies &= ~huid[T1]; been &= ~huid
    broek |= been[T1]; bies &= ~been[T1]
    geel = vol & ~goud & (h >= 30) & (h < 62) & (s < .83) & (mx > 60) & dik(goud, 7)
    n, T, S, _ = cv2.connectedComponentsWithStats(u8(bies), connectivity=8)     # een los bies-stukje tegen het goud, ver van het doek
    bijg = np.bincount(T[bies & dik(goud, 5)], minlength=n) > 0; bijd = np.bincount(T[bies & dik(stof, 7)], minlength=n) > 0
    f = (bijg & ~bijd)[T] & bies; bies &= ~f; goud |= f | geel; broek &= ~goud; bies &= ~goud
    for z, q in HAND.get(naam, []):
        m = np.zeros(a.shape, np.uint8); cv2.fillPoly(m, [np.array(q)], 1); m = (m > 0) & (warm | goud) & ~steen
        broek &= ~m; bies &= ~m; goud &= ~m
        if z == BAND: goud |= m
        else: bies |= m
    Z[broek] = BROEK; Z[bies] = BIES; Z[stof] = GORDEL; Z[doek] = DOEK; Z[goud] = BAND; Z[steen] = STEEN
    # de zachte randen: een pixel die nog oranje of goud is maar nergens bij hoort, krijgt de zone ernaast
    for _ in range(2):
        rest = (Z == 0) & vol & ~huid[T1] & (h >= 14) & (h < 62) & (s > .6) & (mx > 45)
        for k in (BROEK, BIES, BAND):
            p = rest & (Z == 0) & (cv2.dilate(u8(Z == k), np.ones((3, 3), np.uint8)) > 0); Z[p] = k
    gp = f'{DIR}/bron/gids/{naam}.png'; G = cv2.imread(gp, 0) if naam and os.path.exists(gp) else None
    if G is not None and G.shape == Z.shape and G.any():     # de hulpkleuren van de clip gaan voor; een los randpunt krijgt de zone die er in de clip naast ligt
        bij = np.stack([dik(G == k, 5) for k in range(1, 7)]); weet = dik(G > 0, 5); fout = (Z > 0) & weet & ~np.take_along_axis(bij, np.maximum(Z.astype(int) - 1, 0)[None], 0)[0]
        afst = np.stack([cv2.distanceTransform(u8(G != k), cv2.DIST_L2, 5) for k in range(1, 7)]); Z[fout] = np.where(afst.min(0) < 3, afst.argmin(0) + 1, 0)[fout]
        Z = np.where((G > 0) & (G < 7), G, np.where(G == 7, 0, Z)).astype(np.uint8)
    # een restje van de oude steel in zijn vuist is even donker als de gordel: een los stukje stof bij de greep van de fakkel hoort nergens bij
    n, T, S, C = cv2.connectedComponentsWithStats(u8((Z == GORDEL) | (Z == DOEK)), connectivity=8); r = GREEP
    kleed = np.bincount(T[dik((Z == BROEK) | (Z == BIES), 7)], minlength=n) > 0
    for e in SETS.get(naam, {}).get('b', []):
        if not e['f']: continue
        for v in (e['l'], e.get('v')):
            if not v: continue
            x, y = v[0] + e['f'][0] - v[4], v[1] + e['f'][1] - v[5]
            if not (v[0] <= x <= v[0] + v[2] and v[1] <= y <= v[1] + v[3]): continue
            for i in range(1, n):
                if not kleed[i] and S[i, 4] < 75 and np.hypot(C[i, 0] - x, C[i, 1] - y) < r: Z[T == i] = 0
    return Z

def kleur(im, Z, kl):                             # zoals mkLap in het spel: doelkleur maal helderheid / vref
    uit = im.copy(); mx = im[..., :3].max(2).astype(np.float32)
    for k in range(6):
        m = Z == k + 1; f = np.clip(mx[m] / O['vref'][k], .15, 1.45)[:, None]
        uit[m, :3] = np.minimum(255, np.array(kl['zones'][k][::-1], np.float32) * f)
    return uit

def een(t):
    naam, kijk, ids = t; im = cv2.imread(f'{DIR}/{naam}.png', -1)
    if kijk is None:
        from PIL import Image
        Z = zones(im, naam); p = Image.fromarray(Z, 'P'); p.putpalette([0, 0, 0] + sum(O['kaart'], [])); os.makedirs(DIR + '/zones', exist_ok=True)
        p.save(f'{DIR}/zones/{naam}.png', optimize=True, transparency=0)
        return f"{naam}: " + ' '.join(str(int((Z == k).sum())) for k in range(1, 7))
    from PIL import Image
    Z = np.array(Image.open(f'{DIR}/zones/{naam}.png'))
    for kl in O['lijst']:
        if kl['id'] in ids and kl['zones']:
            q = kleur(im, Z, kl); al = q[..., 3:] / 255.
            cv2.imwrite(f"{kijk}/{naam}_{kl['id']}.png", (q[..., :3] * al + 165 * (1 - al)).astype(np.uint8))
    return naam

def check():
    from PIL import Image
    J = json.load(open(DIR + '/vuur.json')); fout = 0
    for n in J['sets']:
        p = f'{DIR}/zones/{n}.png'
        if not os.path.exists(p): print('FOUT ontbreekt:', n); fout = 1; continue
        if not np.array_equal(np.array(Image.open(p)), zones(cv2.imread(f'{DIR}/{n}.png', -1), n)): print('FOUT niet meer van dit vel:', n); fout = 1
    print('zonekaarten:', 'FOUT' if fout else 'goed', len(J['sets']), 'vellen'); return fout

if __name__ == '__main__':
    A = sys.argv[1:]
    if A[:1] == ['--check']: sys.exit(check())
    kijk = None; ids = []
    if A[:1] == ['--kijk']:
        kijk = A[1]; A = A[2:]; os.makedirs(kijk, exist_ok=True); alle = [k['id'] for k in O['lijst']]
        ids = [A.pop(0)] if A and A[0] in alle else alle
    sets = A or list(json.load(open(DIR + '/vuur.json'))['sets'])
    with ProcessPoolExecutor() as ex:
        for r in ex.map(een, [(n, kijk, ids) for n in sets]): print(r)
