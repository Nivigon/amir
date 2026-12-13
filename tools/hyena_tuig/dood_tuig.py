#!/usr/bin/env python3
"""Het trektuig op de dood van de hyena (enemies/hyena_tuig/dood/), voor de hyena's van de karavaan.

Zelfde tuig als in loop en dreigen (de uitgeknipte Grok-tekening op loop_00, enemies/hyena_tuig/bron/), maar de
dood is geen lus en de houding verschilt sterk (duik, smak, plat op zijn zij). Daarom geen stroming of ECC zoals in
tuig2.py, maar rompcoordinaten: per beeld de romp (het lijf zonder poten, een opening van het silhouet), zijn lange as
en zijn dikte. Elke band ligt op dezelfde plek langs de as (een fractie van kop tot staart) en onder dezelfde hoek met
de as als op loop_00, en loopt van rugcontour tot buikcontour. Glad over de tijd met een voortschrijdend gemiddelde.
De ring komt op de rug boven de halsband, de manen terug over de banden.

Gebruik: python3 tools/hyena_tuig/dood_tuig.py [--blad bestand]
Daarna tools/gen-klein.py (of de kleine versie zelf) en gen-offline-manifest.py.
"""
import os, sys, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = lambda *p: os.path.join(ROOT, *p)
K = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
N = len([f for f in os.listdir(J('enemies/hyena/dood')) if f.startswith('dood_')])

def romp(alpha, r=34):
    S = (alpha > 128).astype(np.uint8)
    return S, cv2.morphologyEx(S, cv2.MORPH_OPEN, K(r))

def as_van(T):
    ys, xs = np.nonzero(T); P = np.column_stack([xs, ys]).astype(float); c = P.mean(0)
    w, v = np.linalg.eigh(np.cov((P - c).T)); u = v[:, 1]
    if u[0] > 0: u = -u                                 # naar de kop (links)
    s = (P - c) @ u
    return c, u, s.min(), s.max()

def uitgang(T, c, d, maxl=400):
    for s in np.arange(0, maxl, 0.5):
        q = c + s * d; x, y = int(round(q[0])), int(round(q[1]))
        if x < 0 or y < 0 or x >= T.shape[1] or y >= T.shape[0] or not T[y, x]: return q
    return c + maxl * d

def middenlijn(T, c, u, s):
    """het midden van de romp dwars op de as, op afstand s langs de as"""
    n = np.array([-u[1], u[0]]); p = c + s * u
    return (uitgang(T, p, n) + uitgang(T, p, -n)) / 2

# het tuig van loop_00, opgedeeld zoals in tuigkit.py
t = np.array(Image.open(J('enemies/hyena_tuig/bron/tuig_uitgeknipt_loop00.png')).convert('RGBA'))
a = t[..., 3] > 20; yy, xx = np.mgrid[:470, :940]
ringm = ((xx - 410) ** 2 + (yy - 70) ** 2 < 26 ** 2) & (yy < 93)
b1m = a & (xx < 470) & ~ringm; b2m = a & (xx >= 470)
def laag(m): u = t.copy(); u[..., 3] = (u[..., 3] * m).astype(np.uint8); return u
RING, L1, L2 = laag(ringm), laag(b1m), laag(b2m)
def band_as(m):
    ys, xs = np.nonzero(m); P = np.column_stack([xs, ys]).astype(float); c = P.mean(0)
    w, v = np.linalg.eigh(np.cov((P - c).T)); d = v[:, 1]
    return c, (d if d[1] > 0 else -d)
o0 = np.array(Image.open(J('enemies/hyena/loop/loop_00.png')).convert('RGBA'))
S0, T0 = romp(o0[..., 3])
c0, u0, lo0, hi0 = as_van(T0)
BAND = {}
for nm, m in (('b1', b1m), ('b2', b2m)):
    bc, bd = band_as(m)
    A, B = uitgang(T0, bc, -bd), uitgang(T0, bc, bd)
    f = ((bc - c0) @ u0 - lo0) / (hi0 - lo0)            # plek langs de as, 0 staart, 1 kop
    hoek = np.arctan2(bd[1], bd[0]) - np.arctan2(u0[1], u0[0])
    BAND[nm] = dict(A0=A, B0=B, f=f, hoek=hoek)
top0 = BAND['b1']['A0']
strip = np.load(J('enemies/hyena_tuig/bron/strip.npy'))

def band_affien(A0, B0, A, B, over=4):
    u0 = B0 - A0; L0 = np.linalg.norm(u0); u0 = u0 / L0; n0 = np.array([-u0[1], u0[0]])
    u = B - A; L = np.linalg.norm(u); u = u / L; n = np.array([-u[1], u[0]])
    M = np.column_stack([u, n]) @ np.diag([(L + 2 * over) / L0, 1]) @ np.column_stack([u0, n0]).T
    return np.hstack([M, ((A - over * u) - M @ A0)[:, None]]).astype(np.float32)
