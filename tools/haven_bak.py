# De haven van Kofara (Stad 27, HAVEN): knipt de zes Grok-bronnen uit design/stad/haven/bron/ los van het wit en bakt alle platen van
# de haven als webp in design/stad/haven/. Ook de verte, het water en de voet onder de trappen komen hieruit. Zie notities/haven.md.
#
#   python3 tools/haven_bak.py            (numpy, scipy en opencv; ongeveer een halve minuut)
#
# De maten zijn in Amir, zoals bij HAVEN in index.html: PX pixels per Amir is de bovengrens, een plaat wordt nooit groter dan zijn bron.
import glob, os, sys
import cv2, numpy as np
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', ''); S = R + 'design/stad/'; V = S + 'verfhof/'; U = S + 'haven/'; B = U + 'bron/'
PX, A = 324, 216

def bron(n): return glob.glob(B + n + '_grok_*.jpg')[0]
def sleutel(p, gaten, zacht=False, lo=14, hi=60):
    """wit weg: alles wat aan de rand hangt, en ingesloten gaten vanaf `gaten` pixels; de rand krijgt de kleur van de dichtste volle pixel"""
    a = cv2.imread(p).astype(np.float32); d = 255 - a.min(2)
    lab, n = nd.label(d < lo); sz = np.r_[0, nd.sum(d < lo, lab, range(1, n + 1))]
    houd = sz >= gaten; houd[np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])] = True; houd[0] = False
    bg = houd[lab]; bij = nd.binary_dilation(bg, iterations=3)
    al = np.where(bg, 0, np.where(bij, np.clip((d - lo) / (hi - lo), 0, 1), 1)).astype(np.float32)
    kern = (al >= 1) & ~nd.binary_dilation(bg, iterations=2)
    idx = nd.distance_transform_edt(~kern, return_distances=False, return_indices=True)
    c = a.copy(); m = (al < 1) | bij; c[m] = a[idx[0][m], idx[1][m]]
    if zacht: al *= np.clip((d - 45) / 45, 0, 1)
    ys, xs = np.where(al > 0.5)
    return np.dstack([c, al * 255])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def lees(p):
    i = cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32)
    return i if i.shape[2] == 4 else np.dstack([i, np.full(i.shape[:2], 255, np.float32)])
def maat(i, w, h):
    w, h = max(1, round(w)), max(1, round(h)); p = i.copy(); p[..., :3] *= p[..., 3:] / 255
    p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA if w < i.shape[1] else cv2.INTER_CUBIC).clip(0, 255)
    k = p[..., 3:] / 255; p[..., :3] = np.where(k > .003, p[..., :3] / np.maximum(k, .003), 0)
    return p.clip(0, 255)
