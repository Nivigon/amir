# De takel met de rol stof bij het zijluik (MFE_TK in index.html, notities/mfezi-elite.md): bakt haar beelden (takel.webp) en het decor (takelding.webp) en zet ze in mfezi.json.
# Rekent op zij.py (snake-oil/elite/takel in de projectbestanden) en de gekleurde beelden van de paalclip (zij.py goud). Het goud zit er al in: wisselt Tom van goud, dan eerst zij.py goud.
#   python3 tools/mfezi_takel.py <map met zij.py> beelden <deel> <delen>   dan: python3 tools/mfezi_takel.py <map met zij.py> pak
import sys, os, json, math, glob, numpy as np, cv2
from PIL import Image
sys.path.insert(0, sys.argv[1]); import zij as Z
UIT = '/tmp/w/tkb/'; os.makedirs(UIT, exist_ok=True); DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'enemies/mfezi_elite/')
K = .852 / .802; FPS = 18; E = Z.E; X0 = Z.X0                       # een clippunt in punten van haar tekening
RUST, KRUL = 7, 25                                                   # haar kop gluurt langs het luik, dan drie keer rond de rol
C = []; c = 0.
while c < 385: C.append(c); c += 3.6 if c < 44 else 2.5 if c < 84 else 4.1 if c < 165 else 2.8 if c < 206 else 1.2 if c < 213 else 2.9 if c < 262 else 5.2
N = RUST + KRUL + len(C); nr = lambda c: RUST + KRUL + int(np.searchsorted(C, c))
SLIP, VAL = nr(18), nr(34); G = 7200.; TV = math.sqrt(2 * (Z.HOOG - 26) / G); LAND = VAL + int(math.ceil(TV * FPS)); SIS = nr(186); LOS = nr(262)
def hoog(n):
    if n < SLIP: return Z.HOOG + (2.2 * math.sin(n * 1.9) if n > RUST else 0)
    t = (n - SLIP) / FPS * 24
    if n < VAL: return Z.HOOG - 26 * (1 - math.exp(-t / 1.2) * math.cos(t * 1.6))
    s = (n - VAL) / FPS
    return Z.HOOG - 26 - .5 * G * s * s if n < LAND else 30 * math.exp(-(n - LAND) / FPS * 6) * abs(math.sin((n - LAND) / FPS * 13))
def zwaai(n):
    g = lambda n0, a, f, d: 0 if n < n0 else a * math.sin((n - n0) / FPS * f) * math.exp(-(n - n0) / FPS * d)
    return (g(1, 2.6, 6, .8) * (n < VAL) + g(SLIP, 2.2, 9, 1.5) * (1 - E((n - VAL) / 7)) + g(LAND, 2.4, 6, 1.6)) * (1 - E((n - LOS + 12) / 12))
def beeld(n):
    if n < RUST: return None if n < 2 else maak(.062 * E((n - 1) / 4) + .004, None)
    if n < RUST + KRUL: return maak(.066 + .934 * ((n - RUST) / KRUL) ** 1.2, None)
    return maak(1, C[n - RUST - KRUL])
def maak(t, c):
    if c is None: a, v = Z.voorspel(t)
    else:
        a, v = (q.copy() for q in Z.clip(round(c)))
        for q in (a, v):
            if 12 < c < 52: q[:403, :82] = 0
            m = (np.arange(1216)[None] > 84) & (np.arange(1216)[None] < 165) & (Z.Y_() > 300) & (q[..., :3].max(-1) < 70) & (c > 213); s = cv2.morphologyEx((q[..., 3] > 20).astype(np.uint8), cv2.MORPH_OPEN, np.ones((1, 5), np.uint8)); q[m & (s == 0)] = 0
    rol = np.zeros(v.shape[:2], np.float32); rol[:, :300] = ROL[..., 3] / 255
    a = a * (1 - rol)[..., None]                                     # wat achter de rol zit
    s = cv2.GaussianBlur(cv2.warpAffine(v[..., 3], np.float32([[1, 0, 1], [0, 1, 6]]), (1216, 665)), (0, 0), 4) / 255 * .5 * rol   # haar schaduw op de rol
    return Z.over(v, Z.over(np.dstack([np.zeros(v.shape[:2] + (3,), np.float32), s * 255]).astype(np.float32), a))
