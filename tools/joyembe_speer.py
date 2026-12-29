#!/usr/bin/env python3
"""De ravenvleugel op de speer van Mwamba en Mwiba (notities/joyembe.md, "De ravenvleugel").

De kop komt uit Grok (enemies/schildbandiet/bron/wachten/ravenwapens_grok_*.jpg, de middelste van drie). De oude punt zit in
het lijfbeeld gebakken: vleugel() haalt hem weg en zet de nieuwe kop op dezelfde steel. Waar de punt per beeld zit, staat in
tools/joyembe_speer.json: [tip x, tip y, voet x, voet y], de voet is waar het staal in de steel gaat. Met
    python3 tools/joyembe_speer.py zoek
wordt die tabel opnieuw gemaakt uit de bronbeelden.

De vleugel is langer dan de oude punt en steekt vaak buiten het beeld. Dan krijgt het beeld een rand erbij, en die komt in
enemies/schildbandiet/wachten.json (links, boven, rechts, onder); index.html telt hem op bij dx, dy, w en h (lwLaag).
"""
import os, sys, json, glob, math
from functools import lru_cache
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import naar_hsv

HIER = os.path.dirname(os.path.abspath(__file__))
BRON = os.path.join(os.path.dirname(HIER), 'enemies/schildbandiet/bron')
TABEL = os.path.join(HIER, 'joyembe_speer.json')
GROK = BRON + '/wachten/ravenwapens_grok_0ccee5fe-cd62-4fbe-b035-18c2966c8cd6.jpg'
VAK = (880, 330, 1760, 620)      # de middelste kop in het origineel
SOK, AS = 118, 114               # waar het leer ophoudt en het staal begint, en de hoogte van de steel
MAAT = 0.205                     # van het origineel naar het sprite: de vleugel wordt zo'n 150 px, de oude punt was 90
TERUG = 32                       # zover schuift hij over de steel naar de hand, anders steekt hij na de sprong in de grond
FIJN = 3
# hier is de voet door zijn mouw smaller dan de tip, dus andersom
OMGEKEERD = ('lagen/lijf/lijf_099.png',)
LIGT = lambda pad: 'executie' in pad and (int(pad[-7:-4]) >= 14)     # de speer ligt op de grond: de veren omhoog


def staal(a):
    h, s, v = naar_hsv(a[..., :3])
    return (a[..., 3] > 128) & (s < .24) & (v > .36) & (v < .97)


