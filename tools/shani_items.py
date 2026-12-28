#!/usr/bin/env python3
"""Shani's kalebassen: knipt de Grok-vellen in items/shani/bron/ los tot losse items.

Gebruik (vanuit de repo-map):  python3 tools/shani_items.py

Wat het maakt in items/shani/:
  kalebas_beter.png, kalebas_veel_beter.png, kalebas_legendarisch.png   (hoogte 300, zoals hppotion.png)
  tegengif_kantine.png, tegengif_dubbel.png, tegengif_flacon.png        (hoogte 300, het kleurvlak neutraal grijs)
  tegengif_<vorm>_masker.png      wit = het kleurvlak dat de code omkleurt, zwart = de rest
  voorbeelden/tegengif_<vorm>_<gif>.png   voorgekleurd per gif (schorpioen, zwarte_slang, blauwe_slang, fosfor)

Het omkleuren: kleur = gifkleur x (helderheid van het grijs / gemiddelde helderheid van het grijs), zodat de schaduw
blijft. De code kan dat zelf doen met het masker (zie notities/shani-items.md), of de voorbeelden gebruiken.
"""
import os
import sys
import cv2
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HIER)
UIT = os.path.join(REPO, 'items', 'shani')
BRON = os.path.join(UIT, 'bron')
VB = os.path.join(UIT, 'voorbeelden')

VEL_KALEBAS = 'grok-image-4ea3b44d-fc28-4c15-97e7-03c0044ae07b.jpg'
VEL_TEGENGIF = 'grok-image-38c48d76-937a-4fab-b9b8-bef77161f912.jpg'
# edit van het tegengif-vel: op de dubbele kalebas een gekerfde schorpioen in plaats van de slang (alleen de middelste)
VEL_SCHORPIOEN = 'grok-image-c07ccfb6-c1ea-4961-881d-544f340fe394.jpg'
NAMEN_KALEBAS = ['kalebas_beter', 'kalebas_veel_beter', 'kalebas_legendarisch']
NAMEN_TEGENGIF = ['tegengif_kantine', 'tegengif_dubbel', 'tegengif_flacon']
HOOGTE = 300

# gifkleuren (RGB); de doelkleur voor de gemiddelde helderheid van het grijze vlak
GIFKLEUR = {
    # gedempt en afgeleid van de slang zelf (Tom, 19-12-2026: niet te fel, passend bij de slang die je bestrijdt)
    'schorpioen':   (170, 140, 98),    # stoffig zandbruin, het pantser van enemies/schorpioen1
    'zwarte_slang': (96, 86, 78),      # roetgrijs, de Nightfang (enemies/slang2_roet)
    'blauwe_slang': (104, 172, 156),   # gedempt turkoois, de Moonwind Viper (enemies/slang1_knock)
    'fosfor':       (112, 150, 52),    # mosgroen met een geelgroene zweem, de Stoneglow (enemies/slang_kop/fosfor)
}

# het keuzevak van de Serpent Ward (wardKeusOpen): dezelfde dubbele kalebas in de kleur van het licht van het amulet
# (SHANI_AM.soort). Alleen daar; het tegengif in de winkel houdt zijn gedempte kleur
WARDKLEUR = {
    'knock': (90, 176, 228),          # lichtblauw, de Moonwind
    'zwart': (64, 33, 102),            # zwart-paars, de Nightfang
}


def knip(vel):
    """Masker van alles wat geen witte achtergrond is, per object (van links naar rechts)."""
    im = cv2.imread(vel)
    afstand = 255 - im.min(axis=2).astype(np.int16)          # hoe ver van wit
    voor = (afstand > 28).astype(np.uint8)
    # vul vanaf de rand: alleen wit dat aan de rand hangt is achtergrond, ingesloten wit (glans) blijft
    h, w = voor.shape
    vul = np.zeros((h + 2, w + 2), np.uint8)
    rest = (1 - voor).copy()
    cv2.floodFill(rest, vul, (0, 0), 2)
    achter = (rest == 2)
    obj = (~achter).astype(np.uint8)
    obj = cv2.morphologyEx(obj, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(obj)
    groot = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 20000]
    groot.sort(key=lambda i: stats[i, cv2.CC_STAT_LEFT])
    stukken = []
    for i in groot:
        x, y, bw, bh = stats[i, :4]
        m = (lab == i).astype(np.uint8)
        # ingesloten zuiver wit (het oog van een koordlusje) is achtergrond, geen glans
        gat = ((afstand < 10) & (m == 1)).astype(np.uint8)
        gn, gl, gs, _ = cv2.connectedComponentsWithStats(gat)
        for j in range(1, gn):
            if gs[j, cv2.CC_STAT_AREA] > 60:
                m[cv2.dilate((gl == j).astype(np.uint8), np.ones((3, 3), np.uint8)) == 1] = 0
        # gaatjes binnen het object (bijv. het lusje van het koord) wel open laten als ze echt wit zijn
        m = cv2.erode(m, np.ones((3, 3), np.uint8))          # 1 px krimp tegen een witte halo
        stukken.append((im, m, (x, y, bw, bh)))
    return stukken


