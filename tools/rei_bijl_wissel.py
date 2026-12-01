#!/usr/bin/env python3
"""Zet de nieuwe bijl (de tandenknots, Grok-post c36ea7db) in alle frames van Reinier 1, in plaats van de oude.

De oude bijl staat in elk frame als een vast plaatje, alleen gedraaid, geschaald en verschoven. Per frame zoekt dit
script hem terug zoals tools/rei_gloed.py (SIFT op enemies/reinier/gloed/bron/bijl_oud.png, eerst draaien en schalen,
anders een vrije vervorming), haalt de zichtbare oude bijl weg en legt de nieuwe met dezelfde transformatie neer:
onder het lijf, zodat zijn handen en lijf ervoor blijven, en in het gat waar de oude bijl zat. Wat de oude bijl
bedekte en de nieuwe niet (vooral het oude blad en de slagtand) wordt doorzichtig als het aan de achtergrond grenst,
en ingekleurd uit de rand (cv2.inpaint) als het in zijn lijf ligt.

De nieuwe bijl ligt in het assenstelsel van de oude: de punt links op dezelfde plek, de as op dezelfde hoogte en even
lang tot het eind van de kop (`SCHAAL`), dus waar de oude kop zat zit nu de knotskop.

Bron: enemies/reinier/bron/<frame>.webp (de frames van voor rei_opfris.py). De oude bron gaat een keer naar
enemies/reinier/bron/bijl_oud/ (blijft bewaard; het script werkt altijd vanuit daar, dus opnieuw draaien kan).
Daarna: tools/rei_opfris.py, tools/rei_gloed.py (die nu bijl.png/blad.png/scheur.png van de nieuwe bijl gebruikt,
gemaakt door dit script), gen-offline-manifest.py.

  python3 tools/rei_bijl_wissel.py                  alle frames
  python3 tools/rei_bijl_wissel.py u10 d24          alleen deze frames
  python3 tools/rei_bijl_wissel.py --blad map       een contactblad per frame (oud naast nieuw) om na te kijken
Nodig: opencv-python-headless, numpy, pillow.
"""
import json, os, shutil, sys
import numpy as np
import cv2
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rei_gloed as RG

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
REI = os.path.join(ROOT, 'enemies', 'reinier')
BRON = os.path.join(REI, 'bron')
OUD = os.path.join(BRON, 'bijl_oud')
GBRON = os.path.join(REI, 'gloed', 'bron')
NIEUW = os.path.join(ROOT, 'design', 'kovu', 'bron', 'bijl_nieuw.png')

OUD_TIP, OUD_AS = (6, 176), 175.0         # de punt en de as van de oude bijl in bijl_oud.png
PAD = 70                                  # extra ruimte om het oude canvas: de knotskop en de wimpel zijn hoger


def nieuwe_in_oud():
    """De nieuwe bijl in het assenstelsel van de oude (canvas vergroot met PAD): beeld en de matrix nieuw -> oud."""
    oud = np.array(Image.open(os.path.join(GBRON, 'bijl_oud.png')).convert('RGBA'))
    nw = np.array(Image.open(NIEUW).convert('RGBA'))
    a = nw[..., 3] > 128
    ys, xs = np.where(a)
    tip = (xs.min(), float(np.median(ys[xs <= xs.min() + 2])))
    oa = oud[..., 3] > 128
    oud_len = np.where(oa.any(0))[0].max() - OUD_TIP[0]
    s = oud_len / (xs.max() - tip[0])
    M = np.float32([[s, 0, OUD_TIP[0] - s * tip[0] + PAD], [0, s, OUD_AS - s * tip[1] + PAD]])
    H, W = oud.shape[0] + 2 * PAD, oud.shape[1] + 2 * PAD
    beeld = cv2.warpAffine(nw, M, (W, H), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0))
    return beeld, s


