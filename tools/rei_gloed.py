#!/usr/bin/env python3
"""De groene gloed op de bijl van Reinier 1: per frame een gloedplaatje.

De nieuwe bijl staat in elk frame als een vast plaatje (de bijl uit de Animeer tool), alleen gedraaid, geschaald en
verschoven. Dit script zoekt per frame waar hij staat (SIFT op het bronplaatje, eerst draaien en schalen, anders een
vrije vervorming voor de draai met zijn rug naar de camera) en legt daar het blad en de twee scheuren uit de bron op.
Alleen waar het frame ook echt de bijl laat zien telt het mee, zodat een hand of zijn lijf voor de bijl de gloed afdekt.

Uit: enemies/reinier/gloed/<frame>.webp, even groot als het frame maar twee keer zo breed:
  links  de waas om het blad (de stand "waas 6" uit de proef), zonder de bijl zelf, die blijft zichtbaar;
  rechts de twee scheuren in groen met hun licht ("licht scheuren 0,60").
En enemies/reinier/gloed/gloed.json: welke frames een gloedplaatje hebben.

Bron: enemies/reinier/gloed/bron/ (bijl.png, blad.png en scheur.png, uit het plaatje van Tom, de bijl met een blad).
Nodig: opencv-python-headless, numpy, pillow. Na een nieuwe export van Reinier opnieuw draaien, daarna
gen-offline-manifest.py.

  python3 tools/rei_gloed.py            alle frames
  python3 tools/rei_gloed.py --blad map een contactblad met elk frame en zijn gloed, om na te kijken
"""
import json, os, sys
import numpy as np
import cv2
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
REI = os.path.join(ROOT, 'enemies', 'reinier')
BRON = os.path.join(REI, 'gloed', 'bron')
UIT = os.path.join(REI, 'gloed')

# de stand uit de proef (in bronpixels; de bijl staat in het spel op zo'n 0,303 van de bron)
WAAS_KLEUR, WAAS_WIJD_KLEUR = (47, 224, 58), (34, 200, 50)
WAAS_BLUR, WAAS_WIJD_BLUR = 16, 40          # sigma in bronpixels
WAAS_A, WAAS_WIJD_A = 0.66, 0.33
SCH_KLEUR, SCH_LICHT_KLEUR, SCH_WIJD_KLEUR = (110, 230, 74), (92, 255, 58), (47, 224, 58)
SCH_A, SCH_LICHT_A, SCH_WIJD_A = 0.92, 0.30, 0.30
SCH_LICHT_BLUR, SCH_WIJD_BLUR = 7, 20
GELIJK_MIN = 0.6                            # zo veel van de gepaste bijl moet het frame laten zien, anders geen gloed
TS = 0.4                                    # het sjabloon op deze maat (dicht bij de spelmaat)
BRON_NAMEN = ('bijl.png', 'blad.png', 'scheur.png')   # rei_bijl_wissel.py zoekt hiermee de oude bijl (de *_oud.png)
laad_bron_breedte = None                    # de breedte van het sjabloon (gezet door laad_bron)

sift = cv2.SIFT_create(nfeatures=4000, contrastThreshold=0.02)
bf = cv2.BFMatcher()


def grijs(rgba):
    g = cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2GRAY)
    g[rgba[..., 3] < 128] = 0
    return g


def laad_bron():
    global laad_bron_breedte
    bijl = np.array(Image.open(os.path.join(BRON, BRON_NAMEN[0])).convert('RGBA'))
    blad = np.array(Image.open(os.path.join(BRON, BRON_NAMEN[1])).convert('L'))
    sch = np.array(Image.open(os.path.join(BRON, BRON_NAMEN[2])).convert('L'))
    k = lambda a, interp=cv2.INTER_AREA: cv2.resize(a, None, fx=TS, fy=TS, interpolation=interp)
    laad_bron_breedte = k(bijl).shape[1]
    sjab = {}
    for flip in (0, 1):
        f = (lambda a: a[:, ::-1].copy()) if flip else (lambda a: a)
        t = f(k(bijl))
        kp, ds = sift.detectAndCompute(grijs(t), (t[..., 3] > 128).astype(np.uint8))
        sjab[flip] = dict(t=t, kp=kp, ds=ds, blad=f(k(blad)), sch=f(k(sch, cv2.INTER_LINEAR)))
    return sjab


