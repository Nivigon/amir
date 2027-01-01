#!/usr/bin/env python3
"""De gids van de lessen in Zon en bot (Tom, 31-12-2026): botwitte jas, rode sjaal en sjerp, donkere broek, okeren bies. In nachtblauw met
rood leek hij precies op de gewone bandiet.
    python3 tools/gids_zonenbot.py [animatie ...]

Draai dit als allerlaatste, na gids_bouw.py, gids_uiterlijk.py en gids_draai.py. Die maken de vellen in volle kleur in indigo en geel
(png); dit script kleurt ze om, slaat ze op als webp (ook in klein/), haalt de png weg en zet het nieuwe pad in gids.json. Nooit terug
naar 256 kleuren: daar werd hij korrelig van.

Hoe: elk beeld drie keer vergroot, dan per punt: jas (tint 215) of broek (tint 248, gids_kleur.py houdt ze uit elkaar), geel is de sjaal,
en de lichte rand langs jas en broek is de bies. Daarna weer verkleind, zo blijven de randen zacht. Licht en schaduw blijven staan.
Blauwe glans in zijn haar wordt gewoon donker haar."""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from gids_bouw import ROOT, verklein
import gids_uiterlijk as U

JAS, ROOD, BROEK, BIES = (196, 176, 142), (150, 34, 27), (62, 48, 42), (150, 92, 36)
# een paar plekken met de hand: animatie en beeld, dan een vak (x0, y0, x1, y1) en of de stof daar broek is
VAST = {('groot', 18): [(0, 0, 999, 118, False)],          # stukje jas onder zijn arm
        ('sluip', 35): [(0, 75, 60, 999, True)]}           # enkel van het voorste been
REF = {'jas': 0.325, 'geel': 0.68, 'bies': 0.72}      # een lichte plek van de stof; een vaste maat, anders verspringt de kleur
LIJN = (30, 20, 16)
Z, GRENS, KWALITEIT, M = 3, 236, 90, 4                # keer vergroten, tint tussen jas en broek, webp, rand


def groter(im):
    a = np.asarray(im).astype(np.float32) / 255; pm = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]])
    k = np.dstack([np.asarray(Image.fromarray(pm[..., i]).resize((im.width * Z, im.height * Z), Image.LANCZOS)) for i in range(4)])
    al = np.clip(k[..., 3], 0, 1); rgb = np.clip(k[..., :3] / np.maximum(al, 1e-3)[..., None], 0, 1); rgb[al < .01] = 0
    return np.dstack([rgb, al]).astype(np.float64)


def buren(m, r):
    k = 2 * r + 1; c = np.pad(m.astype(np.int32), r + 1)[:-1, :-1].cumsum(0).cumsum(1)
    return c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]


def groot_genoeg(m, n):
    l, _ = ndi.label(m); t = np.bincount(l.ravel()) / Z / Z; t[0] = 0; return (t > n)[l]


