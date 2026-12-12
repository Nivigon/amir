# De arena master (karakters/arenameester/): de Grok-clips van Tom (12-12-2026) naar losse frames.
# python3 tools/arenameester_knip.py [--blad blad.png]
# (met AM_CACHE=map bewaart hij de gekeyde, geschaalde beelden en gebruikt hij ze de volgende keer)
# De clips staan in karakters/arenameester/bron/ (clip_grok_<id>.mp4), 24 fps, 6 s, magenta:
#   omdraaien (b6658c9e) begint met zijn rug naar ons (het rugbeeld 80b57c7d), draait op de plek met kleine passen naar
#                        links en eindigt in het ontwerp (4cd421f8): driekwart naar links, armen over elkaar.
#   praten    (69ec5b36) uit het ontwerp: de armen los, vuist in de zij, praat en gebaart met de open hand naar links.
#   toespraak (adcf7717) uit het ontwerp: de armen wijd, kijkt omhoog naar links naar de tribune en roept.
#   weglopen  (d4941513) uit het ontwerp: draait naar rechts en loopt op de plek (treadmill) zijwaarts naar rechts.
#   lachen    (2873a657) uit het ontwerp: het hoofd achterover, een bulderlach met de armen over elkaar (tot beeld 58).
# Elke clip komt op een eigen schaal uit Grok: de maat gaat op de lengte van de zool tot de kruin in de rustpose (het
# ontwerp), per clip een vaste maat en een vast anker (de camera staat stil). Per set een eigen doek (w, h, ax, g).
# De sets (beeldnummers op 24 fps, elk tweede beeld: 12 fps). Een lus zoekt zelf de naad met het kleinste verschil.
import numpy as np, os, sys, glob, json, subprocess, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2
HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'arenameester')
BRON = os.path.join(MAP, 'bron')
CLIPS = {'omdraaien': 'b6658c9e', 'praten': '69ec5b36', 'toespraak': 'adcf7717', 'weglopen': 'd4941513', 'lachen': '2873a657'}
# de rustpose waar de maat op gaat: het ontwerp (bij omdraaien het eind)
RUST = {'omdraaien': range(120, 145), 'praten': range(0, 4), 'toespraak': range(0, 4), 'weglopen': range(0, 4), 'lachen': range(0, 3)}
FIG = 420                      # zool tot kruin op het doek
STAP = 2                       # 12 fps
GROOT = (1500, 900); AX0, G0 = 750, 860
# set: (clip, van, tot) een stuk, ('lus', clip, van, tot, min, max) een lus, ('terug', set) een stuk achterstevoren
# (praatIn en spreekIn spelen in het spel ook achterstevoren, als de weg terug naar de armen over elkaar: AM.sets)
SETS = {
    'rug':       ('lus', 'omdraaien', 0, 22, 10, 22),
    'draai':     ('omdraaien', 20, 96),
    'idle':      ('lus', 'omdraaien', 92, 145, 30, 52),
    'praatIn':   ('praten', 0, 20),
    'praat':     ('lus', 'praten', 20, 145, 36, 80),
    'lach':      ('lachen', 0, 60),
    'spreekIn':  ('toespraak', 0, 32),
    'spreek':    ('lus', 'toespraak', 32, 145, 36, 90),
    'loopIn':    ('weglopen', 0, 52, 4),   # de draai naar rechts op dubbel tempo: het stukje recht naar de camera is zo kort
    'loop':      ('lus', 'weglopen', 50, 145, 20, 60),
}
# de omdraai-clip staat na het schalen 14 doekpixels rechts van de andere clips (gemeten op de naad idle -> praatIn,
# tools: de beste schuif van het silhouet): zijn anker schuift zoveel mee, zodat de wissel tussen de clips niet verspringt
AX_EXTRA = {'omdraaien': 14}
LUS = {'rug', 'idle', 'praat', 'spreek', 'loop'}
def beelden(k):
    f = glob.glob(os.path.join(BRON, 'clip_grok_' + CLIPS[k] + '*.mp4'))[0]
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vsync', '0', tmp + '/%04d.png'], check=True)
        return [Image.open(p).convert('RGB') for p in sorted(glob.glob(tmp + '/*.png'))]
def masker(im):
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, a.max(-1))
    return ~((mag > 0.42) & (r > 100) & (b > 100))
def sleutel(im):
    a = key2(im).astype(float); o = np.asarray(im).astype(float)
    mag = (np.minimum(o[..., 0], o[..., 2]) - o[..., 1]) / np.maximum(1, o.max(-1))
    a[..., 3] *= np.clip((0.42 - mag) / 0.14, 0, 1)
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def maat(im):
    m = masker(im); ys, xs = np.where(m)
    zool, top = ys.max(), ys.min()
    vx = xs[ys > zool - 0.05 * (zool - top)]
    return zool, top, (vx.min() + vx.max()) / 2
def plaats(im, s, fx, fy):
    k = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', GROOT); c.paste(k, (round(AX0 - fx * s), round(G0 - fy * s)), k)
    return c
