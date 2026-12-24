#!/usr/bin/env python3
"""Gerard 1, de discipel van de slangengod (karakters/gerard1/): Toms Grok-clips naar losse frames.

    python3 tools/gerard1_knip.py            alle sets opnieuw knippen
    python3 tools/gerard1_knip.py --proef d  ook controlevellen naar map d

Bron: karakters/gerard1/bron/ (de Grok-ID voluit in de naam). Basis: 2c18f721-4eb6-4641-a78a-029de7d0a5f0, het beeld met
een LEEG kistje. De slang op het kistje (een S met twee bochten) tekent dit script zelf: Grok tekent hem elk beeld anders.
Hij volgt per beeld het voorvlak van het kistje (ECC, affien), in een ketting die altijd bij de basis begint.

- Doek 300x440 voor alle sets, grond op rij 428, voetmidden x 150. De figuur is 418 hoog (zoals het spel hem meet: fig).
- Grok geeft 24 beelden per seconde, maar vaak 8 of 12 unieke. Dubbele beelden vallen weg, hun tijd gaat naar het beeld
  ervoor; de duur per beeld (ms) staat in gerard1.json.
- De clips liggen op elkaar met een vaste schaal en verschuiving (PLEK), gemeten op de naden.
"""
import cv2, glob, json, math, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'gerard1')
W, H, GROND, AX, FIG = 300, 440, 428, 150, 418
Q = 2                                   # rekenen op dubbele maat, dan netjes verkleinen
S1, S2 = 1.7485, 1.7728                 # clippixels per doekpixel: clips van 1152 en van 1168 breed
# clip -> (deel van de Grok-ID, schaal, x0, y0): doekpunt (x, y) ligt in de clip op (x * s + x0, y * s + y0)
PLEK = {
    'idle':     ('fca5e90b', S1, 325.6, 0.4), 'lopen': ('a9789d66', S1, 325.6, 0.4), 'stop': ('92c84779', S2, 329.9, 2.8),
    'in':       ('00a8ea69', S2, 330.4, 5.8), 'fluister': ('8400c3f1', S1, 325.6, 0.4), 'blik': ('baacd276', S1, 323.3, 1.4),
    'draai':    ('550f7b37', S2, 306.0, 1.7), 'rug': ('baed2daf', S1, 301.6, -0.6)}
# set -> (clip, clipbeelden, ms per beeld); een los getal: vaste duur, 'echt': de duur uit de clip
SETS = {
    'idle':      ('idle', 'uniek 80 137', 125, True),
    'loop':      ('lopen', list(range(74, 97, 2)), 110, True),
    'start':     ('lopen', list(range(0, 23, 2)), 110, False),
    'stop':      ('stop', list(range(0, 49, 2)), 110, False),
    'in':        ('in', list(range(0, 75, 3)), 90, False),
    'fluister':  ('fluister', list(range(51, 137, 2)), 83, True),
    'blik':      ('blik', [2, 24, 28, 55, 58, 61, 64, 67, 70, 73, 76, 80], 83, False),
    'draai':     ('draai', list(range(2, 129, 3)), 90, False),
    'rug':       ('rug', 'uniek 31 88', 'echt', True),
}

def clip(naam):
    f = glob.glob(os.path.join(MAP, 'bron', f'*{PLEK[naam][0]}*.mp4'))[0]
    d = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-v', 'error', '-i', f, os.path.join(d, 'f_%03d.png')], check=True)
    return [cv2.imread(p) for p in sorted(glob.glob(os.path.join(d, '*.png')))]

def doek(naam, t):                      # clipbeeld op het doek (dubbele maat)
    _, s, x0, y0 = PLEK[naam]
    bg = np.median(t[5:60, 5:200].reshape(-1, 3), 0)
    M = np.float32([[s / Q, 0, x0 + (s / Q - 1) / 2], [0, s / Q, y0 + (s / Q - 1) / 2]])
    return cv2.warpAffine(t, M, (W * Q, H * Q), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderValue=bg.tolist())

def key(t):                             # magenta weg, en de zweem van rand en haar
    f = t.astype(np.float32); m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]
    bg = np.median(m[10:60, 8:60]); a = 1 - np.clip((m / bg - .15) / .62, 0, 1); a[a < .04] = 0
    n, l, st, _ = cv2.connectedComponentsWithStats((a > .1).astype(np.uint8)); k = 1 + st[1:, 4].argmax()
    a[(l != k) & (l > 0)] = 0
    # op de rand zit de achtergrondkleur nog in de pixel: ontmengen; daarna blauw en rood nooit samen boven groen
    B = np.median(t[10:60, 8:60].reshape(-1, 3), 0).astype(np.float32)
    rand = (a > .02) & (a < .995); aa = np.maximum(a, .25)[..., None]
    f = np.where(rand[..., None], np.clip((f - B * (1 - aa)) / aa, 0, 255), f)
    x = np.clip(np.minimum(f[..., 0], f[..., 2]) - f[..., 1] - 1, 0, None); los = 1.   # overal: ook de paarse schaduw in het zwarte gewaad en de vlechten
    f[..., 0] -= x * los; f[..., 2] -= x * los
    return f, a

