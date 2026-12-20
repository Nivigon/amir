#!/usr/bin/env python3
"""Stijlcheck voor items: past een nieuw item (of een Grok-vel met meerdere items) bij de items die al in het spel zitten?

Gebruik (vanuit de repo-map):
  python3 tools/stijlcheck.py nieuw.png                      een item (PNG met alfa, of op wit)
  python3 tools/stijlcheck.py grok_vel.jpg --los              een vel op wit: elk los voorwerp apart meten
  python3 tools/stijlcheck.py a.png b.png --plaat check.png  ook het naast-elkaar-plaatje maken
  python3 tools/stijlcheck.py t1.png t2.png t3.png --reeks    ook: zijn de items van een reeks uit elkaar te houden?

Het meet vijf dingen en vergelijkt ze met de kernfamilie (KERN hieronder, de items die Tom als de stijl ziet):
  lijn      hoeveel van de buitenrand donker is (de contourlijn)
  verz      gemiddelde verzadiging (dof of vol)
  warm      rood min blauw (koel of warm)
  rust      aandeel rustige vlakken (weinig fijne textuur zoals haar of nerf)
  contrast  spreiding van licht en donker

Per meting: de plek binnen de familie (0 = het laagste kernitem, 1 = het hoogste) en "ok", of een woord dat zegt welke
kant het op wijkt (te dun, te dof, te druk ...). Buiten -0,1 tot 1,1 wijkt het af. Getallen vangen lijn, kleur en drukte; of iets modern oogt of
schuin staat zie je alleen op het plaatje: kijk daar altijd zelf naar. Zie notities/art-stijl.md (Items).

Wat de getallen wel en niet vangen (getest 20-12-2026): echte uitschieters vallen eruit (de cartoonbom, het platte
leeuwenmedaillon, de platte tas-knop, de roze veren). De eerste tassen voor Shani (Grok 151bd330-3c3f-486a-8613-fd4d73e32bdd)
kwamen er wel door, terwijl ze met het oog niet pasten: modern van vorm, schuin, bontharen, en alle vier hetzelfde bruin.
Daarom de --reeks-check (kleur per item) en altijd het plaatje zelf bekijken.
"""
import argparse
import os
import sys

import cv2
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HIER)

# de vaste stijlvoorbeelden (Tom, 20-12-2026) en de rest van de kernfamilie (analyse 20-12-2026)
VOORBEELDEN = ['items/potions/hppotion.png', 'items/kivuli/sack_o_bones.png', 'items/buit/kovu_icoon.png']
KERN = VOORBEELDEN + [
    'items/kivuli/sack_o_bones_xl.png', 'items/kivuli/sack_o_fangs.png', 'items/kivuli/sack_o_fangs_xl.png',
    'items/kivuli/jar_o_fire_ants.png', 'items/kivuli/jar_o_fire_ants_xl.png', 'items/kivuli/ketemba_clay.png',
    'items/kivuli/oil_of_mirrors.png', 'items/winkel/amulet.png', 'items/buit/kovu.png', 'items/buit/veteran_axe.png',
    'items/buit/veteran_axe_icoon.png', 'items/winkel/ardhi.png', 'items/winkel/ardhireach.png',
    'items/winkel/hout.png', 'items/winkel/klauw.png', 'items/winkel/slot.png', 'items/winkel/gif.png',
    'items/zilverhart/hart.png',
]
MATEN = ['lijn', 'verz', 'warm', 'rust', 'contrast']
WOORD = {  # (te laag, te hoog)
    'lijn': ('lijn te dun of te licht', 'lijn te zwaar'),
    'verz': ('te dof', 'te fel'),
    'warm': ('te koel', 'te warm'),
    'rust': ('te druk (fijne textuur)', 'te kaal'),
    'contrast': ('te vlak', 'te hard contrast'),
}
H = 256


def laad(pad):
    im = cv2.imread(pad, cv2.IMREAD_UNCHANGED)
    if im is None:
        sys.exit('kan niet lezen: ' + pad)
    if im.ndim == 2:
        im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    if im.shape[2] == 4 and (im[..., 3] < 250).mean() > 0.02:
        return im
    return wit_weg(im[..., :3])