def zoek(f, om=False):
    """De punt in een bronbeeld: het grootste lange stuk grijs staal; de smalle kant is de tip."""
    a = np.array(Image.open(f).convert('RGBA')).astype(float)
    m = cv2.morphologyEx(staal(a).astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n < 2 or st[1:, 4].max() < 140:
        return None
    y, x = np.nonzero(lab == 1 + st[1:, 4].argmax()); p = np.stack([x, y], 1).astype(float); mu = p.mean(0)
    _, V = np.linalg.eigh(np.cov(p.T)); d = V[:, 1]; t = (p - mu) @ d; q = (p - mu) @ V[:, 0]; L = np.ptp(t)
    if np.ptp(q[t > t.max() - .25 * L]) > np.ptp(q[t < t.min() + .25 * L]):
        d, t = -d, -t
    if om:
        d, t = -d, -t
    tip, voet = mu + d * t.max(), mu + d * t.min()
    # de steel is de echte as: zoek achter de voet het midden van het hout en leg de lijn daar doorheen
    h, s, v = naar_hsv(a[..., :3]); hout = (a[..., 3] > 128) & (h > 6) & (h < 40) & (s > .3) & (v > .14) & (v < .62)
    dw = np.array([-d[1], d[0]]); mid = []
    for u in range(14, 46, 2):
        r = [k for k in np.arange(-10, 10.5, .5) for c in [voet - d * u + dw * k] if 0 <= c[1] < a.shape[0] - .5 and 0 <= c[0] < a.shape[1] - .5 and hout[int(round(c[1])), int(round(c[0]))]]
        if 8 <= len(r) <= 30 and np.ptp(r) < 14: mid.append(np.mean(r))
    if len(mid) >= 5 and np.std(mid) < 2.2:
        k = float(np.clip(np.median(mid), -6, 6)); voet = voet + dw * k
    return [round(float(c), 1) for c in (*tip, *voet)]


@lru_cache(None)
def kop():
    """De vleugel los van het wit, zwart staal en rode veren, met een lijn zo dik als die van het sprite. Voorvermenigvuldigd, FIJN keer de spelmaat."""
    a = np.array(Image.open(GROK).convert('RGB').crop(VAK)).astype(float)
    wit = (a.min(2) > 200).astype('uint8'); n, lab = cv2.connectedComponents(wit)
    rand = np.unique(np.concatenate([lab[0], lab[-1], lab[:, -1]])); leeg = np.isin(lab, rand[rand > 0])
    al = cv2.GaussianBlur((~leeg).astype('float32'), (0, 0), 1)
    h, s, v = naar_hsv(a); rood = cv2.GaussianBlur(((s > .42) & ((h < 16) | (h > 340)) & (np.arange(a.shape[1]) > SOK + 60)).astype('float32'), (0, 0), 5)[..., None]
    ijzer = (np.arange(a.shape[1]) > SOK)[None, :, None]
    l = a.max(2, keepdims=True) / 255
    zwart = np.clip((l - .13) * 1.4, 0, 1) ** .95 * 240 * np.array([.97, .98, 1.04]) + 14
    rd = np.clip(l * 1.75, 0, 1) * np.array([205, 26, 30]) + np.clip(l - .62, 0, 1) * 160
    k = np.where(ijzer, zwart * (1 - rood) + rd * rood, a * 1.12)
    dik = cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    b = np.dstack([(k * al[..., None] + 12 * (dik - al)[..., None]), dik * 255]).astype('float32')
    b = np.pad(b, ((12, 12), (0, 12), (0, 0)))
    b[:, :int(SOK - 118 + 34) + 2] = 0                 # de getekende steel links van het leer: het sprite heeft zijn eigen steel
    q = MAAT * FIJN
    return cv2.resize(b, None, fx=q, fy=q, interpolation=cv2.INTER_AREA)


def vleugel(pad, im, tabel):
    """Geeft (beeld, marge): im met de vleugel in plaats van de oude punt. pad is het pad onder bron/."""
    if pad not in tabel:
        return im, None
    tx, ty, vx, vy = tabel[pad]; d = np.array([tx - vx, ty - vy]); L = np.hypot(*d); d /= L
    a = np.array(im.convert('RGBA')); bron = np.array(Image.open(os.path.join(BRON, pad)).convert('RGBA')).astype(float)
    H, W = a.shape[:2]; Y, X = np.mgrid[:H, :W]
    t = (X - vx) * d[0] + (Y - vy) * d[1]; n = abs((Y - vy) * d[0] - (X - vx) * d[1])
    strook = (t > -10) & (t < L + 8) & (n < 19)
    m = (strook & staal(bron)).astype('uint8'); m = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7))), np.ones((7, 7))) * strook * (a[..., 3] > 0)
    m = m.astype('uint8')
    if pad.endswith(('lijf/lijf_100.png', 'lijf/lijf_101.png')):            # een vergeten stuk wit naast de steel hoort bij zijn mantel
        m |= cv2.dilate((staal(bron) & (t > -70) & (t < 12) & (n < 45) & (n > 4)).astype('uint8'), np.ones((5, 5))) & (a[..., 3] > 0)
    vast = cv2.inpaint(a[..., 3].copy(), m, 5, cv2.INPAINT_TELEA) > 150      # wat achter de punt lag: lijf of niets
    rgb = cv2.inpaint(a[..., :3].copy(), m, 4, cv2.INPAINT_TELEA)
    a[..., :3] = np.where(m[..., None] > 0, rgb, a[..., :3]); a[(m > 0) & ~vast] = 0
    nr, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype('uint8'))    # losse restjes van de weerhaken
    for i in range(1, nr):
        if st[i, 4] < 90 and strook[lab == i].mean() > .3: a[lab == i] = 0
    P = 190; k = kop(); hoek = 1 if not LIGT(pad) else -1
    wx, wy = vx - d[0] * TERUG, vy - d[1] * TERUG
    # as van de kop langs d; de veren naar onder als hij naar links wijst (en meedraaiend de snijkant van de slag)
    e = np.array([d[1], -d[0]]) * hoek; plat = 1 if hoek > 0 else .8
    q = 1 / (MAAT * FIJN) ; F = FIJN
    ox, oy = SOK * MAAT * F, (AS + 12) * MAAT * F
    M = np.array([[d[0], e[0] * plat, 0], [d[1], e[1] * plat, 0]], float)
    M[:, 2] = np.array([(wx + P) * F, (wy + P) * F]) - M[:, :2] @ np.array([ox, oy])
    laag = cv2.warpAffine(k, M, ((W + 2 * P) * F, (H + 2 * P) * F), flags=cv2.INTER_LINEAR)
    laag = cv2.resize(laag, (W + 2 * P, H + 2 * P), interpolation=cv2.INTER_AREA)
    o = np.pad(a, ((P, P), (P, P), (0, 0))).astype('float32'); oa = o[..., 3:] / 255; la = laag[..., 3:] / 255
    na = la + oa * (1 - la); rgb = (laag[..., :3] + o[..., :3] * oa * (1 - la)) / np.maximum(na, 1e-4)
    uit = np.dstack([rgb, na * 255]).clip(0, 255).round().astype('uint8')
    y, x = np.nonzero(uit[..., 3] > 0)
    # nooit kleiner dan het oude beeld: dan hoeft de marge alleen groter te maken; even, zodat het halve beeld klopt
    ev = lambda c: int(math.ceil(max(0, c) / 2) * 2)
    r = [ev(P - x.min()), ev(P - y.min()), ev(x.max() + 1 - P - W), ev(y.max() + 1 - P - H)]
    return Image.fromarray(uit[P - r[1]:P + H + r[3], P - r[0]:P + W + r[2]]), r


def main():
    fs = sorted(glob.glob(BRON + '/lagen/lijf/lijf_*.png') + glob.glob(BRON + '/executie/lagen/lijf_*.png') + glob.glob(BRON + '/executie/lagen/schildman_*.png'))
    uit = {}
    for f in fs:
        pad = os.path.relpath(f, BRON); p = zoek(f, pad in OMGEKEERD)
        if p: uit[pad] = p
    with open(TABEL, 'w') as f:
        f.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in uit.items()) + '\n}\n')
    print(len(uit), 'beelden met een speerpunt')


if __name__ == '__main__':
    main()
