#!/usr/bin/env python3
"""Maakt de vellen van de vuurspuwer scherper uit de originele Grok-clips, zonder iets te verplaatsen (27-12-2026).

    OUD=<map met de oude vellen en vuur.json> python3 tools/vuuramir/scherp.py karakters/amir/vuur/bron/clips [set ...] [--uit <map>]

De eerste vellen kwamen uit schermafdrukken en waren daarna nog twee keer verkleind. Dit script zoekt per beeld het beeld in de clip (het nummer
uit RECEPT in bak.py), haalt het magenta en de groene stok eruit, kleurt de hulpkleuren om, legt het precies op het oude beeld (schaal en plek
gemeten, op 0,02 procent gelijk) en verkleint het in een keer. Het vakje in het vel blijft hetzelfde, dus vuur.json (tijden, fakkel, kalebas, mond), de HAND
in zones.py en de plekken van het amulet blijven kloppen. Waar de stok over zijn lijf lag blijft het oude, met de hand gerepareerde beeld staan.
Het schrijft ook bron/gids/<set>.png: welk kledingstuk elk punt is, voor zones.py. Daarna: zones.py, amulet.py en gen-offline-manifest.py.
OUD: de vellen van voor 27-12-2026 staan in git (commit d82330ac). Zonder OUD legt het de clips op de vellen van nu, dat kan ook.
Vereist: pip install opencv-python-headless numpy
"""
import glob, json, math, os, sys
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
REPO = os.environ.get('AMIR', os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
sys.path.insert(0, REPO + '/tools/vuuramir')
import bak
OUD = os.environ.get('OUD', REPO + '/karakters/amir/vuur')
HUID = np.array([41, 51, 85], np.float32); GR = np.array([.114, .587, .299], np.float32); HUIDL = float(HUID @ GR)
def huid(c, m, sterk=1.):
    """zet huidpunten op een vaste tint en laat de helderheid staan (Grok kleurt een hand soms groen of paars)"""
    c = c.copy(); l = c[m] @ GR; c[m] = l[:, None] * HUID / HUIDL; return c
KLEUR = np.array([(0, 0, 0), (30, 125, 205), (44, 42, 40), (62, 54, 54), (38, 128, 232), (50, 44, 43), (58, 168, 218), (35, 35, 205)], np.float32)
VR = np.array([1, 235, 240, 240, 235, 180, 235, 215], np.float32)
# welke clip bij welk beeldnummer hoort (nummer min de rest bij duizend, zie RECEPT in bak.py)
CLIP = {3: '38eb3c3b', 4: 'e43d07cc', 5: 'c9c50240', 6: '6e932997', 8: '3f5d1dc4', 9: '9098929c', 10: 'e81f5643', 16: '3f69ed2f', 17: 'e6ce9453', 19: 'fd57e350', 20: '6527e04c', 22: '04e4d914'}
EIGEN = {'ren': {23: 'e85b6ec7'}, 'rol': {23: 'f67fcb40'}, 'stoot': {1: '98622d41', 2: '8b75c036'}, 'flinch': {0: '87688901'}}
def bron(s, nr):
    if s in OVER: return OVER[s][nr] and 'over', nr
    if 2000 <= nr < 2200 and s != 'stoot': return STIL, nr
    c = EIGEN.get(s, {}).get(nr // 1000) or CLIP.get(nr // 1000); f = nr % 1000
    if s == 'ren' and f == 33: f = 69                      # beeld 33 had een fout en is door 69 vervangen
    if nr == 5136: f = 36
    if nr in (5282, 5182): f = 82
    return c, f
_c = {}
def clip(map_, k):
    if k not in _c:
        v = cv2.VideoCapture((glob.glob(f'{map_}/*{k}*') + glob.glob(f'{REPO}/karakters/amir/vuur/bron/*/*{k}*.mp4'))[0]); L = []
        while True:
            ok, im = v.read()
            if not ok: break
            L.append(im)
        _c.clear(); _c[k] = L
    return _c[k]
def ro(n): return cv2.getStructuringElement(2, (n, n))
STIL = 'vechtN_start'
def houding(im, gr=0., op=0., bol=0., terug=0., zak=0.):
    """het stilstaande beeld gebogen (voeten blijven staan): zo zijn de vechthouding en het inademen op 22-12-2026 gemaakt"""
    H, W = im.shape[:2]; Y, X = np.mgrid[:H, :W].astype(np.float32); sm = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    px, py = 725., 690.; QX, QY = X.copy(), Y.copy()
    for _ in range(8):
        hp = sm(-QY, -1120, -760); th = np.radians(gr) * sm(-QY, -740, -500); c, n = np.cos(th), np.sin(th)
        dx, dy = X - px - terug * hp, Y - py - zak * hp + op * sm(-QY, -700, -520); rx, ry = c * dx + n * dy, -n * dx + c * dy
        k = 1 + bol * np.exp(-((QY - 590) / 85) ** 2) * np.exp(-((QX - 735) / 120) ** 2); QX, QY = px + rx / k, py + ry
    return cv2.remap(im, QX.astype(np.float32), QY.astype(np.float32), cv2.INTER_CUBIC, borderValue=(255, 0, 255))
def stil(map_, nr):
    if STIL not in _c: _c.clear(); _c[STIL] = cv2.imread(glob.glob(f'{map_}/*{STIL}*')[0])[..., :3]
    j = nr % 100; a = j * math.pi / 6
    return houding(_c[STIL], *(np.array([9, 8, .06, 14, 4.]) * j / 8 if nr < 2100 else (1.3 * math.sin(a), 2.5 * math.sin(a), 0, 2 * math.sin(a), 6 * (.5 - .5 * math.cos(a)))))
# de overgetrokken sets: per beeld een groot beeld in bron/overtrek/. ADEM: de ademhaling van overtrek/adem.py (borst en hoofd rijzen, onder y1 staat alles stil)
OVER = {'rust': ['n1'] * 14, 'laag': ['laag'] * 10, 'sluip': ['s%02d' % i for i in range(14)], 'sprong': ['n1', 'j1', 'j2', 'j3', 'j4', 'j5', 'j6'], 'buk': ['n1', 'n2', 'n3', 'n4', None, None, None, 'n8'], 'fontein': ['n2', 'fo']}   # None: een tussenbeeld uit delen.py, dat blijft
ADEM = {'rust': (3.0, 230, 420, .8), 'laag': (3.2, 330, 455, 0.)}
def over_bron(map_, s, i, B, vel):
    im = cv2.imread(f'{REPO}/karakters/amir/vuur/bron/overtrek/{OVER[s][i]}.webp')[..., :3]
    if s not in ADEM or i == 0: return im
    if ('q', s) not in _c: _c[('q', s)] = beeld(map_, s, 0, B[0], vel, B)['q']
    A, y0, y1, sx = ADEM[s]; k, tx, ty, ry = _c[('q', s)]; oy = B[0]['l'][5]; H, W = im.shape[:2]; Y, X = np.mgrid[:H, :W].astype(np.float32); K = bak.K
    yt = (Y * k * ry + ty - P_ + oy - (bak.GROUND - bak.GROND * K)) / K; f = np.clip((y1 - yt) / (y1 - y0), 0, 1); f = f * f * (3 - 2 * f); t = i / len(OVER[s])
    d = A * (.5 - .5 * math.cos(2 * math.pi * t)); h = sx * math.sin(2 * math.pi * t)
    return cv2.remap(im, (X - h * f * K / k).astype(np.float32), (Y + d * f * K / (k * ry)).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def los(im):
    """magenta eruit: kleur (niet voorvermenigvuldigd) en dekking"""
    f = im.astype(np.float32); bg = np.median(np.concatenate([f[:14].reshape(-1, 3), f[:, :8].reshape(-1, 3)]), 0)
    m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]; al = 1 - np.clip((m / (min(bg[0], bg[2]) - bg[1]) - .12) / .72, 0, 1); al[al < .06] = 0
    c = np.clip((f - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .05), 0, 255)
    # rest van de zweem: nergens in zijn kleren zit roze, dus blauw en rood samen nooit ver boven groen
    rand = cv2.dilate((al < .98).astype(np.uint8), ro(5)) > 0
    zw = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None) * rand
    donker = c.max(2) < 125
    c[..., 0] -= np.where(donker, zw * 1.0, zw * .5); c[..., 2] -= np.where(donker, zw * .3, zw * .5)
    n, l, s, _ = cv2.connectedComponentsWithStats((al > .3).astype(np.uint8)); j = 1 + s[1:, 4].argmax(); al[cv2.dilate((l == j).astype(np.uint8), np.ones((3, 3))) == 0] = 0
    return c, al
def zones(c, al):
    H, S, V = [q.astype(int) for q in cv2.split(cv2.cvtColor(c.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV))]; A = al > .04
    z = np.zeros(H.shape, np.uint8); k = A & (S > 105) & (V > 45); huid = A & (V < 112) & (H < 16)
    z[k & (H >= 100) & (H <= 125)] = 1; z[k & (H >= 4) & (H <= 17) & (S > 180) & (V > 118)] = 2; z[k & (H > 17) & (H <= 36) & (V > 85) & (S > 100)] = 3
    z[k & (H > 36) & (H <= 80)] = 5; z[k & (H > 80) & (H < 100)] = 6; z[k & ((H < 4) | (H > 165)) & (V > 115) & (S > 150)] = 7; z[huid] = 0
    ny = cv2.dilate((z == 3).astype(np.uint8), np.ones((9, 9))); w = A & (S < 105) & (V > 105); n, l, s, _ = cv2.connectedComponentsWithStats(w.astype(np.uint8))
    raak = np.bincount(l[ny > 0], minlength=n) / np.maximum(s[:, 4], 1); raak[0] = 0; z[w & (raak > .25)[l]] = 4
    cz = cv2.dilate((z == 6).astype(np.uint8), np.ones((15, 15))) > 0; z[(z == 7) & ~cz] = 2
    # oranje: rafels van de broek, of een schaduw in het gele doek
    db = cv2.distanceTransform((z != 1).astype(np.uint8), 2, 3); dg = cv2.distanceTransform((~((z == 3) | (z == 4))).astype(np.uint8), 2, 3); z[(z == 2) & (dg < db)] = 3
    # een onbeslist randje tussen twee kleuren (geel naar wit, blauw naar wit) krijgt de zone ernaast
    for _ in range(3):
        un = A & (z == 0) & (V > 118) & (S > 60)
        for q in (4, 3, 1, 6, 5, 2): z[un & (z == 0) & (cv2.dilate((z == q).astype(np.uint8), np.ones((3, 3))) > 0)] = q
    return z, V
def stok(c, al, x, y, h, u):
    """de groene stok: helder groen in een smalle band langs de fakkel"""
    Y, X = np.mgrid[:al.shape[0], :al.shape[1]].astype(np.float32); t = math.radians(h); B, G, R = [c[..., i] for i in range(3)]
    la = (X - x) * math.cos(t) - (Y - y) * math.sin(t); pe = np.abs((X - x) * math.sin(t) + (Y - y) * math.cos(t))
    g = (al > .1) & (pe < 26 * u) & (la > -95 * u) & (la < 235 * u) & (G > 70) & (G > R * 1.3) & (G > B * 1.2); hel = g & (G > 165)
    if hel.sum() < 30: return g & (pe < 12 * u)
    p = np.stack(np.where(hel)[::-1], 1).astype(np.float32)
    for _ in range(5): o = p.mean(0); v = np.linalg.eigh(np.cov((p - o).T) + np.eye(2) * 1e-3)[1][:, 1]; e = np.abs((p - o) @ np.array([-v[1], v[0]])); p = p[e <= max(5 * u, np.percentile(e, 88))]
    return g & (np.abs((X - o[0]) * -v[1] + (Y - o[1]) * v[0]) < 12 * u)
Q = 4
def zet(p, s, tx, ty, ry, W, H):
    """een keer verkleinen: op vier keer spelmaat zetten en middelen. p voorvermenigvuldigd"""
    M = np.float32([[s * Q, 0, tx * Q + (Q - 1) / 2], [0, s * ry * Q, ty * Q + (Q - 1) / 2]])
    return cv2.resize(cv2.warpAffine(p, M, (W * Q, H * Q), flags=cv2.INTER_CUBIC), (W, H), interpolation=cv2.INTER_AREA)
P_ = 10
def pas(p, O, s0, rek=False):
    """zoek schaal en plek waarop p het best op het oude beeld O valt"""
    H, W = O.shape[:2]; k = cv2.resize(p, None, fx=s0, fy=s0, interpolation=cv2.INTER_AREA); B = 40
    T = cv2.copyMakeBorder(k[..., 3], B, B, B, B, cv2.BORDER_CONSTANT); ys, xs = np.where(O[..., 3] > 100); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    r = cv2.matchTemplate(T, O[y0:y1, x0:x1, 3], cv2.TM_SQDIFF); _, _, m, _ = cv2.minMaxLoc(r); q = [s0, x0 - (m[0] - B), y0 - (m[1] - B), 1.]
    g = lambda a: cv2.GaussianBlur(a, (0, 0), 1.3); Og = g(O); kern = None
    f = lambda q: g(cv2.warpAffine(PB, np.float32([[q[0] / .5, 0, q[1]], [0, q[0] * q[3] / .5, q[2]]]), (W, H), flags=cv2.INTER_LINEAR))
    PB = cv2.resize(p, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    for i in range(14):
        N = f(q); d = (N - Og); w = 1 / (1 + (d / 22) ** 2); st = [.002, .4, .4, .004]; n = 4 if rek else 3; J = [(f([q[j] + st[j] * (j == a) for j in range(4)]) - N) / st[a] for a in range(n)]
        A = np.array([[(w * a * b).sum() for b in J] for a in J]); b = np.array([(w * a * d).sum() for a in J]); u = -np.linalg.solve(A, b)
        q = [a + v for a, v in zip(q, np.r_[u, 0, 0])]
        if abs(u[1:3]).max() < .01: break
    return q, float(np.abs(f(q) - Og)[O[..., 3] > 200].mean())
def oud_schoon(O, fx, fy):
    """het oude beeld waar we op terugvallen: huid en vuist op de vaste tint"""
    c = O[..., :3]; B, G, R = [c[..., i] for i in range(3)]; Y, X = np.mgrid[:O.shape[0], :O.shape[1]]
    m = (O[..., 3] > 0) & (R < 135) & (R > B * 1.35) & (G < R * .82) & (R - B > 14)
    vu = np.hypot(X - fx, Y - fy) < 17; m |= vu & (O[..., 3] > 0) & (c.max(2) < 135) & (c.max(2) - c.min(2) > 12) & ~((R > G * 1.5) & (G > B * 2)) & (np.abs(G - R) < 60) & ~((B > R) & (B - G < 18))
    return huid(c, m)
def beeld(map_, s, i, e, vel, alle=None):
    nr = bak.RECEPT[s]['b'][i]; c, fr = bron(s, nr)
    if not c: return None
    x, y, w, h, ox, oy = e['l']; O = np.zeros((h + 2 * P_, w + 2 * P_, 4), np.float32); O[P_:-P_, P_:-P_] = vel[y:y + h, x:x + w]; fx, fy = e['f'][0] - ox + P_, e['f'][1] - oy + P_; O[..., :3] = oud_schoon(O, fx, fy); O[..., :3] *= O[..., 3:] / 255
    col, al = los(over_bron(map_, s, i, alle, vel) if c == 'over' else stil(map_, fr) if c == STIL else clip(map_, c)[fr]); z, V = zones(col, al); r = col.copy()
    dicht = np.zeros(al.shape, bool)
    if c == '9098929c':
        hs = cv2.cvtColor(col.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV); ys = np.where(z == 5)[0]
        b = (z == 0) & (al > .5) & (V > 100) & (hs[..., 1] > 35) & (hs[..., 1] < 150) & (np.arange(len(al))[:, None] > np.median(ys)); b = cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_OPEN, ro(5)); b = cv2.morphologyEx(cv2.dilate(b, ro(5)), cv2.MORPH_CLOSE, ro(25)) > 0; b &= (z == 0) | (z == 3); b &= cv2.dilate((z == 4).astype(np.uint8), ro(3)) == 0
        n, l, st, _ = cv2.connectedComponentsWithStats(b.astype(np.uint8)); b &= (st[:, 4] > 120)[l]; z[b & (V > 50)] = 3; V = np.where(b & (z == 3), V * .92, V); dicht = b
    # wat bij de vuist groenig is hoort bij zijn hand
    Y, X = np.mgrid[:al.shape[0], :al.shape[1]]
    f = np.clip(V / VR[z], 0, 1.14)[..., None]; k = z > 0; r[k] = (KLEUR[z] * f)[k]
    ys = np.where((al > .5).any(1))[0]; S0 = (np.ptp(np.where((O[..., 3] > 128).any(1))[0]) + 1) / (np.ptp(ys) + 1) if c == 'over' else .464 if s == 'ren' else .27 if c == STIL else .495
    p = np.dstack([r * al[..., None], al * 255]).astype(np.float32)
    q, fout = pas(p, O, S0)
    # huid op de vaste tint, en even licht als in het oude vel
    H, W = O.shape[:2]; sc, tx, ty, ry = q; vu = np.hypot(X - (fx - tx) / sc, Y - (fy - ty) / sc) < 17 / sc; gm = vu & (z == 5) & (V < 150); z[gm] = 0; k = z > 0
    hu = ~k & (V < 135); r[~k] = col[~k]; r = huid(r, hu)
    hz = cv2.erode((zet((hu & (al > .99)).astype(np.float32) * 255, *q, W, H) > 250).astype(np.uint8), ro(5)) > 0; N = zet(np.dstack([r * al[..., None], al * 255]).astype(np.float32), *q, W, H)
    r[hu] *= np.median(O[hz][:, 2]) / np.median(N[hz][:, 2]); p = np.dstack([r * al[..., None], al * 255]).astype(np.float32); q, fout = pas(p, O, S0)
    return dict(s=s, nr=nr, c=c, fr=fr, O=O, col=col, al=al, z=z, p=p, q=q, fout=fout, dicht=dicht, over=c == 'over')
def meng(D, e):
    O, p, (s, tx, ty, ry) = D['O'], D['p'], D['q']; H, W = O.shape[:2]; f = e['f']
    x, y = (f[0] - e['l'][4] + P_ - tx) / s, (f[1] - e['l'][5] + P_ - ty) / (s * ry)
    u = .495 / s; st = stok(D['col'], D['al'], x, y, 90 - f[2], u).astype(np.uint8); st = cv2.dilate(st, ro(int(9 * u) | 1)); N = zet(p, s, tx, ty, ry, W, H).clip(0, 255)
    sw = zet(st.astype(np.float32) * 255, s, tx, ty, ry, W, H) / 255
    g = lambda a: cv2.GaussianBlur(a, (0, 0), 1.6); d = np.abs(g(N) - g(O)); m = d[..., :3].max(2) + .35 * d[..., 3]
    w = cv2.morphologyEx(np.clip((m - 17) / 14, 0, 1).astype(np.float32), cv2.MORPH_OPEN, ro(7)) * (not D['over']); w = np.maximum(w, np.clip(sw * 1.6, 0, 1)); w = cv2.GaussianBlur(cv2.dilate(w.astype(np.float32), ro(3)), (0, 0), .9)
    roze = (np.minimum(O[..., 0], O[..., 2]) - O[..., 1] > 20).astype(np.uint8); w *= 1 - cv2.GaussianBlur(cv2.dilate(roze, ro(5)).astype(np.float32), (0, 0), .8)
    if D['nr'] in (1084, 1088):                         # hier liep de stok voor zijn sjerp langs en bleef er een gat over
        q = cv2.inpaint(np.clip(D['p'][..., :3] / np.maximum(D['al'][..., None], .05), 0, 255).astype(np.uint8), st, 5, cv2.INPAINT_TELEA).astype(np.float32); V = zet(np.dstack([q * D['al'][..., None], D['al'] * 255]).astype(np.float32), s, tx, ty, ry, W, H).clip(0, 255)
        n, l, a, c = cv2.connectedComponentsWithStats((O[..., 3] < 128).astype(np.uint8), connectivity=4); gat = np.zeros((H, W), np.float32)
        for j in range(1, n):
            if a[j, 4] < 420 and a[j, 0] > 0 and a[j, 1] > 0 and np.hypot(*(c[j] - np.array([f[0] - e['l'][4] + P_, f[1] - e['l'][5] + P_]))) < 60: gat[l == j] = 1
        gat = cv2.GaussianBlur(cv2.dilate(gat, ro(9)), (0, 0), .8)[..., None]; O = O * (1 - gat) + V * gat; N = N * (1 - gat) + V * gat
    # niets buiten het oude silhouet dan een dun randje; langs de stok helemaal niets
    ruim = cv2.dilate((O[..., 3] > 70).astype(np.uint8), ro(5)).astype(np.float32); krap = cv2.dilate((O[..., 3] > 40).astype(np.uint8), ro(3)).astype(np.float32); bij = cv2.dilate((sw > .1).astype(np.uint8), ro(17))
    N = N * cv2.GaussianBlur(np.where(bij > 0, krap, ruim), (0, 0), .5)[..., None]
    if D['over']:                                      # de sjaal kreeg in bouw.py in elk beeld dezelfde rand, en de tweede armband is daar weggehaald: dat blijft
        from PIL import Image
        if ('z', D['s']) not in _c: _c[('z', D['s'])] = np.array(Image.open(f"{OUD}/zones/{D['s']}.png"))
        x, y, b, h = e['l'][:4]; Z = np.zeros((H, W), np.uint8); Z[P_:-P_, P_:-P_] = _c[('z', D['s'])][y:y + h, x:x + b]; cuff = zet(np.isin(D['z'], (6, 7)).astype(np.float32), s, tx, ty, ry, W, H) > .3
        doek = cv2.morphologyEx(np.isin(Z, (2, 4)).astype(np.uint8), cv2.MORPH_CLOSE, ro(5)); q = doek | (cuff & (cv2.dilate(np.isin(Z, (5, 6)).astype(np.uint8), ro(9)) == 0)).astype(np.uint8)
        w = np.maximum(w, cv2.GaussianBlur(cv2.dilate(q, ro(3)).astype(np.float32), (0, 0), .6))
    if D['dicht'].any(): w *= 1 - np.clip(zet(cv2.dilate(D['dicht'].astype(np.uint8), ro(7)).astype(np.float32), s, tx, ty, ry, W, H), 0, 1)
    U = N * (1 - w[..., None]) + O * w[..., None]; U[..., 3][U[..., 3] < 3] = 0
    # welk kledingstuk elk punt is, uit de hulpkleuren van de clip (voor zones.py): 1 tot 6 zoals daar, 7 huid, 0 weet ik niet
    G = np.zeros((H, W), np.uint8); best = np.full((H, W), .5, np.float32); z = D['z']; dek = D['al'] > .5; donker = D['col'].max(2) < 45
    for k, van in ((1, (1,)), (2, (3,)), (3, (2, 5)), (4, (4,)), (5, (6,)), (6, (7,)), (7, (0,))):
        c = zet((np.isin(z, van) & dek & ~(donker & (k == 7))).astype(np.float32), s, tx, ty, ry, W, H); m = c > (np.maximum(best, .8) if k == 7 else best); G[m] = k; best[m] = c[m]
    G[(w > .4) | (U[..., 3] < 3)] = 0
    return U, N, w, G

def vel_maken(map_, s, J, uit):
    """schrijft het vel opnieuw: dezelfde vakken, dus vuur.json, de zones en de plek van het amulet blijven kloppen"""
    pad = f'{OUD}/{s}.png'; oud = cv2.imread(pad, -1); vel = oud.astype(np.float32); nieuw = oud.copy(); gids = np.zeros(oud.shape[:2], np.uint8); n = 0; mist = []
    for i, e in enumerate(J['sets'][s]['b']):
        D = beeld(map_, s, i, e, vel, J['sets'][s]['b'])
        if D is None: mist.append(bak.RECEPT[s]['b'][i]); continue
        U, _, _, G = meng(D, e); a = U[..., 3:]; U = np.dstack([np.where(a > 0, U[..., :3] * 255 / np.maximum(a, 1), 0), a]).clip(0, 255); n += 1
        x, y, w, h, ox, oy = e['l']; nieuw[y:y + h, x:x + w] = U[P_:-P_, P_:-P_].round(); gids[y:y + h, x:x + w] = G[P_:-P_, P_:-P_]
        if e.get('v'):                                 # de vingers en de hand die over de fakkel gaan: dezelfde beeldpunten, de dekking van het masker
            X, Y, w2, h2, qx, qy = e['v']; dx, dy = round(qx - ox) + P_, round(qy - oy) + P_; ov = vel[Y:Y + h2, X:X + w2]; ol = np.zeros_like(ov); L = np.zeros((U.shape[0] + 40, U.shape[1] + 40, 4), np.float32); L[20:-20, 20:-20] = U; k = L[20 + dy:20 + dy + h2, 20 + dx:20 + dx + w2]
            O = np.zeros(L.shape[:2], np.float32); O[20 + P_:20 + P_ + h, 20 + P_:20 + P_ + w] = vel[y:y + h, x:x + w, 3]; O = O[20 + dy:20 + dy + h2, 20 + dx:20 + dx + w2]
            r = np.clip(ov[..., 3] / np.maximum(O, 1), 0, 1); v = np.dstack([k[..., :3], k[..., 3] * r]); v[v[..., 3] < 3] = 0; nieuw[Y:Y + h2, X:X + w2] = v.round()
            g = np.zeros(L.shape[:2], np.uint8); g[20:-20, 20:-20] = G; gids[Y:Y + h2, X:X + w2] = np.where(v[..., 3] > 0, g[20 + dy:20 + dy + h2, 20 + dx:20 + dx + w2], 0)
    os.makedirs(uit + '/bron/gids', exist_ok=True); cv2.imwrite(f'{uit}/bron/gids/{s}.png', gids, [cv2.IMWRITE_PNG_COMPRESSION, 9]); p = f'{uit}/{s}.png'; cv2.imwrite(p, nieuw, [cv2.IMWRITE_PNG_COMPRESSION, 9]); return f"{s}: {n} beelden scherper, {os.path.getsize(p) // 1024} kB (was {os.path.getsize(pad) // 1024 if pad != p else '?'})" + (f', zonder bron: {mist}' if mist else '')
SETS = ['vecht', 'laden', 'spuw', 'spuwvol', 'slok', 'slokneer', 'lucht', 'val', 'land', 'slag1', 'slag2', 'ren', 'rol', 'stoot', 'flinch', 'rust', 'laag', 'sluip', 'sprong', 'buk', 'fontein']
def _een(t): return vel_maken(*t)
if __name__ == '__main__':
    A = sys.argv[1:]; uit = OUD
    if '--uit' in A: i = A.index('--uit'); uit = A[i + 1]; del A[i:i + 2]; os.makedirs(uit, exist_ok=True)
    if not A: sys.exit(__doc__)
    J = json.load(open(OUD + '/vuur.json'))
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(_een, [(A[0], s, J, uit) for s in A[1:] or SETS]): print(r)