def schaal(i, s): return maat(i, i.shape[1] * s, i.shape[0] * s)
def bewaar(n, i, hoog=None, q=90):
    """hoog: de hoogte in Amir; is de bron fijner dan PX per Amir, dan gaat hij terug naar PX"""
    if hoog and i.shape[0] > hoog * PX: i = schaal(i, hoog * PX / i.shape[0])
    cv2.imwrite(U + n + '.webp', i.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
    print(n, i.shape[1], i.shape[0], 'b/h %.4f' % (i.shape[1] / i.shape[0]), os.path.getsize(U + n + '.webp') // 1024, 'KB')
def leg(D, i, px, py):
    px, py = round(px), round(py); h, w = i.shape[:2]; x0, y0, x1, y1 = max(0, px), max(0, py), min(D.shape[1], px + w), min(D.shape[0], py + h)
    if x1 <= x0 or y1 <= y0: return
    s = i[y0 - py:y1 - py, x0 - px:x1 - px]; d = D[y0:y1, x0:x1]; a, b = s[..., 3:] / 255, d[..., 3:] / 255; o = a + b * (1 - a)
    d[..., :3] = np.where(o > 0, (s[..., :3] * a + d[..., :3] * b * (1 - a)) / np.maximum(o, 1e-4), 0); d[..., 3:] = o * 255
def waas(i, f): i = i.copy(); i[..., :3] = i[..., :3] * (1 - f) + np.array((212, 206, 196), np.float32) * f; return i

def gebouwen():
    # het molenhuis: Grok tekende een losse naaf op de muur; daar komt leem van lager op de muur overheen
    m = sleutel(bron('molenhuis'), 10 ** 9); hx, hy = (808 - 568) / 363 * 1152 - 172, (423 - 34) / 543 * 1728 - 89
    yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]; k = np.clip((112 - np.hypot(xx - hx, yy - hy)) / 14, 0, 1)[..., None]
    m[..., :3] = m[..., :3] * (1 - k) + np.roll(m, 235, 0)[..., :3] * k; bewaar('molen', m, 4.85)
    g = lees(S + 'gevel.webp')[:1000]; g[..., :3] *= np.array((.90, .87, .85), np.float32); bewaar('aanbouw', g, 1000 * .60 / A)
    bewaar('pakhuis', sleutel(bron('pakhuis'), 10 ** 9), 3.62)
    bewaar('rad', sleutel(bron('waterrad'), 60, True), 3.36)
    s = lees(V + 'aankleding/spuwer.webp')[:215, :272][:, ::-1].copy(); s[..., 3] *= np.clip((s[..., :3].max(2) - 52) / 25, 0, 1) * (s[..., 3] > 235)
    yy, xx = np.mgrid[:215, :272]; s[..., 3] *= 1 - np.clip(yy - (62 + .385 * xx), 0, 1) * (xx < 185); s[131:, 200:214, 3] = 0; bewaar('goot', s)      # de schaduw van de oude steun eronder weg
def boot():
    b = sleutel(bron('vrachtboot'), 60, True); f = 10.1 * A / b.shape[1]; b = schaal(b, f); water = b.shape[0] - round(.17 * A)
    sp = b[:water][::-1][:round(.32 * A)].copy(); sp[..., :3] *= .55; sp[..., 3] *= np.linspace(.62, .1, len(sp))[:, None]
    bewaar('boot_spiegel', cv2.GaussianBlur(sp, (0, 0), sigmaX=5, sigmaY=2))
    b = b[:water]; b[-14:, :, :3] *= np.linspace(1, .55, 14)[:, None, None]; bewaar('boot', b); bewaar('boot_ver', schaal(b, .25))
def steiger():
    s = schaal(sleutel(bron('steiger'), 60), .88); y = np.arange(s.shape[0]) - (2.78 - 1.66) * A
    s[..., 3] *= 1 - np.clip(y / 10, 0, 1)[:, None] * .82; bewaar('steiger', s)      # onder water vagen de palen weg
    hm = schaal(lees(V + 'hof/hof_muur_rechts.webp'), 1.0); h = round(.72 * A); b = round(3.32 * A); v = np.tile(hm[:h], (1, 3, 1))[:, :b].copy()
    v[..., :3] *= np.linspace(.60, .22, h)[:, None, None] * np.array((.92, .93, 1), np.float32); v[..., 3] *= 1 - np.clip((np.arange(h) - .5 * A) / 6, 0, 1)[:, None] * .8
    bewaar('trapvoet', v)
def spullen():
    a = sleutel(bron('havenspullen'), 12, True); lab, n = nd.label(nd.binary_dilation(a[..., 3] > 120, iterations=9))
    v = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in nd.find_objects(lab)]; v = [q for q in v if (q[2] - q[0]) * (q[3] - q[1]) > 9000]
    v.sort(key=lambda q: (q[1] > 550, q[0])); assert len(v) == 6, v
    for q, (naam, h) in zip(v, [('balen', .8), ('nettenrek', .92), ('vuurpaal', 1.42), ('meerpaal', .42), ('amforen', .66), ('kist', .5)]):
        c = a[q[1]:q[3], q[0]:q[2]]; ys, xs = np.where(c[..., 3] > 120); bewaar(naam, c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], h)
