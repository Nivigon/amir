#!/usr/bin/env python3
"""Knipt de koereiger (de witte vogel) uit de vier Grok-clips in design/koereiger/bron/ (zie notities/koereiger.md).

Per set een vel (design/koereiger/<set>.webp) en samen een koereiger.json. De clips hebben 24 beelden per seconde. Het rustige werk
(idle, poetsen, eten) neemt daar elk tweede van (fps 12); het schrikken en de vleugelslag nemen ze waar het telt allemaal.
Bijna gelijke beelden na elkaar worden er een met een langere tel (geheugen).
De vogel staat in elke set op dezelfde maat (STAAND px van kruin tot tenen, 1,6 keer de maat in het spel) en met zijn
voeten op het anker (px, py); bij de vlucht is het anker de punt van de snavel.

    pip install opencv-python-headless pillow
    python3 tools/koereiger_knip.py          # daarna gen-offline-manifest.py zodra het spel ze gebruikt
"""
import glob, json, os, subprocess
import cv2, numpy as np
from PIL import Image

MAP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'design', 'koereiger')
STAAND = 124
RAND = 3
KOLOMMEN = 8
# het witte ooglid bij het knipperen (beeld op 12 per seconde: midden van het oog in de clip), wordt zandkleurig
OOGLID = {22: (532, 150), 23: (528, 159), 24: (524, 161), 25: (520, 160), 63: (536, 154), 64: (538, 151)}
# de punt van de snavel in de vluchtclip (beeld op 24 per seconde), ongeveer; wordt per beeld op de pixel gezocht
SNAVEL = {84: (414, 331), 86: (369, 277), 88: (337, 228), 90: (321, 211), 92: (308, 207)}


def lees(nr):
    f = glob.glob(os.path.join(MAP, 'bron', f'{nr}_*.mp4'))[0]
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                             'stream=width,height', '-of', 'csv=p=0:s=x', f]).split()[0].split(b'x')[:2])
    d = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-map', '0:v:0', '-vf',
                                 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'])
    return np.frombuffer(d, np.uint8).reshape(-1, h, w, 3)


def key(c, vlucht=False):
    """Magenta eruit: dekking uit min(rood, blauw) min groen tegen de gemeten achtergrond (die verloopt in de clip)."""
    f = c.astype(np.float32)
    bg = np.median(f[8:90, 8:-8].reshape(-1, 3), 0) if not vlucht else np.median(f[120:680, 1080:1270].reshape(-1, 3), 0)
    m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]
    mb = min(bg[0], bg[2]) - bg[1]
    al = np.clip((mb - 28 - m) / (mb - 55), 0, 1)
    q = np.clip((f - bg * (1 - al[..., None])) / np.maximum(al, .15)[..., None], 0, 255)
    b, g, r = q[..., 0].copy(), q[..., 1].copy(), q[..., 2].copy()
    roze = np.minimum(b, r) > g                                   # de vogel heeft nergens roze
    b = np.where(roze, np.minimum(b, g), b)
    r = np.where(roze, np.minimum(r, g * 1.12), r)
    if vlucht:                                                    # Grok gaf de vleugels een groene zweem
        licht = np.clip((r - 110) / 40, 0, 1)
        g = g - np.maximum(g - r * .93, 0) * licht
        creme = np.clip((b / np.maximum(r, 1) - .45) / .1, 0, 1) * licht
        b = np.maximum(b, r * .78 * creme)
        geel = (b < 130) & (r > 120) & (g > .8 * r)               # en in een beeld een groene snavel en kruin
        g = np.where(geel, .7 * r, g)
        r = np.where(geel & (r > 170), np.maximum(r, 220), r)
    return np.dstack([np.clip(np.dstack([b, g, r]) * .97, 0, 255) * al[..., None], al]).astype(np.float32)   # voorvermenigvuldigd


def voeten(f):
    a = f[..., 3] > .5
    y = np.where(a.sum(1) > 2)[0]
    v = np.where(a[y.max() - 34:y.max() + 1].any(0))[0]
    return y.min(), y.max(), (v.min() + v.max()) / 2


