#!/usr/bin/env python3
"""Het trektuig op de dood van de hyena (enemies/hyena_tuig/dood/), voor de hyena's van de karavaan.

Zelfde tuig als in loop en dreigen (de uitgeknipte Grok-tekening op loop_00, enemies/hyena_tuig/bron/). De dood is
geen lus en de houding verschilt sterk (duik met het achterlijf omhoog, smak, plat), dus elke band wordt per beeld
opnieuw gelegd, zoals een tekenaar dat zou doen:

- Plek: waar de band de rug kruist (x van de bovenkant), per sleutelbeeld met de hand gekozen (BAND_X): de halsband
  vlak voor de wond, de buikband vlak achter de nabije voorpoot. Tussen sleutelbeelden lineair.
- Hoek: de band draait mee met het lijf. Op het liggende lijf (het laatste beeld) een vaste hoek (LIG), en per beeld
  draait hij zoveel mee als de rug van de borst draait (de bovenrand van de romp, een rechte lijn van de halsband tot
  net voorbij de buikband).
- Lengte: van de top van het silhouet (de manen; de ring komt daar) door tot waar hij achter de voorpoot of de poot
  verdwijnt, nooit los boven de poot.
- Masker: de manen boven de rug komen over de banden (zoals in tuig2.py), en de poot van de nabije voorpoot (VOORPOOT,
  per sleutelbeeld zijn bovenrand) komt er ook overheen: de buikband loopt door tot hij achter de poot verdwijnt.
- Glad over de tijd: de hoek en de plek met een voortschrijdend gemiddelde over drie beelden.

Gebruik: python3 tools/hyena_tuig/dood_tuig.py [--blad bestand] [--lijnen]   (--lijnen tekent de hulplijnen in het blad)
Daarna gen-offline-manifest.py; nakijken met node tools/hyena_dood_test.js.
"""
import os, sys, numpy as np, cv2
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = lambda *p: os.path.join(ROOT, *p)
K = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
N = len([f for f in os.listdir(J('enemies/hyena/dood')) if f.startswith('dood_')])

# ---- de sleutelbeelden (canvaspixels van enemies/hyena/dood/, 940 x 470) ----
SLEUTEL = [0, 2, 4, 6, 8, 10, 16]
BAND_X = {'b1': [398, 398, 400, 402, 402, 402, 402],       # halsband: vlak voor de wond
          'b2': [575, 572, 578, 585, 592, 595, 598]}       # buikband: vlak achter de nabije voorpoot
VOORPOOT = [                                               # de bovenrand van de poot: alles daaronder ligt voor het tuig
    [(520, 380), (720, 380)],
    [(520, 383), (720, 383)],
    [(520, 385), (720, 385)],
    [(520, 376), (720, 376)],
    [(520, 378), (720, 378)],
    [(520, 385), (720, 385)],
    [(520, 392), (720, 392)],
]

def tussen(lijst, i):
    """lineair tussen de sleutelbeelden"""
    for k in range(len(SLEUTEL) - 1):
        a, b = SLEUTEL[k], SLEUTEL[k + 1]
        if a <= i <= b:
            t = (i - a) / (b - a); return lijst[k], lijst[k + 1], t
    return lijst[-1], lijst[-1], 0.0

def num(lijst, i):
    a, b, t = tussen(lijst, i); return a + (b - a) * t

def polylijn(i):
    a, b, t = tussen(VOORPOOT, i)
    xs = np.arange(940)
    ya = np.interp(xs, [p[0] for p in a], [p[1] for p in a], left=1e9, right=1e9)
    yb = np.interp(xs, [p[0] for p in b], [p[1] for p in b], left=1e9, right=1e9)
    return ya + (yb - ya) * t                              # per kolom: vanaf deze y ligt de voorpoot ervoor

def romp(alpha, r=30):
    S = (alpha > 128).astype(np.uint8)
    return S, cv2.morphologyEx(S, cv2.MORPH_OPEN, K(r))