def zones(a, hoofd, vast=(), veeg=False):
    c = a[..., :3]; mx = c.max(-1); mn = c.min(-1); d = mx - mn + 1e-6; r, g, b = c[..., 0], c[..., 1], c[..., 2]; zicht = a[..., 3] > 0
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; s = d / (mx + 1e-6)
    stof = zicht & (h > 195) & (h < 290) & (s > .25)
    geel = zicht & (h > 33) & (h < 65) & (s > .55) & (mx > .2)
    # de schaduw in de sjaal is okerbruin en lijkt op huid: die gaat alleen mee als hij tussen het geel ligt
    gl = (g - b) / d * 60
    mag = zicht & (mx == r) & (gl > 24) & (gl < 66) & (s > .6) & ~geel
    for _ in range(6): geel = geel | (mag & (buren(geel, 1) >= 3))
    diep = zicht & (mx == r) & (gl > 28) & (gl < 66) & (s > .78) & ~geel
    for _ in range(3): geel = geel | (diep & (buren(geel, 8) >= 12))
    haar = np.zeros_like(stof)
    if hoofd is not None:
        yy, xx = np.mgrid[0:mx.shape[0], 0:mx.shape[1]] / Z; dicht = np.hypot(yy - hoofd[1], xx - hoofd[0]) < 36
        l, n = ndi.label(stof)
        if n:
            t = np.bincount(l.ravel()); bij = np.bincount(l.ravel(), dicht.ravel()); weg = (bij > .75 * t) & (t < 700 * Z * Z); weg[0] = False
            haar = weg[l]; stof &= ~haar
    j = stof & ~geel
    # jas of broek: per vlek de tint, uitgesmeerd over de buren (in het donker zegt één punt weinig)
    f = lambda x: ndi.gaussian_filter(x, 1.5 * Z)
    w = j * np.minimum(d, .3); br = j & (f(h * w) / np.maximum(f(w), 1e-5) > GRENS)
    for deel, naar in ((br, False), (j & ~br, True)):
        l, n = ndi.label(deel); t = np.bincount(l.ravel()) / Z / Z; vakken = ndi.find_objects(l)
        for i in np.where(t < 600)[0]:
            if not i: continue
            sl = tuple(slice(max(0, q.start - 6), q.stop + 6) for q in vakken[i - 1]); m = l[sl] == i
            ring = ndi.binary_dilation(m, iterations=4) & ~m; rond = ring & j[sl]
            if rond.sum() <= max(12, (.4 if t[i] >= 40 else .1) * ring.sum()): continue
            aan = br[sl][rond].mean() if naar else 1 - br[sl][rond].mean()
            if aan > (.5 if t[i] < 40 else .85): br[sl][m] = naar      # een eiland zonder zwarte lijn eromheen hoort bij de rest
    for x0, y0, x1, y1, is_broek in vast: v = np.s_[y0 * Z:y1 * Z, x0 * Z:x1 * Z]; br[v] = is_broek & j[v]
    # snippers los van de stof (blauwe spikkels op de schacht) doen niet mee; de grijze glans op de broek juist wel
    ver = ~ndi.binary_dilation(groot_genoeg(j, 60), iterations=13 * Z); jas = j & ~br & ~ver; br = br & ~ver
    grijs = zicht & (b >= r * .97) & (mx < .6) & ~geel & ~haar
    if veeg:      # de sprong: Grok liet de stof in snelle beelden uitlopen tot blauwgrijs; dat hoort bij de stof die het dichtst bij ligt
        grijs = zicht & (b >= r * .9) & (mx > .1) & (mx < .75) & ~geel & ~haar; nb = ndi.distance_transform_edt(~groot_genoeg(br, 60)) > ndi.distance_transform_edt(~groot_genoeg(jas, 60))
        for _ in range(12): jas = jas | (ndi.binary_dilation(jas, iterations=2) & grijs & nb & ~br)
        grijs &= ~nb
    for _ in range(40 if veeg else 12): br = br | (ndi.binary_dilation(br, iterations=2) & grijs & ~jas)
    donker = (mx < .16) & zicht & ~geel & ~haar
    jas = ndi.binary_closing(jas, iterations=4) & ~geel & ~br & (donker | j | jas)
    bies = ndi.binary_dilation(groot_genoeg(jas | br, 150), iterations=14) & ~jas & ~br & ~geel & (mx > .42) & (s < .66) & (r > b * 1.2)
    if hoofd is not None: bies &= ~dicht
    bies = groot_genoeg(ndi.binary_opening(ndi.binary_closing(bies, iterations=3)), 14) & ~jas & ~br & ~geel
    kan = (mx > .3) & (s < .62) & (r > b * 1.15) & ndi.binary_dilation(jas | br, iterations=12) & ~jas & ~br & ~geel      # de bies in de schaduw
    if hoofd is not None: kan &= ~dicht
    bies = bies | (ndi.binary_dilation(ndi.binary_dilation(bies, iterations=1), iterations=24, mask=kan) & kan)
    # vlekjes midden in de jas krijgen de helderheid van de stof eromheen
    gat = ndi.binary_fill_holes(jas) & ~jas & ~geel & ~br & ~bies; gat &= ~groot_genoeg(gat, 110 if veeg else 45)
    f = lambda x: ndi.gaussian_filter(x, 2 * Z); mx = np.where(gat, f(mx * jas) / np.maximum(f(jas.astype(float)), 1e-3), mx); jas |= gat
    rest = zicht & (h > 72) & (h < 290) & (s > .25) & ~jas & ~br & ~geel & ~haar
    return jas, br, geel, bies, haar, rest, mx


