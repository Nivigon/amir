# Martine, de gifvrouw (karakters/martine/): de Grok-clips in karakters/martine/bron/ naar losse frames op een doek.
# python3 tools/martine_knip.py [--blad blad.png]
# Alle clips gaan naar een gezamenlijk basisdoek (de maat van de overgang, 1168x784) met per clip een schaal en verschuiving,
# gezocht op de grootste overlap (IoU) met het aansluitbeeld van de vorige clip. Grok zoomt per clip anders en soms ook
# binnen een clip: bij de overgangsclips (draaien, leunen, binnenkomst) is de schaal en verschuiving per beeld een lijn van
# de passing aan het begin naar de passing aan het eind, zodat beide naden kloppen. Daarna alles op 12 fps, herhalingen
# eruit (ms per beeld), op een doek van FIG px lang (kap tot zool in V1) en mt.json met de sets en de ketens.
# De naden en lussen hieronder zijn gemeten met een afstandsmatrix op kleine, uitgelijnde beelden (17-12-2026).
import numpy as np, os, sys, glob, json, subprocess, tempfile
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2
HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'martine')
BRON = os.path.join(MAP, 'bron')
FIG = 390                       # kap tot zool in de basishouding V1, op het doek
CLIPS = ['overgang_idle', 'binnenkomst', 'idle_subtiel', 'idle_fluisteren', 'aanbod_in', 'aanbod_kopje', 'walk_voor',
         'draai_a', 'walk_rug', 'draai_b', 'leunen_in', 'leunen_uit', 'weglopen']
# lussen (24 fps, eind niet meegeteld): naad lager dan een gewone stap
LUS = {'idle_subtiel': (15, 137), 'walk_voor': (28, 62), 'walk_rug': (93, 125), 'weglopen': (16, 51)}
# stukken van eenmalige sets, en met welk beeld van welke clip ze aansluiten (begin, eind)
STUK = {
    'binnenkomst': (0, 226, None, ('overgang_idle', 3)),
    'overgang': (3, 97, ('binnenkomst', 225), ('idle_subtiel', 137)),
    'fluisteren': (0, 145, ('idle_subtiel', 15), ('idle_subtiel', 15)),
    'aanbod_in': (0, 145, ('idle_subtiel', 136), None),
    'kopje': (0, 145, ('aanbod_in', 144), ('aanbod_in', 91)),
    'draai_a': (56, 106, ('walk_voor', 48), ('walk_rug', 103)),
    'draai_b': (69, 117, ('walk_rug', 99), ('walk_voor', 42)),
    'leunen_in': (3, 108, ('walk_voor', 30), None),
    'leunen_uit': (30, 67, ('leunen_in', 144), ('walk_voor', 40)),
}
BRONCLIP = {'overgang': 'overgang_idle', 'fluisteren': 'idle_fluisteren', 'kopje': 'aanbod_kopje'}
OGEN = (88, 127)                # in de fluister-idle kijkt ze door het masker (witte ogen): daar de oogholtes dicht
TERUG_ARM = (38, 81)            # aanbod_in achterstevoren: de arm komt in deze beelden terug, op dubbele snelheid
TERUG_VAN_KOPJE = 91            # na het kopje sluit de terugweg hier aan (de kop ligt laag in haar hand)

TMP = tempfile.mkdtemp(prefix='martine_')
class Beelden:
    # de beelden van een clip op schijf, pas geladen als ze nodig zijn (alles tegelijk past niet in het geheugen)
    def __init__(self, n):
        f = glob.glob(os.path.join(BRON, n + '_*.mp4'))[0]; d = os.path.join(TMP, n); os.makedirs(d, exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vsync', '0', d + '/%04d.png'], check=True)
        self.p = sorted(glob.glob(d + '/*.png')); self.vervang = {}
    def __len__(self): return len(self.p)
    def __getitem__(self, i):
        i = i % len(self.p)
        return self.vervang[i] if i in self.vervang else Image.open(self.p[i]).convert('RGB')
    def __setitem__(self, i, im): self.vervang[i] = im
def beelden(n): return Beelden(n)
def masker(im):
    a = np.asarray(im).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, a.max(-1))
    m = ~((mag > 0.42) & (r > 100) & (b > 100))
    lab, k = ndimage.label(m)
    if k > 1: m = lab == (np.argmax(ndimage.sum(m, lab, range(1, k + 1))) + 1)
    return m
