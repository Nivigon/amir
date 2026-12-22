# De vechtende stadswacht (testlevel Test 113, notities/stadswacht-vecht.md): de Grok-beelden naar losse frames in
# karakters/stadswacht/vecht/{loop,steek,duw}/.   python3 tools/stadswacht_vecht.py [--blad blad.png]
# De bron staat in karakters/stadswacht/bron/vecht/ (<clip>_<clipframe>.jpg): beelden op 0,88 (steek, loop) en 0,9 (aanloop, duw)
# van de clip, uit de browser gehaald. Het zijn dus nog geen beelden uit de originele mp4: bij goedkeuring de clips
# downloaden en hieruit opnieuw knippen. De Grok-ID's staan in notities/stadswacht-vecht.md.
# Grok tekende de speer als een groene stok; hier gaat de haakspeer erin (bron/speer_haak_petrol.png), met de vuisten ervoor.
# Alle sets op hetzelfde doek: de steek en de duw vast op de hiel van zijn achterste voet (HIEL achter ax), de loop op zijn
# tulband. MAAT brengt hem op de maat van de post-wacht (fig 420, zool tot tulband rechtop).
import numpy as np, os, sys, glob, math, json
from PIL import Image
from scipy import ndimage
HIER = os.path.dirname(os.path.abspath(__file__)); MAP = os.path.join(HIER, '..', 'karakters', 'stadswacht'); BRON = os.path.join(MAP, 'bron')
W, H, GROND, AX, HIEL = 980, 650, 640, 680, 130
MAAT, SPEER = 0.87, 620          # bron naar doek, en de lengte van de speer in bronpixels
SETS = {
    'steek': [('steek', f, 1.0) for f in (14, 16, 18, 20, 22, 24, 28, 72, 74, 76, 80, 82, 84, 87, 88, 90, 92, 94, 96, 100, 104, 112)],
    'duw': [('aanloop', f, 0.9786) for f in (20, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72)] +
           [('duw', f, 0.9786 * 0.986) for f in (8, 24, 32, 36, 40, 44, 48, 56, 66, 69, 74, 84)],
    'loop': [('loop', f, 1.0) for f in (102, 121, 106, 108, 110, 112, 114, 116, 118)],
}
SP0 = Image.open(os.path.join(BRON, 'speer_haak_petrol.png')).convert('RGBA')

def sleutel(im):
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    kk = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1) * np.clip((np.maximum(r, b) - 75) / 75, 0, 1)
    al = np.clip((.72 - kk) / .35, 0, 1); o = a.copy(); ex = np.maximum(np.minimum(r, b) - g - 6, 0)
    rand = ndimage.binary_dilation(al < .98, iterations=3)
    o[..., 0] = np.where(rand, r - ex, r); o[..., 2] = np.where(rand, b - ex, b)
    return np.dstack([o, al * 255]).clip(0, 255).astype('uint8')

def ontgroen(a, wit=True):                 # Grok geeft in snelle beelden een groene gloed op huid, laars en tulband
    a = a.astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; stok = g > r * 1.45
    w = ~stok & (b < .6 * r) & (r > 40); a[..., 1] = np.where(w, np.minimum(g, .66 * r), g)
    v = ~stok & (b > .6 * r) & (r > 150) & wit
    a[..., 1] = np.where(v, np.minimum(a[..., 1], .955 * r), a[..., 1]); a[..., 2] = np.where(v, np.maximum(b, .87 * r), b)
    return a.clip(0, 255).astype('uint8')

