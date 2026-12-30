# De haven van Kofara (Stad 27, HAVEN): knipt de zes Grok-bronnen uit design/stad/haven/bron/ los van het wit en bakt alle platen van
# de haven als webp in design/stad/haven/. Ook de verte, het water, de grond onder de trappen en de zwarte voorlaag komen hieruit. Zie notities/haven.md.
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
    bewaar('tandrad', sleutel(bron('tandrad'), 60, True), 1.45 * 2)                  # het rad op de as binnen in de molen
    # het waterrad: de as precies in het midden (een cirkel door de buitenrand), en de losse bak die eraan hangt (het midden van de ring is het draaipunt, HAVEN.rad.oog)
    warm = np.array((.80, .92, 1.03), np.float32)                                    # Grok maakte het hout koel grijs: warmer, zoals de deuren van de molen
    s = sleutel(bron('pronkrad'), 60, True); s[..., :3] *= warm; ho = np.radians(np.arange(0, 360, 2)); h, w = s.shape[:2]; P = []
    for q in ho:
        r = np.arange(0, max(h, w) * .52); x, y = np.clip(w / 2 + r * np.cos(q), 0, w - 1).astype(int), np.clip(h / 2 + r * np.sin(q), 0, h - 1).astype(int); k = np.where((s[y, x, 3] > 128) & (np.abs(r * np.cos(q)) < w / 2 - 1) & (np.abs(r * np.sin(q)) < h / 2 - 1))[0][-1]; P.append((x[k], y[k]))
    P = np.array(P, float); c = np.linalg.lstsq(np.c_[2 * P, np.ones(len(P))], (P ** 2).sum(1), rcond=None)[0]; cx, cy = c[:2]; r0 = int(max(cx, cy, w - cx, h - cy)) + 1
    D = np.zeros((2 * r0, 2 * r0, 4), np.float32); leg(D, s, r0 - cx, r0 - cy); print('rad: as', cx, cy, 'straal', np.sqrt(c[2] + cx * cx + cy * cy) / r0); bewaar('rad', D, 3.36)
    s = sleutel(bron('waterbak'), 60, True, 24, 70); s[..., :3] *= warm; bewaar('waterbak', s, .85)
    s = lees(V + 'aankleding/spuwer.webp')[:215, :272][:, ::-1].copy(); s[..., 3] *= np.clip((s[..., :3].max(2) - 52) / 25, 0, 1) * (s[..., 3] > 235)
    yy, xx = np.mgrid[:215, :272]; s[..., 3] *= 1 - np.clip(yy - (62 + .385 * xx), 0, 1) * (xx < 185); s[131:, 200:214, 3] = 0; bewaar('goot', s)      # de schaduw van de oude steun eronder weg
def boot():
    b = sleutel(bron('vrachtboot'), 60, True); f = 10.1 * A / b.shape[1]; b = schaal(b, f); water = b.shape[0] - round(.17 * A)
    sp = b[:water][::-1][:round(.32 * A)].copy(); sp[..., :3] *= .55; sp[..., 3] *= np.linspace(.62, .1, len(sp))[:, None]
    bewaar('boot_spiegel', cv2.GaussianBlur(sp, (0, 0), sigmaX=5, sigmaY=2))
    b = b[:water]; b[-14:, :, :3] *= np.linspace(1, .55, 14)[:, None, None]; bewaar('boot', b); bewaar('boot_ver', schaal(b, .25))
    # de zijkant van de boot onder de bovenrand (RAND, in pixels van boot.webp): komt voor Amirs voeten langs als hij aan dek staat
    RAND = [(0, 500), (45, 528), (100, 545), (200, 572), (300, 590), (400, 604), (500, 613), (600, 621), (700, 626), (800, 630), (1000, 634), (1100, 637), (1291, 636), (1391, 632), (1491, 627),
            (1591, 621), (1691, 612), (1791, 598), (1891, 582), (1991, 561), (2091, 538), (2136, 528), (2182, 500)]
    r = np.interp(np.arange(b.shape[1]), *zip(*RAND)); v = b.copy(); v[..., 3] *= np.clip(np.arange(len(b))[:, None] - r[None], 0, 1); bewaar('boot_voor', v[500:660])