def maak_bron_gloed(beeld):
    """bijl.png, blad.png en scheur.png voor rei_gloed.py, van de nieuwe bijl (zelfde canvas als `beeld`)."""
    rgb = beeld[..., :3].astype(int); a = beeld[..., 3] > 128
    mx, mn = rgb.max(2), rgb.min(2)
    H, W = a.shape
    # de kop: alles vanaf de knots (rechts van de ijzeren ring voor de kraag), zonder de wimpel onderaan
    groen = (rgb[..., 1] > rgb[..., 0] + 40) & (rgb[..., 1] > rgb[..., 2] + 20)
    kolom = np.where(a.any(0))[0]
    x_kop = int(kolom.min() + 0.60 * (kolom.max() - kolom.min()))
    kop = a.copy(); kop[:, :x_kop] = False
    as_y = int(np.median(np.where(a[:, kolom.min() + 40])[0]))
    wimpel = groen & (np.arange(H)[:, None] > as_y + 0.09 * W)
    kop &= ~cv2.dilate(wimpel.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    kop = cv2.morphologyEx(kop.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    # de scheuren: donkere lijntjes binnen in het blad (grijs staal boven de as)
    grijs = a & ((mx - mn) < 28) & (mx > 70) & (np.arange(H)[:, None] < as_y - 0.03 * W)
    n, lab, st, _ = cv2.connectedComponentsWithStats(grijs.astype(np.uint8))
    blad = (lab == (1 + int(np.argmax(st[1:, 4])))).astype(np.uint8) if n > 1 else grijs.astype(np.uint8)
    blad = cv2.morphologyEx(blad, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cs, _ = cv2.findContours(blad, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    vul = np.zeros_like(blad); cv2.drawContours(vul, cs, -1, 1, -1)
    binnen = cv2.erode(vul, np.ones((9, 9), np.uint8)) > 0
    sch = ((mx < 90) & binnen).astype(np.uint8)
    skel = np.zeros_like(sch); el = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3)); t = sch.copy()
    while t.any():
        e = cv2.erode(t, el); skel |= (t - cv2.dilate(e, el)); t = e
    n, lab, st, _ = cv2.connectedComponentsWithStats(skel, 8)
    sch = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 15]).astype(np.uint8)
    sch = cv2.dilate(sch, np.ones((2, 2), np.uint8))
    Image.fromarray(beeld).save(os.path.join(GBRON, 'bijl.png'))
    Image.fromarray((kop * 255).astype(np.uint8)).save(os.path.join(GBRON, 'blad.png'))
    Image.fromarray((sch * 255).astype(np.uint8)).save(os.path.join(GBRON, 'scheur.png'))