def sleutel(im):
    a = key2(im).astype(float); o = np.asarray(im).astype(float)
    mag = (np.minimum(o[..., 0], o[..., 2]) - o[..., 1]) / np.maximum(1, o.max(-1))
    # alleen heldere magenta (een paarse schaduw of rand van de achtergrond) weg: de zwarte mantel heeft donkerpaarse
    # plooien met dezelfde verhouding, die moeten dicht blijven (anders gaten in de mantel)
    helder = np.clip((np.minimum(o[..., 0], o[..., 2]) - 90) / 40, 0, 1)
    # bij de voeten tekent Grok een donkerpaarse grondschaduw: daar de regel zonder drempel (de mantel komt niet zo laag)
    ys = np.where(masker(im).any(1))[0]
    if len(ys): helder[max(0, ys.max() - 40):] = 1
    a[..., 3] *= 1 - helder * (1 - np.clip((0.42 - mag) / 0.14, 0, 1))
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def ogen_dicht(im, box=(345, 98, 470, 158)):
    # witte ogen en blauwe irissen achter het masker donker maken (alleen in het oogvak, de glans op het voorhoofd blijft)
    a = np.asarray(im).astype(np.int16).copy(); x0, y0, x1, y1 = box; s = a[y0:y1, x0:x1]
    r, g, b = s[..., 0], s[..., 1], s[..., 2]; mx, mn = s.max(-1), s.min(-1)
    m = ((mn > 120) & ((mx - mn) < 70)) | ((b > r + 10) & (b > 60) & (np.minimum(r, b) - g < 20))
    m = ndimage.binary_dilation(m, iterations=2); lab, n = ndimage.label(m); keep = np.zeros_like(m)
    for i in range(1, n + 1):
        z = lab == i
        if 15 < z.sum() < 1500: keep |= z
    s[keep] = [22, 14, 12]; a[y0:y1, x0:x1] = s
    return Image.fromarray(a.astype(np.uint8))
