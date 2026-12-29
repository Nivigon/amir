"""Het eigen uiterlijk van de twee lijfwachten van Joyembe, bovenop de kleuren van tools/joyembe_wachten.py.

Mwamba (wacht1): een witte vlecht en drie speerscheuren in de mantel (van voren een). Mwiba (wacht2): een kortere, verbrande
wijnrode mantel met een gestikt lapje. De stukken komen uit enemies/schildbandiet/bron/wachten/ (tools/joyembe_wachten_knip.py).

Alles hangt aan twee dingen die per beeld gezocht worden: de schedel (kop) en de mantel, waarover een pad loopt van de nek
naar de zoom (pad). Zo bewegen vlecht, scheuren en lapje mee. Welk beeld welke kant laat zien staat in STAND.
"""
import os, json, re
import numpy as np, cv2
from PIL import Image
from kooiman_kleur import naar_hsv, hertint

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'enemies/schildbandiet')
MAP = ROOT + '/bron/wachten/'
K = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
_stuk = {}


def stuk(n):
    if n not in _stuk:
        _stuk[n] = np.array(Image.open(MAP + n + '.png').convert('RGBA')).astype('float32')
    return _stuk[n]


# ---- wat laat een beeld zien? ----
def stand(rel):
    """dict(vlecht=(soort, hoek, dx, dy), scheur=[(vorm, plek), ...], hoe, lap). Hoek met de klok mee negatief: naar achteren wapperen."""
    n = os.path.basename(rel)[:-4]; q = int(re.findall(r'\d+', n)[-1]) if re.search(r'\d', n) else 0
    if 'executie' in rel:
        val = n.startswith('einde_val')
        fase = {0: 58, 1: 62, 2: 66, 3: 68, 4: 71, 5: 74, 6: 78, 7: 81, 8: 83, 9: 84, 10: 85, 11: 86, 12: 87, 13: 88, 14: 89, 15: 90}[q] if val else \
            (58 if n.startswith(('schildman', 'einde')) else q)
        hoek = float(np.interp(fase, [0, 13, 14, 31, 37, 62, 70, 79, 83, 86, 90], [0, 0, 10, 6, 2, 0, -14, -30, -48, -58, -62]))
        if fase < 80:
            return dict(vlecht=('voor' if fase < 13 else 'opzij', hoek, 0, 0), scheur=[('v', .5)], hoe='rechts', lap=(.86, .40) if fase >= 64 else None)
        return dict(vlecht=('opzij', hoek, 0, 0), scheur=[('a', .3), ('c', .66)], hoe='binnen', lap=(.5, .40), ligt=fase >= 88)
    if q <= 38 or q >= 93:
        s = dict(vlecht=('voor', 0, 0, 0), scheur=[('v', .5)], hoe='rechts', lap=None)
        if 97 <= q <= 99:
            s.update(vlecht=('voor', -14, 0, 0), scheur=[('a', .35), ('c', .7)], hoe='open')
        if 100 <= q <= 113:
            s.update(vlecht=('voor', 0, -5 if q < 111 else 0, 0), hoe='links')
        if q in (100, 101, 102, 103):
            s.update(scheur=[])
        if 104 <= q <= 106:
            s.update(scheur=[('a', .5)], hoe='open')
        return s
    if q <= 41:
        return dict(vlecht=None, scheur=[('c', .5)], hoe='open', lap=None)
    hoek = float(np.interp(q, [42, 48, 54, 60, 70, 78, 81, 84, 86], [-22, -26, -40, -50, -50, -42, -28, -12, 0]))
    return dict(vlecht=('achter', hoek, 0, 0), scheur=[('a', .24), ('b', .50), ('c', .76)] if q >= 48 else [('a', .36), ('c', .7)],
                hoe='binnen' if q >= 83 else 'open', lap=(.68, .29) if q >= 48 else None)


# de schedel achter de geheven arm: die vindt kop() niet
KOP = ('lijf_042', 'lijf_043', 'lijf_045', 'lijf_046')