# ---- de slang ----
def bez(p, n=80):
    return [tuple((1 - t) ** 3 * p[0][j] + 3 * (1 - t) ** 2 * t * p[1][j] + 3 * (1 - t) * t * t * p[2][j] + t ** 3 * p[3][j] for j in (0, 1)) for t in [k / n for k in range(n + 1)]]
def slang(S=8, w=110, h=70, rand=True):            # staande S: kop linksboven, twee bochten, spitse staart (maten van het ontwerp)
    e = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); D = ImageDraw.Draw(e)
    P = bez([(19, 27.5), (25, 20.5), (36, 23.5), (34.5, 31.5)]) + bez([(34.5, 31.5), (33, 39), (16.5, 36.5), (16.5, 45)]) + bez([(16.5, 45), (16.5, 52), (26, 53.5), (31.5, 49)])
    def teken(ex, kl):
        for n, (x, y) in enumerate(P):
            t = n / (len(P) - 1); r = (2.6 if t < .55 else 2.6 - (t - .55) / .45 * 2) + ex
            D.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=kl)
        hoek = math.radians(148); k = []
        for u, v in [(6.2, 0), (2.6, 3), (-1.2, 4.1), (-4.2, 2.2), (-4.2, -2.2), (-1.2, -4.1), (2.6, -3)]:
            l = math.hypot(u, v) or 1; u += ex * u / l * 1.1; v += ex * v / l * 1.1
            k.append(((16.6 + u * math.cos(hoek) - v * math.sin(hoek)) * S, (29.2 + u * math.sin(hoek) + v * math.cos(hoek)) * S))
        D.polygon(k, fill=kl)
    if rand: teken(1.25, (22, 14, 10, 255))
    teken(0, (176, 130, 66, 255)); D.ellipse([14.6 * S, 27 * S, 16.4 * S, 28.8 * S], fill=(22, 14, 10, 255) if rand else (0, 0, 0, 0))
    a = np.array(e).astype(np.float32); a[..., :3] = a[..., 2::-1] * a[..., 3:] / 255
    return a                            # BGR, voorvermenigvuldigd
grijs = lambda t: cv2.GaussianBlur(cv2.cvtColor(t, cv2.COLOR_BGR2GRAY), (0, 0), 1.6).astype(np.float32)
P3 = lambda M: np.vstack([M, [0, 0, 1]]).astype(np.float64)

# de slang in de basis: hoek linksboven van het 110x70-vlak en de schaal, in pixels van het basisbeeld (1696x1168)
BASIS_GR = 878 / 1168.                  # het ontwerp van de slang rekende op een basis van 878 hoog
SL_X, SL_Y = 397, 310
VAK = (404, 322, 500, 366)              # het voorvlak van het kistje in die maat, boven de vingers: hierop volgt hij

def basis_op_doek(ref):                 # basisbeeld (maat 878 hoog) -> doek (dubbele maat), gemeten op het hele figuur
    b = cv2.imread(glob.glob(os.path.join(MAP, 'bron', '*basis*'))[0]); x = (b.shape[1] - b.shape[0]) // 2
    b = cv2.resize(b[:, x:x + b.shape[0]], (878, 878), interpolation=cv2.INTER_AREA)
    s = 1.0418                          # doek (dubbele maat) per basispixel
    M = np.float32([[s, 0, 300 - 439 * s], [0, s, 0]])
    f, a = key(ref); g = cv2.GaussianBlur(cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY), (0, 0), 3).astype(np.float32)
    # ECC zoekt ref -> basis
    c, W2 = cv2.findTransformECC(g, cv2.GaussianBlur(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), (0, 0), 2.5).astype(np.float32),
                                 cv2.invertAffineTransform(M).astype(np.float32), cv2.MOTION_AFFINE, (3, 500, 1e-7), None, 5)
    print('basis op het doek', round(c, 4)); return cv2.invertAffineTransform(W2)

class Volger:
    """Volgt het voorvlak van het kistje vanaf een beeld waarvan de stand M (basis -> doek) bekend is."""
    def __init__(self, t, M):
        p = np.float32([[VAK[i], VAK[j], 1] for i in (0, 2) for j in (1, 3)]) @ np.float32(M).T
        x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
        self.t = grijs(t)[y0:y1, x0:x1]; self.o = np.float32([[1, 0, x0], [0, 1, y0]]); self.W = self.o.copy(); self.M0 = np.float64(M)
    def stap(self, t):
        try: c, self.W = cv2.findTransformECC(self.t, grijs(t), self.W.copy(), cv2.MOTION_AFFINE, (3, 300, 1e-6), None, 3)
        except cv2.error: c = 0.
        self.c = c
        return (P3(self.W) @ np.linalg.inv(P3(self.o)) @ P3(self.M0))[:2]

