# Het kind met de vlinder (karakters/kind1/): de Grok-clips van Tom (07-12-2026) naar losse frames.
# python3 tools/kind_knip.py [--blad blad.png]
# Een jongen van een jaar of acht rent lachend achter een vlinder aan (de vlinder tekent het spel zelf, hij zit niet in de
# frames), stopt als hij weg is, kijkt rond en rent weer als hij hem ziet. Vier clips, in karakters/kind1/bron/:
#   ren   9fa665fb  de renlus op de plek (1152x768, uit de renpose d06fe895)
#   stop  3eb91776  van de ren naar stilstaan (1280x720, begin renpose, eind de staande jongen ce82d0a4)
#   kijk  2cf1d02e  rondkijken (1280x720, staan naar staan)
#   start 24f02e04  hij ziet hem weer en rent (1280x720, staan naar de renpose)
#   spring 071f742e  hij springt twee keer en klapt boven zijn hoofd, kijkt in zijn lege handen (1280x720, staan naar
#                    staan, kleiner gekaderd voor de ruimte erboven; 07-12-2026)
# Grok kadreerde elke clip anders (de staande jongen is in kijk 584 en in start 538 bronpx hoog), dus elke clip krijgt een
# eigen schaal en verschuiving naar het doek van de renclip ('basis'), gezocht op de grootste overlap: stop op het eerste
# renbeeld (zelfde startbeeld, hoofd en romp vallen over elkaar), kijk en start op het laatste beeld van stop (staan).
# Sets: ren (lus), stop (uit de lus naar staan), kijk (rondkijken, eindigt staand), start (staan, ziet hem, rent: na het
# laatste beeld de renlus in op beeld 'naar'). De wissels gaan in het spel met een korte crossfade, zoals bij de waterdraagster.
import numpy as np, os, sys, glob, json, subprocess, tempfile
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2
HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'kind1')
BRON = os.path.join(MAP, 'bron')
CLIPS = {'ren': '9fa665fb', 'stop': '3eb91776', 'kijk': '2cf1d02e', 'start': '24f02e04', 'spring': '071f742e'}
FIG = 360                      # zijn lengte op het doek (kruin tot zool, staand), zoals de andere dorpsfiguren; in het spel KIND.tall
DUBBEL = 0.25                  # gemiddeld verschil (0..255) waaronder een beeld een herhaling is
# de stukken (bronbeelden op 24 fps), gemeten met een afstandsmatrix en de overlap (07-12-2026):
LUS = (111, 127)               # renlus: periode precies 16 beelden (0,67 s, twee passen), naad 0,72 bij een buurstap van 17,9
STOP = (7, 66)                 # stopbeeld 7 valt het best op lusbeeld 2 (113): daar gaat hij de stop in; rond 64 staat hij stil
KIJK = (55, 145)               # kijk: de eerste 2,2 s kijkt hij de camera in (weg); vanaf 55 linksboven, rechts, omlaag, terug
SPRING = (22, 134)             # spring: vanaf 0,9 s (nog staand, net voor de hurk) tot hij weer staat (132 valt het best op staan)
SPRING_WEG = (33, 81)          # Grok-fouten in de twee afzetten (verwrongen gezicht, regenboog in het haar): eruit, het vorige beeld blijft staan
RINGBAND = 26                  # spring: de witte landingsring van Grok weg, in de onderste zoveel doek-px (licht en grijs)
BOVEN = 320                    # basis-px extra boven het doek: de handen van de sprong komen boven de renclip uit
START = (14, 93)               # start: tot ~1,2 s staat hij (kort gehouden), ziet hem rond 31, rent; beeld 92 valt op lusbeeld 2
# Grok zette de grond per clip anders (07-12-2026, doek-px na de schaal): de renlus raakt de grond op 364, de stop staat
# op 372 maar rent op 364, kijk staat op 376, start op 367. Alles naar 372 (de staande stop): DY per set, in de stop
# loopt hij mee van +8 (rennen) naar 0 (staan) over het afremmen.
DY = {'ren': 8, 'kijk': -4, 'start': 5, 'spring': 2}
NAAR = 2                       # na start de renlus in op dit lusbeeld (113)
STOP_RAMP = (29, 42)           # in de stop: tot uitvoerbeeld 29 rent hij nog op volle snelheid, vanaf 42 staat hij
STOP_UIT = 2                   # en de stop begint vanuit dit lusbeeld
def beelden(k):
    f = glob.glob(os.path.join(BRON, 'clip_grok_' + CLIPS[k] + '*.mp4'))[0]
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vsync', '0', tmp + '/%04d.png'], check=True)
        return [Image.open(p).convert('RGB') for p in sorted(glob.glob(tmp + '/*.png'))]