def png(q, f): Image.fromarray(np.dstack([q[..., :3] * 255 / np.maximum(q[..., 3:], 1), q[..., 3]]).clip(0, 255).astype('uint8')).save(f)
ROL = Z.rol(); wat = sys.argv[2]
if wat == 'beelden':
    for n in range(int(sys.argv[3]), N, int(sys.argv[4])):
        q = beeld(n)
        if q is not None: png(q, f'{UIT}{n:03d}.png')
else:
    f = .8 * K; kad = []; pl = []; B = {}
    for n in range(N):
        p = f'{UIT}{n:03d}.png'; im = Image.open(p) if n >= 2 else None; bb = im and im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        if not bb: kad.append([0, 0, 1, 1]); pl.append(None); continue
        x0, y0, x1, y1 = bb; w, h = max(1, round((x1 - x0) * f)), max(1, round((y1 - y0) * f)); B[n] = im.crop(bb).convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
        kad.append([0, 0, w, h]); pl.append([round((x0 - X0) * K, 1), round((y0 - Z.GY) * K, 1)])   # vanaf de as van de rol, en de straat
    cw, ch = max(b.width for b in B.values()), max(b.height for b in B.values()); kol = 4000 // cw; V = Image.new('RGBA', (kol * cw, math.ceil(N / kol) * ch))
    for n, b in B.items(): V.paste(b, (n % kol * cw, n // kol * ch))
    V.save(DIR + 'takel.webp', quality=92, method=5)
    # het decor: de balk met de katrol, de rol met zijn touwtjes, en een stuk touw
    r = np.zeros((665, 300, 4), np.float32)
    for x in (-34, 34): r = Z.touw((X0, 300), (X0 + x, 334), 5, r)
    r = Z.over(ROL, r); d = [Z.balk(), r, Z.touw((20, 0), (20, 640), 7, np.zeros((640, 40, 4), np.float32))]; S = []; o = [(Z.BALK[0], Z.BALK[1]), (X0, Z.GY), (20, 0)]; x = 0; L = []
    for q, (ox, oy) in zip(d, o):
        im = Image.fromarray(np.dstack([q[..., :3] * 255 / np.maximum(q[..., 3:], 1), q[..., 3]]).clip(0, 255).astype('uint8')); bb = im.getchannel('A').getbbox(); w, h = round((bb[2] - bb[0]) * f), round((bb[3] - bb[1]) * f)
        L.append((im.crop(bb).convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'), x)); S.append([x, 0, w, h, round((bb[0] - ox) * K, 1), round((bb[1] - oy) * K, 1)]); x += w + 4
    D = Image.new('RGBA', (x, max(q[0].height for q in L)))
    for im, x in L: D.paste(im, (x, 0))
    D.save(DIR + 'takelding.webp', quality=92, method=6)
    j = json.load(open(DIR + 'mfezi.json')); j['anims']['takel'] = dict(n=N, fps=FPS, x=0, y=0, w=round(cw / .8), h=round(ch / .8), kol=kol, cw=cw, ch=ch, los=True, slip=SLIP, val=VAL, land=LAND, sis=SIS, af=LOS,
        kad=kad, pl=pl, hg=[round(hoog(n) * K, 1) for n in range(N)], ph=[round(zwaai(n), 2) for n in range(N)])
    decor = dict(stuk=S, muur=round((X0 - Z.MUUR) * K, 1), katrol=round((Z.GY - (Z.BALK[1] - Z.OY)) * K, 1), hang=round(Z.HOOG * K, 1), knoop=round((Z.GY - 300) * K, 1))
    print('MFE_OP in index.html:', decor); json.dump(j, open(DIR + 'mfezi.json', 'w'), separators=(',', ':')); print(N, cw, ch, V.size, 'slip', SLIP, 'val', VAL, 'land', LAND, 'sis', SIS, 'af', LOS, round(N / FPS, 2), 's')