SL = slang()
def leg(f, a, M):                       # de slang op het kistje, dan naar doekmaat; geeft BGRA
    k = np.dstack([f * a[..., None], a * 255])
    if M is not None:
        E = P3(M) @ np.array([[1 / 8, 0, SL_X], [0, 1 / 8, SL_Y], [0, 0, 1]])
        e = cv2.warpAffine(cv2.GaussianBlur(SL, (0, 0), 3), E[:2].astype(np.float32), (W * Q, H * Q), flags=cv2.INTER_LINEAR)
        e *= a[..., None]; k = e + k * (1 - e[..., 3:] / 255)
    k = cv2.resize(k, (W, H), interpolation=cv2.INTER_AREA); al = k[..., 3:]
    return np.clip(np.dstack([np.where(al > 0, k[..., :3] * 255 / np.maximum(al, 1), 0), al]), 0, 255).astype(np.uint8)

def uniek(F, a, b):                     # (beeld, hoeveel clipbeelden het staat)
    g = [cv2.cvtColor(F[i], cv2.COLOR_BGR2GRAY).astype(np.float32)[::2, 300:860:2] for i in range(a, b)]
    o = [[a, 1]]
    for i in range(1, len(g)):
        if np.abs(g[i] - g[o[-1][0] - a]).mean() > .85: o.append([a + i, 1])
        else: o[-1][1] += 1
    return o

def main():
    proef = sys.argv[sys.argv.index('--proef') + 1] if '--proef' in sys.argv else None
    C = {n: clip(n) for n in PLEK}; D = lambda n, i: doek(n, C[n][i])
    # de stand van het kistje, clip voor clip, steeds vanaf de basis
    MB = basis_op_doek(D('lopen', 0)); ST = {}
    def volg(n, van, tot, M, stap=1, spiegel=False):
        d = (lambda i: D(n, i)[:, ::-1].copy()) if spiegel else (lambda i: D(n, i))
        v = Volger(d(van), M); laag = 1.
        for i in range(van, tot, stap): ST[n, i] = v.stap(d(i)); laag = min(laag, v.c)
        print('volgt', n, van, tot, 'laagste match', round(laag, 3))
    volg('lopen', 0, 98, MB); volg('idle', 0, 138, MB); volg('stop', 48, -1, MB, -1); volg('in', 0, 75, MB)
    volg('fluister', 123, 137, ST['in', 74]); volg('fluister', 123, 50, ST['in', 74], -1); volg('blik', 0, 87, ST['in', 74])
    volg('draai', 0, DRAAI_TOT, MB, 1, True)
    meta = {'w': W, 'h': H, 'ground': GROND, 'ax': AX, 'fig': FIG, 'tall': 1.3, 'kijkt': 'links', 'sets': {}}
    for s, (n, B, ms, lus) in SETS.items():
        if isinstance(B, str): u = uniek(C[n], *map(int, B.split()[1:])); B = [x[0] for x in u]; dur = [round(x[1] * 1000 / 24) for x in u] if ms == 'echt' else [ms] * len(B)
        else: dur = [ms] * len(B)
        d = os.path.join(MAP, s); os.makedirs(d, exist_ok=True); [os.remove(p) for p in glob.glob(d + '/*.png')]; uit = []
        for j, i in enumerate(B):
            if n == 'draai' and (n, i) in ST:
                f, a = key(D(n, i)[:, ::-1].copy()); k = leg(f, a, ST[n, i])[:, ::-1]
            else: f, a = key(D(n, i)); k = leg(f, a, ST.get((n, i)))
            uit.append(k)
            Image.fromarray(k[..., [2, 1, 0, 3]]).quantize(256, method=Image.Quantize.FASTOCTREE).save(os.path.join(d, f'{s}_{j:02d}.png'))
        meta['sets'][s] = {'n': len(B), 'ms': dur, 'lus': lus, 'clip': PLEK[n][0], 'clipbeelden': B}
        print(s, len(B), 'beelden', round(sum(dur) / 1000, 2), 's')
        if proef:
            c = 8; V = np.full((-(-len(uit) // c) * H, c * W, 3), (146, 176, 196), np.float32)
            for j, k in enumerate(uit):
                y, x = j // c * H, j % c * W; V[y:y + H, x:x + W] = V[y:y + H, x:x + W] * (1 - k[..., 3:] / 255.) + k[..., :3] * (k[..., 3:] / 255.)
            os.makedirs(proef, exist_ok=True); cv2.imwrite(os.path.join(proef, s + '.png'), V.astype(np.uint8))
    meta['sets']['loop']['pas'] = 14.2                                     # doekpixels vooruit per beeld, gemeten aan de staande voet
    meta['sets']['stop']['pas'] = [14, 14, 13, 14, 14, 14, 14, 14, 14, 12, 10, 7, 5, 5, 3, 2, 1] + [0] * 8
    meta['sets']['start']['pas'] = [0, 0, 0, 4, 8, 11, 14, 13, 14, 15, 14, 12]
    meta['sets']['loop']['stopVanaf'] = 8; meta['sets']['draai']['kijkt'] = 'begint naar rechts (gespiegelde idle)'; meta['sets']['rug']['kijkt'] = 'rug, na draai'
    json.dump(meta, open(os.path.join(MAP, 'gerard1.json'), 'w'), indent=1)

DRAAI_TOT = 25                          # tot dit clipbeeld is het voorvlak bij het omdraaien te zien
if __name__ == '__main__': main()