def wit_weg(bgr):
    """Witte (of bijna witte) achtergrond weg: alles wat vanaf de rand bereikbaar is en licht is."""
    licht = (bgr.min(axis=2) > 228).astype(np.uint8)
    h, w = licht.shape
    vul = np.zeros((h + 2, w + 2), np.uint8)
    rest = licht.copy()
    for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if rest[y, x] == 1:
            cv2.floodFill(rest, vul, (x, y), 2)
    a = np.where(rest == 2, 0, 255).astype(np.uint8)
    # ingesloten wit (de ruimte binnen een hengsel of lusje) is ook achtergrond; kleine glansjes blijven
    gat = ((bgr.min(axis=2) > 236) & (a > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(gat)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 0.002 * h * w:
            a[cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return np.dstack([bgr, a])


def los(rgba, min_opp=1500):
    """Een vel met meerdere voorwerpen: elk samenhangend stuk apart, van links naar rechts."""
    a = (rgba[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(a, np.ones((9, 9), np.uint8)))
    stukken = []
    for i in sorted(range(1, n), key=lambda i: st[i, 0]):
        if st[i, cv2.CC_STAT_AREA] < min_opp:
            continue
        x, y, w, h = st[i, :4]
        s = rgba[y:y + h, x:x + w].copy()
        s[..., 3] = np.where(lab[y:y + h, x:x + w] == i, s[..., 3], 0)
        stukken.append(s)
    return stukken


def bijsnijden(rgba):
    ys, xs = np.nonzero(rgba[..., 3] > 128)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def meet(rgba):
    rgba = bijsnijden(rgba)
    s = H / max(rgba.shape[:2])
    rgba = cv2.resize(rgba, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    a = (rgba[..., 3] > 128).astype(np.uint8)
    bgr = rgba[..., :3]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    v = hsv[..., 2].astype(np.float32)
    d = cv2.distanceTransform(a, cv2.DIST_L2, 3)
    rand = (d > 0) & (d <= 3)
    binnen = d > 5
    lijn = float((v[rand] < 75).mean())
    verz = float(hsv[..., 1][a > 0].mean())
    b, g, r = [bgr[..., k][a > 0].astype(np.float32) for k in range(3)]
    warm = float((r - b).mean())
    grijs = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    gem = cv2.blur(grijs, (5, 5))
    sd = np.sqrt(np.maximum(cv2.blur(grijs * grijs, (5, 5)) - gem * gem, 0))
    rust = float((sd[binnen] < 9).mean()) if binnen.any() else 0.0
    contrast = float(v[a > 0].std())
    return {'lijn': lijn, 'verz': verz, 'warm': warm, 'rust': rust, 'contrast': contrast}


def familie():
    rij = [meet(laad(os.path.join(REPO, f))) for f in KERN if os.path.exists(os.path.join(REPO, f))]
    lo = {k: float(min(r[k] for r in rij)) for k in MATEN}
    hi = {k: float(max(r[k] for r in rij)) for k in MATEN}
    return lo, hi, len(rij)


def oordeel(m, lo, hi):
    """Plek binnen de familie: 0 = het laagste item, 1 = het hoogste. Buiten -0,1..1,1 wijkt het af.
    Bewust een bereik en geen gemiddelde: de familie is breed (de felle kalebas en de doffe zak horen er allebei bij)."""
    uit = {}
    for k in MATEN:
        p = (m[k] - lo[k]) / max(hi[k] - lo[k], 1e-6)
        uit[k] = (p, 'ok' if -0.1 <= p <= 1.1 else WOORD[k][0 if p < 0 else 1])
    return uit


def hoofdkleur(rgba):
    """Gemiddelde kleur in Lab van het voorwerp (zonder de donkere lijn en de hoogste lichten)."""
    a = rgba[..., 3] > 128
    lab = cv2.cvtColor(rgba[..., :3], cv2.COLOR_BGR2LAB).reshape(-1, 3)[a.ravel()].astype(np.float32)
    l = lab[:, 0]
    lab = lab[(l > np.percentile(l, 15)) & (l < np.percentile(l, 90))]
    return lab.mean(axis=0)


def tegel(rgba, h=260, tekst=None):
    rgba = bijsnijden(rgba)
    s = h / rgba.shape[0]
    rgba = cv2.resize(rgba, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    w = rgba.shape[1]
    bg = np.full((h + 80, max(w + 30, 230), 3), (70, 95, 115), np.uint8)
    x0 = (bg.shape[1] - w) // 2
    al = rgba[..., 3:] / 255.0
    bg[10:10 + h, x0:x0 + w] = (rgba[..., :3] * al + bg[10:10 + h, x0:x0 + w] * (1 - al)).astype(np.uint8)
    for i, t in enumerate(tekst or []):
        kleur = (255, 255, 255) if t.endswith('ok') or i == 0 else (90, 200, 255)
        cv2.putText(bg, t, (6, h + 26 + 13 * i), cv2.FONT_HERSHEY_SIMPLEX, 0.4, kleur, 1, cv2.LINE_AA)
    return bg


def plaat(kand, pad):
    voor = [tegel(laad(os.path.join(REPO, f)), tekst=[os.path.basename(f)]) for f in VOORBEELDEN]
    rij1, rij2 = np.hstack(voor), np.hstack(kand)
    w = max(rij1.shape[1], rij2.shape[1])
    pad_ = lambda r: np.hstack([r, np.full((r.shape[0], w - r.shape[1], 3), (70, 95, 115), np.uint8)])
    cv2.imwrite(pad, np.vstack([pad_(rij1), pad_(rij2)]))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('bestanden', nargs='+')
    ap.add_argument('--los', action='store_true', help='vel met meerdere voorwerpen op wit: elk apart')
    ap.add_argument('--plaat', help='schrijf een naast-elkaar-plaatje (voorbeelden boven, nieuw onder)')
    ap.add_argument('--reeks', action='store_true', help='items horen bij een reeks: waarschuw als ze dezelfde kleur hebben')
    ap.add_argument('--familie', action='store_true', help='toon ook de familie zelf (gemiddelde en spreiding)')
    arg = ap.parse_args()
    lo, hi, n = familie()
    if arg.familie:
        print('familie (%d items): ' % n + ', '.join('%s %.2f..%.2f' % (k, lo[k], hi[k]) for k in MATEN))
    tegels, alles_ok, kleuren = [], True, []
    for f in arg.bestanden:
        rgba = laad(f)
        stukken = los(rgba) if arg.los else [rgba]
        for i, st in enumerate(stukken, 1):
            naam = os.path.basename(f) + ('#%d' % i if arg.los else '')
            o = oordeel(meet(st), lo, hi)
            fout = [k for k in MATEN if o[k][1] != 'ok']
            alles_ok &= not fout
            print('%-40s %s' % (naam, 'PAST' if not fout else 'WIJKT AF'))
            for k in MATEN:
                print('    %-9s %5.2f  %s' % (k, o[k][0], o[k][1]))
            kleuren.append((naam, hoofdkleur(st)))
            tegels.append(tegel(st, tekst=[naam] + ['%s %.2f %s' % (k, o[k][0], o[k][1]) for k in MATEN]))
    if arg.reeks and len(kleuren) > 1:
        # afstand in Lab tussen hoofdkleuren; onder 18 is op icoongrootte nauwelijks verschil te zien
        print('reeks:')
        for i in range(len(kleuren)):
            for j in range(i + 1, len(kleuren)):
                dE = float(np.linalg.norm(kleuren[i][1] - kleuren[j][1]))
                if dE < 18:
                    alles_ok = False
                    print('    %s en %s lijken op elkaar (kleurverschil %.0f, wil minstens 18)' % (kleuren[i][0], kleuren[j][0], dE))
        print('    klaar')
    if arg.plaat:
        plaat(tegels, arg.plaat)
        print('plaatje:', arg.plaat)
    sys.exit(0 if alles_ok else 1)


if __name__ == '__main__':
    main()