def zones(rgb, a):
    h, s, v = naar_hsv(rgb); op = a > 128
    return dict(blauw=op & (s > .25) & (h >= 160) & (h < 258), groen=op & (s > .2) & (h >= 70) & (h < 160), paars=op & (s > .2) & (h >= 258) & (h < 335),
                rood=op & (s > .72) & ((h < 9) | (h >= 345)) & (v > .2), huid=op & (s > .4) & (h >= 9) & (h < 44) & (v > .3)), h, s, v, op


def kop(Z, b, onder_arm=False):
    """(x, y, r, kant): het stuk huid dat het meest tegen de mantel en de baard ligt; onder_arm: het stuk vlak bij de nek van de mantel."""
    huid = Z['huid'].copy()
    d = cv2.distanceTransform(np.pad(huid.astype('uint8'), 1), cv2.DIST_L2, 5)[1:-1, 1:-1]
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(huid.astype('uint8'), cv2.MORPH_OPEN, K(5)))
    pd = cv2.distanceTransform((~Z['paars']).astype('uint8'), cv2.DIST_L2, 5)
    bd = cv2.distanceTransform((~b.astype(bool)).astype('uint8'), cv2.DIST_L2, 5) if b.any() else pd * 0 + 99
    beste = None
    if onder_arm:
        _, l2, s2, _ = cv2.connectedComponentsWithStats(Z['paars'].astype('uint8')); py, px = np.nonzero(l2 == 1 + s2[1:, 4].argmax()); top = np.array([px[py < py.min() + 8].mean(), py.min()])
        for i in range(1, n):
            m = lab == i; e = np.where(m, d, 0); y, x = np.unravel_index(e.argmax(), e.shape)
            if e[y, x] >= 5 and (beste is None or np.hypot(x - top[0], y - top[1]) < beste[0]):
                beste = (np.hypot(x - top[0], y - top[1]), x, y, 16.)
        if beste is None or beste[0] > 34:             # hij zit helemaal achter de arm: dan boven de nek van de mantel
            beste = (0, top[0] - 6, top[1] - 11, 16.)
    else:
        for i in range(1, n):
            m = lab == i; e = np.where(m, d, 0); y, x = np.unravel_index(e.argmax(), e.shape); r = e[y, x]
            if r < 9:
                continue
            w = r * (1 + min(80, (m & (pd < 9)).sum()) / 40 + min(80, (m & (bd < 9)).sum()) / 20)
            if beste is None or w > beste[0]:
                beste = (w, x, y, r)
    return beste and (float(beste[1]), float(beste[2]), float(beste[3]))


# ---- de mantel ----
def geodeet(P, nek):
    """afstand over de stof, gerekend vanaf de nek"""
    P = P.astype('uint8'); y, x = np.nonzero(P); d = np.hypot(x - nek[0], y - nek[1]); zaad = np.zeros_like(P); k = d < d.min() + 9; zaad[y[k], x[k]] = 1
    D = np.full(P.shape, -1.); D[zaad > 0] = 0; nu = zaad; kruis = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3)); vol = np.ones((3, 3), 'uint8'); i = 0; stap = 0.
    while True:
        i += 1; stap += 1.0 if i % 2 else 1.41
        nw = cv2.dilate(nu, kruis if i % 2 else vol) & P & (D < 0); nw = nw.astype('uint8')
        if not nw.any():
            return D
        D[nw > 0] = stap; nu = nu | nw


