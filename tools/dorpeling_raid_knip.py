# De dorpeling met de zak (karakters/dorpeling1/) voor The Raid: de Grok-clips van Tom (04-12-2026) naar losse frames.
# python3 tools/dorpeling_raid_knip.py <map met de vier mp4's>     (walkcycle, walkcycle_zonder_zak, tasneercycle, draaimetzak)
# python3 tools/dorpeling_raid_knip.py <map> --blad blad.png        daarnaast een contactblad om na te kijken
# Alle clips komen uit hetzelfde startbeeld (1120x800, figuur van rij 107 tot 692), dus een vast doek: de uitsnede
# 340..800 x 90..710, geschaald met S, grondlijn op rij GROND, voeten op x AX. Grok levert sommige clips met elk beeld
# twee of drie keer: die vallen weg (verschil onder DUBBEL) en het beeld krijgt hun tijd (ms in raid.json).
# De sets: loop (lus met zak, 24 fps bron, om de twee), loopIn (van stilstaan de lus in), loopz (lus zonder zak), loopzIn,
# neer (de zak neerzetten; oppakken is hem achterstevoren), draai (wegdraaien, in de verte turen, terugdraaien, met zak),
# stil (de oude idle met zak, 12 beelden, op dit doek gezet), stilz (staan zonder zak: het eerste beeld van loopz),
# en zak.png: de zak op de grond, uit het laatste beeld van neer, met waar hij ligt (zak in raid.json).
# Erbij (06-12-2026): schrikken en wegrennen, met zak (310dd6c1) en zonder (013e3f34): schrik/schrikz (van de schrik tot de
# lus, met `ren` het beeld waar hij gaat rennen) en ren/renz (de lus op de plek). Andere startbeelden (1152x768, figuur van
# rij 128 tot 683), dus een eigen doek (`c` in raid.json): even groot als de andere sets, maar breder voor de pas.
import numpy as np, os, sys, glob, json, subprocess, tempfile
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2
HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, '..', 'karakters', 'dorpeling1', 'raid')
CX0, CY0, CW, CH = 340, 90, 460, 620
FIG = 585                      # bron: kop 107 tot zool 692
S = 360 / FIG
W, H = round(CW * S), round(CH * S)
GROND = round((692 - CY0) * S)
AX = round((563 - CX0) * S)    # het midden tussen zijn voeten als hij stilstaat
DUBBEL = 1.0                   # gemiddeld verschil (0..255) waaronder een beeld een herhaling is
CLIPS = {'loop': 'walkcycle', 'loopz': 'walkcycle_zonder_zak', 'neer': 'tasneercycle', 'draai': 'draaimetzak',
         'schrik': 'schrikren_met_zak', 'schrikz': 'schrikren_zonder_zak'}
# schrikken en rennen: een eigen doek (bron 340..880 x 100..700, figuur 555 hoog) en per clip de beelden (bron, 24 fps):
# van (de schrik begint), ren (hij rent, zijaanzicht), lus (begin, lengte: de naad scoort lager dan twee buurbeelden),
# zak (zoveel bronpixels zweeft hij in de ren boven de grond: Grok tilde hem op, het laatste stuk van de schrik loopt mee)
R_X0, R_Y0, R_W, R_H, R_FIG = 340, 100, 540, 600, 555
RS = 360 / R_FIG
RW, RH, RGROND = round(R_W * RS), round(R_H * RS), round((683 - R_Y0) * RS)
SCHRIK = {'schrik': {'van': 46, 'ren': 72, 'lus': (141, 10), 'zak': 16, 'naar': 'ren'},
          'schrikz': {'van': 42, 'ren': 76, 'lus': (122, 16), 'zak': 4, 'naar': 'renz'}}
REN_TEMPO = 0.6                # de ren speelt op 0,6 van 24 fps: anders zes passen per seconde, een sprint van een stripfiguur
# de lussen, gemeten met een afstandsmatrix (bronbeelden op 24 fps): de naad scoort lager dan twee buurbeelden
LUS = {'loop': (82, 130), 'loopz': (107, 131)}
NEER_TOT = 124                 # daarna staat hij stil naast de zak
def mp4(pad):
    for f in glob.glob(os.path.join(pad, '*.mp4')):
        n = os.path.basename(f).lower()
        for k, v in CLIPS.items():
            if n.endswith(v + '.mp4'): yield k, f
def beelden(f):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vsync', '0', tmp + '/%04d.png'], check=True)
        return [Image.open(p).convert('RGB') for p in sorted(glob.glob(tmp + '/*.png'))]
def klein(im):
    return np.asarray(im.crop((CX0, CY0, CX0 + CW, CY0 + CH)).resize((230, 310))).astype(float)
