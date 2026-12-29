#!/usr/bin/env python3
# De rust van de vuurspuwer: een goede vuist om de steel, en de steel achter zijn been (besluit van Tom, 29-12-2026).
# De vuist komt uit de vechthouding (laag v van vecht 0) en gaat over de getekende hand; de broekrand onder de steel wordt per rij bijgetekend.
# Zet ook 'o': 1 op die beelden in vuur.json: het eind onder zijn vuist gaat achter zijn lijf langs (vaDoek).
# Een keer gedraaid; opnieuw alleen op de sprites van daarvoor (git), niet op zijn eigen uitvoer.
#   python3 tools/vuuramir/vuist.py [uitmap]      zonder uitmap over de bronnen heen
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../karakters/amir/vuur/')
UIT = sys.argv[1] if len(sys.argv) > 1 else P
os.makedirs(os.path.join(UIT, 'zones'), exist_ok=True)
J = json.load(open(P + 'vuur.json')); SETS = J['sets']
BEELDEN = {'rust': range(14), 'buk': [0, 1], 'sprong': [0], 'fontein': [0], 'flex': [*range(9), 35, 36, 37, *range(66, 76)]}
BR, HO = 460, 400
A = {}
def vel(s, z):
    if (s, z) not in A: A[s, z] = np.array(Image.open(P + ('zones/' if z else '') + s + '.png').convert('RGBA'))
    return A[s, z]
