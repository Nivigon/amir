# De stadswacht van Ishmul, Dornische versie (Tom, 12-12-2026): de Grok-clips naar losse frames in karakters/stadswacht/.
# python3 tools/stadswacht_dorne.py [--blad blad.png]
# De clips staan in karakters/stadswacht/bron/ (clip_grok_<id>_<naam>.mp4), allemaal 1280x720 op 24 fps:
#   adem      (3566f0c5) de basis: hij staat op zijn post, ademt rustig en knippert (begin = eind = het ontwerp)
#   sjerp     (d154e6f3) variatie: een rukje aan de sjerp, kin omhoog
#   straat    (41d736a8) variatie: hij kijkt even over zijn schouder de straat in
#   speer     (5cc51a69) variatie: hij zet de speer opnieuw neer en pakt hem opnieuw vast
#   draai     (1852e955) hij draait zich via de voorkant om naar rechts; begin = beeld 0 van de ademclip, eind = dat beeld
#                        gespiegeld, dus hij sluit naadloos aan op adem en op adem_r
#   slag      (7daeaef5) de speerslag: met twee handen, twee keer met de onderkant van de speer op de grond (Grok tikte drie
#                        keer, de derde is eruit geknipt)
#   slaap     (0e2687f4) de wacht op de galerij bij nacht: in slaap tegen de muur, een diepe ademhaling (begin = eind = de
#                        slaappose 29e90dd4); alleen de inademing (beeld 0 tot 24), de code speelt hem heen en terug
#   adem_r    het ademen naar rechts: de ademframes gespiegeld, op de plek waar de draai eindigt
# Grok tekende de wapens als een groene stok; hier gaat de haakspeer erin (bron/speer_haak_petrol.png), in de draai en de
# slag recht omhoog door de vuist. Alle sets staan op hetzelfde doek, op dezelfde maat (de zool tot de bovenkant van de
# tulband, FIG) en vast op de voeten van adem, zodat de code alleen van set wisselt.
import numpy as np, os, sys, glob, json, math, subprocess, tempfile
from PIL import Image
from scipy import ndimage
HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'stadswacht')
BRON = os.path.join(MAP, 'bron')
CLIPS = {'adem': '3566f0c5', 'sjerp': 'd154e6f3', 'straat': '41d736a8', 'speer': '5cc51a69', 'draai': '1852e955', 'slag': '7daeaef5', 'slaap': '0e2687f4'}
X0, X1 = 465, 905              # de uitsnede uit de 1280x720 clip
S0 = 546 / 440                 # werkmaat
FIG = 420                      # zool tot bovenkant tulband op het doek
SPEER = dict(len=1.3, dik=1.15, lengte=770, offy=520)

def beelden(k):
    f = glob.glob(os.path.join(BRON, 'clip_grok_' + CLIPS[k] + '*.mp4'))[0]
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vsync', '0', tmp + '/%04d.png'], check=True)
        lijst = sorted(glob.glob(tmp + '/*.png'))
        return [Image.open(p).convert('RGB').crop((X0, 0, X1, 720)).resize((546, round(720 * S0)), Image.LANCZOS) for p in lijst[::2]]  # 12 fps

def sleutel(im):
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    kk = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1); al = np.clip((0.7 - kk) / 0.3, 0, 1)
    rgb = a.copy()
    rgb[..., 0] = np.where(al < 1, np.minimum(r, g + (r - g) * al), r)
    rgb[..., 2] = np.where(al < 1, np.minimum(b, g + (b - g) * al), b)
    pk = (rgb[..., 0] > rgb[..., 1] + 30) & (rgb[..., 2] > rgb[..., 1] + 30)
    rgb[pk, 0] = rgb[pk, 1] + (rgb[pk, 0] - rgb[pk, 1]) * 0.25; rgb[pk, 2] = rgb[pk, 1] + (rgb[pk, 2] - rgb[pk, 1]) * 0.25
    return np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8')

def maat(a):
    # midden van de laarzen, zool en de lengte zool tot bovenkant tulband
    r, g, b, al = [a[..., j].astype(int) for j in range(4)]
    H = a.shape[0]; m = (al > 200) & (r > 110) & (r > b + 40) & (g > 70) & (g < r); m[:int(H * 0.82)] = 0
    ys, xs = np.nonzero(m); tw = (al > 200) & (r > 200) & (g > 190) & (b > 160); ty = np.nonzero(tw.any(1))[0]
    return xs.mean(), ys.max(), ys.max() - ty.min()

