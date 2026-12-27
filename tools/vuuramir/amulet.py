#!/usr/bin/env python3
"""De plek van het amulet op de borst van vuur-Amir (Torch), per beeld van karakters/amir/vuur/vuur.json.

    python3 tools/vuuramir/amulet.py          schrijft `vuur` in karakters/amir/amulet/amulet.json en masker/vuur/<set>_<nr>.png
    python3 tools/vuuramir/amulet.py --check  klopt wat er staat nog met vuur.json en de tabel hieronder?

Draai het opnieuw na tools/vuuramir/bak.py. Een plek is [x, y] in pixels van het doek (440 x 360), gerekend vanaf `m`, de mond in
vuur.json: die beweegt al mee met zijn hoofd, dus een lus schokt niet. In het maskertje staat wat voor het amulet langs gaat: de
fakkel, de kalebas en de vingers (uit de lagen van vuur.json), en een arm (ARM, hoeken vanaf `m`).
Alles in een keer verschuiven of vergroten doe je niet hier maar in het spel: AMU_VUUR in index.html. Zie notities/amulet-dragen.md.
"""
import json, math, os, sys
import cv2, numpy as np

DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../karakters/amir'))
V = json.load(open(DIR + '/vuur/vuur.json')); W, H = V['W'], V['H']
BREED = 29                                        # de hanger, net als bij de stokken (zijn hoofd is even breed)
KOORD = (11, -20)                                 # vanaf het midden van de hanger: hier verdwijnt het koordje bij zijn nek
def keer(p, n): return [p] * n
# per set een plek per beeld; None: zijn borst is niet te zien (rug naar de camera, opgerold, hoofd ervoor)
PLEK = {
    'vecht': keer((26, 30), 12),
    'laden': [(26, 30), (23, 29), (20, 29), (18.5, 30), (19, 31)],
    'spuw': [(20, 31), (16, 28), (15.5, 28), (13, 28), (21, 32), (24, 31), (27, 31), *keer((28, 29), 4), (29, 29), (27, 28), (26, 29), (26.5, 29), *keer((26, 30), 5)],
    'spuwvol': [(20, 31), (16, 28), (15.5, 28), (13, 28), (21, 32), (24, 31), (27, 31), *keer((28, 29), 5), (29, 29), (27, 28), (26, 29), (26.5, 29), *keer((26, 30), 5)],
    'slok': [(26, 30), (24, 30), (23, 28), (19, 26), (19, 27), (19, 25), (24, 35), *keer((20, 29), 5), (24, 31)],
    'slokneer': [(16.5, 34), (19, 30), (17, 24), (14.5, 24), (20, 28), (24, 30), (26, 30), (26, 30)],
    'lucht': [(40, 29), *keer((40, 28), 5), (41, 29)],
    'val': [(40, 26), (43, 23), (43, 22), (43, 22), (44, 23), (46, 23)],
    'land': [(43, 15), (44, 13), (44, 14), (43, 16), (43, 17), (43, 17), (42, 18), (42, 20), (38, 24), (34, 27), (30, 30), (27, 30)],
    'slag1': [(27, 27), *keer(None, 9), (25, 32), (24.5, 29), (26, 30), (25.5, 30), (26, 29), (32, 27), (35, 26), (-56, 36), (21.4, 37.6), (19.7, 40.6), (20.5, 40.6), (15.3, 36.9), (-49, 26.4),
              (35, 24), (30, 25), (28, 28), (28, 28), (28, 29), (26, 30), (26, 30)],
    'slag2': [None, (21, 34.5), (17, 34), (10, 34), *keer(None, 10), (29, 26), (37, 25), (37, 25), (37, 25), (35, 26), (31, 25), (29, 27), (27, 29), (26, 30), (26, 30)],
    'sprong': [(22, 35), (33, 28), (23, 33), (22, 33), (33, 25), (19, 23), (33, 25)],
    'ren': keer((29, 28), 12),
    'rol': [(40, 29), *keer(None, 22), (43, 23), (44, 23), (43, 25), (39, 27), (34, 29), (26, 30)],
    'sluip': [(41, 26), (36, 24), (37, 26), (36, 25), (37, 25), (36, 25), (36, 24), (37, 24), (36, 24), (36, 25), (35, 25), (38, 26), (35, 27), (39, 26)],
    'buk': [(22, 35), (23, 32), (24, 31), (34, 29), (31, 26), (34, 25), (35, 25), (35, 25)],
    'laag': keer((35, 25), 10),
    'rust': keer((22, 35), 14),
    'flex': [(22, 35), (22.5, 35), (22.5, 35), (22.5, 35), (22.5, 35), (22.5, 34.5), (22, 34.5), (22, 34), (22, 34.5), (22.5, 34.5), (22.5, 34.5), (23, 34.5), (23, 34), (23.5, 34), (24, 34), (24, 34.5), (24, 34.5), (24.5, 34.5), (24.5, 34), (25, 34), (25, 34), (25, 34), (25.5, 33.5), (25, 33.5), (25.5, 33.5), (25.5, 33.5), (25, 33.5), (25.5, 33.5), (25, 34), (25, 34), (25, 35), (25, 35), (24.5, 36), (24.5, 35.5), (24, 35.5), (24, 35.5), (23.5, 35.5), (23.5, 35), (23, 35.5), (22.5, 35), (22.5, 35), (22.5, 35), (22.5, 35), (22, 35), (22, 35), (22, 35), (22, 35), (22, 35), (22, 35), (22, 35), (22, 36), (22, 36), (22, 36), (22, 36), (22, 36), (22, 35), (22, 35), (22, 35), (22, 34), (22, 35), (22, 35), (22, 35), (22, 35), (22, 35), (21.5, 36), (21.5, 36), (22, 36.5), (20.5, 36), (20.5, 35.5), (20.5, 35.5), (20.5, 35.5), (20.5, 36), (21.5, 36), (21.5, 35.5), (21.5, 35), (21.5, 35)],
    'neer': [(22, 34), (22, 34), (22, 34), (21, 34), (21, 34), (21, 34), (21, 31), (22, 32), (35, 27), (45, 23), (46, 23), (15, 22), (-34, 18), (-14, 17), (-3, 21), *keer((-8, 22), 5), *keer((-8, 24), 3), *keer((-7, 23), 5),
             (0, 24), (3, 20), (-5, 15), (56, 10), (57, 12)],
    'flinch': [(26, 30), (30, 30), (41, 20), (20, 8), (22, 8), (51, 16), (45, 21), (44, 20), (38, 21), (30, 25), (28, 29)],
    'renslag': [(30, 28), None, (33, 29), (31, 30), (29, 28)],
    'fontein': [(23, 34), (10, 42)],
    'bid': [*keer((22, 35), 3), *keer(None, 15), *keer((22, 35), 3)],   # zijn armen en de fakkel zitten voor zijn borst
    'stoot': [(26, 32), (42, 21), (41, 21), (42, 20), (41, 23), (41, 22), (25, 28), (24, 28), *keer(None, 9), (28, 28), (32, 27), (26, 32), (26, 32), (24, 32), (29, 28), (29, 28), (28, 30), (27, 30), (26, 30)],
}
# een ander eindpunt voor het koordje (recht van voren, of met zijn hoofd achterover), en de arm die voor zijn borst langs gaat
VOL = [('slag1', f) for f in range(17, 23)] + [('slag2', f) for f in (1, 2, 3)] + [('stoot', f) for f in (0, 18, 19, 20, 21)]   # vol van voren: kort, anders loopt het over zijn kin
SCHUIN = [(n, f) for n, R in {'lucht': range(7), 'val': range(6), 'land': range(9), 'slag2': range(15, 20), 'rol': (0, 23, 24, 25, 26), 'stoot': (1, 2, 3, 4, 5, 7, 17), 'neer': range(8, 33), 'slok': range(4, 13), 'slokneer': range(3), 'flinch': range(2, 9)}.items() for f in R]
NEK = {**{q: (4, -19) for q in SCHUIN}, **{q: (2, -12) for q in VOL}}
SLOK6 = [(-11, -6), (10, 10), (12, 19), (19, 26), (30, 26), (44, 20), (59, 20), (59, 36), (42, 36), (11, 42), (2, 35)]
SLOK8 = [(-15, -15), (4, -10), (6, 11), (14, 16), (29, 16), (50, 12), (54, 33), (4, 34), (-9, 25)]
ARM = {
    **{('ren', f): [(49, 10), (38, 28), (31, 40), (21, 42), (0, 31), (4, 80), (77, 80), (77, 3)] for f in range(12)},
    ('slok', 2): [(-9, 41), (10, 36), (12, 45), (36, 45), (46, 34), (75, 34), (75, 61), (-9, 61)],
    ('slok', 3): [(-16, 14), (2, 13), (4, 27), (25, 37), (37, 38), (49, 31), (57, 18), (70, 21), (70, 51), (37, 56), (-16, 43)],
    ('slok', 4): [(-17, 2), (1, 0), (6, 15), (19, 31), (29, 35), (51, 27), (64, 29), (64, 44), (43, 49), (18, 53), (4, 44), (-17, 22)],
    ('slok', 5): [(-19, -6), (1, 7), (9, 23), (23, 29), (41, 20), (58, 24), (58, 35), (39, 40), (6, 47), (-6, 34)],
    ('slok', 6): SLOK6, **{('slok', f): SLOK8 for f in range(7, 12)},
    ('slok', 12): [(-14, -14), (4, -11), (8, 11), (14, 18), (29, 17), (54, 13), (56, 34), (6, 35), (-4, 26)],
    ('slokneer', 0): [(x - 7.5, y) for x, y in SLOK6],
    ('slokneer', 1): [(-19, -6), (5, 10), (9, 22), (20, 29), (39, 21), (57, 22), (57, 37), (38, 40), (6, 45), (-5, 36)],
    ('slokneer', 2): [(-21, 0), (0, 10), (13, 27), (24, 32), (39, 24), (59, 22), (59, 39), (38, 41), (11, 45), (1, 38)],
    ('slokneer', 3): [(-18, 11), (0, 13), (3, 26), (22, 36), (32, 38), (45, 28), (55, 23), (60, 53), (28, 58), (13, 51), (-18, 45)],
    ('slokneer', 4): [(-11, 41), (14, 44), (38, 47), (46, 36), (66, 36), (66, 66), (-11, 66)],
    ('sprong', 5): [(-14, 31), (-6, 34), (17, 36), (27, 37), (34, 26), (42, 13), (62, 10), (62, 47), (32, 48), (-14, 48)],
    ('stoot', 6): [(34, -5), (34, 16), (38, 31), (53, 33), (80, 33), (80, -5)], ('stoot', 7): [(36, 0), (34, 22), (39, 50), (60, 50), (80, 0)],
    ('stoot', 17): [(40, 0), (40, 18), (47, 36), (57, 46), (90, 46), (90, 0)],
}

