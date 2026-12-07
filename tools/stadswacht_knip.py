# De stadswacht van Ishmul (karakters/stadswacht/): de Grok-clips van Tom (07-12-2026) naar losse frames.
# python3 tools/stadswacht_knip.py [--blad blad.png]
# (met SW_CACHE=map bewaart hij de gekeyde, geschaalde beelden en gebruikt hij ze de volgende keer: scheelt drie minuten)
# De clips staan in karakters/stadswacht/bron/ (clip_grok_<id>.mp4), allemaal 1280x720 op 24 fps, elk met hetzelfde
# beeld als begin en eind:
#   wacht     (8c792163) de wachthouding: het zwaard in de schede rechtop voor hem, beide handen op de knop, ademen.
#                        Grok zoomde in deze clip langzaam in (6%, de voeten zakten 19 px): dat haalt dit script eruit
#                        door de lengte voet-helm per beeld te meten, een rechte lijn erdoor te trekken (het ademen blijft)
#                        en elk beeld terug te schalen naar beeld 0, vast op de voeten.
#   praat     (a125f1bf) vanuit de wachthouding: praten, een gebaar met de open hand naar links, de hand terug, stil.
#   saluut    (cf591f57) de paleiswacht in de houding met het getrokken zwaard rechtop voor zijn gezicht, ademt, knippert.
#   schouder  (44ae3721) de paleiswacht in de houding met het zwaard tegen de schouder, ademt (heel weinig), knippert.
# Elke clip komt op een eigen schaal uit Grok, dus de maat gaat op de lengte van de zool tot de bovenkant van de helm
# (de koepel, niet de pluim of de punt): die is in elke houding hetzelfde (FIG). Het anker is het midden van de voeten.
import numpy as np, os, sys, glob, json, subprocess, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2
HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'stadswacht')
BRON = os.path.join(MAP, 'bron')
CLIPS = {'wacht': '8c792163', 'praat': 'a125f1bf', 'saluut': 'cf591f57', 'schouder': '44ae3721'}
FIG = 360                      # zool tot bovenkant helm (koepel) op het doek
DUBBEL = 0.004                 # gemiddeld verschil (0..255) waaronder een beeld een herhaling is (bijna stil: alleen echt gelijk)
STAP = 2                       # 12 fps
MIN_LUS = 60                   # een lus duurt minstens 2,5 s
LUS = {'saluut': True, 'schouder': True, 'wacht': True}
GROOT = (900, 760); AX0, G0 = 520, 700      # het werkdoek voor het bijsnijden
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
    # zool, bovenkant van de helmkoepel (de eerste rij met een brede strook lichtgrijs staal) en het midden van de voeten
    a = np.asarray(im).astype(int); m = masker(im); ys, xs = np.where(m)
    zool = ys.max(); top = ys.min()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    staal = (abs(r - g) < 22) & (abs(g - b) < 22) & (r > 120) & m
    rij = np.where(staal[top:top + int(0.35 * (zool - top))].sum(1) >= 25)[0]
    helm = top + rij[0]
    vx = xs[ys > zool - 0.04 * (zool - helm)]
    return zool, helm, (vx.min() + vx.max()) / 2
def plaats(im, s, fx, fy):
    k = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', GROOT); c.paste(k, (round(AX0 - fx * s), round(G0 - fy * s)), k)
    return c
def klein(im):
    # het stuk rond de figuur op halve maat: daar zit de beweging (ademen, knipperen, het gebaar)
    return np.asarray(im.crop((AX0 - 300, G0 - 640, AX0 + 160, G0 + 4)).resize((230, 322))).astype(float)
def afst(a, b): return np.abs(a - b).mean()
def uniek(ims, idx):
    keep, duur, last = [], [], None
    for n, i in enumerate(idx):
        k = klein(ims[i])
        if last is not None and afst(k, last) < DUBBEL: duur[-1] += 1; continue
        keep.append(i); duur.append(1); last = k
    return keep, duur