def kleur(t):
    im, vast, veeg = t; k = U.kop(np.asarray(im)); a = groter(im)
    # de rand van het figuur: draadjes dunner dan anderhalve punt (resten van de groene speer) weg, en de trapjes glad
    A = a[..., 3] > .4; A &= ndi.binary_dilation(ndi.binary_opening(A, iterations=2), iterations=3); A = groot_genoeg(A, 40)
    a[..., 3] = np.clip((ndi.gaussian_filter(np.where(A, a[..., 3], 0), 1.6) - .5) * 2.4 + .5, 0, 1)
    jas, br, geel, bies, haar, rest, v = zones(a, k and (k[3], k[4]), vast, veeg)
    def zet(m, doel, ref, macht=1, top=1.5): a[m, :3] = np.clip(np.array(doel) / 255 * np.clip((v[m] / ref) ** macht, 0, top)[:, None], 0, 1)
    zet(jas, JAS, REF['jas'], .72, 1.22); zet(br, BROEK, REF['jas']); zet(geel, ROOD, REF['geel']); zet(bies, BIES, REF['bies'])
    # op de lichte stof viel op dat de zwarte lijn aan de buitenkant steeds onderbroken was: daar loopt hij nu door
    d = ndi.distance_transform_edt(a[..., 3] > .5); lijn = np.clip(1.9 - d / Z, 0, 1) * ndi.gaussian_filter((jas | bies).astype(float), 1.2)
    a[..., :3] += (np.array(LIJN) / 255 - a[..., :3]) * (np.clip(lijn * 1.3, 0, 1) * .9)[..., None]
    a[rest, :3] = a[rest, :3].mean(-1, keepdims=True) * np.array([1.2, .95, .85])      # verdwaald blauw en groen
    a[haar, :3] = (a[haar, :3].mean(-1, keepdims=True) * .55 * np.array([1.05, 1, 1.02]))
    return verklein(Image.fromarray((a * 255 + .5).astype(np.uint8)), im.width, im.height)


def anim(a, A, pool):
    pad = os.path.join(ROOT, A['src']); vel = Image.open(pad).convert('RGBA'); uit = Image.new('RGBA', vel.size)
    vak = {}; cel = []
    for k, f in enumerate(A['f']): vak.setdefault(tuple(f[:4]), k)
    for (x, y, w, h), k in vak.items():
        c = Image.new('RGBA', (w + 2 * M, h + 2 * M)); c.paste(vel.crop((x, y, x + w, y + h)), (M, M)); cel.append((c, VAST.get((a, k), ()), a == 'sprong'))
    for (x, y, w, h), c in zip(vak, pool.imap(kleur, cel, 2)): uit.paste(c.crop((M, M, M + w, M + h)), (x, y))
    naar = A['src'][:-4] + '.webp'
    for v, p in ((uit, naar), (verklein(uit, uit.width // 2, uit.height // 2), 'klein/' + naar)):
        v.save(os.path.join(ROOT, p), quality=KWALITEIT, alpha_quality=100, method=6)
    for p in (A['src'], 'klein/' + A['src']):
        if os.path.exists(os.path.join(ROOT, p)): os.remove(os.path.join(ROOT, p))
    A['src'] = naar; print(a, uit.size, os.path.getsize(os.path.join(ROOT, naar)) // 1024, 'KB', flush=True)


if __name__ == '__main__':
    pad = os.path.join(ROOT, 'design/tutorial/gids/gids.json'); J = json.load(open(pad))
    with Pool(os.cpu_count()) as p:
        for a in (sys.argv[1:] or J['anims']):
            if J['anims'][a]['src'].endswith('.webp'): print(a, 'is al klaar'); continue
            anim(a, J['anims'][a], p); json.dump(J, open(pad, 'w'), separators=(',', ':'))
