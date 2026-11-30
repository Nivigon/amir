"""Nette groene stokken voor de sluipreparatie: de plaatsing uit karakters/amir/stokken/plaatsing.json (de Animeer tool),
met de vorm van de echte stok (stok_grok.jpg, zoals tools/stok_bak.py hem bakt), maar fel groen #00FF00 met een donkere
rand, zodat Tom er de Kovu-stokken op kan zetten. In plaats van het knipwerk uit stokgroen.py.

python3 stok_sluip.py set lijfmap uitmap [--marge 80]
  lijfmap  de omgekleurde frames <set>_NN.png op het Animeer-canvas (594x301)
  uitmap   per frame <set>_NN.png: stok achter, lijf, stok voor, op het canvas plus marge rondom (transparant)"""
import sys, os, json, argparse
import numpy as np
from PIL import Image
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, T)
import stok_bak as sb

ap = argparse.ArgumentParser()
ap.add_argument('set'); ap.add_argument('lijf'); ap.add_argument('uit')
ap.add_argument('--marge', type=int, default=sb.P)
o = ap.parse_args()
P, AW, AH = sb.P, sb.AW, sb.AH
os.makedirs(o.uit, exist_ok=True)

# de stok in de vorm van stok_bak, daarna groen
vol = np.array(sb.stok_maken([170, 108, 40]))
sa = vol.copy(); sa[sb.STOK_BOX[3]:, :, 3] = 0
stok = Image.fromarray(sa).crop(sb.STOK_BOX)
s = 155 / stok.width
stok = stok.resize((round(stok.width * s), round(stok.height * s * 1.15)), Image.LANCZOS)
g = np.array(stok).astype(float)
lum = g[..., :3].mean(-1) / 255
schaal = np.clip(lum / 0.55, 0, 1)
groen = np.zeros_like(g)
groen[..., 1] = 40 + 215 * schaal          # binnen fel #00FF00, de zwarte rand wordt donkergroen
groen[..., 3] = g[..., 3]
stok = Image.fromarray(groen.astype(np.uint8))
ncx = (sb.STOK_BOX[0] + sb.STOK_BOX[2]) / 2
grip = (sb.GRIP_X - ncx) * s

PL = json.load(open(os.path.join(sb.DIR, 'plaatsing.json')))


def item(L, ims, sid):
    flip, deg = L.get('flip', False), L['rot']
    oc = (L['cx'] * AW + P, L['cy'] * AH + P)
    gg = sb.draai((sb.OUD_GRIP, 0), deg, flip); gp = (oc[0] + gg[0], oc[1] + gg[1])
    v = sb.draai((grip, 0), deg, flip); nc = (gp[0] - v[0], gp[1] - v[1])
    im = stok.transpose(Image.FLIP_LEFT_RIGHT) if flip else stok
    r = im.rotate(-deg, expand=True, resample=Image.BICUBIC)
    full = Image.new('RGBA', (AW + 2 * P, AH + 2 * P))
    full.alpha_composite(r, (round(nc[0] - r.width / 2), round(nc[1] - r.height / 2)))
    sts = (ims or {}).get(sid + '|basis') or []
    def mp(p):
        q = sb.draai((-sb.OUD_W / 2 + p[0] * sb.OUD_W, -sb.OUD_H / 2 + p[1] * sb.OUD_H), deg, flip)
        return (oc[0] + q[0], oc[1] + q[1])
    full = sb.alfa_keer(full, 255 - sb.masker(sts, 'weg', mp, sb.OUD_W))
    ma = sb.masker(sts, 'achter', mp, sb.OUD_W)
    return full, sb.alfa_keer(full, ma), sb.alfa_keer(full, 255 - ma)


for i, fr in enumerate(PL['frames'][o.set]):
    lijf0 = Image.open(os.path.join(o.lijf, f'{o.set}_{i:02d}.png')).convert('RGBA')
    lijf = Image.new('RGBA', (AW + 2 * P, AH + 2 * P)); lijf.alpha_composite(lijf0, (P, P))
    delen = []
    for sid in ('stok_achter', 'stok_voor'):
        L = fr['L'].get(sid)
        if L and L.get('on', True): delen.append((L,) + item(L, fr.get('im'), sid))
    bs = (fr.get('body') or {}).get('basis') or []
    bmp = lambda p: (p[0] * AW + P, p[1] * AH + P)
    lijfz = sb.alfa_keer(lijf, 255 - sb.masker(bs, 'weg', bmp, AW))
    mv = sb.masker(bs, 'voor', bmp, AW)
    uit = Image.new('RGBA', lijf.size)
    for L, full, back, front in delen: uit.alpha_composite(full if L.get('behind') else back)
    uit.alpha_composite(lijfz)
    for L, full, back, front in delen:
        if not L.get('behind'): uit.alpha_composite(front)
    uit.alpha_composite(sb.alfa_keer(lijfz, mv))
    m = o.marge
    uit.crop((P - m, P - m, P + AW + m, P + AH + m)).save(os.path.join(o.uit, f'{o.set}_{i:02d}.png'))
print('klaar', len(PL['frames'][o.set]))