def pad(D, f, nek):
    """punten van de nek naar de zoom, op deel f van de breedte (0 is links als de mantel naar beneden hangt)"""
    mx = D.max(); pts = []; br = []; vorig = np.array(nek, float); as_ = None
    for d in np.arange(6, mx, 4):
        y, x = np.nonzero((D >= d) & (D < d + 4))
        if len(x) < 4:
            break
        c = np.array([x.mean(), y.mean()]); X = np.stack([x, y], 1) - c
        e = np.linalg.eigh(X.T @ X)[1][:, 1]
        if as_ is None:
            ri = c - vorig; e = e if e @ np.array([ri[1], -ri[0]]) > 0 else -e
        elif e @ as_ < 0:
            e = -e
        as_ = e; p = X @ e; lo, hi = np.percentile(p, (3, 97)); w = lo + f * (hi - lo); k = np.argsort(np.abs(p - w))[:9]
        pts.append(np.array([x[k].mean(), y[k].mean()])); br.append(hi - lo)
    pts, br = np.array(pts), np.array(br)
    eind = np.nonzero(br > .62 * br.max())[0][-1] + 1; pts = pts[:max(eind, 6)]
    t = np.arange(len(pts)); g = min(3, len(pts) - 1)
    px, py = np.polyfit(t, pts[:, 0], g), np.polyfit(t, pts[:, 1], g); fijn = np.linspace(0, len(pts) - 1, len(pts) * 4)
    q = np.stack([np.polyval(px, fijn), np.polyval(py, fijn)], 1); r = q[-1] - q[-9]; r /= np.hypot(*r); P = D >= 0; laatst = 0
    for i in range(1, 90):                             # en door tot voorbij de zoom
        z = q[-1] + r * i; a, b = int(round(z[1])), int(round(z[0]))
        if 0 <= a < P.shape[0] and 0 <= b < P.shape[1] and P[a, b]:
            laatst = i
        elif i - laatst > 6:
            break
    return np.vstack([q, q[-1] + r * np.arange(1, laatst + 1)[:, None]]) if laatst else q, br.max()


def baan(P, kant, midden, ruim=.8):
    """de strook mantel naast het lijf (kant 1 rechts, -1 links): het midden per rij, tot de zoom"""
    H, W = P.shape; Q = cv2.morphologyEx(P.astype('uint8'), cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8'))[:, ::kant]; rij = []
    for y in range(H):
        x = np.nonzero(Q[y])[0]
        if len(x) < 5:
            continue
        hi = x[-1]; brk = np.nonzero(np.diff(x) > 2)[0]; lo = x[brk[-1] + 1] if len(brk) else x[0]
        if hi - lo >= 7 and hi > (midden if kant > 0 else W - 1 - midden):
            rij.append((y, lo, hi))
    rij = np.array(rij); m0 = midden if kant > 0 else W - 1 - midden
    rij = rij[rij[:, 2] > m0 + ruim * (rij[:, 2].max() - m0)]            # niet de stof tussen de benen
    zoom = rij[-1, 0]; rij = rij[rij[:, 0] > zoom - 132]
    m = rij[:, 1] + .5 * np.minimum(rij[:, 2] - rij[:, 1], 74); m = rij[:, 2] - (m - rij[:, 1])
    m = m if kant > 0 else W - 1 - m
    c = np.polyfit(rij[:, 0], m, 2, w=np.clip(rij[:, 2] - rij[:, 1], 4, 40)); y = np.arange(max(rij[0, 0], zoom - 118), zoom + 1)
    return np.stack([np.polyval(c, y), y], 1), 74.


def scheur(a, P, lijn, vorm, breed, hoe, van):
    """legt een rechtgelegde scheur over een pad"""
    s = stuk('scheur_' + vorm); N = s.shape[0]; half = s.shape[1] // 2
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(lijn, axis=0).T))]; tot = L[-1]
    tt = np.linspace(van * tot, tot, 160); lx, ly = np.interp(tt, L, lijn[:, 0]), np.interp(tt, L, lijn[:, 1])
    r = np.array([lx[-1] - lx[-6], ly[-1] - ly[-6]]); r /= max(np.hypot(*r), 1e-6); extra = np.arange(1, 25)
    lx, ly = np.r_[lx, lx[-1] + r[0] * extra], np.r_[ly, ly[-1] + r[1] * extra]; u = np.r_[np.linspace(0, 1, 160), 1 + extra / max(1, (1 - van) * tot)]
    dx, dy = np.gradient(lx), np.gradient(ly); q = np.hypot(dx, dy); nx, ny = dy / q, -dx / q
    mag = cv2.dilate(P.astype('uint8'), K(5)) > 0; S = 3
    Y, X = np.nonzero(cv2.dilate(mag.astype('uint8'), K(3))); bin_ = (X > lx.min() - 16) & (X < lx.max() + 16) & (Y > ly.min() - 16) & (Y < ly.max() + 16); Y, X = Y[bin_], X[bin_]
    if not len(X):
        return a
    zoom = {'a': .88, 'b': 1.0, 'c': .88, 'v': .84}[vorm]; g = np.zeros(len(X)); e = np.zeros(len(X)); ce = np.zeros((len(X), 3)); laat = np.zeros(len(X))
    for oy in range(S):
        for ox in range(S):
            x, y = X + (ox + .5) / S - .5, Y + (oy + .5) / S - .5
            d = (x[:, None] - lx) ** 2 + (y[:, None] - ly) ** 2; i = d.argmin(1); k = np.arange(len(x))
            v = (x - lx[i]) * nx[i] + (y - ly[i]) * ny[i]; ver = np.sqrt(d[k, i]) > np.abs(v) + 1.5
            rij, kol = np.round(u[i] * zoom * (N - 1)).astype(int), np.round(v / breed + half).astype(int)
            ok = (rij >= 0) & (rij < N) & (kol >= 0) & (kol < s.shape[1]) & ~ver; w = s[np.clip(rij, 0, N - 1), np.clip(kol, 0, s.shape[1] - 1)]
            ga, ra = ok & (w[:, 3] == 128), ok & (w[:, 3] == 255); g += ga; e += ra; ce += w[:, :3] * ra[:, None]; laat += u[i]
    g /= S * S; ce /= np.maximum(e, 1)[:, None]; e /= S * S; laat /= S * S; m = mag[Y, X]; g, e = g * m, np.clip(e * 1.25, 0, 1) * m
    px = a[Y, X]; donker = np.array([44, 39, 24.]) * (.75 + .35 * np.clip(1 - laat, 0, 1))[:, None]
    open_ = np.ones(len(X)) if hoe != 'binnen' else np.clip((laat - .80) / .05, 0, 1)
    c = px[:, :3] * (1 - (g * (1 - open_))[:, None]) + donker * (g * (1 - open_))[:, None]
    c = c * (1 - e[:, None]) + np.clip(ce, 0, 190) * e[:, None]
    a[Y, X, :3] = c; a[Y, X, 3] = px[:, 3] * (1 - g * open_)
    return a