def zet(a, s, fx, fy, tx, ty):
    im = Image.fromarray(a)
    return np.asarray(im.transform(im.size, Image.AFFINE, (1 / s, 0, fx - tx / s, 0, 1 / s, fy - ty / s), resample=Image.BICUBIC))

SP = Image.open(os.path.join(BRON, 'speer_haak_petrol.png'))
def speer(a, vert):
    # de groene stok eruit, de haakspeer erachter (de vuist blijft ervoor)
    a = a.astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    gr = (g > 140) & (g > r + 60) & (g > b + 60) & (al > 0)
    ys, xs = np.nonzero(gr)
    P = np.c_[xs, ys].astype(float); m = P.mean(0); d = np.linalg.svd(P - m, full_matrices=False)[2][0]
    if d[1] > 0: d = -d
    t = (P - m) @ d; bot = m + d * t.min()
    nrm = np.array([-d[1], d[0]]); wid = np.percentile(np.abs((P - m) @ nrm), 99) * 2
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    Q = np.dstack([X - m[0], Y - m[1]]); along = Q @ d; across = np.abs(Q @ nrm)
    band = (across < wid / 2 + 9) & (along > t.min() - 6) & (along < t.max() + 6)
    huid = ndimage.binary_dilation((r > 60) & (r > g + 15) & (g >= b - 10) & ~gr & (al > 200) & (r < 200), iterations=1)
    donker = np.maximum(np.maximum(r, g), b) < 70
    hou = huid | (donker & ndimage.binary_dilation(huid, iterations=3))
    groenig = ((g > r + 12) & (g >= b - 10)) | ((b > r + 20) & (g > r + 8))
    weg = (band & ~hou) | (ndimage.binary_dilation(band, iterations=12) & groenig)
    a2 = a.copy(); a2[weg, 3] = 0
    if vert:
        sk = band & huid
        fy = np.nonzero(sk)[0].mean() if sk.any() else m[1]
        bot = np.array([m[0] + d[0] * ((fy - m[1]) / d[1]), bot[1]]); d = np.array([0.0, -1.0])
    lab, nl = ndimage.label(a2[..., 3] > 20)
    if nl > 1:
        sz = ndimage.sum(np.ones_like(lab), lab, range(1, nl + 1))
        a2[~ndimage.binary_dilation(lab == 1 + int(np.argmax(sz)), iterations=2), 3] = 0
    sa = np.array(SP)[..., 3]
    k = SPEER['lengte'] * SPEER['len'] / SP.width
    sps = SP.resize((round(SP.width * k), round(SP.height * k * SPEER['dik'])), Image.LANCZOS)
    ang = math.degrees(math.atan2(-d[1], d[0])); rot = sps.rotate(ang, expand=True, resample=Image.BICUBIC)
    cx, cy = sps.width / 2, sps.height / 2; bx, by = -cx, np.nonzero(sa[:, 40] > 128)[0].mean() * k - cy
    th = math.radians(ang); rx = bx * math.cos(th) + by * math.sin(th); ry = -bx * math.sin(th) + by * math.cos(th)
    px = bot[0] - (rot.width / 2 + rx); py = bot[1] - (rot.height / 2 + ry)
    can = Image.new('RGBA', (700, a.shape[0] + SPEER['offy']))
    can.alpha_composite(rot, (int(round(px)), int(round(py)) + SPEER['offy']))
    can.alpha_composite(Image.fromarray(a2.astype('uint8')), (0, SPEER['offy']))
    c = np.array(can); H = a.shape[0]
    # stofspatjes (cyaan) onderaan weg
    r, g, b = [c[..., j].astype(int) for j in range(3)]
    cy_ = (b > r + 25) & (g > r + 15) & ((r + g + b) / 3 > 140); cy_[:int(c.shape[0] * 0.8)] = False; c[cy_, 3] = 0
    return c

def palet(im):
    # 256 kleuren met doorzichtigheid (FASTOCTREE houdt de alfa), zoals de andere sets in deze map
    return im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)