def wissel(F, r, nieuw):
    """F: frame RGBA (uint8). r: uitkomst van RG.pas op de oude bijl. nieuw: de nieuwe bijl in oud-coördinaten + PAD."""
    h, w = F.shape[:2]
    A = r['A'].astype(np.float64)                         # sjabloon (oud * TS, eventueel gespiegeld) -> frame
    TS = RG.TS
    Wo = RG.laad_bron_breedte                             # breedte van het (verkleinde) sjabloon, voor de spiegeling
    # oud-coördinaat p -> sjabloon: TS * p (of gespiegeld: TS * (Wo-1-px, py)); nieuw-canvas q -> oud: q - PAD
    if r['flip']:
        S = np.array([[-TS, 0, Wo - 1 + TS * PAD], [0, TS, -TS * PAD], [0, 0, 1]])
    else:
        S = np.array([[TS, 0, -TS * PAD], [0, TS, -TS * PAD], [0, 0, 1]])
    M = (np.vstack([A, [0, 0, 1]]) @ S)[:2]
    N = cv2.warpAffine(nieuw, M.astype(np.float32), (w, h), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0))
    na = N[..., 3] / 255.0
    # de oude bijl die het frame laat zien, een tikje ruimer (zijn omlijning en de zachte rand gaan mee)
    oudz = cv2.dilate(r['zicht'].astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (r['W'][..., 3] > 20)
    oudz |= cv2.dilate((r['W'][..., 3] > 200).astype(np.uint8) & r['zicht'].astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (F[..., 3] < 255)
    G = F.copy()
    G[oudz] = 0
    # gaten: waar de oude bijl zat en de nieuwe niet komt
    gat = oudz & (na < 0.5)
    n, lab = cv2.connectedComponents(gat.astype(np.uint8), connectivity=8)
    vul = np.zeros((h, w), bool)
    leeg = F[..., 3] < 40
    for i in range(1, n):
        m = lab == i
        rand = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~m & ~oudz
        if rand.sum() == 0:
            continue
        if leeg[rand].mean() < 0.35:                      # vooral lijf eromheen: inkleuren
            vul |= m
    if vul.any():
        rgb = cv2.inpaint(np.ascontiguousarray(F[..., :3]), vul.astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
        G[vul, :3] = rgb[vul]
        G[vul, 3] = 255
    # de nieuwe bijl onder het frame
    out = N.astype(np.float32) / 255.0
    g = G.astype(np.float32) / 255.0
    a = g[..., 3:4] + out[..., 3:4] * (1 - g[..., 3:4])
    rgb = (g[..., :3] * g[..., 3:4] + out[..., :3] * out[..., 3:4] * (1 - g[..., 3:4])) / np.maximum(a, 1e-6)
    return (np.clip(np.concatenate([rgb, a], 2), 0, 1) * 255).astype(np.uint8)


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    blad_map = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    if blad_map in args:
        args.remove(blad_map)
    os.makedirs(OUD, exist_ok=True)
    for f in os.listdir(BRON):                            # een keer de oude bron bewaren
        if f.endswith('.webp') and not os.path.exists(os.path.join(OUD, f)):
            shutil.copy2(os.path.join(BRON, f), os.path.join(OUD, f))
    if not os.path.exists(os.path.join(GBRON, 'bijl_oud.png')):
        for n in ('bijl', 'blad', 'scheur'):
            shutil.copy2(os.path.join(GBRON, n + '.png'), os.path.join(GBRON, n + '_oud.png'))
    # het sjabloon van rei_gloed op de oude bijl laten zoeken
    RG.BRON_NAMEN = ('bijl_oud.png', 'blad_oud.png', 'scheur_oud.png')
    sjab = RG.laad_bron()
    nieuw, s = nieuwe_in_oud()
    maak_bron_gloed(nieuw)
    namen = args or sorted(f[:-5] for f in os.listdir(OUD) if f.endswith('.webp'))
    goed, mis = [], []
    if blad_map:
        os.makedirs(blad_map, exist_ok=True)
    for naam in namen:
        F = np.array(Image.open(os.path.join(OUD, naam + '.webp')).convert('RGBA'))
        r = RG.pas(sjab, F, False)
        if r is None or r['gelijk'] < RG.GELIJK_MIN or abs(r['schaal'] - 0.303) > 0.004:
            r2 = RG.pas(sjab, F, True)
            if r2 and (r is None or r2['gelijk'] > r['gelijk']):
                r = r2
        if r is None or r['gelijk'] < RG.GELIJK_MIN:
            mis.append(naam)
            Image.fromarray(F).save(os.path.join(BRON, naam + '.webp'), 'WEBP', lossless=True, method=6)
            continue
        uit = wissel(F, r, nieuw)
        Image.fromarray(uit).save(os.path.join(BRON, naam + '.webp'), 'WEBP', lossless=True, method=6)
        goed.append(naam)
        if blad_map:
            zand = Image.new('RGBA', (F.shape[1] * 2, F.shape[0]), (214, 176, 120, 255))
            zand.alpha_composite(Image.fromarray(F), (0, 0)); zand.alpha_composite(Image.fromarray(uit), (F.shape[1], 0))
            zand.convert('RGB').save(os.path.join(blad_map, naam + '.png'))
    json.dump({'nieuw': goed, 'oude_bijl_gebleven': mis}, open(os.path.join(REI, 'gloed', 'bron', 'wissel.json'), 'w'), indent=1)
    print(f'{len(goed)} frames met de nieuwe bijl, {len(mis)} niet gevonden (oude bijl gebleven): {" ".join(mis)}  (schaal {s:.3f})')


if __name__ == '__main__':
    main()