# ---- een los plaatje op het beeld ----
def leg(a, l, M, mag=None):
    S = 4; H, W = a.shape[:2]; l = l.copy(); l[..., 3] /= 255; l[..., :3] *= l[..., 3:]
    p = cv2.warpAffine(l, (np.array(M, 'float32') * S), (W * S, H * S), flags=cv2.INTER_LINEAR); p = cv2.resize(p, (W, H), interpolation=cv2.INTER_AREA)
    if mag is not None:
        p *= mag[..., None]
    t = p[..., 3:]; al = a[..., 3:] / 255; u = t + al * (1 - t)
    a[..., :3] = np.where(u > 0, (p[..., :3] + a[..., :3] * al * (1 - t)) / np.maximum(u, 1e-6), 0); a[..., 3:] = u * 255
    return a


def vlecht(a, k, soort, hoek, dx, dy, schedel):
    """wortel: het punt van het plaatje op de schedel; de rest draait daaromheen"""
    l = stuk('vlecht_' + soort) if soort != 'opzij' else None
    if soort == 'voor':
        wx, wy, z, px, py = 14., 30., (1 / 4.25) * k[2] / 13.8, k[0] + k[2] * 1.40 + dx, k[1] + k[2] * .52 + dy
    elif soort == 'opzij':                             # het hoofd van opzij: de wortel half achter de schedel
        l = stuk('vlecht_achter'); wx, wy, z, px, py = 40., 48., (1 / 4.25) * k[2] / 15.8, k[0] + k[2] * 1.20 + dx, k[1] + k[2] * .45 + dy
    else:
        wx, wy, z, px, py = 52., 48., (1 / 4.25) * k[2] / 17., k[0] + k[2] * .80 + dx, k[1] + k[2] * .52 + dy
    t = np.radians(hoek); c, s = np.cos(t) * z, np.sin(t) * z
    M = [[c, -s, px - c * wx + s * wy], [s, c, py - s * wx - c * wy]]
    return leg(a, l, M, None if soort == 'achter' else 1 - schedel)