vel = {}
def plaat(p):
    if p not in vel: vel[p] = cv2.imread(f'{DIR}/vuur/{p}.png', cv2.IMREAD_UNCHANGED)[..., 3]
    return vel[p]
def ervoor(naam, S, e):                           # de alfa van alle lagen die over zijn lijf gaan, zoals vaDoek ze stapelt
    uit = np.zeros((H, W), np.uint8)
    def ding(n, p, gx, gy):
        I = V['items'][n]; a = plaat('items/' + n); kx, ky = I['w'] / a.shape[1], I['h'] / a.shape[0]; c, s = math.cos(math.radians(p[2])), math.sin(math.radians(p[2]))
        M = np.array([[c * kx, -s * ky, p[0] - c * gx + s * gy], [s * kx, c * ky, p[1] - s * gx - c * gy]], np.float32)
        np.maximum(uit, cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_AREA), out=uit)
    f, k, v = e.get('f'), e.get('k'), e.get('v')
    if k and not k[4]: n = 'kalebas_open' if k[3] else 'kalebas_dicht'; I = V['items'][n]; ding(n, k, (k[5] - I['o'][0]) * I['s'], (k[6] - I['o'][1]) * I['s'])
    if f and not f[4]: n = f'fakkel_{f[3]}'; ding(n, f, *V['items'][n]['g'])
    if v:
        a = plaat(naam); q = a.shape[1] / S['w']; x, y, w, h = [round(i * q) for i in v[:4]]
        M = np.array([[1 / q, 0, v[4]], [0, 1 / q, v[5]]], np.float32); np.maximum(uit, cv2.warpAffine(a[y:y + h, x:x + w], M, (W, H)), out=uit)
    return uit

