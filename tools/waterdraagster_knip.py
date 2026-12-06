# De waterdraagster van The Raid (karakters/waterdraagster/raid/): de Grok-clips van Tom (06-12-2026) naar losse frames.
# python3 tools/waterdraagster_knip.py [--blad blad.png] [--meet]
# De clips staan in karakters/waterdraagster/raid/bron/ (clip_grok_<id>.mp4). Vier komen uit hetzelfde startbeeld
# (1650x1100, figuur 780 hoog) en zijn 1152x768: loop, schrik, overgang (start op het laatste beeld van de schrik, de
# scherven weggeknipt) en ren (de renpose, zelfde schaal). De idle is 1280x720: Grok zette het 3:2-beeld op 16:9, dus die
# krijgt een eigen schaal en verschuiving, gezocht op de grootste overlap met het eerste beeld van de loop (zelfde startbeeld).
# Alles gaat naar een doek in de maat van de loop-clip ('basis'); daarin per clip een verschuiving: de ren op de grondlijn
# van de overgang (zijn laagste voet) en op het zwaartepunt van haar lijf in het renstuk van de overgang.
# Sets: idle (lus), loop (lus met kruik), schrik (de kruik valt en breekt), over (de schrik naar de ren), ren (lus),
# en scherven.png: de scherven op de grond uit het laatste beeld van de schrik, met waar ze liggen (wd.json).
import numpy as np, os, sys, glob, json, subprocess, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2
HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'waterdraagster', 'raid')
BRON = os.path.join(MAP, 'bron')
CLIPS = {'idle': '4575cac7', 'loop': 'fb6fd826', 'schrik': '1ee4105b', 'over': 'b3372f18', 'ren': 'c5b4cb74'}
FIG = 360                      # haar lengte op het doek (hoofddoek tot zool), zoals de dorpeling met de zak
DUBBEL = 0.25                  # gemiddeld verschil (0..255) waaronder een beeld een herhaling is (de idle beweegt heel weinig)
# de stukken (bronbeelden op 24 fps), gemeten met een afstandsmatrix: de naad scoort zo laag als twee buurbeelden
LUS = {'idle': (6, 56, 2), 'loop': (44, 66, 1), 'ren': (41, 57, 1)}
SCHRIK = (53, 145)             # van vlak voor de schrik tot het eind (de handen voor de borst)
OVER_ZOEK = (30, 72)          # waar de overgang de renlus in mag (na de afzet, zo vroeg mogelijk)
SCHERF = (660, 560)            # de scherven liggen rechts van x en onder y (basis-px), in het laatste beeld van de schrik
def beelden(k):
    f = glob.glob(os.path.join(BRON, 'clip_grok_' + CLIPS[k] + '*.mp4'))[0]
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vsync', '0', tmp + '/%04d.png'], check=True)
        return [Image.open(p).convert('RGB') for p in sorted(glob.glob(tmp + '/*.png'))]
def sleutel(im):
    a = key2(im).astype(float); o = np.asarray(im).astype(float)
    # Grok tekent een paarse schaduw onder haar voeten (de overgang): weg op de magenta-verhouding van het bronbeeld
    # (key2 heeft de magentarand al donker gemaakt, dus niet op zijn uitkomst meten)
    mag = (np.minimum(o[..., 0], o[..., 2]) - o[..., 1]) / np.maximum(1, o.max(-1))
    a[..., 3] *= np.clip((0.42 - mag) / 0.14, 0, 1)
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def masker(im):
    if im.mode == 'RGBA': return np.asarray(im)[..., 3] > 100
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, a.max(-1))
    return ~((mag > 0.42) & (r > 100) & (b > 100))
def plaats(im, s, dx, dy, W, H):
    # een bronbeeld (RGBA) in basis-px: geschaald met s en verschoven
    if s != 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (W, H)); c.alpha_composite(im, (round(dx), round(dy))) if dx >= 0 and dy >= 0 else c.paste(im, (round(dx), round(dy)), im)
    return c