def uniek(bs, van, tot, stap=1):
    # de beelden van..tot (bron), zonder herhalingen; per beeld hoeveel bronbeelden hij duurt
    keep, duur, last = [], [], None
    for i in range(van, tot, stap):
        k = klein(bs[i])
        if last is not None and np.abs(k - last).mean() < DUBBEL: duur[-1] += stap; continue
        keep.append(i); duur.append(stap); last = k
    return keep, duur
def frame(im):
    a = key2(im).astype(float)
    # Grok tekent soms een schaduwvlekje in donker magenta onder een voet: weg op de magenta-verhouding
    mag = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / np.maximum(1, a[..., :3].max(-1))
    a[..., 3] *= np.clip((0.42 - mag) / 0.14, 0, 1)
    k = Image.fromarray(a.astype('uint8'), 'RGBA').crop((CX0, CY0, CX0 + CW, CY0 + CH)).resize((W, H), Image.LANCZOS)
    return k
def rframe(im, dy=0):
    # een beeld van de schrik- of renclip op zijn eigen doek, dy bronpixels omlaag (de zwevende ren op de grond)
    a = key2(im).astype(float)
    mag = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / np.maximum(1, a[..., :3].max(-1))
    a[..., 3] *= np.clip((0.42 - mag) / 0.14, 0, 1)
    k = Image.fromarray(a.astype('uint8'), 'RGBA').crop((R_X0, R_Y0 - dy, R_X0 + R_W, R_Y0 - dy + R_H))
    return k.resize((RW, RH), Image.LANCZOS)
def rax(im):
    # het anker op het doek van de ren: zijn rugkant (links, waar geen zak zit) staat even ver van het anker als in stil_00,
    # zodat de schrik zonder sprong aansluit op het staan en lopen (het midden tussen de voeten lag 28 px anders)
    ref = np.asarray(Image.open(os.path.join(UIT, 'stil', 'stil_00.png')).convert('RGBA'))[..., 3] > 128
    links = np.where(ref.any(0))[0].min() - AX
    al = np.asarray(rframe(im))[..., 3] > 128
    return int(np.where(al.any(0))[0].min() - links)
def bewaar(set_, ims, duur):
    d = os.path.join(UIT, set_); os.makedirs(d, exist_ok=True)
    for f in glob.glob(d + '/*.png'): os.remove(f)
    for i, im in enumerate(ims):
        im.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, f'{set_}_{i:02d}.png'), optimize=True)
    return {'n': len(ims), 'ms': [round(x * 1000 / 24) for x in duur]}
def instap(bs, lus):
    # van stilstaan (beeld 0) de lus in: het eerste beeld na het opstarten dat het dichtst bij een lusbeeld ligt
    a, b = lus; L = [klein(bs[i]) for i in range(a, b)]; best = None
    for e in range(8, min(40, a)):
        k = klein(bs[e]); d = [np.abs(k - x).mean() for x in L]; j = int(np.argmin(d))
        if best is None or d[j] < best[0]: best = (d[j], e, j)
    return best
def zak_los(im):
    # de zak op de grond: alles rechts van zijn voorste sandaal in het laatste beeld van neer
    a = np.asarray(im).copy(); al = a[..., 3] > 20
    x0 = round((640 - CX0) * S)                                   # rechts van zijn voet (bron x 640)
    m = al.copy(); m[:, :x0] = False
    lab, n = ndimage.label(m); grootst = 1 + int(np.argmax(ndimage.sum(m, lab, range(1, n + 1))))
    m = lab == grootst
    ys, xs = np.where(m); b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    z = a.copy(); z[~m] = 0
    return Image.fromarray(z, 'RGBA').crop(b), b
