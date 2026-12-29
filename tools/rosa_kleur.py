#!/usr/bin/env python3
"""Kleurt de raaf als Rosa (Waridi): rode veerpunten, een rood oog met een heel lichte gloed en een rode snavelpunt (versie B, gekozen door Tom, 29-12-2026).

  python3 tools/rosa_kleur.py [set ...]     design/raaf/<set>.webp -> design/raaf/rosa/<set>.webp, en klein/ op halve grootte

De bronvellen blijven zwart: idle, poetsen, kra, schrik en opzij zijn ook van de gewone raven van Kofara (RAAF). Waar het oog, de snavelpunt en de poten zitten
staat per beeld in tools/rosa_punten.json (met de hand gemeten). De veerpunten rekent hij uit: hoe ver ligt een pixel van de schouder, gemeten door het silhouet heen.
Na nieuwe beelden van de raaf: punten bijwerken, dit script, en dan tools/gen-offline-manifest.py.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
MAP = 'design/raaf/'
PUNTEN = json.load(open('tools/rosa_punten.json'))
VEER, SNAVEL, OOG, GLOED = (225, 34, 54), (205, 34, 44), (240, 48, 32), 0.55
GRIJS = np.array([.3, .59, .11])


def vakken(n):
    if n == 'schouder': return [(k, v) for k, v in json.load(open(MAP + 'schouder.json'))['vak'].items()]
    m = {**json.load(open(MAP + 'raaf.json'))['sets'], **json.load(open(MAP + 'jager.json'))['sets']}[n]
    return [(str(i), [i % m['kol'] * m['w'], i // m['kol'] * m['h'], m['w'], m['h'], m['px'], m['py']]) for i in range(m['n'])]


def st(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bij(X, Y, p): return np.hypot(X - p[0], Y - p[1])


def geo(m, zaad):                                   # de kortste weg door het silhouet m vanaf zaad
    D = np.full(m.shape, 1e9); D[zaad] = 0
    while True:
        N, P = D.copy(), np.pad(D, 1, constant_values=1e9)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx or dy: N = np.minimum(N, P[1 + dy:P.shape[0] - 1 + dy, 1 + dx:P.shape[1] - 1 + dx] + np.hypot(dx, dy))
        N[~m] = 1e9
        if np.array_equal(N, D): return D
        D = N


def tint(A, m, kl, licht):
    l = np.maximum(A @ GRIJS, 18)[..., None]    # ook in de schaduw nog net rood
    return A * (1 - m[..., None]) + np.clip(l / 255 * licht, 0, 1) * np.array(kl) * m[..., None]


def rosa(n, k, vak, f):
    a = np.array(f).astype(float); al = a[..., 3]; A = a[..., :3]; m = al > 60; H, W = al.shape
    Y, X = np.mgrid[0:H, 0:W].astype(float); p = PUNTEN[n][k]; zit = n in ('idle', 'kra', 'poetsen', 'schrik') or k[0] == 'r'
    # de poten en de snavel doen niet mee met de veren
    M = m.copy()
    if (zit or n in ('schouder', 'land')) and k not in ('r255', 'r270', 'r240', 'r300'):
        fx, fy = (vak[4] * 2, vak[5] * 2) if n == 'schouder' else vak[4:6]
        M &= ~((np.abs(X - fx) < (17 if k[0] == 'r' else 26)) & (Y > fy - (50 if n == 'land' else 24)))
    for q in p.get('poot', []): M &= bij(X, Y, q) >= q[2]
    if p.get('snavel') and n not in ('poetsen', 'bocht') and np.hypot(p['snavel'][0] - p['kop'][0], p['snavel'][1] - p['kop'][1]) > 16: M &= ~((bij(X, Y, p['snavel']) < 16) & (bij(X, Y, p['kop']) > 4))
    zx, zy = p['schouder']
    if not M[int(zy), int(zx)]: zy, zx = np.unravel_index(np.argmin(np.where(M, bij(X, Y, (zx, zy)), 1e9)), M.shape)
    G = geo(M, (int(zy), int(zx))); ok = M & (G < 1e8); G[~ok] = 0; w = ok * 1.
    zacht = lambda v, s: nd.gaussian_filter(v * w, s) / np.maximum(nd.gaussian_filter(w, s), .05)
    if zit and k not in ('r255', 'r270'):           # gemeten vanaf zijn kop
        R = st(G, 96, 146) if n == 'schouder' else st(G, 80, 124)
        if k in ('r120', 'r90'): R = st(G, 80, 118)
    elif zit: R = st(G, 74, 108)                    # op de rug gezien
    else:                                           # vleugels open: de laatste veren van elke vleugel en de staart, ook als hij verkort te zien is
        r = 34; rond = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
        R = st(G / np.maximum(zacht(nd.maximum_filter(G, footprint=rond), 5), 1), .58, .93) * st(G, 40, 66)
    for q in p.get('rood', []): R = np.maximum(R, (1 - st(bij(X, Y, q), q[2] * .35, q[2])) * M)   # verkort of voor zijn kop langs: met de hand
    R = zacht(R * ok, 1.6) * nd.gaussian_filter((M | ~m) * 1., 1) * m
    A = tint(A, np.clip(R * 1.15, 0, 1) * .9, VEER, 3.0)
    if p.get('snavel'):
        L = A @ GRIJS; A = tint(A, (1 - st(bij(X, Y, p['snavel']), 5, 17)) * (st(L, 40, 70) if n == 'poetsen' else st(L, 20, 45)) * .92, SNAVEL, 2.3)
    s = 1.15 if n == 'schouder' else 1
    for ox, oy in p.get('oog', []):                 # rode iris met een pupil en een glimlicht, en de gloed, ook net buiten zijn kop
        S = 8; T = Image.new('RGBA', (W * S, H * S)); D = ImageDraw.Draw(T); cx, cy = (ox + .5) * S, (oy + .7) * S
        for q, kl in ((3.1, (12, 8, 10, 255)), (2.5, (150, 14, 16, 255)), (2, OOG + (255,)), (.8, (30, 4, 6, 255))):
            q *= S * s; D.ellipse((cx - q, cy - q, cx + q, cy + q), fill=kl)
        D.ellipse((cx - 1.2 * S, cy - 1.4 * S, cx - .1 * S, cy - .3 * S), fill=(255, 235, 225, 255))
        T = np.array(T.resize((W, H), Image.LANCZOS)).astype(float); t = T[..., 3:] / 255 * (al[..., None] / 255); A = A * (1 - t) + T[..., :3] * t
        d = bij(X, Y, (ox, oy)); g = GLOED * (.5 * np.exp(-(d / (3.8 * s)) ** 2) + .15 * np.exp(-(d / (7.5 * s)) ** 2)); g[g < .008] = 0
        nieuw = np.maximum(al / 255, g); ga = np.where(nieuw > 0, g / np.maximum(nieuw, 1e-6), 0)[..., None]
        A = np.where((al < 1)[..., None], np.array([255., 60, 40]), A); A = A + (np.array([255., 60, 40]) - A) * ga * .8; al = nieuw * 255
    return Image.fromarray(np.clip(np.dstack([A, al]) + .5, 0, 255).astype('uint8'), 'RGBA')


if __name__ == '__main__':
    os.makedirs(MAP + 'rosa', exist_ok=True); os.makedirs('klein/' + MAP + 'rosa', exist_ok=True)
    for n in sys.argv[1:] or list(PUNTEN):
        im = Image.open(MAP + n + '.webp').convert('RGBA'); uit = im.copy()
        for k, v in vakken(n):
            x, y, b, h = v[:4]; uit.paste(rosa(n, k, v, im.crop((x, y, x + b, y + h))), (x, y))
        uit.save(f'{MAP}rosa/{n}.webp', quality=90, method=6)
        if n in ('idle', 'poetsen', 'kra', 'schrik', 'opzij'):   # de sets met een kleine versie (KLEIN_FAM in index.html)
            kl = Image.open(f'klein/{MAP}{n}.webp').size; uit.resize(kl, Image.LANCZOS).save(f'klein/{MAP}rosa/{n}.webp', quality=88, method=6)
        print(n, uit.size)