def verbind(P1, P2, bw=0.7):
    L = int(np.linalg.norm(P2 - P1)) + 4
    tile = np.concatenate([strip, strip[::-1]], 0)
    while tile.shape[0] < L: tile = np.concatenate([tile, tile], 0)
    v = cv2.resize(tile[:L], (int(round(strip.shape[1] * bw)), L), interpolation=cv2.INTER_AREA)
    h = np.rot90(v, 1).copy(); H = h.shape[0]
    ang = np.degrees(np.arctan2(P2[1] - P1[1], P2[0] - P1[0]))
    M = cv2.getRotationMatrix2D((0, H / 2), -ang, 1.0); M[:, 2] += P1 - np.array([0, H / 2])
    return cv2.warpAffine(h, M, (940, 470), flags=cv2.INTER_LINEAR)
def lokaal(P, A, B):
    u = B - A; L = np.linalg.norm(u); u = u / L; n = np.array([-u[1], u[0]]); return np.array([(P - A) @ u / L, (P - A) @ n])
def wereld(q, A, B):
    u = B - A; L = np.linalg.norm(u); u = u / L; n = np.array([-u[1], u[0]]); return A + q[0] * L * u + q[1] * n
q1 = lokaal(np.array([384., 170.]), BAND['b1']['A0'], BAND['b1']['B0'])
q2 = lokaal(np.array([552., 224.]), BAND['b2']['A0'], BAND['b2']['B0'])
def over(dst, src):
    a = src[..., 3:4] / 255.; dst[..., :3] = dst[..., :3] * (1 - a) + src[..., :3] * a; dst[..., 3:4] += (255 - dst[..., 3:4]) * a

# 1. de ankers per beeld
frames, ruw = [], []
for i in range(N):
    o = np.array(Image.open(J(f'enemies/hyena/dood/dood_{i:02d}.png')).convert('RGBA')); frames.append(o)
    S, T = romp(o[..., 3]); c, u, lo, hi = as_van(T)
    rij = []
    for nm in ('b1', 'b2'):
        b = BAND[nm]; s = lo + b['f'] * (hi - lo)
        m = middenlijn(T, c, u, s)
        th = np.arctan2(u[1], u[0]) + b['hoek']; d = np.array([np.cos(th), np.sin(th)])
        rij += [*uitgang(T, m, -d), *uitgang(T, m, d)]
    ruw.append(rij)
ruw = np.array(ruw)
glad = ruw.copy()                                        # voortschrijdend gemiddelde over drie beelden
for i in range(N):
    glad[i] = ruw[max(0, i - 1):i + 2].mean(0)

# 2. per beeld de banden, de verbindende band, de manen en de ring erop
UIT = J('enemies/hyena_tuig/dood'); os.makedirs(UIT, exist_ok=True)
for i in range(N):
    o = frames[i]; S, T = romp(o[..., 3])
    A1, B1, A2, B2 = glad[i, 0:2], glad[i, 2:4], glad[i, 4:6], glad[i, 6:8]
    lag = np.zeros((470, 940, 4), np.float32)
    w1 = cv2.warpAffine(L1, band_affien(BAND['b1']['A0'], BAND['b1']['B0'], A1, B1, 10), (940, 470)).astype(np.float32)
    w2 = cv2.warpAffine(L2, band_affien(BAND['b2']['A0'], BAND['b2']['B0'], A2, B2, 10), (940, 470)).astype(np.float32)
    st = verbind(wereld(q1, A1, B1), wereld(q2, A2, B2)).astype(np.float32)
    for L_ in (st, w1, w2): over(lag, L_)
    yv = np.arange(470)[:, None]
    topT = np.where(T.any(0), T.argmax(0), 470)[None, :]
    lag[..., 3] *= (S > 0) & (yv >= topT) & (cv2.dilate(T, K(2)) > 0)
    manen = o.astype(np.float32).copy(); manen[..., 3] *= ((S > 0) & (yv < topT))
    # de ring: op de rug boven de halsband, gedraaid met de band, niet uitgerekt
    ub0 = BAND['b1']['B0'] - BAND['b1']['A0']; ub = B1 - A1
    th = np.arctan2(ub[1], ub[0]) - np.arctan2(ub0[1], ub0[0])
    R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    Mr = np.hstack([R, (A1 - R @ top0)[:, None]]).astype(np.float32)
    rg = cv2.warpAffine(RING, Mr, (940, 470)).astype(np.float32)
    img = o.astype(np.float32).copy(); over(img, lag); over(img, manen); over(img, rg)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(UIT, f'dood_{i:02d}.png'))
print(N, 'beelden naar', UIT)
if '--blad' in sys.argv:
    bl = Image.new('RGBA', (470 * 4, 235 * ((N + 3) // 4)), (201, 180, 138, 255))
    for i in range(N):
        bl.alpha_composite(Image.open(os.path.join(UIT, f'dood_{i:02d}.png')).resize((470, 235)), ((i % 4) * 470, (i // 4) * 235))
    bl.convert('RGB').save(sys.argv[sys.argv.index('--blad') + 1], quality=85)