def lapje(a, P, lijn, br, deel, r):
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(lijn, axis=0).T))]; t = deel * L[-1]
    x, y = np.interp(t, L, lijn[:, 0]), np.interp(t, L, lijn[:, 1]); x1, y1 = np.interp(t + 14, L, lijn[:, 0]), np.interp(t + 14, L, lijn[:, 1]); x0, y0 = np.interp(t - 14, L, lijn[:, 0]), np.interp(t - 14, L, lijn[:, 1])
    h = np.arctan2(-(x1 - x0), y1 - y0) + np.radians(4); z = r / 17. / 2.2156; sm = z * np.clip(br / 105., .45, 1); l = stuk('lapje').copy()
    c, s = np.cos(h), np.sin(h); wx, wy = 80., 91.
    M = [[c * sm, -s * z, x - c * sm * wx + s * z * wy], [s * sm, c * z, y - s * sm * wx - c * z * wy]]
    lum = a[..., :3].max(-1); vlak = cv2.GaussianBlur(np.where(P, lum, 0).astype('float32'), (0, 0), 2.2) / np.maximum(cv2.GaussianBlur(P.astype('float32'), (0, 0), 2.2), .05)
    ref = np.median(lum[P]); schaduw = np.clip(vlak / max(ref, 1), .72, 1.12)
    mag = cv2.GaussianBlur((cv2.erode(P.astype('uint8'), K(3))).astype('float32'), (0, 0), .6); b = np.zeros_like(a); b = leg(b, l, M, mag)
    t = b[..., 3:] / 255; a[..., :3] = a[..., :3] * (1 - t) + b[..., :3] * schaduw[..., None] * t
    return a


# ---- Mwiba: de korte, verbrande mantel ----
def onderlaag(rel, bron, maak):
    """de benen en de tuniek van achteren, voor de beelden waarin de lange mantel ze bedekte: uit lijf_078, zelfde stand"""
    n = os.path.basename(rel)
    if 'executie' in rel or not 83 <= int(n[5:8]) <= 92:
        return None
    plek = json.load(open(MAP + 'plek.json')); p, q = plek['lijf_078.png'], plek[n]; o = bron + '/lagen/lijf/lijf_078.png'
    a = np.array(maak(Image.open(o))).astype(float); o0 = np.array(Image.open(o).convert('RGBA')).astype(float)
    Z, h, s, v, op = zones(o0[..., :3], o0[..., 3]); d = cv2.distanceTransform((~Z['paars']).astype('uint8'), cv2.DIST_L2, 5)
    dd = cv2.distanceTransform((~(Z['blauw'] | Z['groen'] | Z['huid'] | Z['rood'])).astype('uint8'), cv2.DIST_L2, 5)
    a[Z['paars'] | ((d < 6) & (dd > 1.5)), 3] = 0; a[:int(-90 - p[1] - 125), :, 3] = 0
    W, H = Image.open(bron + '/' + rel).size; u = np.zeros((H, W, 4)); X, Y = int(round(p[0] - q[0])), int(round(p[1] - q[1]))
    for y in range(a.shape[0]):
        if 0 <= y + Y < H:
            x0, x1 = max(0, -X), min(a.shape[1], W - X); u[y + Y, x0 + X:x1 + X] = a[y, x0:x1]
    return u


