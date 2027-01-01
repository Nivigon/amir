#!/usr/bin/env python3
"""Pakt de losse beelden van de Mfezi als elite in per animatie een vel (webp) plus enemies/mfezi_elite/mfezi.json.

    python3 tools/mfezi_elite_bak.py <map met spel37-beelden> <map met kruikbeelden (g27)>
    python3 tools/mfezi_elite_bak.py --kaders
    python3 tools/mfezi_elite_bak.py --een raak <map met N.png en p0.json>      (alleen deze animatie, de rest blijft)
        p0.json: n, fps, en als het doek hoger is de grondlijn (gy); met k (de clipbeelden van de staartzwiep) komt ook per beeld haar voorste punt mee (punt)

De beelden zelf komen uit /mnt/project-files/snake-oil/elite/spel37.py (alles op straat) en ronde 27 (de kruik).
Maten in het json zijn beeldpunten ten opzichte van haar ankerpunt (ANK) op de grond, kijkend naar rechts.
"""
import sys, os, json, glob
import numpy as np, cv2
UIT = os.path.join(os.path.dirname(__file__), '..', 'enemies', 'mfezi_elite'); os.makedirs(UIT, exist_ok=True)


def kaders():
    """per beeld het kader binnen zijn cel (kad: x, y, b, h), want het spel pakt elk beeld los en bijgesneden uit"""
    d = json.load(open(f'{UIT}/mfezi.json'))
    for n, a in d['anims'].items():
        A = cv2.imread(f'{UIT}/{n}.webp', -1)[..., 3]; a['kad'] = []
        for i in range(a['n']):
            c = A[i // a['kol'] * a['ch']:(i // a['kol'] + 1) * a['ch'], i % a['kol'] * a['cw']:(i % a['kol'] + 1) * a['cw']] > 0
            ys, xs = np.flatnonzero(c.any(1)), np.flatnonzero(c.any(0))
            a['kad'].append([int(xs[0]), int(ys[0]), int(xs[-1] - xs[0]) + 1, int(ys[-1] - ys[0]) + 1] if len(ys) else [0, 0, 1, 1])
    json.dump(d, open(f'{UIT}/mfezi.json', 'w'), separators=(',', ':'))


if sys.argv[1:] == ['--kaders']: kaders(); sys.exit()                # alleen de kaders opnieuw meten
EEN = sys.argv[2:4] if sys.argv[1] == '--een' else None
if not EEN: B, K = sys.argv[1], sys.argv[2]
GX, GY, OX = 90, 264, 440
KL = 0.8                                                          # zo groot worden de vellen bewaard; de maten in het json blijven in beeldpunten van het origineel
PAS = 1.0653, 401.98, 302.33 + 1.0653 * GY - .0158 * OX           # van straat naar kruikbeeld: schaal, x, en de grondlijn


def lees(p):
    return cv2.imread(p, -1)


def premul_klein(V, kol, rij, w, h):
    # per cel verkleinen, met voorvermenigvuldigde alfa zodat de randen schoon blijven
    cw, ch = round(w * KL), round(h * KL); U = np.zeros((rij * ch, kol * cw, 4), np.uint8)
    for r in range(rij):
        for k in range(kol):
            c = V[r * h:(r + 1) * h, k * w:(k + 1) * w].astype(np.float32); a = c[..., 3:] / 255; c[..., :3] *= a
            c = cv2.resize(c, (cw, ch), interpolation=cv2.INTER_AREA); c[..., :3] /= np.maximum(c[..., 3:] / 255, 1e-3)
            U[r * ch:(r + 1) * ch, k * cw:(k + 1) * cw] = c.clip(0, 255)
    return U


def vak(a):
    """top en voorkant van kop en hals (dekkend, boven het liggende lijf), en de bek"""
    v = a[..., 3] > 200; y = np.flatnonzero(v.any(1))
    if not len(y) or GY - y[0] < 45: return None
    hoog = v[:GY - 45].copy(); hoog[:, :OX - 70] = False                 # de opgeheven staart telt niet mee
    if not hoog.any(): return None
    y = np.flatnonzero(hoog.any(1)); x = np.flatnonzero(hoog.any(0))
    r = int(x[-1]); ry = int(np.median(np.flatnonzero(hoog[:, r - 3:r + 1].any(1))))
    return [int(x[0]) - OX, r - OX, GY - int(y[0]), r - 10 - OX, GY - ry - 4]


def vel(naam, beelden, fps, extra=None, kw=82):
    """beelden: (plaatje, x0, y0) met x0,y0 de plek van de linkerbovenhoek ten opzichte van het anker"""
    bb = []
    for a, x0, y0 in beelden:
        ys, xs = np.nonzero(a[..., 3] > 6)
        if len(ys): bb.append((xs.min() + x0, ys.min() + y0, xs.max() + 1 + x0, ys.max() + 1 + y0))
    l, t, r, o = (int(np.floor(min(b[0] for b in bb))) - 2, int(np.floor(min(b[1] for b in bb))) - 2, int(np.ceil(max(b[2] for b in bb))) + 2, int(np.ceil(max(b[3] for b in bb))) + 2)
    w, h = r - l, o - t; kol = min(len(beelden), max(1, 4000 // w)); rij = -(-len(beelden) // kol)
    V = np.zeros((rij * h, kol * w, 4), np.uint8)
    for i, (a, x0, y0) in enumerate(beelden):
        M = np.float32([[1, 0, x0 - l], [0, 1, y0 - t]]); V[i // kol * h:(i // kol + 1) * h, i % kol * w:(i % kol + 1) * w] = cv2.warpAffine(a, M, (w, h))
    V = premul_klein(V, kol, rij, w, h)
    cv2.imwrite(f'{UIT}/{naam}.webp', V, [cv2.IMWRITE_WEBP_QUALITY, kw])
    return dict(n=len(beelden), fps=round(fps, 2), x=l, y=t, w=w, h=h, kol=kol, cw=V.shape[1] // kol, ch=V.shape[0] // rij, **(extra or {}))


if EEN:                                                          # een animatie toevoegen of vervangen
    n, m = EEN; d = json.load(open(f'{m}/p0.json')); ims = [lees(f'{m}/{i}.png') for i in range(d['n'])]; J = json.load(open(f'{UIT}/mfezi.json'))
    GY = d.get('gy', GY); ex = {}
    if 'k' in d:                                                 # de staartzwiep: haar kop en lijf draaien naar achteren, haar staart komt naar voren
        def rond(a, k):
            v = a[..., 3] > 200; h = v[:GY - 70].copy(); h[:, :OX - (330 if k > 52 else 205)] = False
            if k > 52: h[:, OX + 70:] = False
            x, y = np.flatnonzero(h.any(0)), np.flatnonzero(h.any(1)); r = 60 if k > 52 else int(x[-1]) - OX   # het lijf voor haar telt mee als raakvlak
            return [int(x[0]) - OX, r, GY - int(y[0]), int(x[-1]) - 10 - OX, GY - int(y[0]) - 45]
        ex = dict(vak=[rond(a, k) for a, k in zip(ims, d['k'])], k=d['k'], punt=[int(np.flatnonzero((a[..., 3] > 128).any(0))[-1]) - OX for a in ims])
    if n in ('op', 'duik'):                                      # deze schuiven mee met het gat in de grond
        R = {int(k): v for k, v in d['R'].items()}
        if n == 'duik':
            while (ims[-1][..., 3] > 200).sum() < 150: ims.pop()
            ex = dict(vak=[vak(a) for a in ims], gat=round(GX + R[0]['hB'] - OX))
        else: xl = R[len(ims) - 1]['x']; ex = dict(vak=[vak(a) for a in ims], dx=[round(R[i]['x'] - xl) for i in range(len(ims))], gat=round(GX + R[0]['hA'] - xl - OX))
    J['anims'][n] = vel(n, [(a, -OX, -GY) for a in ims], d['fps'], ex or dict(vak=d.get('vak') or [vak(a) for a in ims], **d.get('extra', {})))
    json.dump(J, open(f'{UIT}/mfezi.json', 'w'), separators=(',', ':')); kaders(); sys.exit()

A = {}
for n in ('kruip', 'sta', 'stop', 'weg', 'laag', 'hoog', 'raak', 'sis', 'op', 'duik'):
    P = {}; 
    for p in glob.glob(f'{B}/{n}/p*.json'): d = json.load(open(p)); P.update({int(k): v for k, v in d['R'].items()})
    ims = [lees(f'{B}/{n}/{i}.png') for i in range(d['n'])]
    if n == 'duik':
        while (ims[-1][..., 3] > 200).sum() < 150: ims.pop()
    ex = {}
    if n in ('laag', 'hoog', 'raak', 'sis', 'stop', 'weg', 'sta', 'kruip', 'op', 'duik'): ex['vak'] = [vak(a) for a in ims]
    if n == 'op': xl = P[len(ims) - 1]['x']; ex['dx'] = [round(P[i]['x'] - xl) for i in range(len(ims))]; ex['gat'] = round(GX + P[0]['hA'] - xl - OX)
    if n == 'duik': ex['gat'] = round(GX + P[0]['hB'] - OX)
    A[n] = vel(n, [(a, -OX, -GY) for a in ims], d['fps'], ex)

# de kruik: opkomst, draai, dreigen, eruit. Tijden in het oude nummer, sneller afgespeeld dan de film
z = 1 / PAS[0]; klein = lambda a: cv2.resize(a, None, fx=z, fy=z, interpolation=cv2.INTER_AREA)
keus = [*range(46, 62, 4), *range(80, 150, 8), 146, 150, 156, 162, 168, 174, 180, 186, 192, 198, 204, 210, *range(222, 297, 5)]
ims = [lees(f'{K}/k_{n}.png') for n in keus]
# laatste beeld aansluiten op het kruipen: het kruipbeeld en de schuif met de meeste overlap
L = klein(ims[-1])[..., 3] > 128; L[:, :int(215 * z)] = 0; ly = round(PAS[2] * z); best = (0,)
for i in range(A['kruip']['n']):
    q = lees(f'{B}/kruip/{i}.png')[..., 3] > 128
    for dx in range(-420, 420, 4):
        M = np.float32([[1, 0, dx], [0, 1, ly - GY]]); w = cv2.warpAffine(q.astype(np.uint8), M, (L.shape[1], L.shape[0])) > 0
        s = (w & L).sum() / max(1, (w | L).sum())
        if s > best[0]: best = (float(s), i, dx)
print('kruik sluit aan op kruipbeeld', best)
kx = -(best[2] + OX)                                              # linkerkant van het kruikbeeld ten opzichte van haar anker aan het eind
B_ = [(klein(a), kx, -ly) for a in ims]
A['kruik'] = vel('kruik', B_, 15, dict(dreig=keus.index(174), uit=keus.index(222), naar=best[1], pot=round(124 * z + kx)))
pot = lees(f'{K}/k.png'); A['pot'] = vel('pot', [(klein(pot), kx, -ly)], 1)
# het gif en het gat in de grond, op een vel
GIF = {}; x = 0; stuk = []
for n in ('vlieg', 'draad', 'rafel', 'rond', 'kroon1', 'kroon2', 'kroon3', 'plas', 'plas_rand', 'plas_brand', 'brand', 'gat'):
    a = lees(f'{K}/../g29/{n}.png'); 
    if n == 'gat': a = cv2.resize(a, None, fx=.7, fy=.7, interpolation=cv2.INTER_AREA)
    GIF[n] = [x, 0, a.shape[1], a.shape[0]]; stuk.append(a); x += a.shape[1] + 4
V = np.zeros((max(a.shape[0] for a in stuk), x, 4), np.uint8)
for a, g in zip(stuk, GIF.values()): V[:a.shape[0], g[0]:g[0] + g[2]] = a
cv2.imwrite(f'{UIT}/gif.webp', V, [cv2.IMWRITE_WEBP_QUALITY, 88])
json.dump(dict(anims=A, gif=GIF), open(f'{UIT}/mfezi.json', 'w'), separators=(',', ':')); kaders()
for n, a in A.items(): print(n, {k: v for k, v in a.items() if k not in ('vak', 'dx')}, os.path.getsize(f'{UIT}/{n}.webp') // 1024, 'KB')