def rughoek(T, x0, x1):
    """de rug van de borst: een rechte lijn door de bovenrand van de romp van x0 tot x1 (van de halsband tot net
    voorbij de buikband), in graden (plus = stijgt naar rechts). Een lijn voor beide banden: zo draaien ze samen,
    en het achterlijf dat in de duik omhoog gaat trekt de buikband niet scheef."""
    xs = np.arange(max(0, int(x0)), min(940, int(x1)))
    xs = xs[T[:, xs].any(0)]
    ys = T[:, xs].argmax(0)
    m = np.polyfit(xs, ys, 1)[0]
    return -np.degrees(np.arctan(m)), ys

def bovenkant(T, x):
    col = T[:, int(round(x))]
    return float(col.argmax()) if col.any() else None

def langs(M, p, d, stap=0.5, maxl=420):
    """vanaf p langs d tot buiten masker M; het laatste punt binnen"""
    last = p.copy()
    for s in np.arange(0, maxl, stap):
        q = p + s * d; x, y = int(round(q[0])), int(round(q[1]))
        if x < 0 or y < 0 or x >= M.shape[1] or y >= M.shape[0] or not M[y, x]: return last
        last = q
    return last

# ---- het tuig van loop_00 (zoals tuigkit.py) ----
t = np.array(Image.open(J('enemies/hyena_tuig/bron/tuig_uitgeknipt_loop00.png')).convert('RGBA'))
a = t[..., 3] > 20; yy, xx = np.mgrid[:470, :940]
ringm = ((xx - 410) ** 2 + (yy - 70) ** 2 < 26 ** 2) & (yy < 93)
bm = {'b1': a & (xx < 470) & ~ringm, 'b2': a & (xx >= 470)}
def laag(m): u = t.copy(); u[..., 3] = (u[..., 3] * m).astype(np.uint8); return u
RING, LAAG = laag(ringm), {k: laag(m) for k, m in bm.items()}
o0 = np.array(Image.open(J('enemies/hyena/loop/loop_00.png')).convert('RGBA'))
S0, T0 = romp(o0[..., 3])
REF = {}
RUG0 = (395, 575)                                          # op loop_00: van de halsband tot net voorbij de buikband
for nm, m in bm.items():
    ys, xs = np.nonzero(m); P = np.column_stack([xs, ys]).astype(float); c = P.mean(0)
    w, v = np.linalg.eigh(np.cov((P - c).T)); d = v[:, 1]; d = d if d[1] > 0 else -d
    A = langs(S0, c, -d); B = langs(T0, c, d)              # boven: tot de top van de manen; onder: tot de buik
    rug, _ = rughoek(T0, *RUG0)
    bandhoek = np.degrees(np.arctan2(d[0], d[1]))           # 0 = recht omlaag, plus = onderkant naar rechts
    REF[nm] = dict(A=A, B=B, rel=bandhoek - rug)            # draait de rug, dan draait de band evenveel mee
top0 = REF['b1']['A']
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
q1 = lokaal(np.array([384., 170.]), REF['b1']['A'], REF['b1']['B'])
q2 = lokaal(np.array([552., 224.]), REF['b2']['A'], REF['b2']['B'])
q2[0] *= 0.85                                              # iets hoger op de buikband: liggend is alleen het stuk boven de voorpoot te zien
def over(dst, src):
    a = src[..., 3:4] / 255.; dst[..., :3] = dst[..., :3] * (1 - a) + src[..., :3] * a; dst[..., 3:4] += (255 - dst[..., 3:4]) * a

# ---- 1. per beeld de hoek op de rug, glad over de tijd ----
frames = [np.array(Image.open(J(f'enemies/hyena/dood/dood_{i:02d}.png')).convert('RGBA')) for i in range(N)]
ST = [romp(o[..., 3]) for o in frames]
rug = np.array([rughoek(ST[i][1], num(BAND_X['b1'], i) - 5, num(BAND_X['b2'], i) + 25)[0] for i in range(N)])
# De hoek op het liggende lijf (het laatste beeld) is een tekenkeuze, LIG: de halsband met de onderkant iets naar voren
# zoals op loop_00, de buikband bijna recht. Op loop_00 meten werkt niet: daar hangt de nek omlaag en loopt de rug van de
# borst anders. Daarvandaan draait elke band precies zoveel mee als de rug van de borst draait.
LIG = {'b1': -15.0, 'b2': 4.0}
ruw = {nm: LIG[nm] + (rug - rug[-1]) for nm in REF}
hoek = {nm: np.array([v[max(0, i - 1):i + 2].mean() for i in range(N)]) for nm, v in ruw.items()}