def verte():
    # twee lagen met een eigen parallax, 33 Amir breed: de verste stad (HAVEN.verte.ver) en de overkant met palmen (oever). De onderrand is de waterlijn
    W = 33 * A; hoog = round(2.6 * A); w = lees(V + 'bron/achtergrond/1_ver.webp')[600:1072, :10100]; w = schaal(waas(w, .12), .74)[:, 900:900 + W]
    D = np.zeros((hoog, W, 4), np.float32); leg(D, w, 0, hoog - w.shape[0]); bewaar('ver', D, q=86)
    m = lees(V + 'bron/achtergrond/3_voor.webp')[600:1284, :10100]; o = schaal(waas(m, .42), .42)[:, 2000:]
    D = np.zeros((hoog, W, 4), np.float32); leg(D, o, 9 * A, hoog - o.shape[0] + 2)
    for x, p, s in [(14.2, 1, .42), (14.7, 3, .4), (20, 1, .46), (23, 3, .36), (12.6, 3, .36)]:
        i = schaal(waas(lees(S + 'verte/palm_0%d.webp' % p), .4), s); leg(D, i, x * A - i.shape[1] / 2, hoog - i.shape[0])
    h = round(.12 * A); D[-h:, :, :3] = np.where(D[-h:, :, 3:] > 250, D[-h:, :, :3], (172, 196, 210)); D[-h:, :, 3] = 255   # een lage zandoever
    bewaar('oever', D, q=86)
    m = schaal(m, 1.08); bewaar('huizen_l', m[:, int(7397 * 1.08):int(7397 * 1.08) + round(11.55 * A)], q=88); bewaar('huizen_r', m[:, int(3095 * 1.08):int(3095 * 1.08) + round(5.4 * A)], q=88)
def water():
    # het wateroppervlak van de overkant (boven) tot onder de steiger, en twee vellen met lichte streepjes die er in het spel overheen schuiven
    W, n = 33 * A, round(3.9 * A); t = np.linspace(0, 1, n)[:, None]
    kl = [(186, 194, 182), (134, 158, 152), (96, 130, 132), (62, 94, 100), (34, 56, 62)]
    w = np.repeat(np.stack([np.interp(t[:, 0] * 3.9 / 3.28, [0, .12, .4, .72, 1], [c[k] for c in kl]) for k in (2, 1, 0)], 1)[:, None], W, 1).astype(np.float32)
    def rimpel(zaad, fx, fy):
        r = nd.gaussian_filter(np.random.default_rng(zaad).standard_normal((900, 2400)).astype(np.float32), (fy, fx), mode='wrap'); r /= r.std()
        z = 1 / (.13 + np.linspace(0, 1, n) * .42 * 1.19); mx = (((np.arange(W) - W / 2)[None] * (z[:, None] / 2.6) * .9 + W) % 2400).astype(np.float32)
        return cv2.remap(r, mx, np.repeat(((z * 99.2) % 900)[:, None], W, 1).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    do = np.clip((rimpel(2, 26, 1.6) - .75) * 1.3, 0, 1)[..., None]; w *= 1 - .22 * do
    oever = np.exp(-(np.arange(n) / 5.) ** 2)[:, None, None] * .8; w = w * (1 - oever) + np.array((168, 196, 212), np.float32) * oever
    bewaar('water', np.dstack([w, np.full((n, W), 255, np.float32)])[..., :3], q=88)
    for naam, zaad in (('golf_1', 1), ('golf_2', 7)):
        li = np.clip((rimpel(zaad, 15, 1.1) - 1.05) * 1.6, 0, 1); i = np.zeros((n, W, 4), np.float32); i[..., :3] = (206, 226, 214); i[..., 3] = li * 150; bewaar(naam, i, q=80)
if __name__ == '__main__':
    for f in [globals()[k] for k in sys.argv[1:]] or [gebouwen, boot, steiger, spullen, verte, water]: f()
