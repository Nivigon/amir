#!/usr/bin/env python3
"""De beelden van de stilte (Tom, 30-12-2026: de stilte moet leven): Amir die zijn spreuk fluistert (clip amir_fluister, g8) en de bandiet die trilt van de pijn en
zijn hoofd optilt (clip bandiet_pijn, beelden 200 en verder). Zet ze als extra bladen achter de vellen van bak.py, en hun plek in regie.json (stil). De beelden die nodig zijn
staan in regie.py (STIL_AMIR, STIL_BAN).   python3 tools/brandbandiet/stil.py [werkmap] [licht]      daarna regie.py en ogen.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import regie as T, bak as B, numpy as np, cv2
F = B.F; P = B.UIT + 'regie.json'; J = json.load(open(P)); r2 = B.r2
nodig = lambda K: sorted({T.beeld(K, i / 240) for i in range(240 * 9)} - {None})
fa, fb = nodig(T.STIL_AMIR), nodig(T.STIL_BAN)
if 'stil' in J:                        # opnieuw: eerst de vorige eruit
    na, nb, n = J['stil']['basis']; k = J['nb'] - nb; J['amir'] = J['amir'][:na]; J['amirP'] = J['amirP'][:na]
    for q in ('bandiet', 'bandietP'): J[q] = J[q][:nb] + J[q][J['nb']:n + k]
    J['onder'] = [o - k if o >= 0 else o for o in J['onder'][:nb]]; J['nb'] = nb
    for q in ('soort', 'beeld', 'lig', 'zaad'): J[q] = J[q][:nb]
na, nb, n = len(J['amir']), J['nb'], len(J['bandiet']); la, lb = max(J['amirP']) + 1, max(J['bandietP']) + 1

# In de clips buigen ze zo ver naar elkaar toe dat hun gezichten over elkaar vallen. Daarom kantelt elk een paar graden terug, vanaf zijn voeten: [beeld], [graden]
KANTEL = dict(amir=([6, 34], [0, 5]), bandiet=([200, 262], [0, -3.2]))
def draai(wie, f, vx):                 # 2x3 matrix rond (vx, 0) in filmpixels
    a = np.radians(np.interp(f, *KANTEL[wie])); c, s = np.cos(a), np.sin(a); return np.array([[c, -s, vx - c * vx], [s, c, -s * vx]])
maal = lambda D, M: D @ np.vstack([np.array(M, float), [0, 0, 1]]); punt = lambda D, x, y: [r2(v) for v in D @ np.array([x, y, 1.])]

# Amir: de clip begint op zijn stand in de vorige clip (g6, beeld 27), dus hij staat op dezelfde plek
I = F.GI['g8'] = json.load(open('ag8/info.json')); x0 = F.X6; gr = float(np.median([I[str(f)]['gr'] for f in range(145)])); st = [I[str(f)]['stok'] for f in range(145)]      # zijn vuist zit aan het rechter eind van de stok
gp = [F._glad([([q[2], q[3]] if q[2] > q[0] else [q[0], q[1]])[c] if q else np.nan for q in st], 3) for c in (0, 1)]
sj = np.array([I[str(f)]['sj'] if f > 5 and I[str(f)]['sj'] else [np.nan] * 2 for f in range(145)], float); sj = [F._glad(sj[:, c], 7) for c in (0, 1)]; S = dict(basis=[na, nb, n], amir={}, bandiet={})
def neus(f):                           # het puntje van zijn neus: het verst naar links in de bovenste helft van zijn hoofd
    a = F.lees(f'ag8/{f:03d}.png')[..., 3] > 120; t = I[str(f)]['top']; v = a[t + 40:t + 78, 560:]; x = np.where(v.any(1), v.argmax(1), 999); y = int(x.argmin()); return 560 + x[y] + 5, t + 40 + y + 5
KAAK = ([0, 27, 34, 38, 44, 50], [0, 0, 6, 7, 2, 0])      # zoveel clippixels gaat zijn kaak extra open: in de clip zelf is dat op spelformaat niet te zien
def amir(f):
    B_ = F.lees(f'ag8/{f:03d}.png'); d = float(np.interp(f, *KAAK))
    if d < .5: return B_
    nx, ny = neus(f); ym = ny + 15; Y, X = np.mgrid[:B_.shape[0], :B_.shape[1]].astype(np.float32); w = np.clip(1 - (X - nx - 14) / 70, 0, 1); D = d * w * w * (3 - 2 * w); u = Y - ym; s_ = 5.      # het gat rekt uit, de kin zakt mee, de hals vangt het op
    u2 = np.where(u <= 0, u, np.where(u < s_ + D, u * s_ / (s_ + D), np.where(u < 30 + D, u - D, np.where(u < 75, 30 + (u - 30 - D) * 45 / (45 - D), u))))
    P_ = B_.copy(); P_[..., :3] *= P_[..., 3:] / 255; P_ = cv2.remap(P_, X, (ym + u2).astype(np.float32), cv2.INTER_LINEAR); P_[..., :3] *= 255 / np.maximum(P_[..., 3:], 1); return P_
vA = 700 * F.SG; mA = {f: draai('amir', f, vA) for f in fa}
cel = [B.warp(amir(f), maal(mA[f], [[F.SG, 0, 0], [0, F.SG, -gr * F.SG]])) for f in fa]; V, A, AP = B.pak(cel); B.bladen(V, 'stil_amir')
for q, f in zip(A, fa): q += punt(mA[f], (sj[0][f] + 22) * F.SG, (sj[1][f] - gr + 22) * F.SG)
for i, f in enumerate(fa):
    (vx, vy), (nx, ny) = punt(mA[f], gp[0][f] * F.SG, (gp[1][f] - gr) * F.SG), punt(mA[f], neus(f)[0] * F.SG, (neus(f)[1] - gr) * F.SG); dx = x0 - F.ENT
    S['amir'][f] = [na + i, r2(dx), r2(dx + vx), vy, r2(dx + nx), ny]
J['amir'] += A; J['amirP'] += [p + la for p in AP]

# de bandiet, met de achterkant van het gat als eigen cel
g = float(np.median([F.BI[str(f)]['gr'] for f in range(200, 345)]))
for f in range(200, 345): F._g[f] = g
e = {f: np.mean([F.BI[str(min(344, max(200, f + k)))]['e'] for k in range(-2, 3)], 0) for f in range(200, 345)}
sl = [('c', f) for f in fb]; on = [('u', f) for f in fb]; al = sl + on; k = len(sl); mB = {f: draai('bandiet', f, -22) for f in fb}; bc = lambda s, var='': (lambda c: (c[0], maal(mB[s[1]], c[1])))(B.bandiet_cel(*s, var)); cel = [B.warp(*bc(s)) for s in al]; V, C, CP = B.pak(cel, [j for i in range(k) for j in (i, i + k)]); B.bladen(V, 'stil_bandiet')
for var in ('as', 'elite', 'joyembe'):
    X = [np.zeros_like(v) for v in V]
    for q, p, s in zip(C, CP, al): X[p][q[1]:q[1] + q[3], q[0]:q[0] + q[2]] = B.warp(*bc(s, var), q)
    B.bladen(X, f'stil_bandiet_{var}')
B.bladen([np.zeros((v.shape[0] // 2, v.shape[1] // 2, 4), np.uint8)[:2, :2] for v in V], 'stil_rand', 70)       # hij brandt hier nog niet: geen gloeirand nodig, wel een blad
for a in ('amir', 'bandiet', 'bandiet_as', 'bandiet_elite', 'bandiet_joyembe', 'rand'):       # als volgende bladen achter de bestaande
    for i in range(len(V) if a != 'amir' else max(AP) + 1): os.replace(B.UIT + f'stil_{a}_{i}.webp', B.UIT + f'{a}_{(la if a == "amir" else lb) + i}.webp')
J['bandiet'] = J['bandiet'][:nb] + C[:k] + J['bandiet'][nb:] + C[k:]; J['bandietP'] = J['bandietP'][:nb] + [p + lb for p in CP[:k]] + J['bandietP'][nb:] + [p + lb for p in CP[k:]]
J['onder'] = [o + k if o >= 0 else o for o in J['onder']] + [n + k + i for i in range(k)]; J['nb'] = nb + k; J['soort'] += ['c'] * k; J['beeld'] += [40] * k; J['lig'] += [0] * k; J['zaad'] += [[None] * len(J['brand'])] * k
for i, f in enumerate(fb): w = F.cpt(e[f][0] - 4, e[f][1], f, 0); S['bandiet'][f] = [nb + i, *punt(mB[f], w[0] - F.ENT, w[1] - F.GR)]
J['stil'] = S; J['bladen'] = [max(J['amirP']) + 1, max(J['bandietP']) + 1]
json.dump(J, open(P, 'w'), separators=(',', ':')); print(len(fa), 'beelden Amir', k, 'bandiet', J['bladen'], os.path.getsize(P) // 1024, 'kB')