def maak():
    frames, maskers = {}, {}
    for naam, S in V['sets'].items():
        P = PLEK.get(naam)
        if P is None or len(P) != len(S['b']): sys.exit(f"FOUT {naam}: {len(S['b'])} beelden, {len(P or [])} plekken in PLEK")
        for f, (e, p) in enumerate(zip(S['b'], P)):
            if p is None: continue
            sl = f'{naam}_{f:02d}'; m = e['m']; x, y = m[0] + p[0], m[1] + p[1]; k = NEK.get((naam, f), KOORD)
            d = dict(x=round(x / W, 4), y=round(y / H, 4), w=round(BREED / W, 4), r=0.0, l='v', k=[round((x + k[0]) / W, 4), round((y + k[1]) / H, 4)])
            M = ervoor(naam, S, e); A = ARM.get((naam, f))
            if A:
                g = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(g, [np.round((np.array(A) + m) * 4).astype(np.int32)], 255)
                M = np.maximum(M, cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA))
            x0, y0, x1, y1 = [int(round(i)) for i in (x - 32, y - 38, x + 32, y + 38)]   # ruim om de hanger, zodat AMU_VUUR hem kan verschuiven
            los = np.zeros_like(M); los[max(0, y0):y1, max(0, x0):x1] = M[max(0, y0):y1, max(0, x0):x1]
            if (los > 40).sum() > 12: d['m'] = 1; maskers[sl] = los
            frames[sl] = d
    return frames, maskers