def ooglid(c, i):
    cx, cy = OOGLID[i]
    yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
    w = ((((xx - cx) / 13) ** 2 + ((yy - cy) / 11) ** 2 < 1) & (c.min(2) > 135)).astype(np.float32)
    w = cv2.GaussianBlur(w, (0, 0), 1)[..., None]
    return np.clip(c * (1 - w) + c * np.float32([.66, .80, .90]) * w, 0, 255).astype(np.uint8)


def op_maat(beelden, ankers, s):
    """Schaal, zet elk beeld met zijn anker op hetzelfde punt en snij alles op het gezamenlijke kader."""
    x0 = y0 = 1e9; x1 = y1 = -1e9
    for f, (ax, ay) in zip(beelden, ankers):
        ys, xs = np.where(f[..., 3] > .05)
        x0, x1 = min(x0, (xs.min() - ax) * s), max(x1, (xs.max() + 1 - ax) * s)
        y0, y1 = min(y0, (ys.min() - ay) * s), max(y1, (ys.max() + 1 - ay) * s)
    px, py = int(np.ceil(-x0)) + RAND, int(np.ceil(-y0)) + RAND
    w, h = int(np.ceil(x1)) + px + RAND, int(np.ceil(y1)) + py + RAND
    uit = []
    for f, (ax, ay) in zip(beelden, ankers):
        g = cv2.GaussianBlur(f, (0, 0), .42 / s)                  # zacht verkleinen, zonder kartels
        uit.append(cv2.warpAffine(g, np.float32([[s, 0, px - ax * s], [0, s, py - ay * s]]), (w, h), flags=cv2.INTER_LINEAR))
    return uit, px, py, w, h


def dun_uit(beelden, drempel):
    """Neem een beeld alleen op als het zichtbaar verschilt van het vorige; anders blijft dat langer staan."""
    houd, tel = [0], [1]
    for i in range(1, len(beelden)):
        a, b = beelden[houd[-1]], beelden[i]
        d = np.abs(a - b).max(2)
        d[..., ] = np.maximum(np.abs(a[..., :3] - b[..., :3]).max(2), np.abs(a[..., 3] - b[..., 3]) * 255)
        if d[(a[..., 3] > .1) | (b[..., 3] > .1)].mean() < drempel:
            tel[-1] += 1
        else:
            houd.append(i); tel.append(1)
    return houd, tel