def kort(a,a0,Z,op,v,s,nek,R,kant=1,diep=17,seed=5,onder=None):
    P=Z['paars'];h_,s_,v_=naar_hsv(a0);leer=op&~P&(s_>.35)&(h_>=9)&(h_<50)&(v_>.12);staal=op&~P&(s_<.28)&(v_>.34);ander=(Z['blauw']|Z['groen']|Z['rood']|Z['huid']|leer|staal)
    H,W=op.shape;Y,X=np.mgrid[:H,:W].astype(float);D=np.hypot(X-nek[0],Y-nek[1])
    # langs de zoom gemeten in px, niet in graden, en gespiegeld als hij de andere kant op kijkt
    hoek=np.arctan2(X-nek[0],Y-nek[1])*kant;L=hoek*R
    # de vorm: happen van verschillende breedte en diepte (vaste plekken langs de zoom), daartussen flarden die langer bleven
    g=np.random.RandomState(seed);xs=np.arange(-520,520);rand=np.zeros(len(xs));p=-520
    while p<520:
        b=g.uniform(15,46);dp=g.uniform(-24,30)*(1 if g.rand()<.75 else 1.45);m=p+b*g.uniform(.3,.7);u=np.clip(1-np.abs(xs-m)/(b*.62),0,1);rand+=dp*(u**.8);p+=b*g.uniform(.55,.95)
    rand+=np.interp(xs,np.arange(-520,521,5),g.uniform(-3.2,3.2,209))+np.interp(xs,np.arange(-520,521,60),g.uniform(-9,9,18))
    rand=R+rand[np.clip(L+520,0,1039).astype(int)]
    dp_=cv2.distanceTransform((~P).astype('uint8'),cv2.DIST_L2,5);da=cv2.distanceTransform((~ander).astype('uint8'),cv2.DIST_L2,5)
    cape=op&(P|((~ander)&(dp_<9)&(da>4.6)));half=(a[...,3]>0)&~op&(dp_<9)&(da>4.6)
    gat=np.zeros_like(op)                                 # twee, drie gaten van vonken, vlak boven de zoom
    for lx,terug,r1,r2 in((-96,30,7.5,3.4),(-84,43,2.4,2.0),(38,58,3.0,6.4),(150,36,4.5,3)):
        dx=L-lx;dy=(R-terug)-D;q=np.hypot(dx/r1,dy/r2)+.18*np.sin(3*np.arctan2(dy,dx)+lx);gat|=q<1
    weg=(cape|half)&((D>rand)|gat)
    blijft=cape&~weg
    n,lab,st,_=cv2.connectedComponentsWithStats(blijft.astype('uint8'))   # losse snippers onderaan vallen weg
    for i in range(1,n):
        if st[i,4]<90 and D[lab==i].min()>R*.72:m=lab==i;weg|=m;blijft&=~m
    dw=cv2.distanceTransform((~(weg&~gat)).astype('uint8'),cv2.DIST_L2,5);dg=cv2.distanceTransform((~gat).astype('uint8'),cv2.DIST_L2,5);dw=np.minimum(dw,np.minimum(dg,1e4)*2.6);buiten=cv2.distanceTransform(op.astype('uint8'),cv2.DIST_L2,5)
    vl=cv2.GaussianBlur(np.random.RandomState(seed).rand(H,W),(0,0),3.2);vl=(vl-vl.min())/np.ptp(vl)
    laag=np.clip((D-(R-78))/60,0,1)                       # alleen onderaan geschroeid
    br=diep*(.45+1.5*vl);f=np.clip(1-dw/br,0,1)*blijft
    rook=np.clip(1-dw/(diep*3.1),0,1)*blijft*(.35+.65*vl)*.62*laag
    rgb=a[...,:3];kool=np.array([22,16,14.]);bruin=np.array([96,56,30.])
    licht=np.clip(rgb.max(-1)/70,.25,1.15)[...,None]
    rgb[:]=rgb*(1-rook[...,None])+(np.array([40,24,20.])*licht)*rook[...,None]
    zoom=np.clip(1-np.abs(f-.36)/.22,0,1)[...,None]*.42;rgb[:]=rgb*(1-zoom)+bruin*licht*zoom
    k=np.clip((f-.42)*3.2,0,1)[...,None];rgb[:]=rgb*(1-k)+kool*k
    rgb[blijft&(dw<2.4)]=(9,7,7)
    al=a[...,3];al[weg]=0
    zacht=cv2.GaussianBlur((~weg).astype('float32'),(0,0),.7);al[blijft]*=np.clip(zacht[blijft]*1.25,0,1)
    if onder is not None:
        t=a[...,3:]/255;b=onder[...,3:]/255*((dp_<9)|P)[...,None];ui=t+b*(1-t);sch=np.where((dw<14)&weg,.72,1)[...,None]
        a[...,:3]=np.where(ui>0,(rgb*t+onder[...,:3]*sch*b*(1-t))/np.maximum(ui,1e-6),0);a[...,3:]=ui*255
    return a


def draadjes(a, voor):
    """inktlijntjes die blijven staan waar de mantel weg is"""
    vol = (a[..., 3] > 20).astype('uint8'); weg = cv2.dilate(((voor > 128) & (vol == 0)).astype('uint8'), K(9)) > 0
    kern = cv2.dilate(cv2.morphologyEx(vol, cv2.MORPH_OPEN, K(5)), K(3)) > 0
    a[weg & ~kern & (a[..., :3].max(-1) < 140), 3] = 0
    return a