def laag(s, q, z):
    c = np.zeros((HO, BR, 4), np.uint8); a = vel(s, z)[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; x, y = int(q[4]), int(q[5]); c[y:y + a.shape[0], x:x + a.shape[1]] = a; return c
def pol(gx, gy, punten, hoek=0):
    h = np.radians(hoek); m = Image.new('L', (BR, HO), 0)
    ImageDraw.Draw(m).polygon([(gx + a * np.cos(h) - b * np.sin(h), gy + a * np.sin(h) + b * np.cos(h)) for a, b in punten], fill=255); return np.array(m) > 0
Ve = SETS['vecht']['b'][0]; VX, VY = Ve['f'][0] - .4, Ve['f'][1] - .4
vf, vz = laag('vecht', Ve['v'], 0), laag('vecht', Ve['v'], 1)
m = pol(VX, VY, [(-20, -20), (6, -20), (7, -4), (4.6, -.6), (3, 1), (20, 20), (-20, 20)]); vf[~m] = 0; vz[~m] = 0
a = vf[..., 3] > 100; r = a & ~np.roll(a, -1, 1); r[:, :int(VX + 3.4)] = False; r[int(VY + 2.4):] = False; vf[r, :3] = (vf[r, :3] * .45).astype(np.uint8)   # de rand van de handpalm donker
def vuist(gx, gy, draai):
    if abs(draai) < 3: d = (round(gy - VY), round(gx - VX)); return np.roll(vf, d, (0, 1)), np.roll(vz, d, (0, 1))
    h = np.radians(draai); c, s = np.cos(h), np.sin(h); M = (c, s, VX + .5 - c * (gx + .5) - s * (gy + .5), -s, c, VY + .5 + s * (gx + .5) - c * (gy + .5))
    f = vf.astype(float); f[..., :3] *= f[..., 3:] / 255
    k = np.stack([np.array(Image.fromarray(f[..., i].astype(np.float32)).transform((BR, HO), Image.AFFINE, M, Image.BICUBIC)) for i in range(4)], -1)
    al = np.clip(k[..., 3:], 0, 255); k[..., :3] = np.where(al > 0, k[..., :3] * 255 / np.maximum(al, 1), 0); k[..., 3:] = al
    return np.clip(k, 0, 255).astype(np.uint8), np.array(Image.fromarray(vz).transform((BR, HO), Image.AFFINE, M, Image.NEAREST))
def broekrand(l, lz, gx, gy, diep):
    broek = (lz[..., 3] > 100) & (lz[..., 2] > 200) & (lz[..., 0] < 60)
    def rand(y): x = np.where(broek[y, int(gx + 4):int(gx + 40)])[0]; return int(gx + 4) + x[0] if len(x) else None
    y0, y1 = int(gy - 3), int(gy + diep); x0, x1 = rand(y0), rand(y1)
    if x0 is None or x1 is None: return False
    for y in range(y0 + 1, y1):
        x = round(x0 + (x1 - x0) * (y - y0) / (y1 - y0)); bron, xb = (y0, x0) if y - y0 < (y1 - y0) / 2 else (y1, x1); n = 8 if diep > 25 else 13
        for k in range(-3, n):
            t = max(0, min(1, (k - (n - 3)) / 3)) if k > n - 3 else 0
            s, sz = l[bron, xb + k].copy(), lz[bron, xb + k].copy()
            if diep > 25:                                # flex: van zijn sjaal afblijven, en geen sjaal mee naar beneden trekken
                if k > 0 and lz[y, x + k, 3] > 100 and not broek[y, x + k]: continue
                d = (y - y0) / (y1 - y0) if k < 2 else 1; s = l[y0, x0 + k] * (1 - d) + l[y1, x1 + k] * d; sz = lz[y1, x1 + k]
            l[y, x + k] = (s * (1 - t) + l[y, x + k] * t).astype(np.uint8); lz[y, x + k] = sz if t < .5 else lz[y, x + k]
        if diep > 25: l[y, int(gx - 2):x - 3] = 0; lz[y, int(gx - 2):x - 3] = 0          # flex: de resten van de oude stok
    return True
for s, lijst in BEELDEN.items():
    B = SETS[s]['b']; nieuw = {}
    for i in lijst:
        e = B[i]; f = e['f']; o = e['l'][4] - int(e['l'][4]); gx, gy = f[0] - o, f[1] - o; flex = s == 'flex'
        l, lz = laag(s, e['l'], 0), laag(s, e['l'], 1); draai = f[2] - Ve['f'][2]
        w = pol(gx, gy, [(-12, -1), (13, -1), (13, 14), (-12, 14)], draai if flex else 0) & (lz[..., 3] < 100) & (l[..., 0].astype(int) - l[..., 2] < 75)
        l[w] = 0; lz[w] = 0
        if flex:                                         # losse kruimels van de oude stok
            n, k = label(l[..., 3] > 0, np.ones((3, 3))); klein = np.isin(n, 1 + np.where(np.bincount(n.ravel())[1:] < 40)[0]); l[klein] = 0; lz[klein] = 0
        gaaf = False if (s, i) in (('buk', 1), ('fontein', 0)) else broekrand(l, lz, gx, gy, 30 if flex else 22)   # daar komt de steel niet bij zijn broek
        v, v2 = vuist(gx, gy, draai)
        if 'v' in e:                                     # wat er verder in de oude voorlaag zat (niet deze hand) blijft
            ov, oz = laag(s, e['v'], 0), laag(s, e['v'], 1); ov[int(gy - 14):int(gy + 14), int(gx - 14):int(gx + 14)] = 0; q = ov[..., 3] > 0; v[q] = ov[q]; v2[q] = oz[q]
        nieuw[i] = {'l': (l, lz), 'v': (v, v2), 'o': o}; e['o'] = 1
        print(s, i, 'broekrand' if gaaf else '-')
    # opnieuw inpakken: elk stuk een keer, op hoogte gesorteerd
    st = []
    for i, e in enumerate(B):
        for n in ('l', 'v'):
            if i in nieuw:
                c, z = nieuw[i][n]; ys, xs = np.where(c[..., 3] > 0); x, y, X, Y = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; o = nieuw[i]['o']
                st.append((e, n, c[y:Y, x:X], z[y:Y, x:X], x + o, y + o))
            elif n in e:
                q = e[n]; st.append((e, n, *(vel(s, z)[q[1]:q[1] + q[3], q[0]:q[0] + q[2]] for z in (0, 1)), q[4], q[5]))
    st.sort(key=lambda t: -t[2].shape[0]); x = y = rij = 0; ken = {}; W = SETS[s]['w']; pl = []
    for e, n, c, z, dx, dy in st:
        h, w = c.shape[:2]; sl = (h, w, c.tobytes(), z.tobytes())
        if sl not in ken:
            if x + w > W: x, y, rij = 0, y + rij + 1, 0
            ken[sl] = (x, y); pl.append((x, y, c, z)); x += w + 1; rij = max(rij, h)
        e[n] = [int(ken[sl][0]), int(ken[sl][1]), int(w), int(h), round(float(dx), 1), round(float(dy), 1)]
    S = np.zeros((y + rij, W, 4), np.uint8); Z = S.copy()
    for x, y, c, z in pl: S[y:y + c.shape[0], x:x + c.shape[1]] = c; Z[y:y + z.shape[0], x:x + z.shape[1]] = z
    Image.fromarray(S).save(os.path.join(UIT, s + '.png'), optimize=True); Image.fromarray(Z).save(os.path.join(UIT, 'zones', s + '.png'), optimize=True); print(s, S.shape)
json.dump(J, open(os.path.join(UIT, 'vuur.json'), 'w'), separators=(',', ':'))