if __name__ == '__main__':
    bron = sys.argv[1]; blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    os.makedirs(UIT, exist_ok=True)
    meta = {'w': W, 'h': H, 'ground': GROND, 'ax': AX, 'fig': 360, 'sets': {}}
    alle = dict(mp4(bron)); bs = {k: beelden(f) for k, f in alle.items()}
    for k, (a, b) in LUS.items():
        keep, duur = uniek(bs[k], a, b, 2 if k == 'loop' else 1)
        meta['sets'][k] = bewaar(k, [frame(bs[k][i]) for i in keep], duur); meta['sets'][k]['lus'] = True
        d, e, j = instap(bs[k], (a, b))
        keep2, duur2 = uniek(bs[k], 0, e, 2 if k == 'loop' else 1)
        meta['sets'][k + 'In'] = bewaar(k + 'In', [frame(bs[k][i]) for i in keep2], duur2)
        # bij welk beeld van de lus hij binnenkomt (in de beelden van de lus)
        keepL = keep; meta['sets'][k + 'In']['naar'] = max(0, sum(1 for i in keepL if i <= a + j) - 1)
        print(k, 'lus', len(keep), 'in', len(keep2), 'naar', meta['sets'][k + 'In']['naar'], 'naad', round(d, 2))
    keep, duur = uniek(bs['neer'], 0, NEER_TOT)
    ims = [frame(bs['neer'][i]) for i in keep]; meta['sets']['neer'] = bewaar('neer', ims, duur)
    zak, bb = zak_los(np.asarray(ims[-1].convert('RGBA')) if False else ims[-1])
    zak.save(os.path.join(UIT, 'zak.png'), optimize=True)
    meta['zak'] = {'x': int(bb[0]), 'y': int(bb[1]), 'w': int(bb[2] - bb[0]), 'h': int(bb[3] - bb[1])}
    keep, duur = uniek(bs['draai'], 0, len(bs['draai']))
    meta['sets']['draai'] = bewaar('draai', [frame(bs['draai'][i]) for i in keep], duur)
    # stil: de oude idle (230x505, figuur 492 hoog, zolen op rij 498) op dit doek, voeten op dezelfde plek als beeld 0 van loop
    ref = np.asarray(frame(bs['loop'][0]))[..., 3]; ys, xs = np.where(ref > 128); rl, rb = xs.min(), ys.max()
    oud = sorted(glob.glob(os.path.join(HIER, '..', 'karakters', 'dorpeling1', 'dorpelingidle', 'idle_*.png')))
    ims = []
    for f in oud:
        o = Image.open(f).convert('RGBA'); k = (rb - ys.min()) / 492
        o = o.resize((round(o.width * k), round(o.height * k)), Image.LANCZOS)
        oa = np.asarray(o)[..., 3]; oy, ox = np.where(oa > 128)
        c = Image.new('RGBA', (W, H)); c.alpha_composite(o, (int(rl - ox.min()), int(rb - oy.max()))); ims.append(c)
    meta['sets']['stil'] = bewaar('stil', ims, [3] * len(ims)); meta['sets']['stil']['lus'] = True
    meta['sets']['stilz'] = bewaar('stilz', [frame(bs['loopz'][0])], [24])
    for k, c in SCHRIK.items():
        if k not in bs: continue
        b = bs[k]; a, P = c['lus']; ax = rax(b[0])
        doek = {'w': RW, 'h': RH, 'ground': RGROND, 'ax': ax}
        # de schrik: van..a, de stilstand zonder herhalingen; de pas in de ren op REN_TEMPO
        keep, duur = uniek(b, c['van'], a)
        dy = lambda i: round(c['zak'] * min(1, max(0, (i - c['ren'] + 8) / 16)))
        ims = [rframe(b[i], dy(i)) for i in keep]
        m = bewaar(k, ims, [d / (REN_TEMPO if i >= c['ren'] else 1) for i, d in zip(keep, duur)])
        m['c'] = doek; m['ren'] = sum(1 for i in keep if i < c['ren']); meta['sets'][k] = m
        r = c['naar']; ims = [rframe(b[i], c['zak']) for i in range(a, a + P)]
        m = bewaar(r, ims, [1 / REN_TEMPO] * P); m['c'] = doek; m['lus'] = True; meta['sets'][r] = m
        print(k, 'schrik', len(keep), 'beelden, rennen vanaf', meta['sets'][k]['ren'], '| lus', r, P, 'beelden, ax', ax)
    for k, v in meta['sets'].items(): print(k, v['n'], 'beelden', round(sum(v['ms']) / 1000, 2), 's')
    json.dump(meta, open(os.path.join(UIT, 'raid.json'), 'w'), indent=1)
    if blad:
        rij = []
        for k in ['stil', 'loopIn', 'loop', 'neer', 'stilz', 'loopzIn', 'loopz', 'draai', 'schrik', 'ren', 'schrikz', 'renz']:
            fs = sorted(glob.glob(os.path.join(UIT, k, '*.png')))
            if not fs: continue
            sel = fs[::max(1, len(fs) // 10)][:10]
            r = Image.new('RGBA', (W * 10, H), (110, 90, 70, 255))
            for i, f in enumerate(sel):
                im = Image.open(f).convert('RGBA'); c = meta['sets'][k].get('c')
                if c: im = im.crop((c['ax'] - AX, c['ground'] - GROND, c['ax'] - AX + W, c['ground'] - GROND + H))
                r.alpha_composite(im, (i * W, 0))
            rij.append(r)
        z = Image.open(os.path.join(UIT, 'zak.png')); r = Image.new('RGBA', (W * 10, H), (110, 90, 70, 255))
        r.alpha_composite(Image.open(sorted(glob.glob(os.path.join(UIT, 'stilz', '*.png')))[0]).convert('RGBA'), (0, 0))
        r.alpha_composite(z, (meta['zak']['x'], meta['zak']['y'])); rij.append(r)
        out = Image.new('RGBA', (W * 10, H * len(rij)))
        for i, r in enumerate(rij): out.alpha_composite(r, (0, i * H))
        out.convert('RGB').resize((out.width // 2, out.height // 2)).save(blad)
