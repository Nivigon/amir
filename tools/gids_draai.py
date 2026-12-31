#!/usr/bin/env python3
"""Het omdraaien van de gids (Tom, 29-12-2026): echte stappen op zijn plek, uit een eigen Grok-clip waarin hij van links naar rechts draait.
Schrijft twee vellen en zet ze in gids.json (ook de halve set in klein/):
  draai    na het rennen, van links naar rechts, zoals getekend
  draai_b  uit stilstand, voor hij vertrekt; het spel spiegelt hem, dus het licht zit aan de andere kant
Kleur, hoofdmaat en licht zitten er al in (zelfde stappen als gids_uiterlijk.py). Draai dit na gids_bouw.py (alles) en voor
gids_timing.py. Duurt ruim een minuut."""
import inspect, json, os, subprocess, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import gids_bouw as G, gids_uiterlijk as U
from gids_kleur import kleur

R = G.ROOT
CLIP = os.path.join(G.BRON, 'draai_grok_1f2f7aae-8566-421d-b730-b493477f3476.mp4')
F = os.environ.get('GIDS_DRAAI_F') or tempfile.mkdtemp()
if not os.listdir(F):
    os.environ['GIDS_DRAAI_F'] = F
    subprocess.run(['ffmpeg', '-v', 'error', '-i', CLIP, F + '/%03d.png'], check=True)
IN = [44, 46, 48, 50, 52, 54, 56, 57, 59, 61, 63, 65, 67, 69, 71, 74, 76, 78, 82, 84, 86, 88, 90, 92, 94, 96]    # na het rennen: van links naar rechts
UIT = [8, 12, 14, 16, 18, 20, 22, 24, 46, 48, 50, 52, 54, 56, 57, 59, 61, 63, 65, 67, 70]                       # uit stilstand, voor hij vertrekt
N = sorted(set(IN + UIT))                         # 53 en 58 niet: daar is de speer een schim of zit hij precies voor zijn gezicht
T = 60                                            # ruimte erboven: de punt valt in de clip net buiten beeld
def lees(i):
    return np.asarray(Image.open(f'{F}/{i + 1:03d}.png').convert('RGB'))


def groenlijn(gr):
    ys, xs = np.where(gr); P = np.stack([xs, ys], 1).astype(float); m = np.median(P, 0)
    q = P[ys > np.percentile(ys, 35)]; m = q.mean(0); _, _, v = np.linalg.svd(q - m, full_matrices=False); d = v[0] * (-1 if v[0][1] > 0 else 1)
    t = (P - m) @ d; return m, d, t.min(), t.max()


src = inspect.getsource(G.speer_amir); p = src.index('    if max(breed_lo'); q = src.index('    d = vt[0] * (-1 if naar_lo')
exec(src[:p] + '    naar_lo = vt[0][1] > 0\n' + src[q:], G.__dict__); SP = G.speer_amir          # hij houdt hem altijd rechtop


def meet(i):
    c, al, gr = G.key(lees(i)); m, d, lo, hi = groenlijn(gr); l = (al > .5) & ~gr
    return np.where(l)[0].max() + 1, (np.nan if gr[:3].any() else hi - lo)