def png(a):
    ok, b = cv2.imencode('.png', np.dstack([np.zeros((*a.shape, 3), np.uint8), a]), [cv2.IMWRITE_PNG_COMPRESSION, 9]); return b.tobytes()

if __name__ == '__main__':
    pad, map_ = DIR + '/amulet/amulet.json', DIR + '/amulet/masker/vuur'
    J = json.load(open(pad)); frames, maskers = maak(); os.makedirs(map_, exist_ok=True); er = {f[:-4] for f in os.listdir(map_)}
    if '--check' in sys.argv:
        fout = J.get('vuur') != frames or er != set(maskers) or any(open(f'{map_}/{s}.png', 'rb').read() != png(a) for s, a in maskers.items())
        print('amulet van vuur-Amir:', 'FOUT, draai tools/vuuramir/amulet.py' if fout else 'goed', len(frames), 'beelden'); sys.exit(int(fout))
    blok = lambda D: '{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in D.items()) + '\n}'   # een regel per beeld
    kop = json.dumps({k: v for k, v in J.items() if k not in ('frames', 'vuur')}, separators=(',', ':'))[:-1]
    open(pad, 'w').write(kop + ',\n"frames":' + blok(J['frames']) + ',\n"vuur":' + blok(frames) + '}\n')
    for s in er - set(maskers): os.remove(f'{map_}/{s}.png')
    for s, a in maskers.items(): open(f'{map_}/{s}.png', 'wb').write(png(a))
    print(len(frames), 'plekken,', len(maskers), 'maskers')