if __name__ == '__main__':
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    doek = {}
    CACHE = os.environ.get('SW_CACHE')
    for k in CLIPS:
        if CACHE and glob.glob(os.path.join(CACHE, k, '*.png')):
            doek[k] = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(CACHE, k, '*.png')))]; continue
        bs = beelden(k); M = [maat(b) for b in bs]
        z = np.array([m[0] for m in M], float); h = np.array([m[0] - m[1] for m in M], float); fx = np.array([m[2] for m in M], float)
        t = np.arange(len(bs))
        if k == 'wacht':
            # de zoom eruit: een rechte lijn door de lengte, de zool en het voetmidden (het ademen blijft staan)
            hl = np.polyval(np.polyfit(t, h, 1), t); zl = np.polyval(np.polyfit(t, z, 1), t); xl = np.polyval(np.polyfit(t, fx, 1), t)
            print('wacht: lengte', round(hl[0]), '->', round(hl[-1]), 'zool', round(zl[0]), '->', round(zl[-1]))
        else:
            # vaste camera: een maat voor de hele clip (de mediaan, zodat ademen en knipperen niet meetellen)
            hl = np.full(len(bs), np.median(h)); zl = np.full(len(bs), np.median(z)); xl = np.full(len(bs), np.median(fx))
        doek[k] = [plaats(sleutel(b), FIG / hl[i], xl[i], zl[i]) for i, b in enumerate(bs)]
        print(k, len(bs), 'beelden, lengte', round(np.median(h)), 'schaal', round(FIG / hl[0], 3))
        if CACHE:
            os.makedirs(os.path.join(CACHE, k), exist_ok=True)
            for i, im in enumerate(doek[k]): im.save(os.path.join(CACHE, k, f'{i:03d}.png'))
    # welke beelden per set: de lussen op 12 fps (elk tweede beeld; ademen en knipperen zijn traag genoeg), de naad zo laag
    # als een gewone stap van twee beelden. De clips eindigen op hetzelfde beeld als ze beginnen, maar Grok haalt dat net
    # niet (saluut: de naad is zes keer een stap), dus ook hier zoeken.
    sets = {}
    for k in ('wacht', 'saluut', 'schouder'):
        kl = [klein(im) for im in doek[k]]; n = len(kl)
        stap = np.mean([afst(kl[i], kl[i + STAP]) for i in range(n - STAP)]); best = None
        for a in range(0, n - MIN_LUS):
            for b in range(a + MIN_LUS, n, STAP):
                v = afst(kl[a], kl[b]) - 0.0004 * stap * (b - a)      # bij gelijke naad liever een langere lus
                if best is None or v < best[0]: best = (v, a, b)
        print(k, 'lus', best[1], 'tot', best[2], '(', round((best[2] - best[1]) / 24, 2), 's ) naad', round(afst(kl[best[1]], kl[best[2]]), 3), 'stap', round(stap, 3))
        sets[k] = list(range(best[1], best[2], STAP))
    # praten: van het begin tot hij weer stilstaat (de hand terug op de knop)
    kl = [klein(im) for im in doek['praat']]; n = len(kl)
    beweeg = [afst(kl[i], kl[i + 1]) for i in range(n - 1)]
    rust = np.median(beweeg[-20:]); eind = max(i for i in range(n - 1) if beweeg[i] > 3 * rust + 0.3) + 8
    print('praat: tot beeld', eind, '(van', n, ')')
    sets['praat'] = list(range(0, min(n, eind), STAP))
    # het doek: alles erin, met een randje
    box = None
    for k, idx in sets.items():
        for i in idx:
            b = doek[k][i].getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    box = (box[0] - 6, box[1] - 6, box[2] + 6, G0 + 10)
    W, H = box[2] - box[0], box[3] - box[1]
    meta = {'w': W, 'h': H, 'ground': G0 - box[1], 'ax': AX0 - box[0], 'fig': FIG, 'sets': {}}
    for k, idx in sets.items():
        keep, duur = uniek(doek[k], idx)
        d = os.path.join(MAP, k); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d + '/*.png'): os.remove(f)
        for j, i in enumerate(keep):
            im = doek[k][i].crop(box)
            im.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, f'{k}_{j:02d}.png'), optimize=True)
        meta['sets'][k] = {'n': len(keep), 'ms': [round(x * STAP * 1000 / 24) for x in duur]}
        if k in LUS: meta['sets'][k]['lus'] = True
        print(k, len(keep), 'beelden', round(sum(duur) * STAP / 24, 2), 's')
    print('doek', W, H, 'grond', meta['ground'], 'ax', meta['ax'])
    json.dump(meta, open(os.path.join(MAP, 'sw.json'), 'w'), indent=1)
    if blad:
        rij = []
        for naam in ['wacht', 'praat', 'saluut', 'schouder']:
            fs = sorted(glob.glob(os.path.join(MAP, naam, '*.png'))); sel = fs[::max(1, len(fs) // 8)][:8]
            r = Image.new('RGBA', (W * 8, H), (190, 160, 120, 255))
            for i, f in enumerate(sel):
                r.alpha_composite(Image.open(f).convert('RGBA'), (i * W, 0))
                for x in range(i * W, i * W + W): r.putpixel((x, meta['ground']), (255, 255, 0, 255))
            rij.append(r)
        out = Image.new('RGBA', (W * 8, H * len(rij)))
        for i, r in enumerate(rij): out.alpha_composite(r, (0, i * H))
        out.convert('RGB').resize((out.width // 2, out.height // 2)).save(blad)