def snippers(a, n=120):
    """losse spatten die niet bij hem horen (resten van de speer of de mantel)"""
    m, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 20).astype('uint8'), connectivity=8)
    for i in range(1, m):
        if st[i, 4] < n:
            a[lab == i, 3] = 0
    return a


def aankleden(rel, im, b, bron, wie, maak):
    """im: het lijf in de kleuren van de wacht; b: de baard. Geeft het beeld met alles wat van hem alleen is."""
    n = os.path.basename(rel)[:-4]; a0 = np.array(Image.open(bron + '/' + rel).convert('RGBA')).astype(float); Z, h, s, v, op = zones(a0[..., :3], a0[..., 3])
    a = np.array(im).astype(float)
    if Z['blauw'].sum() < 1500 or Z['paars'].sum() < 300:              # een losse speer of een stuk
        return im
    fel = Z['paars'] & (v > .62) & (s > .6) & ('executie' not in rel); m, lab, cc, _ = cv2.connectedComponentsWithStats(fel.astype('uint8'))   # resten van de magenta achtergrond
    for i in range(1, m):
        if 12 < cc[i, 4] < 400 and cc[i, 1] > .8 * op.shape[0]:
            a[cv2.dilate((lab == i).astype('uint8'), K(3)) > 0, 3] = 0
    k = kop(Z, b, n in KOP and 'executie' not in rel)
    if not k:
        return im
    st = stand(rel); P = cv2.morphologyEx(Z['paars'].astype('uint8'), cv2.MORPH_OPEN, K(3)) > 0
    m, lab, cc, _ = cv2.connectedComponentsWithStats(P.astype('uint8')); groot = np.isin(lab, [i for i in range(1, m) if cc[i, 4] > 60])
    Z['paars'] &= cv2.dilate(groot.astype('uint8'), K(5)) > 0   # paarse randjes van de sjerp en de speer horen niet bij de mantel
    P &= groot; nek = (k[0] + k[2] * .6, k[1] + k[2] * 1.1)
    if st['hoe'] in ('rechts', 'links'):
        lijn, br = baan(P, 1 if st['hoe'] == 'rechts' else -1, k[0], .95 if rel.endswith(('lijf_029.png', 'lijf_030.png')) and 'executie' not in rel else .8)
    if st['hoe'] not in ('rechts', 'links') or st['lap']:
        m, lab, cc, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(P.astype('uint8'), cv2.MORPH_CLOSE, K(5))); Q = (lab == 1 + cc[1:, 4].argmax()); D = geodeet(Q, nek)
    if wie == 'wacht1':
        for vorm, f in st['scheur']:
            l, w = (lijn, br) if st['hoe'] in ('rechts', 'links') else pad(D, f, nek)
            a = scheur(a, Z['paars'], l, vorm, (1 / 2.47 if vorm == 'v' else 1 / 2.118) * (np.clip(w / 105., .55, 1) if vorm != 'v' else 1), 'binnen' if st['hoe'] == 'binnen' else 'open', .0 if vorm == 'v' else {'a': .30, 'b': .26, 'c': .34}[vorm])
        if st['vlecht']:
            schedel = Z['huid'] & (np.hypot(*(np.mgrid[:op.shape[0], :op.shape[1]][::-1] - np.array(k[:2])[:, None, None])) < k[2] * 2.2)
            schedel = cv2.morphologyEx(schedel.astype('uint8'), cv2.MORPH_CLOSE, K(5)).astype('float32')
            a = vlecht(a, k, *st['vlecht'], schedel)
    else:
        if st['lap']:
            l, w = pad(D, st['lap'][0], nek); a = lapje(a, Z['paars'], l, w, st['lap'][1], k[2])
        if not st.get('ligt'):
            a = kort(a, a0[..., :3], Z, op, v, s, nek, 196, 1, onder=onderlaag(rel, bron, maak)); a = snippers(draadjes(a, a0[..., 3]), 500)
    return Image.fromarray(snippers(a).clip(0, 255).astype('uint8'))