def klein(m, f):
    return np.asarray(Image.fromarray(m.astype(np.uint8) * 255).resize((m.shape[1] // f, m.shape[0] // f), Image.BILINEAR)) > 127
def leg(m, s, dx, dy, shape):
    h, w = m.shape; k = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).resize((max(1, round(w * s)), max(1, round(h * s))), Image.BILINEAR)) > 127
    c = np.zeros(shape, bool); H, W = shape; dx, dy = int(round(dx)), int(round(dy))
    y0, x0 = max(0, dy), max(0, dx); y1, x1 = min(H, dy + k.shape[0]), min(W, dx + k.shape[1])
    if y1 > y0 and x1 > x0: c[y0:y1, x0:x1] = k[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
    return c
def iou(a, b): return (a & b).sum() / max(1, (a | b).sum())
def pas(src, ref, sr):
    # schaal en verschuiving van masker src naar masker ref (beide in hun eigen px), grof op 1/4 en fijn op 1/2
    a, b = klein(src, 4), klein(ref, 4); ys, xs = np.where(b); ys2, xs2 = np.where(a); best = None
    for s in np.arange(sr[0], sr[1], 0.01):
        dy0 = ys.max() - ys2.max() * s; dx0 = xs.mean() - xs2.mean() * s
        for ddx in range(-12, 13, 2):
            for ddy in range(-3, 4):
                v = iou(leg(a, s, dx0 + ddx, dy0 + ddy, b.shape), b)
                if best is None or v > best[0]: best = (v, s, dx0 + ddx, dy0 + ddy)
    v, s, dx, dy = best; a, b = klein(src, 2), klein(ref, 2); best = None
    for ss in np.arange(s - 0.012, s + 0.013, 0.003):
        for ddx in range(-3, 4):
            for ddy in range(-2, 3):
                vv = iou(leg(a, ss, dx * 2 + ddx, dy * 2 + ddy, b.shape), b)
                if best is None or vv > best[0]: best = (vv, ss, dx * 2 + ddx, dy * 2 + ddy)
    v, s, dx, dy = best
    return v, s, dx * 2, dy * 2
def samen(t, u):
    # eerst t (bron -> ref), dan u (ref -> basis)
    return (t[0] * u[0], t[1] * u[0] + u[1], t[2] * u[0] + u[2])
def plaats(im, t, W, H):
    s, dx, dy = t
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (W, H)); c.paste(im, (round(dx), round(dy)), im)
    return c

if __name__ == '__main__':
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    bs = {n: beelden(n) for n in CLIPS}
    for i in range(*OGEN): bs['idle_fluisteren'][i] = ogen_dicht(bs['idle_fluisteren'][i])
    W, H = bs['overgang_idle'][0].size
    M = {}
    def mk(n, i):
        if (n, i) not in M: M[(n, i)] = masker(bs[n][i])
        return M[(n, i)]
    T = {'overgang_idle': (1, 0, 0)}
    def vast(n, i, ref, j, sr):
        v, s, dx, dy = pas(mk(n, i), mk(ref, j), sr); T[n] = samen((s, dx, dy), T[ref])
        print(f'{n} {i} -> {ref} {j}: overlap {v:.3f} schaal {s:.3f}', flush=True)
    # vaste passing per clip (aansluitbeelden: zie de README)
    vast('binnenkomst', -1, 'overgang_idle', 0, (0.85, 1.15))
    vast('idle_subtiel', 0, 'overgang_idle', -1, (0.6, 1.0))
    vast('idle_fluisteren', 0, 'overgang_idle', -1, (0.6, 1.0))
    vast('aanbod_in', 0, 'overgang_idle', -1, (0.85, 1.15))
    vast('aanbod_kopje', 0, 'aanbod_in', -1, (0.85, 1.15))
    vast('walk_voor', 42, 'overgang_idle', -1, (0.85, 1.15))
    vast('draai_a', 0, 'walk_voor', 42, (1.05, 1.45))
    vast('walk_rug', 0, 'draai_a', 108, (0.8, 1.2))
    vast('draai_b', 0, 'walk_rug', 50, (0.8, 1.3))
    vast('leunen_in', 0, 'walk_voor', 42, (1.0, 1.45))
    vast('leunen_uit', 0, 'leunen_in', -1, (0.85, 1.15))
    vast('weglopen', 0, 'binnenkomst', 0, (0.6, 1.0))
    # per beeld: overgangsclips krijgen een lijn tussen de passing op de begin- en eindnaad (in basis-px)
    def naadpas(n, i, ref, j):
        bm = leg(mk(ref, j), *T[ref], (H, W)); s0 = T[n][0]
        v, s, dx, dy = pas(mk(n, i), bm, (s0 * 0.9, s0 * 1.1)); print(f'  naad {n} {i} -> {ref} {j}: overlap {v:.3f}', flush=True)
        return (s, dx, dy)
    LIJN = {}
    for set_, (a, b, van, naar) in STUK.items():
        n = BRONCLIP.get(set_, set_)
        if n in ('overgang_idle', 'idle_fluisteren', 'aanbod_in', 'aanbod_kopje'): continue   # die passen al
        t0 = naadpas(n, a, *van) if van else T[n]
        t1 = naadpas(n, b - 1, *naar) if naar else T[n]
        LIJN[set_] = (a, b, t0, t1)
    def tr(set_, n, i):
        if set_ in LIJN:
            a, b, t0, t1 = LIJN[set_]; u = (i - a) / max(1, b - 1 - a)
            return tuple(t0[k] * (1 - u) + t1[k] * u for k in range(3))
        return T[n]
    # de sets: welke bronbeelden op 12 fps
    sets = {}
    for n, (a, b) in LUS.items(): sets[n.replace('idle_', '')] = (n, list(range(a, b, 2)))
    for set_, (a, b, _, _) in STUK.items(): sets[set_] = (BRONCLIP.get(set_, set_), list(range(a, b, 2)))
    terug = list(range(144, TERUG_ARM[1] - 1, -2)) + list(range(TERUG_ARM[1] - 1, TERUG_ARM[0] - 1, -4))
    sets['aanbod_terug'] = ('aanbod_in', terug)
    beeld = {}; box = None
    for k, (n, idx) in sets.items():
        ims, duur, src, last = [], [], [], None
        for i in idx:
            im = plaats(sleutel(bs[n][i]), tr(k, n, i), W, H)
            sm = np.asarray(im.resize((292, 196))).astype(float)
            if last is not None and np.abs(sm - last).mean() < 0.25: duur[-1] += 1; continue
            ims.append(im); duur.append(1); src.append(i); last = sm
        beeld[k] = (ims, duur, src)
        for im in ims:
            bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
            box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
    m0 = mk('overgang_idle', 144); ys, xs = np.where(m0)
    grond, top = ys.max(), ys.min(); voet = (xs[ys > grond - 30].min() + xs[ys > grond - 30].max()) / 2
    k = FIG / (grond - top)
    box = (box[0] - 8, box[1] - 8, box[2] + 8, max(box[3], grond) + 14)
    DW, DH = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
    meta = {'w': DW, 'h': DH, 'ground': round((grond - box[1]) * k), 'ax': round((voet - box[0]) * k), 'fig': FIG, 'fps': 12, 'sets': {}}
    for naam, (ims, duur, src) in beeld.items():
        d = os.path.join(MAP, naam); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d + '/*.png'): os.remove(f)
        for i, im in enumerate(ims):
            im.crop(box).resize((DW, DH), Image.LANCZOS).save(os.path.join(d, f'{naam}_{i:02d}.png'), optimize=True)
        meta['sets'][naam] = {'n': len(ims), 'ms': [round(x * 1000 / 12) for x in duur], 'bron': src}
        if naam in ('subtiel', 'walk_voor', 'walk_rug', 'weglopen'): meta['sets'][naam]['lus'] = True
    # waar de ketens in en uit een lus stappen (beeldnummer in de set, op 12 fps)
    def waar(set_, i):
        # het beeld van de set dat het dichtst bij bronbeeld i ligt
        src = beeld[set_][2]; return min(range(len(src)), key=lambda q: abs(src[q] - i))
    def lusbeeld(n, i): return waar(n.replace('idle_', ''), i)
    meta['ketens'] = {
        'binnenkomst': ['binnenkomst', 'overgang', 'subtiel'],
        'cirkel': ['walk_voor', 'draai_a', 'walk_rug', 'draai_b', 'walk_voor'],
        'leunen': ['walk_voor', 'leunen_in', 'leunen_uit', 'walk_voor'],
        'aanbod': ['subtiel', 'aanbod_in', 'kopje (mag weg)', 'aanbod_terug', 'subtiel'],
        'fluisteren': ['subtiel', 'fluisteren', 'subtiel'],
        'in': {'draai_a': lusbeeld('walk_voor', 48), 'leunen_in': lusbeeld('walk_voor', 30), 'draai_b': lusbeeld('walk_rug', 99)},
        'uit': {'draai_a': lusbeeld('walk_rug', 103), 'draai_b': lusbeeld('walk_voor', 42), 'leunen_uit': lusbeeld('walk_voor', 40)},
        'aanbod_terug_na_kopje': waar('aanbod_terug', TERUG_VAN_KOPJE),
    }
    for k2, v2 in meta['sets'].items(): print(k2, v2['n'], 'beelden', round(sum(v2['ms']) / 1000, 2), 's')
    print('doek', DW, DH, 'grond', meta['ground'], 'ax', meta['ax'])
    json.dump(meta, open(os.path.join(MAP, 'mt.json'), 'w'), indent=1)
    if blad:
        rij = []
        for naam in meta['sets']:
            fs = sorted(glob.glob(os.path.join(MAP, naam, '*.png'))); sel = fs[::max(1, len(fs) // 10)][:10]
            r = Image.new('RGBA', (DW * 10, DH), (110, 90, 70, 255))
            for i, f in enumerate(sel): r.alpha_composite(Image.open(f).convert('RGBA'), (i * DW, 0))
            rij.append(r)
        out = Image.new('RGBA', (DW * 10, DH * len(rij)))
        for i, r in enumerate(rij): out.alpha_composite(r, (0, i * DH))
        out.convert('RGB').resize((out.width // 2, out.height // 2)).save(blad)