# Het hoofd 12% groter (Tom, 12-12-2026: zijn hoofd was naar verhouding kleiner dan bij Amir en de cast; bij de
# stadswacht bleek +12% goed). Per beeld: de kruin boven het midden van de romp, het hoofd met baard als een kader
# van KOP_H van zijn lengte, vergroot om het midden van de onderrand (de hals) en met een zachte onderrand eroverheen.
KOP, KOP_H, KOP_ZOEK = 1.12, 0.21, 70
def kop_groter(im):
    a = np.asarray(im); al = a[..., 3] > 40
    ys, xs = np.where(al)
    if not len(ys): return im
    zool = G0; top0 = ys.min(); fig = zool - top0
    romp = (ys > top0 + 0.3 * fig) & (ys < top0 + 0.5 * fig); cx = int(np.median(xs[romp])) if romp.any() else int(xs.mean())
    kol = al[:, max(0, cx - KOP_ZOEK):cx + KOP_ZOEK]
    rij = np.where(kol.any(1))[0]
    if not len(rij): return im
    kruin = rij.min(); hh = int(FIG * KOP_H); onder = kruin + hh
    bx = np.where(al[kruin:kruin + int(hh * 0.6), max(0, cx - KOP_ZOEK):cx + KOP_ZOEK].any(0))[0]
    x0 = max(0, cx - KOP_ZOEK) + bx.min() - 6; x1 = max(0, cx - KOP_ZOEK) + bx.max() + 6
    stuk = im.crop((x0, kruin - 4, x1, onder))
    w, h = stuk.size; nw, nh = round(w * KOP), round(h * KOP)
    groot = stuk.resize((nw, nh), Image.LANCZOS)
    m = np.ones((nh, nw)); zacht = max(6, nh // 5)
    m[-zacht:] = np.linspace(1, 0, zacht)[:, None]                 # de hals: zacht in het lijf
    g = np.asarray(groot).astype(float); g[..., 3] *= m
    groot = Image.fromarray(g.clip(0, 255).astype('uint8'), 'RGBA')
    uit = im.copy(); uit.alpha_composite(groot, (round((x0 + x1) / 2 - nw / 2), onder - nh))
    return uit
def klein(im): return np.asarray(im.resize((GROOT[0] // 6, GROOT[1] // 6))).astype(float)
def afst(a, b): return np.abs(a - b).mean()
def lus(kl, a, b, mn, mx):
    best = None
    for i in range(a, b - mn):
        for j in range(i + mn, min(b, i + mx + 1), STAP):
            v = afst(kl[i], kl[j]) - 0.002 * (j - i)
            if best is None or v < best[0]: best = (v, i, j)
    return best[1], best[2]
if __name__ == '__main__':
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    CACHE = os.environ.get('AM_CACHE')
    doek, kl = {}, {}
    for k in CLIPS:
        if CACHE and glob.glob(os.path.join(CACHE, k, '*.png')):
            doek[k] = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(CACHE, k, '*.png')))]
        else:
            bs = beelden(k); M = [maat(bs[i]) for i in RUST[k]]
            z = np.median([m[0] for m in M]); h = np.median([m[0] - m[1] for m in M]); fx = np.median([m[2] for m in M])
            doek[k] = [plaats(sleutel(b), FIG / h, fx, z) for b in bs]
            print(k, len(bs), 'beelden, lengte', round(h), 'schaal', round(FIG / h, 3))
            if CACHE:
                os.makedirs(os.path.join(CACHE, k), exist_ok=True)
                for i, im in enumerate(doek[k]): im.save(os.path.join(CACHE, k, f'{i:03d}.png'))
        kl[k] = [klein(im) for im in doek[k]]
    idx = {}
    for s, d in SETS.items():
        if d[0] == 'lus':
            a, b = lus(kl[d[1]], d[2], min(d[3], len(kl[d[1]])), d[4], d[5])
            idx[s] = (d[1], list(range(a, b, STAP)))
            print(s, 'lus', a, 'tot', b, round((b - a) / 24, 2), 's, naad', round(afst(kl[d[1]][a], kl[d[1]][b]), 2))
        elif d[0] != 'terug':
            idx[s] = (d[0], list(range(d[1], d[2], d[3] if len(d) > 3 else STAP)))
    for s, d in SETS.items():
        if d[0] == 'terug': idx[s] = (idx[d[1]][0], idx[d[1]][1][::-1])
    meta = {'fig': FIG, 'sets': {}}
    for s, (k, lijst) in idx.items():
        box = None
        for i in lijst:
            b = doek[k][i].getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
        box = (box[0] - 10, box[1] - 4 - int(FIG * KOP_H * (KOP - 1)) - 6, box[2] + 10, G0 + 8)
        d = os.path.join(MAP, s); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d + '/*.png'): os.remove(f)
        for j, i in enumerate(lijst):
            kop_groter(doek[k][i]).crop(box).quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, f'{s}_{j:02d}.png'), optimize=True)
        meta['sets'][s] = {'n': len(lijst), 'ms': [round(STAP * 1000 / 24)], 'w': box[2] - box[0], 'h': box[3] - box[1], 'ax': AX0 - box[0] + AX_EXTRA.get(k, 0), 'g': G0 - box[1]}
        if s in LUS: meta['sets'][s]['lus'] = True
        print(s, len(lijst), 'beelden, doek', box[2] - box[0], box[3] - box[1])
    json.dump(meta, open(os.path.join(MAP, 'am.json'), 'w'), indent=1)
    if blad:
        rij = []
        for s in SETS:
            fs = sorted(glob.glob(os.path.join(MAP, s, '*.png'))); sel = fs[::max(1, len(fs) // 6)][:6]
            r = Image.new('RGBA', (360 * 6, 380), (190, 160, 120, 255))
            for i, f in enumerate(sel):
                im = Image.open(f).convert('RGBA'); im.thumbnail((360, 380)); r.alpha_composite(im, (i * 360, 380 - im.height))
            rij.append(r)
        out = Image.new('RGBA', (360 * 6, 380 * len(rij)))
        for i, r in enumerate(rij): out.alpha_composite(r, (0, i * 380))
        out.convert('RGB').resize((out.width // 2, out.height // 2)).save(blad)
