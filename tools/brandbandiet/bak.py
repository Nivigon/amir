#!/usr/bin/env python3
"""De brandende bandiet (de finisher van Mwenge, BRB in index.html): bakt de goedgekeurde film v3 om naar spelbeelden.

Leest film13.py en de uitgeknipte beelden (amirg.py, ban2.py) uit de werkmap van de film; die staan op
/mnt/project-files/torch-finisher/bouw/ en als kopie van de scripts in film/ hiernaast. Schrijft naar
karakters/amir/vuur/brandbandiet/:

  (daarna stil.py voor de beelden van de stilte, regie.py voor de timing en ogen.py voor het oogwit; verandert de film zelf, zet rij, tijd en boogT dan eerst in regie_film.json)
  regie.json              per 1/60 s waar alles staat (in filmpixels, ten opzichte van de voeten van de bandiet), en per cel zijn plek
  amir.webp               Amir (Baobab Smoke), per beeld een cel
  bandiet.webp            de gewone bandiet, plus _as (chaser), _elite (zwart) en _joyembe
  rand.webp               de binnenrand van dezelfde cellen: daar gloeit hij
  vlam.webp               22 beelden van de fakkelvlam (Grok ac95ed83-2fcc-4245-a25b-26ec7e368b11)
  ribben.webp             het licht van binnen
  zwaard*.webp            zijn zwaard dat op de grond valt

  python3 tools/brandbandiet/bak.py [werkmap]          standaard /tmp/bouw
  python3 tools/brandbandiet/bak.py [werkmap] licht    dezelfde set op 55% in de map licht/, voor light mode (het Chromebook-profiel)

De vellen staan in bladen op volgorde van de film (amir_0.webp, amir_1.webp, ...): zo heeft de videochip per moment een of twee kleine
bladen nodig in plaats van twee vellen van 36 MB. De plek van een cel is [x, y, b, h, dx, dy], zijn blad staat in amirP en bandietP.
"""
import sys, os, json, math
W = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '/tmp/bouw'); HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HIER))
LICHT = 'licht' in sys.argv[2:]; UIT = os.path.join(REPO, 'karakters/amir/vuur/brandbandiet/' + ('licht/' if LICHT else ''))
sys.path[:0] = [W, os.path.join(REPO, 'tools')]
os.chdir(W); sys.argv = sys.argv[:1]
import film13 as F, numpy as np, cv2
from PIL import Image
from functools import lru_cache
from kooiman_kleur import naar_hsv, hertint
from bandiet_as_kleur import recolor as asK
import joyembe_maak as J
R = .6 if LICHT else 1.1       # pixels in het vel per filmpixel (op 1920x1080 is een filmpixel een schermpixel)
FS = 60; ENT, GR = F.ENT, F.GR
r2 = lambda v, n=1: round(float(v), n)


def warp(S, M, vak=None):                # S bgra, M: bron -> film (ten opzichte van ENT, GR); geeft een uitgesneden cel op R en zijn hoek
    T = S.copy(); T[..., :3] *= T[..., 3:] / 255
    M = np.float32(M) * R; k = np.hypot(M[0, 0], M[1, 0])
    if k < .8: T = cv2.resize(T, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); M = M.copy(); M[:, :2] /= k
    h = np.array([[0, 0, 1], [T.shape[1], 0, 1], [0, T.shape[0], 1], [T.shape[1], T.shape[0], 1]], float) @ M.T
    x0, y0 = np.floor(h.min(0)).astype(int) - 2; x1, y1 = np.ceil(h.max(0)).astype(int) + 2
    M = M.copy(); M[0, 2] -= x0; M[1, 2] -= y0
    U = cv2.warpAffine(T, M, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_LINEAR)
    if vak: q = vak; U = U[q[5] - y0:q[5] - y0 + q[3], q[4] - x0:q[4] - x0 + q[2]]; U[..., :3] *= 255 / np.maximum(U[..., 3:], 1); return np.clip(U, 0, 255).astype(np.uint8)
    a = U[..., 3]; ys = np.where((a > 6).any(1))[0]; xs = np.where((a > 6).any(0))[0]
    if len(ys) == 0: return None
    U = U[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]; U[..., :3] *= 255 / np.maximum(U[..., 3:], 1)
    return np.clip(U, 0, 255).astype(np.uint8), int(x0 + xs[0]), int(y0 + ys[0])