# ---- 2. per beeld de banden ----
UIT = J('enemies/hyena_tuig/dood'); os.makedirs(UIT, exist_ok=True)
hulp = []
for i in range(N):
    o = frames[i]; S, T = ST[i]
    ends = {}
    for nm in REF:
        x = num(BAND_X[nm], i); y = bovenkant(T, x)
        th = np.radians(hoek[nm][i]); d = np.array([np.sin(th), np.cos(th)])
        p = np.array([x, y + 12.0])                        # net onder de rug, in de romp
        A, B = langs(S, p, -d), langs(S, p, d)             # boven tot de top van de manen, onder tot de poot (die ligt ervoor)
        pl = polylijn(i)                                   # loopt hij achter de voorpoot, dan eindigt hij daar (plus 6 px eronder,
        for s_ in np.arange(0, np.linalg.norm(B - A), 0.5):  # die het masker afdekt), zodat de verbindende band op het zichtbare
            q = A + s_ * d                                 # stuk aangrijpt
            if q[1] >= pl[int(round(q[0]))]: B = q + 6 * d; break
        ends[nm] = (A, B)
    (A1, B1), (A2, B2) = ends['b1'], ends['b2']
    lag = np.zeros((470, 940, 4), np.float32)
    w1 = cv2.warpAffine(LAAG['b1'], band_affien(REF['b1']['A'], REF['b1']['B'], A1, B1, 8), (940, 470)).astype(np.float32)
    w2 = cv2.warpAffine(LAAG['b2'], band_affien(REF['b2']['A'], REF['b2']['B'], A2, B2, 8), (940, 470)).astype(np.float32)
    st = verbind(wereld(q1, A1, B1), wereld(q2, A2, B2)).astype(np.float32)
    for L_ in (st, w1, w2): over(lag, L_)
    yv = np.arange(470)[:, None]
    topT = np.where(T.any(0), T.argmax(0), 470)[None, :]
    lag[..., 3] *= (S > 0)                                 # alleen op het lijf
    # het masker: de manen boven de rug en de nabije voorpoot liggen voor het tuig
    voor = (S > 0) & ((yv < topT) | (yv >= polylijn(i)[None, :]))
    erover = o.astype(np.float32).copy(); erover[..., 3] *= voor
    # de ring: op de top van de halsband, gedraaid met de band, niet uitgerekt
    ub0 = REF['b1']['B'] - REF['b1']['A']; ub = B1 - A1
    th = np.arctan2(ub[1], ub[0]) - np.arctan2(ub0[1], ub0[0])
    R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    rg = cv2.warpAffine(RING, np.hstack([R, (A1 - R @ top0)[:, None]]).astype(np.float32), (940, 470)).astype(np.float32)
    img = o.astype(np.float32).copy(); over(img, lag); over(img, erover); over(img, rg)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(UIT, f'dood_{i:02d}.png'))
    hulp.append((A1, B1, A2, B2, polylijn(i)))
print(N, 'beelden naar', UIT)
print('hoek halsband:', hoek['b1'].round(0)); print('hoek buikband:', hoek['b2'].round(0))

if '--blad' in sys.argv:
    bl = Image.new('RGBA', (940 * 3, 470 * ((N + 2) // 3)), (201, 180, 138, 255))
    for i in range(N):
        fr = Image.open(os.path.join(UIT, f'dood_{i:02d}.png'))
        if '--lijnen' in sys.argv:
            fr = fr.copy(); d = ImageDraw.Draw(fr); A1, B1, A2, B2, pl = hulp[i]
            d.line([tuple(A1), tuple(B1)], fill=(0, 200, 255, 255)); d.line([tuple(A2), tuple(B2)], fill=(0, 200, 255, 255))
            d.line([(x, pl[x]) for x in range(940) if pl[x] < 470], fill=(255, 0, 0, 255))
        bl.alpha_composite(fr, ((i % 3) * 940, (i // 3) * 470))
    bl.convert('RGB').resize((bl.width // 2, bl.height // 2), Image.LANCZOS).save(sys.argv[sys.argv.index('--blad') + 1], quality=85)