HUID = (109.7, 151.7)          # Cb, Cr van zijn huid in de schone renlus (mediaan, 07-12-2026)
def ycc(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (0.299 * r + 0.587 * g + 0.114 * b, 128 - 0.168736 * r - 0.331264 * g + 0.5 * b, 128 + 0.5 * r - 0.418688 * g - 0.081312 * b)
def huid_herstel(o):
    # De eerste seconde van de 16:9-clips (vooral de stop) heeft van Grok een olijfgroene huid en regenboogvingers: de
    # kleurcompressie lekt langs de magenta. (1) De donkere huid krijgt per beeld de tint van de renlus (alleen de kleur,
    # de lichtheid blijft), zacht naar de tuniek toe. (2) Groene en roze vlekjes in de figuur (vingers, tenen) worden huid.
    r, g, b = o[..., 0], o[..., 1], o[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, o.max(-1)); fig = ~((mag > 0.42) & (r > 100) & (b > 100))
    y, cb, cr = ycc(o); h = fig & (y < 105) & (y > 30) & (cb < 135)
    if h.sum() < 500: return o
    w = np.clip((105 - y) / 20, 0, 1) * h
    cb = cb + (HUID[0] - np.median(cb[h])) * w; cr = cr + (HUID[1] - np.median(cr[h])) * w
    # rood en roze alleen vlak bij de rand (vingertoppen, tenen; in de sprong de hele handen), niet de mond of de tong binnenin
    rand = np.asarray(Image.fromarray(((~fig) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(13))) > 0
    vreemd = fig & (y < 170) & (((g > r + 4) & (g > b + 4)) | (rand & (((r > g + 35) & (b > g + 8)) | (r > g + 60))))
    cb = np.where(vreemd, HUID[0], cb); cr = np.where(vreemd, HUID[1], cr); y = np.where(vreemd, np.clip(y, 25, 95), y)
    return np.dstack([y + 1.402 * (cr - 128), y - 0.344136 * (cb - 128) - 0.714136 * (cr - 128), y + 1.772 * (cb - 128)]).clip(0, 255)
def sleutel(im):
    o = np.asarray(im).astype(float)
    a = key2(Image.fromarray(huid_herstel(o).astype('uint8'))).astype(float)
    # paarse schaduwvlekjes onder de voeten: weg op de magenta-verhouding van het bronbeeld (zoals bij de waterdraagster)
    mag = (np.minimum(o[..., 0], o[..., 2]) - o[..., 1]) / np.maximum(1, o.max(-1))
    a[..., 3] *= np.clip((0.42 - mag) / 0.14, 0, 1)
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def masker(im):
    if im.mode == 'RGBA': return np.asarray(im)[..., 3] > 100
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, a.max(-1))
    return ~((mag > 0.42) & (r > 100) & (b > 100))
def iou(a, b): return (a & b).sum() / max(1, (a | b).sum())
def zetm(m, s, dx, dy, shape):
    im = Image.fromarray((m * 255).astype('uint8')).resize((round(m.shape[1] * s), round(m.shape[0] * s)))
    k = np.asarray(im) > 127; c = np.zeros(shape, bool); h, w = k.shape
    y0, x0 = max(0, dy), max(0, dx); y1, x1 = min(shape[0], dy + h), min(shape[1], dx + w)
    if y1 > y0 and x1 > x0: c[y0:y1, x0:x1] = k[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
    return c
def pas(bron, doel, s0, s1, stap=0.005):
    # bron zo schalen en schuiven dat hij het best over doel valt (eerst voet en midden gelijk, dan fijn zoeken)
    ys, xs = np.where(doel); best = None
    for s in np.arange(s0, s1, stap):
        k = zetm(bron, s, 0, 0, (int(bron.shape[0] * s) + 2, int(bron.shape[1] * s) + 2)); yy, xx = np.where(k)
        dx0 = int(round(xs.mean() - xx.mean())); dy0 = int(ys.max() - yy.max())
        for ddx in range(-6, 7, 2):
            for ddy in range(-6, 7, 2):
                v = iou(zetm(bron, s, dx0 + ddx, dy0 + ddy, doel.shape), doel)
                if best is None or v > best[0]: best = (v, s, dx0 + ddx, dy0 + ddy)
    v, s, dx, dy = best; b2 = best
    for ddx in range(-2, 3):
        for ddy in range(-2, 3):
            v = iou(zetm(bron, s, dx + ddx, dy + ddy, doel.shape), doel)
            if v > b2[0]: b2 = (v, s, dx + ddx, dy + ddy)
    return b2
def plaats(im, s, dx, dy, W, H):
    if s != 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (W, H)); c.paste(im, (round(dx), round(dy)), im)
    return c
def uniek(bs, idx):
    keep, duur, last = [], [], None
    for n, i in enumerate(idx):
        stap = idx[n + 1] - i if n + 1 < len(idx) else 1     # een weggelaten beeld telt mee bij het vorige
        k = np.asarray(bs[i].resize((288, 192))).astype(float)
        if last is not None and np.abs(k - last).mean() < DUBBEL: duur[-1] += stap; continue
        keep.append(i); duur.append(stap); last = k
    return keep, duur
def voetsnelheid(ms):
    # per beeldpaar de verschuiving van de voet die op de grond staat (doek-px per beeld), of None als hij in de lucht is:
    # beide beelden met de onderkant laag (binnen 12 px van de grond), dan de onderste 10 rijen vergeleken
    uit = []
    for a, b in zip(ms, ms[1:]):
        ya, yb = np.where(a)[0].max(), np.where(b)[0].max()
        if min(ya, yb) < max(ya, yb) - 12 or min(ya, yb) < a.shape[0] - 40: uit.append(None); continue
        y = max(ya, yb); xa = np.where(a[y - 10:y + 1])[1]; xb = np.where(b[y - 10:y + 1])[1]
        uit.append(abs(xb.mean() - xa.mean()) if len(xa) and len(xb) else None)
    return uit
def helling(sp, op):
    # stop (op=False): het laatste beeld op volle snelheid en het eerste stilstaande; start (op=True) andersom
    vol = [i for i, x in enumerate(sp) if x is not None and x > 15]; stil = [i for i, x in enumerate(sp) if x is not None and x < 1]
    if op: b = vol[0]; a = max(i for i in stil if i < b); return [a, b]
    # (na het laatste volle beeld schuifelt hij nog wat: b is het beeld vanaf waar de voet echt stil blijft)
    a = vol[-1]; b = min(i for i in range(a + 1, len(sp)) if all(x is None or x < 1 for x in sp[i:])); return [a, b]
if __name__ == '__main__':
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    bs = {k: beelden(k) for k in CLIPS}
    BW, BH = bs['ren'][0].size; shape = (BH, BW)
    T = {'ren': (1, 0, 0)}
    v, s, dx, dy = pas(masker(bs['stop'][0]), masker(bs['ren'][0]), 0.85, 1.10); T['stop'] = (s, dx, dy); print('stop', round(s, 3), dx, dy, round(v, 3))
    staan = zetm(masker(bs['stop'][-1]), s, dx, dy, shape)
    for k in ('kijk', 'start'):
        v, s2, dx2, dy2 = pas(masker(bs[k][0]), staan, 0.75, 1.05); T[k] = (s2, dx2, dy2); print(k, round(s2, 3), dx2, dy2, round(v, 3))
    v, s2, dx2, dy2 = pas(masker(bs['spring'][0]), staan, 1.3, 1.8); T['spring'] = (s2, dx2, dy2); print('spring', round(s2, 3), dx2, dy2, round(v, 3))
    # het doek hoger maken (BOVEN erbij), zodat de sprong er helemaal in past; alles schuift even ver omlaag
    BH += BOVEN; shape = (BH, BW); T = {k: (a, b, c + BOVEN) for k, (a, b, c) in T.items()}
    staan = np.vstack([np.zeros((BOVEN, BW), bool), staan])
    def basis(k, i): s, dx, dy = T[k]; return plaats(sleutel(bs[k][i]), s, dx, dy, BW, BH)
    sets = {'ren': list(range(*LUS)), 'stop': list(range(*STOP)), 'kijk': list(range(*KIJK)), 'start': list(range(*START)), 'spring': [i for i in range(*SPRING) if i not in SPRING_WEG]}
    beeld = {}; box = None
    for k, idx in sets.items():
        keep, duur = uniek(bs[k], idx)
        ims = [basis(k, i) for i in keep]; beeld[k] = (ims, duur, keep)
        for im in ims:
            b = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    # de maat: zijn lengte staand (laatste stopbeeld), de grond: de voet daarvan; het anker: midden tussen de voeten
    ys, xs = np.where(staan); grond, top = ys.max(), ys.min(); voet = (xs[ys > grond - 30].min() + xs[ys > grond - 30].max()) / 2
    k = FIG / (grond - top)
    box = (box[0] - 8, box[1] - 8, box[2] + 8, max(box[3], grond) + 14)
    W, H = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
    meta = {'w': W, 'h': H, 'ground': round((grond - box[1]) * k), 'ax': round((voet - box[0]) * k), 'fig': FIG, 'sets': {}}
    for naam, (ims, duur, keep) in beeld.items():
        d = os.path.join(MAP, naam); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d + '/*.png'): os.remove(f)
        for i, im in enumerate(ims):
            dy = DY.get(naam, 0)
            if naam == 'stop': dy = round(8 * min(1, max(0, (STOP_RAMP[1] - i) / (STOP_RAMP[1] - STOP_RAMP[0]))))
            c = Image.new('RGBA', (W, H)); c.paste(im.crop(box).resize((W, H), Image.LANCZOS), (0, dy))
            if naam == 'spring':                    # de witte landingsring: licht en grijs, vlak boven en onder de grond
                g0 = round((grond - box[1]) * k); a = np.asarray(c).copy(); band = a[g0 - RINGBAND:]
                licht = (band[..., :3].min(-1) > 140) & (band[..., :3].max(-1) - band[..., :3].min(-1) < 70)
                band[..., 3] = np.where(licht, 0, band[..., 3]); c = Image.fromarray(a, 'RGBA')
            c.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, f'{naam}_{i:02d}.png'), optimize=True)
        meta['sets'][naam] = {'n': len(ims), 'ms': [round(x * 1000 / 24) for x in duur]}
    meta['sets']['ren']['lus'] = True
    meta['sets']['start']['naar'] = NAAR; meta['sets']['stop']['uit'] = STOP_UIT
    # snelheid: de vaste voet in de renlus (doek-px per s), en in stop en start waar hij afremt en op gang komt (beelden a tot b),
    # zodat hij in het spel niet glijdt
    def mk(naam): return [np.asarray(Image.open(os.path.join(MAP, naam, f'{naam}_{i:02d}.png')).convert('RGBA'))[..., 3] > 100 for i in range(meta['sets'][naam]['n'])]
    rv = [x for x in voetsnelheid(mk('ren')) if x is not None]
    meta['ren_v'] = round(float(np.median(rv)) * 24)
    meta['sets']['stop']['rem'] = helling(voetsnelheid(mk('stop')), False)
    meta['sets']['start']['gas'] = helling(voetsnelheid(mk('start')), True)
    print('ren voet', meta['ren_v'], 'doek-px/s, stop rem', meta['sets']['stop']['rem'], 'start gas', meta['sets']['start']['gas'])
    for k2, v2 in meta['sets'].items(): print(k2, v2['n'], 'beelden', round(sum(v2['ms']) / 1000, 2), 's')
    print('doek', W, H, 'grond', meta['ground'], 'ax', meta['ax'])
    json.dump(meta, open(os.path.join(MAP, 'kind.json'), 'w'), indent=1)
    if blad:
        rij = []
        for naam in ['ren', 'stop', 'kijk', 'start', 'spring']:
            fs = sorted(glob.glob(os.path.join(MAP, naam, '*.png'))); sel = fs[::max(1, len(fs) // 10)][:10]
            r = Image.new('RGBA', (W * 10, H), (110, 90, 70, 255))
            for i, f in enumerate(sel):
                r.alpha_composite(Image.open(f).convert('RGBA'), (i * W, 0))
                for x in range(i * W, i * W + W): r.putpixel((x, meta['ground']), (255, 255, 0, 255))
            rij.append(r)
        out = Image.new('RGBA', (W * 10, H * len(rij)))
        for i, r in enumerate(rij): out.alpha_composite(r, (0, i * H))
        out.convert('RGB').save(blad)
