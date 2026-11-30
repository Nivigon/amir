"""Reinier v2 naar het spel: elke set als losse webp's plus reinier2.json.
Alles eerst in gs (het podium van de grijp, grond 470), dan maal C naar exportpixels (E).
Anker 0 = de teen van de voorste voet in de vechtstand aan het begin van de kap."""
import numpy as np, json, os, shutil, sys
from PIL import Image
from scipy import ndimage
exec(open('/home/claude/werk/rei2/stage.py').read())
AP = '/home/claude/werk/amirplaats'
UIT = '/home/claude/amir/enemies/reinier2'
C = 1.3                                    # gs -> exportpixels
W_PER_E = (277 / 251) / C                  # wereld (Amir-spritepixels) per exportpixel

# ---- de groene bijl als staal en hout ----
def kleur(a):
    a = a.copy(); r, g, b, al = [a[..., i].astype(float) for i in range(4)]
    gr = (al > 20) & (g > r + 25) & (g > b + 25)
    if not gr.any(): return a
    dik = max(3, int(round(min(a.shape[:2]) / 90)))
    blad = ndimage.binary_opening(gr, structure=np.ones((dik * 2 + 1, dik * 2 + 1)))
    blad = ndimage.binary_dilation(blad, iterations=1) & gr
    L = np.clip(g / 200.0, 0.25, 1.25)
    staal = np.stack([150 * L, 152 * L, 158 * L], -1)
    hout = np.stack([118 * L, 78 * L, 44 * L], -1)
    nieuw = np.where(blad[..., None], staal, hout)
    rand = (al > 20) & (g > r + 8) & (g > b + 8) & ~gr     # de groene zweem op de randen
    rgb = a[..., :3].astype(float)
    rgb[gr] = nieuw[gr]
    grijs = rgb[rand].mean(-1, keepdims=True)
    rgb[rand] = grijs * np.array([1.0, 0.85, 0.7]) * 0.9
    a[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    return a

def hng(a):
    r, g, b, al = [a[..., i].astype(int) for i in range(4)]
    m = (al > 128) & ~((g > r + 30) & (g > b + 30)); ys, xs = np.nonzero(m); return ys.min(), ys.max()

# een frame: (RGBA-array in gs-maat, x0, y0) in gs, x t.o.v. anker 0
def uit_kap(fr, extra=1.0):
    a, s, toex, dx, dy = fr.info['rec']
    a = kleur(a); sc = s * F_K * extra
    im = Image.fromarray(a).resize((max(1, round(a.shape[1] * sc)), max(1, round(a.shape[0] * sc))), Image.LANCZOS)
    m = a[..., 3] > 128; y1 = np.nonzero(m)[0].max()
    x0 = (X - toex * s + dx - X) * F_K - toex * s * F_K * (extra - 1)
    y0 = GS_G + dy * F_K - y1 * sc
    return np.array(im), x0, y0

frames_gs = {}
def zet(naam, arr, x0, y0):
    frames_gs[naam] = (arr, x0, y0)

# vechtstand: de 28 beelden van idle_adem_v3
for i in range(28):
    zet(f'i{i}', *uit_kap(frames[i]))
# kap: 35 .. 91 (h1, h2, de klap en de nazak), uniek per bron
def recsleutel(fr):
    a, s, toex, dx, dy = fr.info['rec']; return (id(a), round(s, 5), round(toex, 2), dx, dy)
kapvolg = []; gezien = {}
for i in range(35, 92):
    k = recsleutel(frames[i])
    if k not in gezien:
        gezien[k] = f'k{len(gezien)}'; zet(gezien[k], *uit_kap(frames[i]))
    kapvolg.append(gezien[k])
# trekken: 92 .. 188, iets kleiner (de clip zoomt in): van 1 naar 0,875 over de eerste 12 beelden
trekvolg = []; tz = {}
for i in range(92, 189):
    e = 1 - 0.125 * min(1, (i - 92) / 12)
    k = recsleutel(frames[i]) + (round(e, 3),)
    if k not in tz:
        tz[k] = f't{len(tz)}'; zet(tz[k], *uit_kap(frames[i], e))
    trekvolg.append(tz[k])

# ren: ren_E, ruw maal 0,70, de romp boven de romp van de vechtstand
def romp(arr, x0):
    m = arr[..., 3] > 128; ys, xs = np.nonzero(m); top = ys.min(); h = ys.max() - top
    sel = ys < top + 0.35 * h; return x0 + xs[sel].mean()
rid, rx0, ry0 = frames_gs['i0']; rompI = romp(rid, rx0)
for i in range(8):
    a = kleur(np.array(Image.open(f'/home/claude/werk/vid/ren_E/r_{i:02d}.png').convert('RGBA')))
    im = np.array(Image.fromarray(a).resize((round(a.shape[1] * 0.70), round(a.shape[0] * 0.70)), Image.LANCZOS))
    m = im[..., 3] > 128; yb = np.nonzero(m)[0].max()
    xs = romp(im, 0)
    zet(f'r{i}', im, rompI - xs, GS_G - yb)

# ---- de grijp: lagen uit amirplaats (gs), uitgelijnd op het trekbeeld dat er het meest op lijkt ----
AUTO = json.load(open(f'{AP}/auto.json'))
def laag(p):
    im = Image.open(p).convert('RGBA'); bb = im.getbbox(); arr = kleur(np.array(im.crop(bb)))
    return arr, bb[0], bb[1]
grijp = [laag(f'{AP}/r/{n:02d}.png') for n in range(AUTO['n'])]
OPP = {k: laag(f'{AP}/o2/{k}.png') for k in ['o0', 'o1', 'o2'] + [f'i{j:02d}' for j in range(29)]}
def masker(arr, x0, y0, ox=1200, W_=2600, H_=700):
    c = np.zeros((H_, W_), bool); m = arr[..., 3] > 128; ys, xs = np.nonzero(m)
    xs = xs + int(round(x0)) + ox; ys = ys + int(round(y0)); ok = (xs >= 0) & (xs < W_) & (ys >= 0) & (ys < H_)
    c[ys[ok], xs[ok]] = True; return c
a0, gx0, gy0 = grijp[0]
def voetx(arr, x0):
    m = arr[..., 3] > 128; ys, xs = np.nonzero(m); return x0 + xs[ys > ys.max() - 20].mean()
best = None
for j, naam in enumerate(trekvolg):
    if j < 30 or j > 75 or (j % 2): continue                 # het stuk waar de bijl nog vastzit
    ta, tx, ty = frames_gs[naam]; mt = masker(ta, tx, ty)[::3, ::3]
    d0 = int(voetx(ta, tx) - voetx(a0, gx0))
    for dx in range(d0 - 240, d0 + 240, 6):
        mg = masker(a0, gx0 + dx, gy0)[::3, ::3]
        v = (mg & mt).sum() / max(1, (mg | mt).sum())
        if best is None or v > best[0]: best = (v, j, dx)
print('grijp vanaf trekbeeld', best)
_, JG, SHIFT = best
for n, (arr, x, y) in enumerate(grijp): zet(f'g{n}', arr, x + SHIFT, y)
for k, (arr, x, y) in OPP.items(): zet('p' + k, arr, x + SHIFT, y)
BIJL = Image.open(f'{AP}/bijl_groot.png').convert('RGBA'); barr = kleur(np.array(BIJL))
zet('bijl', barr, 647 + SHIFT, 470 - barr.shape[0])
# het blad van de kap in de grond (voor de treffer en de stofwolk): het laagste groene punt links in de nazak
a_, s_, toex_, dx_, dy_ = frames[85].info['rec']
gm = (a_[..., 1].astype(int) > a_[..., 0] + 40) & (a_[..., 1].astype(int) > a_[..., 2] + 40) & (a_[..., 3] > 128)
ys_, xs_ = np.nonzero(gm); KAPBLAD = (X - toex_ * s_ + dx_ - X) * F_K + xs_.mean() * s_ * F_K

# ---- Amir in de grijp: plek per beeld (Tom), van linksboven van het plaatje naar zijn anker (voeten, midden) ----
P = json.load(open(f'{AP}/tom_v1.json'))['per_beeld']
for n in range(len(P), AUTO['n']):
    a = AUTO['auto'][n]; P.append([n, a['x'], a['y'], a['p'], 'voor'])
def anker(pad, p):
    im = Image.open(pad).convert('RGBA'); bb = im.getbbox()
    ib = Image.open('/home/claude/amir/karakters/amir/mkuki_spel/idle/idle_ns.png').convert('RGBA').getbbox()
    k = 251 / (ib[3] - ib[1])
    bw = (bb[2] - bb[0]) * k; ax = (297 - bb[0]) * k; ay = (297 - bb[1]) * k
    return bw - ax, ay                                          # geflipt: hij kijkt naar Reinier
ANK = {'staan': anker('/home/claude/amir/karakters/amir/mkuki_spel/idle/idle_ns.png', 'staan'),
       'hang': anker('/home/claude/amir/karakters/amir/mkuki_spel/beweging/neer/neer_00.png', 'hang')}
amir = []
for n, x, y, p, l in P:
    ax, ay = ANK[p]
    amir.append({'p': p, 'x': round((x + ax + SHIFT) * C, 1), 'h': round((470 - (y + ay)) * C, 1), 'voor': l == 'voor'})

# ---- wegschrijven ----
# Geen opfrisstap hier: deze uitvoer is de invoer van tools/rei2_kleur.py (die zet hem in enemies/reinier2/bron/), en
# rei2_kleur frist elk beeld op vlak voor zijn eigen webp (tools/rei2_opfris.py). Hier al opfrissen zou dubbel zijn, en
# het omkleuren zou de extra kleur in de kleren weer wegnemen. Na een export: rei2_kleur.py, dan rei2_kleur.py --midden.
shutil.rmtree(UIT, ignore_errors=True); os.makedirs(UIT)
meta = {'C': C, 'wPerE': round(W_PER_E, 5), 'f': {}}
for naam, (arr, x0, y0) in frames_gs.items():
    im = Image.fromarray(arr); bb = im.getbbox(); im = im.crop(bb)
    im = im.resize((max(1, round(im.width * C)), max(1, round(im.height * C))), Image.LANCZOS)
    im.save(f'{UIT}/{naam}.webp', quality=88, method=4)
    meta['f'][naam] = [round((x0 + bb[0]) * C, 1), round((y0 + bb[1] - GS_G) * C, 1), im.width, im.height]
iy0, iy1 = hng(frames_gs['i0'][0])
meta['fig'] = round((iy1 - iy0) * C, 1)
meta['kap'] = kapvolg; meta['trek'] = trekvolg; meta['grijpVan'] = JG
meta['kapBlad'] = round(KAPBLAD * C, 1)
meta['amir'] = amir
meta['grijpN'] = AUTO['n']
json.dump(meta, open(f'{UIT}/reinier2.json', 'w'))
print('frames', len(frames_gs), 'fig', meta['fig'], 'kap', len(kapvolg), 'trek', len(trekvolg), 'blad', meta['kapBlad'])