def iou(a, b): return (a & b).sum() / max(1, (a | b).sum())
def idle_pas(idle0, loop0):
    # schaal en verschuiving van de idle (1280x720) naar de basis (1152x768): grootste overlap met het eerste loopbeeld
    m1 = masker(loop0); ys, xs = np.where(m1); best = None
    for s in np.arange(0.85, 0.95, 0.004):
        k = idle0.resize((round(idle0.width * s), round(idle0.height * s)))
        m = masker(k); yy, xx = np.where(m)
        dx0, dy0 = xs.min() - xx.min(), ys.max() - yy.max()
        for ddx in range(-4, 5):
            for ddy in range(-4, 5):
                dx, dy = dx0 + ddx, dy0 + ddy
                c = np.zeros_like(m1); h, w = m.shape
                y0, x0 = max(0, dy), max(0, dx); y1, x1 = min(m1.shape[0], dy + h), min(m1.shape[1], dx + w)
                c[y0:y1, x0:x1] = m[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
                v = iou(c, m1)
                if best is None or v > best[0]: best = (v, s, dx, dy)
    return best
def uniek(bs, idx):
    keep, duur, last = [], [], None
    for n, i in enumerate(idx):
        stap = (idx[n + 1] - i) if n + 1 < len(idx) else (i - idx[n - 1] if n else 1)
        k = np.asarray(bs[i].resize((288, 192))).astype(float)
        if last is not None and np.abs(k - last).mean() < DUBBEL: duur[-1] += stap; continue
        keep.append(i); duur.append(stap); last = k
    return keep, duur
def bewaar(naam, ims, duur, box, sc, W, H):
    d = os.path.join(MAP, naam); os.makedirs(d, exist_ok=True)
    for f in glob.glob(d + '/*.png'): os.remove(f)
    for i, im in enumerate(ims):
        k = im.crop(box).resize((W, H), Image.LANCZOS)
        k.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, f'{naam}_{i:02d}.png'), optimize=True)
    return {'n': len(ims), 'ms': [round(x * 1000 / 24) for x in duur]}
def zwaartepunt(m):
    ys, xs = np.where(m); top = ys.min(); h = ys.max() - top
    sel = ys < top + 0.45 * h                               # hoofd en romp: de armen en benen zwaaien
    return xs[sel].mean()
