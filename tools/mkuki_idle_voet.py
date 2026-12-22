#!/usr/bin/env python3
"""De voorste voet van de Mkuki-idle met speer (idle/idle_sp, 20 frames) heel maken.

In die frames was de voet op de plek van de speer weggesneden: de teen lag los en de hiel stond te hoog. In de idle zonder
speer (idle/idle_ns) staat dezelfde voet heel. Die gaat er in, DX pixels opgeschoven (de teen valt dan op de losse teen), op
hele pixels: niets wordt geschaald of gedraaid. De naad zit onder de broekspijp; de pijp zelf blijft van de idle met speer.

  python3 tools/mkuki_idle_voet.py

Schrijft in karakters/amir/mkuki_spel/idle/idle_sp/ het lijf (_lijf), het hele frame (lijf, speer uit los.json, boven) en
hun zonekaarten, en de helft in klein/. Nog eens draaien geeft hetzelfde. Draai het opnieuw na tools/mkuki_spel_bak.py,
tools/mkuki_spel_los.py of tools/mkuki_idle_glad.py: die lezen de lijven van claude/mkuki, waar de voet nog kapot is.
"""
import json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mkuki_idle_glad as G

DX = 10                      # zoveel naar rechts staat de voet in de idle met speer
X0, X1 = 255, 303            # de kolommen van het voorste been, onder de broek
Y0, Y1 = 236, 262            # daar zit de onderkant van de pijp


def pijp(l):
    """Per kolom de eerste rij onder de broekspijp (de pijp is grijs, de huid bruin), plus zijn donkere lijn."""
    rgb = l[..., :3].astype(int)
    grijs = (np.ptp(rgb, axis=2) < 14) & (rgb.max(2) > 38) & (l[..., 3] > 120)
    uit = {}
    for x in range(X0, X1 + 1):
        ys = [y for y in range(Y0, Y1) if grijs[y, x]]
        uit[x] = max(ys) + 3 if len(ys) > 2 else 250
    return uit


def zet(doel, bron, e):
    uit = doel.copy()
    for x, y in e.items():
        uit[y:, x] = bron[y:, x - DX]
    return uit


def bewaar(a, pad, zone=False):
    G.bewaar(a, os.path.join(G.SPEL, pad))
    im = Image.fromarray(a)
    im = im.resize((im.width // 2, im.height // 2), Image.NEAREST if zone else Image.LANCZOS)
    im.save(os.path.join(G.KLEIN, pad), optimize=True)


def main():
    S = lambda p: G.rgba(os.path.join(G.SPEL, p))
    L = json.load(open(os.path.join(G.SPEL, 'los.json')))
    ns, nz = S('idle/idle_ns_lijf.png'), S('idle/idle_ns_lijf_zones.png')
    e = None
    for i in range(G.N):
        p = G.SET % i
        lijf, lz, vol, vz = (S(p + a) for a in ('_lijf.png', '_lijf_zones.png', '.png', '_zones.png'))
        if e is None:
            e = pijp(lijf)                                # de benen staan in alle 20 frames gelijk
        H, W = lijf.shape[:2]
        sp, boven = G.speer(L, i, W, H), S(p + '_boven.png')
        maak = lambda l: G.over(G.over(l, sp), boven)
        oud = np.abs(maak(lijf).astype(int) - vol).max(-1)
        if oud.max() > 2:
            print(p, 'let op: het hele frame week al af,', int((oud > 2).sum()), 'pixels')
        nl, nlz = zet(lijf, ns, e), zet(lz, nz, e)
        nv = vol.copy(); nvz = vz.copy()
        onder = np.zeros((H, W), bool)
        for x, y in e.items():
            onder[y:, x] = True
        nv[onder] = maak(nl)[onder]
        nvz[onder] = nlz[onder]
        nvz[onder & (sp[..., 3] > 0)] = 0                 # de speer kleurt niet mee met de huid
        bewaar(nl, p + '_lijf.png'); bewaar(nlz, p + '_lijf_zones.png', True)
        bewaar(nv, p + '.png'); bewaar(nvz, p + '_zones.png', True)
    print(G.N, 'frames met een hele voet')


if __name__ == '__main__':
    main()