def afst(x, y):
    p = lambda z: np.asarray(Image.fromarray(z).resize((182, 300))).astype(float)
    a, b = p(x), p(y); return np.abs(a[..., :3] * a[..., 3:] / 255 - b[..., :3] * b[..., 3:] / 255).mean()

def main():
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    raw = {k: [sleutel(im) for im in beelden(k)] for k in CLIPS}
    ref = np.array([maat(a) for a in raw['adem'][:6]]).mean(0); TX, TY, TH = ref
    K = {}
    for k, L in raw.items():
        if k == 'draai': s, fx, fy = 1.0, TX, TY            # zelfde kadrering als adem (het begin is adem beeld 0)
        elif k == 'slaap':                                  # zelfde maat als adem (de slaappose kwam uit hetzelfde ontwerp), op de voeten
            mm = np.array([maat(a) for a in L[:6]]).mean(0); s, fx, fy = 1.0, mm[0], mm[1]
        else:
            mm = np.array([maat(a) for a in L[:6]]).mean(0); fx, fy, h = mm; s = TH / h
        K[k] = [zet(a, s, fx, fy, TX, TY) for a in L]
    K['slag'] = K['slag'][:36] + K['slag'][40:72]          # de derde tik eruit (2,92 s tot 3,33 s)
    K['draai'] = K['draai'][16:57]
    K['slaap'] = K['slaap'][:25]                           # de inademing; heen en terug in de code
    # adem_r: gespiegeld, op de plek waar de draai eindigt
    eind = np.array([maat(a) for a in K['draai'][-6:]]).mean(0)
    sp = [np.ascontiguousarray(a[:, ::-1]) for a in K['adem']]
    fm = np.array([maat(a) for a in sp[:6]]).mean(0)
    K['adem_r'] = [zet(a, 1.0, fm[0], fm[1], eind[0], eind[1]) for a in sp]
    out = {k: [speer(a, k in ('slag', 'draai')) for a in L] for k, L in K.items()}
    # waar elke variatie in en uit de ademlus stapt (het dichtste beeld), en waar de draai in adem_r uitkomt
    naad = {}
    for k in ('sjerp', 'straat', 'speer', 'slag'):
        naad[k] = [int(np.argmin([afst(K['adem'][j], K[k][0]) for j in range(len(K['adem']))])),
                   int(np.argmin([afst(K[k][-1], K['adem'][j]) for j in range(len(K['adem']))]))]
    naad['draai'] = [int(np.argmin([afst(K['adem'][j], K['draai'][0]) for j in range(len(K['adem']))])),
                     int(np.argmin([afst(K['draai'][-1], K['adem_r'][j]) for j in range(len(K['adem_r']))]))]
    # bijsnijden op alles samen, schalen naar FIG, palet
    alle = [a for L in out.values() for a in L]
    som = np.zeros(alle[0].shape[:2], bool)
    for a in alle: som |= a[..., 3] > 8
    ys, xs = np.nonzero(som); y0, y1, x0, x1 = max(0, ys.min() - 4), ys.max() + 4, max(0, xs.min() - 4), xs.max() + 4
    sc = FIG / TH
    w, h = round((x1 - x0) * sc), round((y1 - y0) * sc)
    for k, L in out.items():
        d = os.path.join(MAP, k); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d + '/*.png'): os.remove(f)
        for i, a in enumerate(L):
            im = Image.fromarray(a[y0:y1, x0:x1]).resize((w, h), Image.LANCZOS)
            palet(im).save(os.path.join(d, '%s_%02d.png' % (k, i)), optimize=True)
    ground = round((TY + SPEER['offy'] - y0) * sc); ax = round((TX - x0) * sc)
    info = {'w': w, 'h': h, 'ground': ground, 'ax': ax, 'fig': FIG, 'n': {k: len(L) for k, L in out.items()}, 'naad': naad}
    print(json.dumps(info))
    json.dump(info, open(os.path.join(MAP, 'sw.json'), 'w'), indent=1)
    if blad:
        rij = []
        for k in out:
            L = out[k]; pick = [L[i] for i in np.linspace(0, len(L) - 1, 8).astype(int)]
            rij.append(np.concatenate([a[y0:y1, x0:x1] for a in pick], 1))
        Image.fromarray(np.concatenate(rij, 0)).resize((w * 8 // 2, h * len(rij) // 2)).save(blad)

if __name__ == '__main__': main()