if __name__ == '__main__':
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    bs = {k: beelden(k) for k in CLIPS}
    BW, BH = bs['loop'][0].size
    v, s, dx, dy = idle_pas(bs['idle'][0], bs['loop'][0]); print('idle: schaal', round(s, 3), 'verschuif', dx, dy, 'overlap', round(v, 3))
    T = {'idle': (s, dx, dy), 'loop': (1, 0, 0), 'schrik': (1, 0, 0), 'over': (1, 0, 0)}
    # de ren: welke beelden, dan de grondlijn en het zwaartepunt tegen het renstuk van de overgang
    ra, rb, _ = LUS['ren']; rm = [masker(bs['ren'][i]) for i in range(ra, rb)]
    om = [masker(bs['over'][i]) for i in range(40, 145)]
    grond_o = np.median([np.where(m)[0].max() for m in om[-60:]]) if False else max(np.where(m)[0].max() for m in om[-60:])
    grond_r = max(np.where(m)[0].max() for m in rm)
    cx_o = np.mean([zwaartepunt(m) for m in om[-60:]]); cx_r = np.mean([zwaartepunt(m) for m in rm])
    T['ren'] = (1, cx_o - cx_r, grond_o - grond_r)
    print('ren: verschuif', round(cx_o - cx_r, 1), grond_o - grond_r)
    def basis(k, i): s, dx, dy = T[k]; return plaats(sleutel(bs[k][i]), s, dx, dy, BW, BH)
    # de overgang: waar hij het best in de renlus overgaat (na een seconde)
    renB = [masker(basis('ren', i)) for i in range(ra, rb)]
    best = None
    for i in range(*OVER_ZOEK):
        m = masker(basis('over', i))
        for j, r in enumerate(renB):
            v = iou(m, r)
            if best is None or v > best[0]: best = (v, i, j)
    print('overgang naar ren: beeld', best[1], 'lusbeeld', best[2], 'overlap', round(best[0], 3))
    sets = {}
    sets['idle'] = list(range(*LUS['idle']))
    sets['loop'] = list(range(*LUS['loop']))
    sets['ren'] = list(range(*LUS['ren']))
    sets['schrik'] = list(range(SCHRIK[0], 58, 2)) + list(range(58, 86)) + list(range(86, SCHRIK[1], 2))
    sets['over'] = list(range(0, best[1]))
    beeld = {}; box = None
    for k, idx in sets.items():
        bron = 'ren' if k == 'ren' else k
        keep, duur = uniek(bs[bron], idx)
        ims = [basis(bron, i) for i in keep]; beeld[k] = (ims, duur)
        for im in ims:
            b = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    # het doek: alles erin, met een randje; de grond is de voet van het eerste loopbeeld
    m0 = masker(bs['loop'][0]); ys, xs = np.where(m0)
    grond, top = ys.max(), ys.min(); voet = (xs[ys > grond - 30].min() + xs[ys > grond - 30].max()) / 2
    k = FIG / (grond - top)
    box = (box[0] - 8, box[1] - 8, box[2] + 8, grond + 14)
    W, H = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
    meta = {'w': W, 'h': H, 'ground': round((grond - box[1]) * k), 'ax': round((voet - box[0]) * k), 'fig': FIG, 'sets': {}}
    for naam, (ims, duur) in beeld.items():
        meta['sets'][naam] = bewaar(naam, ims, duur, box, k, W, H)
        if naam in LUS: meta['sets'][naam]['lus'] = True
    meta['sets']['over']['naar'] = best[2]
    # de scherven: uit het laatste schrikbeeld, rechts van haar voet
    laatst = np.asarray(beeld['schrik'][0][-1]).copy(); laatst[:SCHERF[1]] = 0; laatst[:, :SCHERF[0]] = 0
    z = Image.fromarray(laatst, 'RGBA').crop(box).resize((W, H), Image.LANCZOS); zb = z.getbbox()
    z.crop(zb).save(os.path.join(MAP, 'scherven.png'), optimize=True)
    meta['scherven'] = {'x': zb[0], 'y': zb[1], 'w': zb[2] - zb[0], 'h': zb[3] - zb[1]}
    # de loopsnelheid meet je aan de voet die op de grond staat (6-12-2026, doek-px per s): loop ~140, ren ~1030, en de
    # overgang staat tot beeld 10 stil en zit rond beeld 22 op rensnelheid. Die getallen staan in WD (v, ren, over)
    for k2, v2 in meta['sets'].items(): print(k2, v2['n'], 'beelden', round(sum(v2['ms']) / 1000, 2), 's')
    print('doek', W, H, 'grond', meta['ground'], 'ax', meta['ax'], 'scherven', meta['scherven'])
    json.dump(meta, open(os.path.join(MAP, 'wd.json'), 'w'), indent=1)
    if blad:
        rij = []
        for naam in ['idle', 'loop', 'schrik', 'over', 'ren']:
            fs = sorted(glob.glob(os.path.join(MAP, naam, '*.png'))); sel = fs[::max(1, len(fs) // 10)][:10]
            r = Image.new('RGBA', (W * 10, H), (110, 90, 70, 255))
            for i, f in enumerate(sel):
                r.alpha_composite(Image.open(f).convert('RGBA'), (i * W, 0))
                for x in range(i * W, i * W + W): r.putpixel((x, meta['ground']), (255, 255, 0, 255))
            rij.append(r)
        out = Image.new('RGBA', (W * 10, H * len(rij)))
        for i, r in enumerate(rij): out.alpha_composite(r, (0, i * H))
        out.convert('RGB').resize((out.width // 2, out.height // 2)).save(blad)