def pak(cellen, volg=None, breed=1200 if LICHT else 2000, hoog=500 if LICHT else 1000):   # bladen op volgorde van de film; geeft de bladen, per cel [x, y, b, h, dx, dy] en zijn blad
    x = y = rij = blad = 0; plek = {}; maat = {}
    for i in volg or range(len(cellen)):
        h, b = cellen[i][0].shape[:2]
        if x + b > breed: x = 0; y += rij + 2; rij = 0
        if y + h > hoog: blad += 1; x = y = rij = 0
        plek[i] = (x, y, blad); x += b + 2; rij = max(rij, h); maat[blad] = max(maat.get(blad, 0), y + h)
    V = [np.zeros((maat[k] + maat[k] % 2, breed, 4), np.uint8) for k in range(blad + 1)]
    for i, (px, py, k) in plek.items(): c = cellen[i][0]; V[k][py:py + c.shape[0], px:px + c.shape[1]] = c
    return V, [[*plek[i][:2], c[0].shape[1], c[0].shape[0], c[1], c[2]] for i, c in enumerate(cellen)], [plek[i][2] for i in range(len(cellen))]


def bewaar(V, naam, q=88): Image.fromarray(cv2.cvtColor(V, cv2.COLOR_BGRA2RGBA)).save(UIT + naam, quality=q, method=6, alpha_quality=95); print(naam, V.shape, os.path.getsize(UIT + naam) // 1024, 'kB')


def bladen(V, naam, q=88):
    for k, v in enumerate(V): bewaar(v, f'{naam}_{k}.webp', q)


KOPX = np.array([8., -4.])     # van zijn oog naar het midden van zijn hoofd, als hij achterover leunt
KV = F.KB / F.KD               # de Grok-clip op de maat van de bestaande bandiet: dan werken zijn kleurscripts er ook op


@lru_cache(None)
def bron(soort, f, var=''):    # het beeld in de kleuren van een variant (chaser, zwarte bandiet, Joyembe), op de maat van enemies/bandiet
    if soort != 'd':
        S = F.lees(f'bk/{"u" if soort == "u" else ""}{f:03d}.png').copy(); S[..., :3] *= S[..., 3:] / 255; S = cv2.resize(S, None, fx=KV, fy=KV, interpolation=cv2.INTER_AREA); S[..., :3] *= 255 / np.maximum(S[..., 3:], 1); S = np.clip(S, 0, 255)
        if not var: return S
        im = Image.fromarray(cv2.cvtColor(S.astype(np.uint8), cv2.COLOR_BGRA2RGBA))
        im = joyembe(im, 40 if f >= 200 else f, f >= 270) if var == 'joyembe' and soort == 'c' else im if var == 'joyembe' else asK(im) if var == 'as' else elite(im, True)
        return cv2.cvtColor(np.array(im), cv2.COLOR_RGBA2BGRA).astype(np.float32)
    S = F.lees(f'bk/d{f:02d}.png')
    if not var: return S
    V = cv2.imread(f'{REPO}/enemies/bandiet_{var}/dood/dood_{f:02d}.png', -1).astype(np.float32); V[..., 3] = np.minimum(V[..., 3], S[..., 3])
    O = cv2.imread(f'{REPO}/enemies/bandiet/dood/dood_{f:02d}.png', -1).astype(np.float32); nieuw = cv2.dilate((np.abs(O[..., :3] - S[..., :3]).max(2) > 12).astype(np.uint8), np.ones((3, 3))) > 0   # hier is zijn zwaard weggeschilderd: dat stuk uit onze eigen versie
    im = Image.fromarray(cv2.cvtColor(S.astype(np.uint8), cv2.COLOR_BGRA2RGBA)); im = asK(im) if var == 'as' else elite(im) if var == 'elite' else im; V[nieuw] = cv2.cvtColor(np.array(im), cv2.COLOR_RGBA2BGRA)[nieuw]; return V


def elite(im, clip=False):                 # tools/bandiet_elite_kleur.js, in Python
    a = np.array(im).astype(float); p = a[..., :3]; r, g, b = p[..., 0], p[..., 1], p[..., 2]; h, s, v = naar_hsv(p)
    L = ((.299 * r + .587 * g + .114 * b) / 255) ** .82; huid = (h >= 7) & (h <= 38) & (r - g >= 14) & (s >= .22) & (s <= .74)
    if clip: huid = cv2.morphologyEx((huid & (g < r * .64)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3))) > 0   # in de Grok-clip is zijn broek warmer: alleen echt rood is huid
    met = ~huid & (v > .5) & (s < .38)
    def lad(L, T): return np.stack([np.interp(L, [q[0] for q in T], [q[1][k] for q in T]) for k in range(3)], -1)
    D = lad(L, [(0, (10, 10, 12)), (.42, (30, 28, 26)), (.7, (64, 58, 44)), (1, (116, 102, 66))]); G = lad(L, [(0, (86, 60, 18)), (.5, (172, 130, 42)), (.8, (218, 176, 72)), (1, (248, 224, 150))])
    uit = np.where(((v < .12) | huid)[..., None], p, np.where(met[..., None], G, D)); return Image.fromarray(np.dstack([uit, a[..., 3]]).clip(0, 255).astype(np.uint8))


