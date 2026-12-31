#!/usr/bin/env python3
"""De zonekaarten van Amir in de brandende bandiet: welke pixel bij welk deel van zijn kleding hoort, zodat de film ook in de andere outfits van Mwenge speelt.

    python3 tools/brandbandiet/zones.py                      schrijft zone_<n>.png naast amir_<n>.webp, ook in licht/
    python3 tools/brandbandiet/zones.py --kijk <map> [outfit]   gekleurde vellen om na te kijken

Draai het opnieuw na bak.py, stil.py of ogen.py. De film is geschilderd in Baobab Smoke (vu7), anders dan de gewone vellen: daarom een eigen kaart op
kleur in plaats van tools/vuuramir/zones.py. Een palet-png even groot als het vel: 0 is niets, 1 tot 6 broek, doek, gordel (met de rafels), biezen, armband, steen.
"""
import json, os, re, sys
import cv2, numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HIER)); DIR = os.path.join(REPO, 'karakters/amir/vuur/brandbandiet')
BROEK, DOEK, GORDEL, BIES, BAND, STEEN = range(1, 7)
ro = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
u8 = lambda m: m.astype(np.uint8)
dik = lambda m, n: cv2.dilate(u8(m), ro(n)) > 0
open_ = lambda m, n: cv2.morphologyEx(u8(m), cv2.MORPH_OPEN, ro(n)) > 0
dicht = lambda m, n: cv2.morphologyEx(u8(m), cv2.MORPH_CLOSE, ro(n)) > 0


def groot(m, n):                         # alleen losse stukken vanaf n pixels
    k, L, S, _ = cv2.connectedComponentsWithStats(u8(m), connectivity=8); o = S[:, 4] >= n; o[0] = False
    return o[L]


def zones(im, q=1.0):                    # im: rgba, q: maat ten opzichte van de gewone set
    a = im[..., 3] > 40; f = cv2.bilateralFilter(im[..., :3].copy(), 5, 28, 3).astype(np.float32); r, g, b = [f[..., i] for i in range(3)]
    mx = f.max(2); mn = f.min(2); d = np.maximum(mx - mn, 1); s = d / np.maximum(mx, 1); n = lambda v: max(3, int(round(v * q)) | 1); k = lambda v: max(2, v * q * q)
    h = np.where(mx == r, (g - b) / d, 9) * 60
    bies = a & (mx > 135) & (s < .5) & (h > 12) & (h < 60)
    goud = groot(a & (h >= 23) & (h < 50) & (s > .5) & (mx > 138), k(25)); vlak = dicht(goud, n(11))
    steen = groot(vlak & a & (h < 17) & (s > .6) & (mx > 85), k(5)) & ~goud
    band = (goud | (vlak & a & (h >= 17) & (s > .5))) & ~steen
    broek = a & (h >= 18.5) & (h < 40) & (s > .47) & (mx > 40) & ~band & ~bies
    # in de ene Grok-clip is zijn huid bijna net zo bruin als de broek, alleen donkerder: een stuk (tussen de lijnen) is broek als genoeg ervan licht is
    los = cv2.erode(u8(broek & (mx > 52)), ro(3)); m, L, S, _ = cv2.connectedComponentsWithStats(los, connectivity=4)
    licht = np.bincount(L[(los > 0) & (mx >= 93)], minlength=m) / np.maximum(S[:, 4], 1); ja = (licht > .3) & (S[:, 4] >= k(60)); ja[0] = False
    broek = broek & dik(ja[L], n(5)); vol = dicht(broek, n(5)) & a & ~band & ~steen
    rood = a & (h < 17) & (s > .655) & (mx > 24) & ~steen & ~band
    rood = groot(open_(rood, 3) | (rood & dik(open_(rood, 3), 3)), k(14))
    fel = groot(rood & (mx >= 78) & (s > .68), k(8)); w = n(15)
    nf = cv2.blur(u8(fel).astype(np.float32), (w, w)); nr = cv2.blur(u8(rood).astype(np.float32), (w, w))
    doek = rood & (nf > nr * .3)
    # de rafels onder aan de broek zijn van de gordelkleur, het doek zit aan zijn bovenlijf: bij de biezen
    boven = dik(bies & a, n(41)); doek &= boven; gordel = rood & ~doek
    Z = np.zeros(a.shape, np.uint8)
    Z[vol & ~rood] = BROEK; Z[doek] = DOEK; Z[gordel] = GORDEL
    Z[groot(bies & dik(doek, n(13)) & ~dik(band, 3), k(10))] = BIES
    Z[band] = BAND; Z[steen] = STEEN; Z[~a] = 0
    return Z


def kleur(im, Z, kl, V):
    o = im.copy(); mx = im[..., :3].max(2).astype(np.float32)
    for k in range(6):
        m = Z == k + 1; f = np.clip(mx[m] / V[k], .15, 1.45)[:, None]; o[m, :3] = np.clip(np.array(kl[k]) * f, 0, 255)
    return o


if __name__ == '__main__':
    kijk = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == '--kijk' else None
    T = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read(); O = json.loads(re.search(r'const VUUR_OUTFIT = (\{.*?\n\});', T, re.S)[1]); V = json.loads(re.search(r'ref: (\[[^\]]*\]).*zones\.py', T)[1]) if 'brandbandiet/zones.py' in T else [118, 112, 76, 226, 204, 170]
    for sub, q in (('', 1.0), ('licht/', .6 / 1.1)):
        for i in range(8):
            im = np.array(Image.open(f'{DIR}/{sub}amir_{i}.webp').convert('RGBA')); Z = zones(im, q)
            if kijk:
                for id_ in sys.argv[3:] or ['vu10']:
                    kl = next(x for x in O['lijst'] if x['id'] == id_)['zones']; u = Image.fromarray(kleur(im, Z, kl, V)); w = Image.new('RGBA', u.size, (150, 150, 160, 255)); w.alpha_composite(u); w.convert('RGB').save(f"{kijk}/{sub.strip('/')}{id_}_{i}.png")
                continue
            p = Image.fromarray(Z, 'P'); p.putpalette([0, 0, 0] + [v for c in O['kaart'] for v in c]); p.save(f'{DIR}/{sub}zone_{i}.png', optimize=True, bits=4, transparency=0)