def pas(sjab, F, vrij):
    F2 = cv2.resize(F, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    kf, df = sift.detectAndCompute(grijs(F2), (F2[..., 3] > 128).astype(np.uint8))
    best = None
    if df is None:
        return None
    for flip, s in sjab.items():
        m = bf.knnMatch(s['ds'], df, k=2)
        goed = [a for a, b in (x for x in m if len(x) == 2) if a.distance < 0.78 * b.distance]
        if len(goed) < 6:
            continue
        src = np.float32([s['kp'][g.queryIdx].pt for g in goed])
        dst = np.float32([kf[g.trainIdx].pt for g in goed]) / 2
        schat = cv2.estimateAffine2D if vrij else cv2.estimateAffinePartial2D
        A, inl = schat(src, dst, method=cv2.RANSAC, ransacReprojThreshold=2.5, maxIters=5000, confidence=0.999)
        if A is None:
            continue
        n = int(inl.sum())
        if best is None or n > best[0]:
            best = (n, flip, A)
    if best is None:
        return None
    n, flip, A = best
    s = sjab[flip]
    h, w = F.shape[:2]
    W = cv2.warpAffine(s['t'], A, (w, h), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    ax = W[..., 3] > 200
    diff = np.abs(W[..., :3].astype(int) - F[..., :3].astype(int)).sum(2)
    zicht = ax & (F[..., 3] > 200) & (diff < 90)          # waar het frame de bijl ook echt laat zien
    gelijk = zicht.sum() / max(1, ax.sum())
    schaal = float(np.sqrt(abs(np.linalg.det(A[:, :2])))) * TS
    return dict(flip=flip, A=A, gelijk=float(gelijk), schaal=schaal, zicht=zicht, W=W, s=s)


def gekleurd(alpha, kleur):
    h, w = alpha.shape
    rgba = np.zeros((h, w, 4), np.float32)
    rgba[..., :3] = kleur
    rgba[..., 3] = alpha
    return rgba


def over(onder, boven):                                     # source-over in floats (alpha 0..1)
    a = boven[..., 3:4] + onder[..., 3:4] * (1 - boven[..., 3:4])
    rgb = (boven[..., :3] * boven[..., 3:4] + onder[..., :3] * onder[..., 3:4] * (1 - boven[..., 3:4])) / np.maximum(a, 1e-6)
    return np.concatenate([rgb, a], 2)


def blur(m, sigma):
    if sigma < 0.3:
        return m
    return cv2.GaussianBlur(m, (0, 0), sigma)


def bak(r, F):
    h, w = F.shape[:2]
    A, s, zicht = r['A'], r['s'], r['zicht']
    k = r['schaal']                                         # bron naar frame
    blad = cv2.warpAffine(s['blad'], A, (w, h), flags=cv2.INTER_LINEAR) / 255.0
    sch = cv2.warpAffine(s['sch'], A, (w, h), flags=cv2.INTER_LINEAR) / 255.0
    zichtF = zicht.astype(np.float32)
    zichtR = cv2.dilate(zicht.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    bladZ = blad * zichtR
    schZ = np.clip(sch * 2.2, 0, 1) * zichtR               # de scheur wordt in het spel dun: wat dikker en alleen waar de bijl te zien is
    # links: de waas, met de zichtbare bijl eruit (de bijl blijft zelf zichtbaar, zoals in de proef)
    waas = gekleurd(np.clip(blur(bladZ, WAAS_WIJD_BLUR * k), 0, 1) * WAAS_WIJD_A, WAAS_WIJD_KLEUR)
    waas = over(waas, gekleurd(np.clip(blur(bladZ, WAAS_BLUR * k) * 1.6, 0, 1) * WAAS_A, WAAS_KLEUR))
    bijlZ = (r['W'][..., 3] / 255.0) * zichtR
    waas[..., 3] *= (1 - np.clip(bijlZ, 0, 1))
    # rechts: de scheuren met hun licht
    sc = gekleurd(np.clip(blur(schZ, SCH_WIJD_BLUR * k) * 3, 0, 1) * SCH_WIJD_A, SCH_WIJD_KLEUR)
    sc = over(sc, gekleurd(np.clip(blur(schZ, SCH_LICHT_BLUR * k) * 2, 0, 1) * SCH_LICHT_A, SCH_LICHT_KLEUR))
    sc = over(sc, gekleurd(schZ * SCH_A, SCH_KLEUR))
    sc[..., 3] *= (F[..., 3] > 0)                           # niet buiten het frame
    uit = np.concatenate([waas, sc], 1)
    rgba = np.clip(np.concatenate([uit[..., :3], uit[..., 3:4] * 255], 2), 0, 255).astype(np.uint8)
    rgba[..., :3][rgba[..., 3] == 0] = 0
    return rgba


def frames():
    d = json.load(open(os.path.join(REI, 'reinier.json')))
    namen = set()
    for v in d.values():
        if isinstance(v, list):
            if v and isinstance(v[0], list) and v[0] and isinstance(v[0][0], str):
                namen |= {x[0] for x in v}
            elif v and isinstance(v[0], str):
                namen.add(v[0])
        elif isinstance(v, dict):
            for x in v.values():
                if isinstance(x, list) and x and isinstance(x[0], str):
                    namen.add(x[0])
    return sorted(namen)


def main():
    blad_map = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    sjab = laad_bron()
    os.makedirs(UIT, exist_ok=True)
    for f in os.listdir(UIT):
        if f.endswith('.webp'):
            os.remove(os.path.join(UIT, f))
    met, zonder, proef = [], [], []
    for naam in frames():
        # de frames van voor tools/rei_opfris.py (zelfde bijl op dezelfde plek, zonder contour en scherpte): daarop
        # vindt SIFT de bijl het best terug; zonder bron/ het frame zelf
        pad = os.path.join(REI, 'bron', naam + '.webp')
        F = np.array(Image.open(pad if os.path.exists(pad) else os.path.join(REI, naam + '.webp')).convert('RGBA'))
        r = pas(sjab, F, False)
        if r is None or r['gelijk'] < GELIJK_MIN or abs(r['schaal'] - 0.303) > 0.004:
            r2 = pas(sjab, F, True)
            if r2 and (r is None or r2['gelijk'] > r['gelijk']):
                r = r2
        if r is None or r['gelijk'] < GELIJK_MIN:
            zonder.append(naam)
            continue
        g = bak(r, F)
        Image.fromarray(g).save(os.path.join(UIT, naam + '.webp'), 'WEBP', lossless=True, method=6)
        met.append(naam)
        if blad_map:
            proef.append((naam, F, g))
    json.dump({'frames': met}, open(os.path.join(UIT, 'gloed.json'), 'w'))
    print(f'{len(met)} frames met gloed, {len(zonder)} zonder (de bijl niet te zien): {" ".join(zonder)}')
    if blad_map:
        os.makedirs(blad_map, exist_ok=True)
        per = 12
        for i in range(0, len(proef), per):
            stuk = proef[i:i + per]
            W = sum(f.shape[1] for _, f, _ in stuk); H = max(f.shape[0] for _, f, _ in stuk)
            c = Image.new('RGBA', (W, H), (150, 90, 60, 255)); x = 0
            for naam, f, g in stuk:
                w = f.shape[1]
                c.alpha_composite(Image.fromarray(f), (x, 0))
                c.alpha_composite(Image.fromarray(g[:, :w]), (x, 0))
                c.alpha_composite(Image.fromarray(g[:, w:]), (x, 0))
                x += w
            c.convert('RGB').save(os.path.join(blad_map, f'blad_{i // per:02d}.jpg'), quality=80)


if __name__ == '__main__':
    main()