def joyembe(im, f, op=False):               # de kaki hoofddoek en de ketting, zoals tools/joyembe_maak.py bij zijn stand in idle_in
    a = np.array(im).astype(float); h, sa, v = naar_hsv(a[..., :3]); bl = (a[..., 3] > 40) & (h > 195) & (h < 290) & (sa > .12); C = J.kop(bl) if f < 58 else F.OOG[max(f, 62)] * KV + KOPX
    yy, xx = np.mgrid[:bl.shape[0], :bl.shape[1]]
    P = np.array([(-13, 68), (37, 43), (34, -4)], float) + C; P[:2] += [-float(np.interp(f, [58, 64, 85], [0, 12, 26])), 0]; M = (P[0] + P[1]) / 2; t = np.linspace(0, 6.28, 40); bol = lambda r: [C + r * np.array([math.cos(q), math.sin(q)]) for q in t]
    def vlak(pt): z = np.zeros(bl.shape, 'uint8'); cv2.fillConvexPoly(z, cv2.convexHull(np.array(pt).astype('int32')), 1); return z
    ax = (M - C) / np.hypot(*(M - C)); m = bl & (vlak(bol(40) + [P[0], P[1], M + ax * 12, P[2] + (26, -12), P[2] + (24, 26)]) > 0)
    m |= bl & (yy < C[1] + 5 - .55 * np.maximum(0, xx - C[0] - 20)) & (np.abs(xx - C[0]) < 80)     # zijn hoofd en de knoop
    if op: m |= bl & (yy < C[1] + 62) & (xx < C[0] - 4) & (xx > C[0] - 90)     # tilt hij zijn hoofd op, dan steekt de punt van zijn masker verder naar voren
    m = (cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5))) > 0) & bl; a[..., :3] = hertint(a[..., :3], m, **J.KAKI); b = Image.fromarray(a.clip(0, 255).astype('uint8'))
    return J.ketting(b, 'brand', 0, P, J.sjerp_hoek(np.array(b).astype(int), M) or 1.45, np.zeros(2), m)


def bandiet_cel(soort, f, var=''):     # (beeld, M): gespiegeld, dus in filmruimte kijkt hij naar rechts
    if soort != 'd': return bron(soort, f, var), [[-F.KD, 0, 606 * F.KB], [0, F.KD, -F._g[f] * F.KB]]
    return bron('d', f, var), [[-F.KD, 0, -23 + 219 * F.KD], [0, F.KD, -408 * F.KD]]


def zaden(sleutels):           # waar de 64 vlammen op dit beeld staan (brand() in de film), voeten van de vlam ten opzichte van zijn plek
    m = 0; Q = F.Q
    for s, f in sleutels:
        S, M = bandiet_cel(s, f); M = np.float32(M); M[0, 2] += ENT; M[1, 2] += GR; C = np.zeros((F.RH * Q, F.RW * Q, 3), np.float32); m = np.maximum(m, F.leg(C, S, M))
    yy = np.where((m > .4).any(1))[0]; y0, y1 = yy.min(), yy.max(); xx = np.where((m > .4).any(0))[0]; lig = (xx.max() - xx.min()) > 1.35 * (y1 - y0); uit = []
    for (u, v, *_r) in F.BR:
        if lig:
            x = int(xx.max() - (xx.max() - xx.min()) * (.03 + .94 * u)); kol = np.where(m[:, min(max(x, 0), m.shape[1] - 1)] > .4)[0]
            if len(kol) < 3: uit += [None]; continue
            y = kol[0] + (kol[-1] - kol[0]) * (.15 + .6 * v)
        else:
            y = int(y1 - (y1 - y0) * (.04 + .93 * u)); rij = np.where(m[max(0, y - 3):y + 4].max(0) > .4)[0]
            if len(rij) < 4: uit += [None]; continue
            lo, hi = np.percentile(rij, [6, 94]); x = lo + (hi - lo) * v
        uit += [[round(x / Q + F.RX - ENT), round(y / Q + F.RY + 6 - GR)]]
    return int(lig), uit