def vel(naam, beelden, w, h):
    n = len(beelden); k = min(KOLOMMEN, n); r = -(-n // k)
    v = np.zeros((r * h, k * w, 4), np.uint8)
    for i, f in enumerate(beelden):
        a = f[..., 3:]
        kleur = np.where(a > .01, f[..., :3] / np.maximum(a, .01), 0)
        y, x = i // k * h, i % k * w
        v[y:y + h, x:x + w] = np.clip(np.dstack([kleur[..., ::-1], a * 255]) + .5, 0, 255).astype(np.uint8)
    Image.fromarray(v).save(os.path.join(MAP, naam + '.webp'), lossless=True, method=6)
    return k


def main():
    meta = {'staand': STAAND, 'fps': 12, 'sets': {}}

    def zet(naam, beelden, ankers, s, drempel=0., **extra):
        b, px, py, w, h = op_maat(beelden, ankers, s)
        houd, tel = dun_uit(b, drempel) if drempel else (list(range(len(b))), [1] * len(b))
        k = vel(naam, [b[i] for i in houd], w, h)
        meta['sets'][naam] = dict(w=w, h=h, px=px, py=py, n=len(houd), kol=k, tel=tel, **extra)
        print(f'{naam}: {len(beelden)} beelden, {len(houd)} over, kader {w} x {h}, {w * h * 4 * len(houd) / 1e6:.1f} MB')

    for naam, nr, tot, drempel in (('idle', 1, 72, 2.2), ('poetsen', 2, 72, 2.2)):
        c = lees(nr)
        ruw = [ooglid(c[2 * i], i) if naam == 'idle' and i in OOGLID else c[2 * i] for i in range(tot)]
        k = [key(f) for f in ruw]
        b0, b1, x = voeten(k[0])
        zet(naam, k, [(x, b1)] * len(k), STAAND / (b1 - b0), drempel)

    # eten op de grond: het anker blijft op de voeten van het eerste beeld, de stapjes zitten in de beelden zelf
    c = lees(4)
    k = [key(c[2 * i]) for i in range(64)]
    b0, b1, x = voeten(k[0]); _, _, xe = voeten(k[-1])
    s = STAAND / (b1 - b0)
    houd = list(range(2, 58))
    zet('eten', [k[i] for i in houd], [(x, b1)] * len(houd), s, 1.6, stap=round(float((xe - x) * s), 1),
        lus=[12, 41], pik=[[9, 16], [38, 46]])

    # schrikken en afzetten (voeten op het anker), en de vleugelslag (snavel op het anker)
    c = lees(3)
    k0 = key(c[0], True)
    b0, b1, x = voeten(k0); s = STAAND / (b1 - b0)
    nrs = [8, 9, 10, 12, 14, 66, 68, 70, 72] + list(range(74, 80)) + [80, 82]
    zet('schrik', [key(c[i], True) for i in nrs], [(x, b1)] * len(nrs), s, clip=nrs)
    meta['sets']['schrik'].update(fps=50, tel=[1, 1, 1, 3, 6] + [1] * 12)      # goedgekeurd door Tom op 26-12-2026
    lus, ank = [], []
    for i in range(84, 93):                                      # 93 is boven afgesneden, daarna begint de slag opnieuw
        sx, sy = SNAVEL[i] if i in SNAVEL else [int((p + q) / 2) for p, q in zip(SNAVEL[i - 1], SNAVEL.get(i + 1, (300, 200)))]
        f = key(c[i], True)
        a = f[sy - 14:sy + 15, sx - 25:sx + 30, 3] > .5
        kol = np.where(a.any(0))[0].min(); rij = np.where(a[:, kol])[0].mean()
        lus.append(f); ank.append((sx - 25 + kol, sy - 14 + rij))
    zet('vlucht', lus, ank, s, los=[round(float((ank[0][0] - x) * s), 1), round(float((ank[0][1] - b1) * s), 1)])
    meta['sets']['vlucht'].update(fps=50, tel=[2] + [1] * 8)     # tien tellen per slag, vijf slagen per seconde
    print('snavel', [(int(p), int(q)) for p, q in ank])

    # een blaadje in drie tinten groen, 24 x 14
    blad = np.zeros((14, 72, 4), np.uint8)
    for j, kl in enumerate([(150, 150, 72), (172, 168, 84), (136, 132, 66)]):
        q = np.linspace(0, 2 * np.pi, 40)
        p = np.stack([12 + 10.5 * np.cos(q), 7 + 4.4 * np.sin(q) * (1 - .35 * np.cos(q))], 1)
        g = np.zeros((14 * 8, 24 * 8, 4), np.uint8); pp = [(p * 8).astype(np.int32)]
        cv2.fillPoly(g, pp, (*kl, 255)); cv2.polylines(g, pp, True, (64, 66, 38, 255), 9)
        cv2.line(g, (20, 56), (165, 56), (104, 106, 52, 255), 4)
        g = g.astype(np.float32); g[..., :3] *= g[..., 3:] / 255
        g = cv2.resize(g, (24, 14), interpolation=cv2.INTER_AREA); al = g[..., 3:]
        g[..., :3] = np.where(al > 1, g[..., :3] * 255 / np.maximum(al, 1), 0); blad[:, j * 24:(j + 1) * 24] = g.clip(0, 255)
    Image.fromarray(blad).save(os.path.join(MAP, 'blad.png'))
    meta['blad'] = dict(w=24, h=14, n=3)
    with open(os.path.join(MAP, 'koereiger.json'), 'w') as fh:
        json.dump(meta, fh, indent=1)


main()