def rand_kleur(bgr, m):
    """Randpixels krijgen de kleur van de dichtstbijzijnde volle pixel (geen witte zoom)."""
    binnen = cv2.erode(m, np.ones((5, 5), np.uint8))
    _, idx = cv2.distanceTransformWithLabels((1 - binnen).astype(np.uint8), cv2.DIST_L2, 3,
                                            labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(binnen)
    lut = np.zeros((idx.max() + 1, 3), np.uint8)
    lut[idx[ys, xs]] = bgr[ys, xs]
    uit = bgr.copy()
    rand = (m == 1) & (binnen == 0)
    uit[rand] = lut[idx[rand]]
    return uit


def maak(im, m, box, naam):
    x, y, bw, bh = box
    p = 6
    y0, y1, x0, x1 = max(0, y - p), y + bh + p, max(0, x - p), x + bw + p
    bgr = im[y0:y1, x0:x1].copy()
    mm = m[y0:y1, x0:x1]
    bgr = rand_kleur(bgr, mm)
    alpha = cv2.GaussianBlur((mm * 255).astype(np.uint8), (3, 3), 0.7)
    s = HOOGTE / bgr.shape[0]
    nw = max(1, round(bgr.shape[1] * s))
    bgr = cv2.resize(bgr, (nw, HOOGTE), interpolation=cv2.INTER_AREA)
    alpha = cv2.resize(alpha, (nw, HOOGTE), interpolation=cv2.INTER_AREA)
    rgba = np.dstack([bgr, alpha])
    cv2.imwrite(os.path.join(UIT, naam + '.png'), rgba)
    return rgba


def grijs_masker(rgba):
    """Het neutrale grijze kleurvlak: weinig verzadiging, middelhoog licht, binnen het object."""
    hsv = cv2.cvtColor(rgba[..., :3], cv2.COLOR_BGR2HSV)
    s, v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    m = ((s < 40) & (v > 80) & (rgba[..., 3] > 200)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # alleen grote vlakken (niet de witte tand of kralen)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 120 and not _tand(rgba, lab == i):
            keep[lab == i] = 1
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    return (keep * 255).astype(np.uint8)


def _tand(rgba, zone):
    """De slangentand van de flacon is ook licht en grijs-wit: warmer (geler) dan het verfvlak, dus overslaan."""
    b, g, r = [rgba[..., k][zone].astype(float).mean() for k in range(3)]
    return (r - b) > 18


def kleur(rgba, masker, rgb):
    bgr = rgba[..., :3].astype(np.float32)
    lum = bgr.mean(axis=2)
    gem = lum[masker > 0].mean()
    doel = np.array(rgb[::-1], np.float32)
    nieuw = np.clip(doel[None, None, :] * (lum / gem)[..., None], 0, 255)
    w = (cv2.GaussianBlur(masker, (3, 3), 0).astype(np.float32) / 255)[..., None]
    uit = rgba.copy()
    uit[..., :3] = (bgr * (1 - w) + nieuw * w).astype(np.uint8)
    return uit


def ward():
    """De kalebasjes voor het keuzevak, uit de al geknipte tegengif_dubbel.png en zijn masker (python3 tools/shani_items.py --ward)."""
    rgba = cv2.imread(os.path.join(UIT, 'tegengif_dubbel.png'), cv2.IMREAD_UNCHANGED)
    msk = cv2.imread(os.path.join(UIT, 'tegengif_dubbel_masker.png'), cv2.IMREAD_GRAYSCALE)
    for soort, rgb in WARDKLEUR.items():
        cv2.imwrite(os.path.join(UIT, 'ward_' + soort + '.png'), kleur(rgba, msk, rgb))


def main():
    os.makedirs(VB, exist_ok=True)
    for (im, m, box), naam in zip(knip(os.path.join(BRON, VEL_KALEBAS)), NAMEN_KALEBAS):
        maak(im, m, box, naam)
    for (im, m, box), naam in zip(knip(os.path.join(BRON, VEL_TEGENGIF)), NAMEN_TEGENGIF):
        rgba = maak(im, m, box, naam)
        msk = grijs_masker(rgba)
        cv2.imwrite(os.path.join(UIT, naam + '_masker.png'), msk)
        for gif, rgb in GIFKLEUR.items():
            if naam == 'tegengif_dubbel' and gif == 'schorpioen':
                continue   # de dubbele heeft voor de schorpioen een eigen vorm met een schorpioen erop
            cv2.imwrite(os.path.join(VB, naam + '_' + gif + '.png'), kleur(rgba, msk, rgb))
    im, m, box = knip(os.path.join(BRON, VEL_SCHORPIOEN))[1]
    naam = 'tegengif_dubbel_schorpioen'
    rgba = maak(im, m, box, naam)
    msk = grijs_masker(rgba)
    cv2.imwrite(os.path.join(UIT, naam + '_masker.png'), msk)
    cv2.imwrite(os.path.join(VB, 'tegengif_dubbel_schorpioen.png'), kleur(rgba, msk, GIFKLEUR['schorpioen']))
    ward()
    print('klaar:', sorted(os.listdir(UIT)))


if __name__ == '__main__':
    ward() if '--ward' in sys.argv else main()