def steiger():
    # het houten dek: een bewerking van straat.webp (dezelfde schaal, 1572/318 Amir breed), planken in de lengte. Het dek zo hoog dat de rand op
    # die van de straat valt (.913). Links gaat een stuk eraf: daar zat een gat in de rand dat gespiegeld een paar werd
    p = cv2.imread(bron('steigerhout')).astype(np.float32); f = 1572 / 318 * A / p.shape[1]; p = p[232:487, 250:]
    dek = p * (np.linspace(1.16, 1.0, 255)[:, None, None] * np.array((.93, 1, 1.04), np.float32)); bewaar('steiger', maat(np.dstack([dek, np.full(dek.shape[:2], 255, np.float32)]), dek.shape[1] * f, 255 * f * .913))
    # eronder de balk, de schoren en de palen van de eerste steiger, in de warme kleur van het dek; onder water vagen de palen weg
    s = schaal(sleutel(bron('steiger'), 60), .88)[104:]; y = np.arange(s.shape[0]) - (2.78 - 1.66) * A + 104
    s[..., 3] *= 1 - np.clip(y / 10, 0, 1)[:, None] * .82; s[..., :3] = s[..., :3] * np.array((.84, .97, 1.08), np.float32) * np.linspace(.8, 1, len(s))[:, None, None]
    s[:9, :, :3] *= np.linspace(.5, 1, 9)[:, None, None]
    lab, n = nd.label(s[120, :, 3] > 200); m = [round(c[0]) for c in nd.center_of_mass(lab > 0, lab, range(1, n + 1))]    # van het midden van een paal tot het midden van een paal: gespiegeld sluit dat aan
    bewaar('steiger_onder', s[:, m[0]:m[-1]])
    # de loopplank van de boot: de planken en de lat van de deur van de kajuit, naar voren breder. Voorlopig, tot er een echte plaat is
    B, H = 160, 330; d = lees('design/stad/haven/boot.webp')[..., :3]; k = d[444:584, 1684:1740]; p = np.zeros((H, B, 4), np.float32); p[..., 3] = 255
    p[..., :3] = cv2.resize(np.concatenate([k, k[::-1]]), (B, H), interpolation=cv2.INTER_CUBIC) * 1.12; lat = cv2.resize(d[428:440, 1660:1739], (B, 15), interpolation=cv2.INTER_CUBIC) * 1.3
    for y in range(30, H - 25, 66): p[y:y + 15, :, :3] = lat; p[y + 15:y + 21, :, :3] *= np.linspace(.45, .9, 6)[:, None, None]
    p[:, :4, :3] *= .5; p[:, -4:, :3] *= .5; p[-9:, :, :3] *= .5
    M = cv2.getPerspectiveTransform(np.float32([(0, 0), (B, 0), (B, H), (0, H)]), np.float32([(24, 2), (B - 24, 2), (B - 2, H - 2), (2, H - 2)]))
    p = cv2.warpPerspective(p, M, (B, H), flags=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, .01); bewaar('loopplank', np.clip(p, 0, 255))