def speer(a, tip, L):            # de stok eruit; geeft het lijf, de speer en zijn plek
    a = a.astype(int); r, g, b, al = [a[..., i] for i in range(4)]
    gr = (g > 95) & (g > r * 1.45) & (g > b * 1.45) & (al > 60)
    lab, n = ndimage.label(ndimage.binary_dilation(gr, iterations=2)); sz = ndimage.sum(gr, lab, range(1, n + 1))
    gr &= np.isin(lab, 1 + np.nonzero(sz > 25)[0]); ys, xs = np.nonzero(gr); P = np.c_[xs, ys].astype(float)
    for _ in range(4):
        m = P.mean(0); d = np.linalg.svd(P - m, full_matrices=False)[2][0]; nn = np.array([-d[1], d[0]])
        q = np.abs((P - m) @ nn); P = P[q < max(6, np.percentile(q, 97))]
    if d @ np.array(tip) < 0: d = -d
    t = (P - m) @ d; nn = np.array([-d[1], d[0]]); dik = np.percentile(np.abs((P - m) @ nn), 95) * 2
    Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; Q = np.dstack([X - m[0], Y - m[1]]); langs = Q @ d; dwars = np.abs(Q @ nn)
    band = (dwars < dik / 2 + 3) & (langs > t.min() - 4) & (langs < t.max() + 4)
    huid = (r > 60) & (r > g + 18) & (g >= b - 12) & (r < 215) & (r < g * 2.6); groenig = (g > r + 8) & (g > b + 8)
    hou = ndimage.binary_dilation(ndimage.binary_opening(band & huid & ~groenig), iterations=1) & band & ~groenig
    a2 = a.copy(); a2[band & ~hou, 3] = 0
    a2[ndimage.binary_dilation(band, iterations=4) & groenig & ~(b > r + 25), 3] = 0
    s = SP0.resize((L, max(1, round(SP0.height * L / SP0.width * 1.28))), Image.LANCZOS)
    if d[0] < 0: s = s.transpose(Image.FLIP_TOP_BOTTOM)
    cv = Image.new('RGBA', (L * 2, L * 2)); cv.alpha_composite(s, (L, L - round(s.height * (.36 if d[0] >= 0 else .64))))
    cv = cv.rotate(math.degrees(math.atan2(-d[1], d[0])), resample=Image.BICUBIC); bot = m + d * (t.min() - 5)
    return a2.astype('uint8'), cv, (round(bot[0]) - L, round(bot[1]) - L)

def frame(clip, f, k):
    im = Image.open(os.path.join(BRON, 'vecht', '%s_%03d.jpg' % (clip, f))).convert('RGB'); a = sleutel(im)
    if clip == 'loop' or (clip, f) in (('steek', 82), ('steek', 84)): a = ontgroen(a, clip != 'loop')
    tip = (-1, 0) if clip in ('steek', 'loop') or (clip == 'aanloop' and f < 40) else (-.7, -1) if clip == 'aanloop' and f < 60 else (0, -1)
    a, sp, o = speer(a, tip, round(SPEER / k)); al = a[..., 3] > 200
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=9)); sz = ndimage.sum(al, lab, range(1, n + 1)); los = lab != 1 + int(np.argmax(sz))
    a[los, 3] = 0; al &= ~los
    zool = np.nonzero(al.sum(1) > 12)[0].max(); hiel = np.nonzero(al[zool - 26:zool + 1].sum(0) > 4)[0].max(); top = np.nonzero(al.sum(1) > 25)[0].min()
    tul = np.nonzero(al[top:top + 45].sum(0) > 10)[0]; tx = (tul.min() + tul.max()) / 2
    q = MAAT * k; fx, dx = (tx, AX - 22) if clip == 'loop' else (hiel, AX + HIEL)
    P = 1000; vel = Image.new('RGBA', (im.width + 2 * P, im.height + 2 * P)); vel.alpha_composite(sp, (o[0] + P, o[1] + P)); vel.alpha_composite(Image.fromarray(a), (P, P))
    # eerst verkleinen (LANCZOS), dan op hele pixels neerzetten
    x0, y0 = fx + P - dx / q, zool + P - GROND / q
    uit = vel.crop((round(x0), round(y0), round(x0) + round(W / q), round(y0) + round(H / q))).resize((W, H), Image.LANCZOS)
    return uit, dict(zool=int(zool), hiel=int(hiel), tul=float(tx), hoog=int(zool - top), tulx=round(dx + (tx - fx) * q))

if __name__ == '__main__':
    bladen = []
    for naam, L in SETS.items():
        d = os.path.join(MAP, 'vecht', naam); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d + '/*.png'): os.remove(f)
        for i, (c, f, k) in enumerate(L):
            im, info = frame(c, f, k); print(naam, i, c, f, info)
            im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, '%s_%02d.png' % (naam, i)), optimize=True); bladen.append(im)
    if '--blad' in sys.argv:
        n = 8; vel = Image.new('RGBA', (W * n, H * math.ceil(len(bladen) / n)), (224, 205, 170, 255))
        for i, im in enumerate(bladen): vel.alpha_composite(im, ((i % n) * W, (i // n) * H))
        vel.resize((vel.width // 3, vel.height // 3)).convert('RGB').save(sys.argv[sys.argv.index('--blad') + 1])