def een(i):
    a = lees(i); c, al, gr = G.key(a)
    H, W = al.shape
    c = np.concatenate([np.zeros((T, W, 3), c.dtype), c]); al = np.concatenate([np.zeros((T, W), al.dtype), al]); gr = np.concatenate([np.zeros((T, W), bool), gr])
    m, d, lo, hi = groenlijn(gr); tik = gr[T:T + 3].any()
    if tik:                                        # de punt doortekenen
        p = m + d * (lo + LEN)
        for u in np.arange(hi - 6, lo + LEN, .5):
            w = max(1., 11 * (lo + LEN - u) / 60) if lo + LEN - u < 60 else 11
            for v in np.arange(-w, w, .5):
                x, y = m + d * u + np.array([-d[1], d[0]]) * v
                x, y = int(round(x)), int(round(y))
                if 0 <= y < T and 0 <= x < W: gr[y, x] = True; al[y, x] = 1; c[y, x] = (0, 200, 0)
    # eerst het lijf zonder speer (dichtgemaakt waar de speer ervoor langs gaat), dan kleur en hoofd, dan de speer erop: anders
    # groeit de schacht mee met het hoofd en blijft de riem naast de speer rood
    s = S; M = U.M; n = np.array([-d[1], d[0]])
    los = c[..., 1] - np.maximum(c[..., 0], c[..., 2])
    g2 = gr | (ndi.binary_dilation(gr, iterations=4) & (los > 4)) | ndi.binary_dilation(gr, iterations=2)
    lijf = (al > .5) & ~g2; ry, rx = np.where(g2)
    def bij(z):
        r = np.zeros(len(ry), bool)
        for w in range(6, 22, 3):
            r |= lijf[np.clip(np.rint(ry + z * n[1] * w).astype(int), 0, H + T - 1), np.clip(np.rint(rx + z * n[0] * w).astype(int), 0, W - 1)]
        return r
    b = bij(1) & bij(-1); vul = np.zeros_like(gr); vul[ry[b], rx[b]] = True
    _, (iy, ix) = ndi.distance_transform_edt(~lijf, return_indices=True)
    cb = c.copy(); cb[g2] = cb[iy[g2], ix[g2]]; ab = al.copy(); ab[g2] = 0; ab[vul] = 1
    kl = np.asarray(kleur(Image.fromarray(np.dstack([cb, ab * 255]).clip(0, 255).astype(np.uint8)), 1 / s)).astype(np.float32); cb = kl[..., :3]
    c2 = np.zeros_like(c); c2[gr] = (0, 200, 0); a2 = gr.astype(np.float32)
    c2 = SP(c2, a2, gr.copy(), LG)
    X0, X1 = 380, 920
    def klein(c, a):
        im = G.verklein(Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype(np.uint8)[:, X0:X1]), round((X1 - X0) * s), round((H + T) * s))
        k = Image.new('RGBA', (im.width + 2 * M, im.height + 2 * M)); k.paste(im, (M, M)); return k
    k, sp = klein(cb, ab), klein(c2, a2)
    voor = ndi.binary_dilation(gr, iterations=3); yy = np.mgrid[0:H + T, 0:W]; t = (yy[1] - m[0]) * d[0] + (yy[0] - m[1]) * d[1]
    voor |= ndi.binary_dilation(gr, iterations=12) & (t > hi - 190)
    vz = np.asarray(klein(np.zeros_like(c), voor.astype(np.float32)))[..., 3]
    # hij staat op zijn verre voet als hij stapt, en die is hoger getekend: driekwart daarvan eraf, anders zweeft hij
    ax, ay = (VX - X0) * s + M, (VY + T - 0.75 * (VY - OND[N.index(i)])) * s + M
    r = U.kop(np.asarray(k)); g = k
    if r is not None:
        g, _ = U.hoofd_groter(k, r)
    v2 = np.asarray(sp).copy(); v2[..., 3] = (v2[..., 3].astype(int) * vz // 255).astype(np.uint8)
    o = Image.new('RGBA', g.size); o.alpha_composite(sp); o.alpha_composite(g); o.alpha_composite(Image.fromarray(v2)); g = o
    uit = []
    t = min(1, max(0, (i - 46) / 24)); naar = U.RUG + (1 - U.RUG) * t, 1 - (1 - U.RUG) * t   # de schaduw loopt mee van zon in de rug (rennen) naar zon van voren (staan), en terug
    for l in (U.licht(g, naar[0]), U.licht(g.transpose(Image.FLIP_LEFT_RIGHT), naar[1]).transpose(Image.FLIP_LEFT_RIGHT)):
        b = l.getchannel('A').point(lambda v: 255 * (v > 10)).getbbox(); uit.append((l.crop(b), ax - b[0], ay - b[1]))
    return i, uit


c0, al0, g0 = G.key(lees(0)); l0 = (al0 > .5) & ~g0; y = np.where(l0)[0]; HB = y.max() + 1 - y.min(); VY = int(y.max() + 1)
xs = np.where(l0[VY - 40:VY].any(0))[0]; VX = (xs.min() + xs.max()) / 2     # vast anker: midden tussen zijn voeten
S = G.LENGTE / G.IDLE_H * (G.IDLE_H / HB) * G.PIX; LEN = G.SPEER_LEN * HB / G.IDLE_H
if __name__ == '__main__':
    with Pool(os.cpu_count()) as p: Q = np.array(p.map(meet, N), float)
    w = lambda v: ndi.gaussian_filter1d(v, 2, mode='nearest')
    knip = N.index(44); OND = np.concatenate([w(Q[:knip, 0]), w(Q[knip:, 0])]); LG = np.nanmedian(Q[:, 1])
    with Pool(os.cpu_count()) as p: Q = p.map(een, N)
    J = json.load(open(R + '/design/tutorial/gids/gids.json')); I = J['anims']['idle']; f = I['f'][0]
    # het begin en het eind precies op de idle: vergelijk het midden van zijn benen
    vi = Image.open(R + '/design/tutorial/gids/idle.png').convert('RGBA').crop((f[0], f[1], f[0] + f[2], f[1] + f[3]))
    def been(im, ax):
        A = np.asarray(im)[-150:-50, :, 3] > 128; A = ndi.binary_opening(A, iterations=6); return np.where(A.any(0))[0][[0, -1]].mean() - ax
    ref = been(vi, f[4]); q0, q1 = Q[0][1][0], Q[-1][1][0]
    c0, c1 = been(q0[0], q0[1]) - ref, been(q1[0], q1[1]) + ref; print('verschil met de idle', round(c0, 1), round(c1, 1))
    for q in Q:
        w = min(1, max(0, (q[0] - 48) / 40)); q[1][:] = [(im, ax + c0 * (1 - w) + c1 * w, ay) for im, ax, ay in q[1]]
    for naam, z in (('draai', 0), ('draai_b', 1)):
        C = [Q[N.index(k)][1][z] for k in (UIT if z else IN)]; B, H, plek = G.inpak(C); B += B % 2; H += H % 2
        v = Image.new('RGBA', (B, H)); fr = []
        for (im, ax, ay), pl in zip(C, plek): v.paste(im, pl); fr.append([*pl, im.width, im.height, round(ax, 1), round(ay, 1)])
        G.opslaan(v, f'{R}/design/tutorial/gids/{naam}.png'); G.opslaan(G.verklein(v, B // 2, H // 2), f'{R}/klein/design/tutorial/gids/{naam}.png')
        J['anims'][naam] = {'src': f'design/tutorial/gids/{naam}.png', 'n': len(C), 'stap': 1, 'k': 1, 'f': fr, 'uiterlijk': 1}; print(naam, v.size)
    json.dump(J, open(R + '/design/tutorial/gids/gids.json', 'w'), separators=(',', ':'))