def main():
    os.makedirs(UIT, exist_ok=True)
    n0 = math.ceil(F.TR * FS + 1e-6); N = int(F.EIND * FS); T = [i / FS for i in range(n0, N + 1)]
    ak, bk, rijen = {}, {}, []
    for t in T:
        _, m, f, x0 = F.amir(t); K = F.kooi(t); a = ak.setdefault((m, f), len(ak)); b = bk.setdefault((K[0], K[1]), len(bk)); inb = t < F.TU + .035
        fx, fy, h = x0 + F.GP[m][0][f] * F.SG, GR - (F.GG[m][f] - F.GP[m][1][f]) * F.SG, F.GP[m][2][f]; w = F.scherm_wond(t)
        if inb: h = -90 - max(-30, min(44, math.degrees(math.atan2(w[1] + 1 - fy, max(40, fx - w[0] + 50)))))
        g = 8 if inb or h < -60 or h > 240 else 6; fx -= math.sin(math.radians(h)) * g; fy += math.cos(math.radians(h)) * g
        o1, o2, _ = F.oogpt(t); as_ = [0, 0]
        if K[0] == 'c': q = K[1]; as_ = F.cpt(F.OOG[q][0] - 22 if q > 62 else 690, 175, q, K[2])
        P = lambda p: [r2(p[0] - ENT), r2(p[1] - GR)] if p else [0, 0]
        rijen.append([a, r2(x0 - ENT), b, r2(K[2]), r2(fx - ENT), r2(fy - GR), r2(h % 360), *P(w), *P(as_ if K[0] == 'c' else None), *P(o1), *P(o2)])
    # de cellen van Amir: de kalebas gaat apart, op zijn plek per beeld
    cel = [warp(F.lees(f'a{m}/{f:03d}.png'), [[F.SG, 0, 0], [0, F.SG, -F.GG[m][f] * F.SG]]) for m, f in ak]; V, A, AP = pak(cel); bladen(V, 'amir')
    for q, (m, f) in zip(A, ak): q += [r2((F.GJ[m][0][f] + 22) * F.SG), r2((-F.GG[m][f] + F.GJ[m][1][f] + 22) * F.SG)]
    # de bandiet: de gewone laag, en de achterkant van het gat als eigen cellen erachter
    sl = list(bk); onder = [('u', f) if s == 'c' else None for s, f in sl]; cel = []; plekU = []
    for s in sl: cel.append(warp(*bandiet_cel(*s)))
    for s in onder:
        c = warp(*bandiet_cel(*s)) if s else None; plekU.append(-1 if c is None else len(cel))
        if c is not None: cel.append(c)
    V, B, BP = pak(cel, [k for i, p in enumerate(plekU) for k in (i, p) if k >= 0]); bladen(V, 'bandiet')
    for var in ('as', 'elite', 'joyembe'):         # dezelfde cellen, dus een lijst plekken voor alle vier
        X = [np.zeros_like(v) for v in V]
        for q, k, s in zip(B, BP, sl + [o for o, p in zip(onder, plekU) if p >= 0]):
            S, M = bandiet_cel(*s, var); c = warp(S, M, q); X[k][q[1]:q[1] + q[3], q[0]:q[0] + q[2]] = c
        bladen(X, f'bandiet_{var}')
    Z = [zaden([s] + ([o] if o else [])) for s, o in zip(sl, onder)]
    # de gloeiende binnenrand, op halve maat
    rd = [np.zeros_like(v) for v in V]
    for q, k in zip(B[:len(sl)], BP):
        m = V[k][q[1]:q[1] + q[3], q[0]:q[0] + q[2], 3] / 255.; p = np.pad(m, 8); ra = np.clip(p - np.clip(cv2.GaussianBlur(p, (0, 0), 1.6) * 2 - 1, 0, 1), 0, 1) * p; ra = ra[8:-8, 8:-8]
        rd[k][q[1]:q[1] + q[3], q[0]:q[0] + q[2]] = np.dstack([np.full(m.shape, 20), np.full(m.shape, 105), np.full(m.shape, 235), ra * 255]).astype(np.uint8)
    bladen([cv2.resize(v, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) for v in rd], 'rand', 70)
    # de vlam: 22 beelden, voet op (vx, vy) in de cel; hoogte h in de film is h/700 maal het bronbeeld
    VH = 115 if LICHT else 230; sv = VH / 700; vs = [cv2.resize(S, None, fx=sv, fy=sv, interpolation=cv2.INTER_AREA) for S in F.VL]; al = np.max([v[..., 3] for v in vs], 0) > 8; ys, xs = np.where(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    b, h = int(x1 - x0), int(y1 - y0); V = np.zeros((h * 3, b * 8, 4), np.uint8)
    for i, v in enumerate(vs): V[i // 8 * h:(i // 8 + 1) * h, i % 8 * b:(i % 8 + 1) * b] = np.clip(v[y0:y1, x0:x1], 0, 255)
    bewaar(V, 'vlam.webp'); vl = dict(n=22, kol=8, b=b, h=h, x=r2(465 * sv - x0), y=r2(770 * sv - y0), hoog=VH, zacht=[r2(570 * sv - y0), r2(800 * sv - y0)])
    # het licht van binnen: u langs zijn romp (van de wond omhoog), v dwars
    H_, B_ = 240, 120; u = 1.45 - np.arange(H_)[:, None] / H_ * 2.1; v = (np.arange(B_)[None] - B_ / 2) / (B_ / 2) * 1.6
    g = np.exp(-(np.maximum(0, u - 1.25) / .10) ** 2 - (np.maximum(0, -u) / .30) ** 2 - (v / 1.05) ** 4); rb = .5 + .5 * np.cos(2 * np.pi * (u + .16 * v * v) / .17)
    rib = 1 - .62 * np.clip(rb * 2 - .75, 0, 1) * np.exp(-((u - .62) / .34) ** 4) * (np.abs(v) < 1.15); rib = rib * (1 - .5 * np.exp(-(v / .10) ** 2) * np.exp(-((u - .6) / .36) ** 4)); ht = np.exp(-((u - .45) / .5) ** 2 - (v / .6) ** 2)
    kl = np.array([22, 92, 255.]) * (1 - ht[..., None]) + np.array([95, 205, 255.]) * ht[..., None]; bewaar(np.dstack([kl, np.clip(g * rib, 0, 1) * 255]).astype(np.uint8), 'ribben.webp')
    zw = cv2.imread('bk/zwaard.png', -1); bewaar(zw, 'zwaard.webp'); bewaar(cv2.cvtColor(np.array(elite(Image.fromarray(cv2.cvtColor(zw, cv2.COLOR_BGRA2RGBA)))), cv2.COLOR_RGBA2BGRA), 'zwaard_elite.webp')
    # de veeg achter de fakkel aan bij de ruk
    bt = [F.TU + .045 + i * .005 for i in range(64)]; boog = [[r2(p[0] - ENT), r2(p[1] - GR)] for p in map(F.boog, bt)]
    neus = []
    for n in range(16):
        t0 = F.TB + .44 + n * .022; m, f, x = F.gbeeld(min(t0, F.TX)); nx = x + float(np.interp(f, [25, 27], [638, 652])) * F.SG; ny = GR - (F.GG[m][f] - float(np.interp(f, [25, 27], [118, 110]))) * F.SG
        neus.append([r2(nx - ENT), r2(ny - GR), r2(np.random.default_rng(900 + n).uniform(0, 5))])
    j = dict(fps=FS, R=R, t0=r2(T[0], 4), tijd={k: r2(getattr(F, k), 4) for k in 'TR HS TW TA TD TB TX TR2 TU TS TV EIND'.split()}, vgl=r2(F.U, 4), rij=rijen, amir=A, amirP=AP, bandiet=B, bandietP=BP, bladen=[max(AP) + 1, max(BP) + 1], nb=len(sl), soort=[s for s, _ in sl], beeld=[f for _, f in sl], onder=plekU,
             lig=[z[0] for z in Z], zaad=[z[1] for z in Z], brand=[[round(q, 3) if not isinstance(q, bool) else int(q) for q in b] for b in F.BR], vlam=vl, boog=boog, boogT=[r2(bt[0], 4), .005], neus=neus)
    json.dump(j, open(UIT + 'regie.json', 'w'), separators=(',', ':')); print('regie', os.path.getsize(UIT + 'regie.json') // 1024, 'kB', len(ak), 'beelden Amir', len(sl), 'bandiet', len(rijen), 'rijen')


if __name__ == '__main__': main()