def valwater():
    """het vallende water: twee vellen van 24 beelden (4 breed, 6 hoog) uit een clip op zwart, de straal en de plons. Zwart wordt doorzichtig, de kleur gaat naar het water van de haven"""
    c = cv2.VideoCapture(glob.glob(B + 'valwater_clip_grok_*.mp4')[0]); F = []
    while True:
        ok, f = c.read()
        if not ok: break
        F.append(f.astype(np.float32))
    N, M, stap, van = 24, 8, 1, 30; g = [F[van + i * stap] for i in range(N + M)]
    lus = [g[i] * min(1, (i + .5) / M) + g[N + i] * (1 - (i + .5) / M) if i < M else g[i] for i in range(N)]       # de laatste acht lopen over in de eerste
    def vel(n, x0, x1, y0, y1, b, zacht, naad=0, lus=lus):
        h = round(b * (y1 - y0) / (x1 - x0)); V = np.zeros((len(lus) // 4 * h, 4 * b, 4), np.float32); yy, xx = np.mgrid[:h, :b]
        for i, f in enumerate(lus):
            if naad:                                                                 # de onderkant past op de bovenkant: zo kan de straal zo lang worden als nodig is
                f = f.copy(); w = np.linspace(0, 1, naad)[:, None, None]; f[y0:y0 + naad] = f[y0:y0 + naad] * w + f[y1:y1 + naad] * (1 - w)
            f = cv2.resize(f[y0:y1, x0:x1], (b, h), interpolation=cv2.INTER_AREA); a = f.max(2, keepdims=True) / 255; k = f / np.maximum(a, .02); a = np.clip((a - .05) / .62, 0, 1); L = k.mean(2, keepdims=True)
            k = (L + (k - L) * .38) * np.array((.90, .92, .90), np.float32)
            a[..., 0] *= zacht(xx / b, yy / h); V[i // 4 * h:(i // 4 + 1) * h, i % 4 * b:(i % 4 + 1) * b] = np.dstack([k, a * 255])
        bewaar(n, V, q=86); print(n, 'cel', b, h)
    rnd = lambda u, z: np.clip(np.minimum(u, 1 - u) / z, 0, 1)
    vel('val_straal', 318, 610, 0, 470, 132, lambda u, v: rnd(u, .06), 90)
    # de plons is een hele golf: hij komt op, krult om en valt terug (beeld 24 tot 144; de laatste lijkt op de eerste). De clip is in slow motion, het spel speelt hem op echte snelheid (HV_GOLF)
    N, M = 36, 5; stap = (len(F) - 1 - 24) / (N + M); g = [F[24 + round(i * stap)] for i in range(N + M)]; golf = [g[i] * min(1, (i + .5) / M) + g[N + i] * (1 - (i + .5) / M) if i < M else g[i] for i in range(N)]
    vel('val_plons', 20, 908, 500, 912, 380, lambda u, v: rnd(u, .08) * np.clip(v / .3, 0, 1) * np.clip((1 - v) / .12, 0, 1), lus=golf)
def valeind():
    """de twee einden van het vallende water, uit een clip op zwart waarin de kraan dicht en weer open gaat: val_kop (het gescheurde begin, met slierten vooruit; de punt onderaan)
    en val_staart (het einde: losse druppels bovenaan, kralen, een draad, en onderaan de volle straal). Elk acht beelden, 4 breed en 2 hoog, op de schaal van val_straal"""
    c = cv2.VideoCapture(glob.glob(B + 'valkop_clip_grok_*.mp4')[0]); F = []
    while True:
        ok, f = c.read()
        if not ok: break
        F.append(f.astype(np.float32))
    S_, X, BR = 132 / 292, 464, 400; vel = lambda D: np.vstack([np.hstack(D[:4]), np.hstack(D[4:])])
    def kleur(f):
        f = cv2.resize(f, None, fx=S_, fy=S_, interpolation=cv2.INTER_AREA); a = f.max(2, keepdims=True) / 255; k = f / np.maximum(a, .02); a = np.clip((a - .05) / .62, 0, 1); L = k.mean(2, keepdims=True)
        return np.dstack([(L + (k - L) * .38) * np.array((.90, .92, .90), np.float32), a * 255])
    rnd = lambda n, z: np.clip(np.minimum(np.arange(n) + .5, n - np.arange(n) - .5) / z, 0, 1)
    D = []
    for i in range(113, 121):                                  # de tong wordt langer; de punt ligt steeds op de onderkant van het beeld
        g = F[i][:, X - BR // 2:X + BR // 2]; y = np.where((g[:706].max(2) > 90).sum(1) > 3)[0].max() + 6; H = 420; v = np.zeros((H, BR, 3), np.float32); k = min(H, y); v[H - k:] = g[y - k:y]
        q = kleur(v); q[..., 3] *= rnd(q.shape[1], 8)[None]; D.append(q)
    bewaar('val_kop', vel(D), q=86); print('cel', D[0].shape)
    D = []; H, K, over = 660, 270, 90                          # boven K: de echte kralen en druppels. Daaronder de volle straal, per regel smaller naar boven toe, tot de draad waar de kralen aan hangen
    vol = [F[k][:, X - BR // 2:X + BR // 2] for k in range(4)]
    for i in range(8):
        v = np.zeros((H, BR, 3), np.float32); xx = np.arange(BR, dtype=np.float32)
        for y in range(K - over, H):
            u = np.clip((y - (K - over)) / (H - K + over), 0, 1); b = .13 + .87 * u ** 1.5 + .035 * np.sin(y * .043 + i * .8) * (1 - u); mid = 200 + 9 * (1 - u) * np.sin(y * .031 - i * .8)
            v[y] = cv2.remap(vol[i % 4], ((xx - mid) / b + 200)[None].astype(np.float32), np.full((1, BR), y * .8 + i * 6, np.float32), cv2.INTER_LINEAR, borderValue=0)[0] * np.clip((146 - np.abs(xx - mid) / b) / 14, 0, 1)[:, None]
        g = (np.clip((np.arange(H) - (K - over)) / over, 0, 1))[:, None, None]; w = np.zeros_like(v); f = F[44 + i][:, X - BR // 2:X + BR // 2]; w[:K + 20] = f[20 + 8 * i // 2:K + 40 + 8 * i // 2]
        q = kleur(v * g + w * (1 - g)); q[..., 3] *= rnd(q.shape[1], 8)[None]; q[..., 3] *= np.clip(np.arange(q.shape[0]) / 8, 0, 1)[:, None]; D.append(q)
    bewaar('val_staart', vel(D), q=86); print('cel', D[0].shape)
def grond():
    """de voet van een trap: de grond van de stad onder de muur, met de zandstenen zijkant van een terras (kop_C) naar het water, en naar onderen donker"""
    b, h = round(3.84 * A), round(1.75 * A); s = maat(lees(S + 'straat_onder.webp'), 1075 / 324 * A, 334 / 324 * A); s = np.tile(s, (3, 3, 1))[60:60 + h, 100:100 + b].copy()
    k = lees(R + 'design/savanne/grond/kop/kop_C.png')[126:392, 60:300]; k = schaal(k, .92); hk = len(k); k = np.concatenate([k, k[::-1]])[:h]
    # de kleur van de grond van de stad: de helderheid van de steen, met de tint van straat_onder
    vol = k[..., 3] > 200; g = s[..., :3].reshape(-1, 3).mean(0); L = k[..., :3].mean(2, keepdims=True); k[..., :3] = L / L[vol].mean() * g * 1.12
    kb = k.shape[1]; a = k[..., 3:] / 255; x0 = b - kb
    s[..., 3] = 255; r = np.where(a[..., 0] > .5, np.arange(kb)[None], 0).max(1)         # rechts van de zandsteen is er niets meer
    s[:, x0:, :3] = s[:, x0:, :3] * (1 - a) + k[..., :3] * a; s[:, x0:, 3] = np.where(np.arange(kb)[None] <= r[:, None], np.maximum(k[..., 3], 255 * (np.arange(kb)[None] < kb * .55)), k[..., 3])
    y = np.arange(h) / A; f = np.interp(y, [0, .06, .35, 1.0], [.45, .8, .62, .0])[:, None, None]; s[..., :3] = s[..., :3] * f + np.array((20, 17, 20), np.float32) * (1 - np.interp(y, [0, .3, 1.0], [1, 1, 0]))[:, None, None]
    bewaar('grondvoet', s)
def voorlaag():
    """de zwarte voorlaag (HAVEN.voor): silhouetten van de spullen van de haven op een rug van puin, met een dun warm randje, zoals de voorgrond van de hof"""
    U_ = lambda n: lees(U + n + '.webp'); D = {n: U_(n) for n in ('meerpaal', 'amforen', 'nettenrek', 'kist', 'balen')}
    def sil(n, zaad, b, h, dingen, rug=None, touw=None):
        P = 243; W, H = round(b * P), round(h * P); a = np.zeros((H, W), np.float32)
        for q, x, voet, hoog, hoek in dingen:
            i = D[q][..., 3]; bw = round(hoog * P * i.shape[1] / i.shape[0]); i = cv2.resize(i, (bw, round(hoog * P)), interpolation=cv2.INTER_AREA)
            M = cv2.getRotationMatrix2D((bw / 2, i.shape[0]), hoek, 1); M[:, 2] += (x * P - bw / 2, voet * P - i.shape[0]); a = np.maximum(a, cv2.warpAffine(i, M, (W, H)))
        if touw:
            for (x1, y1), (x2, y2), zak in touw:
                u = np.linspace(0, 1, 60); p = np.stack([(x1 + (x2 - x1) * u) * P, (y1 + (y2 - y1) * u + zak * 4 * u * (1 - u)) * P], 1); cv2.polylines(a, [np.round(p * 8).astype(np.int32)], False, 255, 7, cv2.LINE_AA, 3)
        if rug:
            r = np.interp(np.arange(W) / P, *zip(*rug)) * P + nd.gaussian_filter1d(np.random.default_rng(zaad).standard_normal(W), 5) * 16
            a = np.maximum(a, np.clip(np.arange(H)[:, None] - r[None], 0, 1) * 255); a *= np.clip(np.minimum(np.arange(W), np.arange(W)[::-1]) / 26, 0, 1)[None]
        a = cv2.GaussianBlur(a, (0, 0), 1.6); m = a / 255; rand = np.clip(m - np.roll(m, 5, 0), 0, 1)[..., None]; c = np.array((14, 10, 14), np.float32) * (1 - rand) + np.array((56, 80, 112), np.float32) * rand
        bewaar(n, np.dstack([c, a]))
    sil('voor_netten', 7, 3.2, 2.9, [('nettenrek', 1.75, 1.72, 1.5, -2), ('amforen', .62, 1.80, .62, 0), ('meerpaal', 2.72, 1.86, .62, 5)], [(0, 1.95), (.6, 1.7), (1.6, 1.62), (2.6, 1.7), (3.2, 1.98)])
    sil('voor_lading', 8, 5.2, 1.7, [('balen', 1.35, .86, .74, 0), ('kist', 2.55, .84, .46, 3), ('meerpaal', 3.75, .98, .6, -5)], [(0, 1.0), (.9, .8), (2.2, .72), (3.4, .82), (4.4, 1.0), (5.2, 1.4)], [((3.72, .55), (5.1, 1.15), .12)])
def spullen():
    a = sleutel(bron('havenspullen'), 12, True); lab, n = nd.label(nd.binary_dilation(a[..., 3] > 120, iterations=9))
    v = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in nd.find_objects(lab)]; v = [q for q in v if (q[2] - q[0]) * (q[3] - q[1]) > 9000]
    v.sort(key=lambda q: (q[1] > 550, q[0])); assert len(v) == 6, v
    for q, (naam, h) in zip(v, [('balen', .8), ('nettenrek', .92), ('vuurpaal', 1.42), ('meerpaal', .42), ('amforen', .66), ('kist', .5)]):
        if naam in ('balen', 'kist'): continue                                      # die hebben een eigen plaat, met een bovenkant om op te staan
        c = a[q[1]:q[3], q[0]:q[2]]; ys, xs = np.where(c[..., 3] > 120); bewaar(naam, c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], h)
    a = sleutel(bron('balenkist'), 40, True); lab, n = nd.label(nd.binary_dilation(a[..., 3] > 120, iterations=5)); sz = nd.sum(lab > 0, lab, range(1, n + 1)); o = nd.find_objects(lab)
    v = sorted((o[i] for i in np.argsort(-sz)[:2]), key=lambda s: s[1].start)
    for s, (naam, h) in zip(v, [('balen', .88), ('kist', .58)]):
        c = a[s]; ys, xs = np.where(c[..., 3] > 120); bewaar(naam, c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], h)
def verte():
    # twee lagen met een eigen parallax, 33 Amir breed: de verste stad (HAVEN.verte.ver) en de overkant met palmen (oever). De onderrand is de waterlijn;
    # de lichte strook onder de verste stad (22 px) zakt eronder weg
    W = 33 * A; hoog = round(2.6 * A); w = lees(V + 'bron/achtergrond/1_ver.webp')[600:1072, :10100]; w = schaal(waas(w, .12), .74)[:, 900:900 + W]
    D = np.zeros((hoog, W, 4), np.float32); leg(D, w, 0, hoog - w.shape[0] + 22); bewaar('ver', D, q=86)
    m = lees(V + 'bron/achtergrond/3_voor.webp')[600:1284, :10100]; o = schaal(waas(m, .42), .42)[:, 2000:]
    # de rechte strook straat tussen de huizen eruit (die las als een balkje boven het water), en de halve boom aan het begin
    b = 34; leeg = nd.binary_dilation(o[-b - 4:-b, :, 3].max(0) < 235); o[-b:, leeg, 3] = 0; o[:, :64, 3] = 0
    D = np.zeros((hoog, W, 4), np.float32); leg(D, o, 9 * A, hoog - o.shape[0] + 2)
    for x, p, s in [(14.2, 1, .42), (14.7, 3, .4), (20, 1, .46), (23, 3, .36), (12.6, 3, .36)]:
        i = schaal(waas(lees(S + 'verte/palm_0%d.webp' % p), .4), s); leg(D, i, x * A - i.shape[1] / 2, hoog - i.shape[0])
    # een lage zandoever met een glooiende bovenkant, achter de huizen langs: hij zakt weg in de nevel en in het water
    rg = np.random.default_rng(12); x = lambda s: (lambda q: q / q.std())(nd.gaussian_filter1d(rg.standard_normal(W), s)); top = np.clip(.055 + .022 * x(150) + .010 * x(38) + .003 * x(7), .018, .125) * A
    y = hoog - np.arange(hoog)[:, None]; al = np.clip((top[None] - y) / 2.5 + .5, 0, 1); kl = np.array((168, 188, 198), np.float32) * (1 - .10 * np.clip(1 - y / 14, 0, 1))[..., None]
    kl = kl * (1 + .025 * nd.gaussian_filter(rg.standard_normal((hoog, W)), (1.2, 9))[..., None] * 9); Z = np.dstack([np.broadcast_to(kl, (hoog, W, 3)), al * 255]).astype(np.float32); leg(Z, D, 0, 0); D = Z
    bewaar('oever', D, q=86)
    m = schaal(m, 1.08); bewaar('huizen_l', m[:, int(7397 * 1.08):int(7397 * 1.08) + round(11.37 * A)], q=88); bewaar('huizen_r', m[:, int(3095 * 1.08):int(3095 * 1.08) + round(5.4 * A)], q=88)
def water():
    # het wateroppervlak van de overkant (boven) tot onder de steiger, en twee vellen met lichte streepjes die er in het spel overheen schuiven
    W, n = 33 * A, round(3.9 * A); t = np.linspace(0, 1, n)[:, None]
    kl = [(186, 194, 182), (134, 158, 152), (96, 130, 132), (62, 94, 100), (34, 56, 62)]
    w = np.repeat(np.stack([np.interp(t[:, 0] * 3.9 / 3.28, [0, .12, .4, .72, 1], [c[k] for c in kl]) for k in (2, 1, 0)], 1)[:, None], W, 1).astype(np.float32)
    def rimpel(zaad, fx, fy):
        r = nd.gaussian_filter(np.random.default_rng(zaad).standard_normal((900, 2400)).astype(np.float32), (fy, fx), mode='wrap'); r /= r.std()
        z = 1 / (.13 + np.linspace(0, 1, n) * .42 * 1.19); mx = (((np.arange(W) - W / 2)[None] * (z[:, None] / 2.6) * .9 + W) % 2400).astype(np.float32)
        return cv2.remap(r, mx, np.repeat(((z * 99.2) % 900)[:, None], W, 1).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    do = np.clip((rimpel(2, 26, 1.6) - .75) * 1.3, 0, 1)[..., None]; w *= 1 - .07 * do
    oever = np.exp(-(np.arange(n) / 5.) ** 2)[:, None, None] * .8; w = w * (1 - oever) + np.array((168, 196, 212), np.float32) * oever
    bewaar('water', np.dstack([w, np.full((n, W), 255, np.float32)])[..., :3], q=88)
def golven():
    # het bewegende water: 24 beelden die rond lopen (HAVEN.golf). Een som van golven die elk een heel aantal keer rondgaan per lus, op een vlak dat naar
    # de overkant wegloopt; lichte streepjes waar het water hoog staat, donkere ertussen. Elf Amir breed, de randen lopen in elkaar over
    T, S, br, rand = 24, .5, 11, 1.0; W, n, o = round(br * A * S), round(3.9 * A * S), round(rand * A * S); rng = np.random.default_rng(5)
    # elke golf hoort bij een diepte (d: 0 de overkant, 1 vooraan) en leeft alleen rond die hoogte: zo blijven de streepjes overal liggen, en worden ze naar voren groter
    x = np.arange(W + o)[None]; rij = np.arange(n)[:, None]; F = {}
    for i in range(1100):
        d = (i + rng.random()) / 1100 * 1.16 - .08; c = max(d, 0); mid = d * n; br_ = 10 + 46 * c; px, py = 34 + 210 * c, 4.6 + 17 * c
        kx, ky = rng.normal(0, 1) * 6.283 / px, (1 + rng.normal(0, .3)) * 6.283 / py; k = int(rng.choice([1, 1, 2, 2, 3])) * int(rng.choice([1, 1, 1, -1]))
        r0, r1 = max(0, int(mid - 3 * br_)), min(n, int(mid + 3 * br_)); q = rij[r0:r1]
        if k not in F: F[k] = np.zeros((n, W + o), np.complex64)
        F[k][r0:r1] += np.exp(-((q - mid) / br_) ** 2 / 2 + 1j * (ky * q + rng.uniform(0, 6.283))) * np.exp(1j * kx * x)
    maat_ = np.sqrt(sum((np.abs(f) ** 2).mean(1, keepdims=True) for f in F.values()) / 2)
    vellen = []
    for t in range(T):
        h = sum((f * np.exp(-2j * np.pi * k * t / T)).real for k, f in F.items()) / maat_
        u = np.linspace(0, 1, o)[None]; h = np.hstack([h[:, W:] * np.cos(u * np.pi / 2) + h[:, :o] * np.sin(u * np.pi / 2), h[:, o:W]])
        li, do = np.clip((h - 1.1) * 1.3, 0, 1), np.clip((-h - .8), 0, 1); al = np.maximum(li * 150, do * 62); w = (li > do)[..., None]
        vellen.append(np.dstack([np.where(w, (206, 226, 214), (62, 46, 22)), al]).astype(np.float32))
    from PIL import Image                              # opencv bewaart de doorzichtigheid altijd zonder verlies: vier keer zo groot
    for i in range(0, T, 6):
        p = U + 'golf_%d.webp' % (i // 6 + 1); Image.fromarray(np.vstack(vellen[i:i + 6]).clip(0, 255).astype(np.uint8)[..., [2, 1, 0, 3]]).save(p, quality=60, alpha_quality=55, method=6); print(p, os.path.getsize(p) // 1024, 'KB')
if __name__ == '__main__':
    for f in [globals()[k] for k in sys.argv[1:]] or [gebouwen, boot, steiger, grond, spullen, valwater, valeind, voorlaag, verte, water, golven]: f()
