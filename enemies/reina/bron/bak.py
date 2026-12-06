"""Reina: schilden in de frames bakken, precies zoals de schildentool ze tekent.

Gebruik:  python3 bak.py schilden.json uitmap [anim ...]
  schilden.json = de JSON uit de tool (knop "Kopieer JSON"), of auto.json als terugval.
  Leest hd.json, hd_<anim>_<n>_ng.webp (groen al weg) en rot_c.webp uit deze map.
  Schrijft uitmap/<anim>/<anim>_NNN.png (RGBA) en uitmap/reina.json.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.abspath(__file__))
VW = 311                      # virtuele breedte van de tool (canvas 933 = 311 x 3)
ROT = dict(fw=200, fh=505, cols=12, n=36)
STD = {'voor': dict(x=120, y=110, rot=-20, s=1, sq=1, **{'as': 0}, laag='voor', zicht=True, flip=False),
       'achter': dict(x=175, y=105, rot=15, s=0.9, sq=1, **{'as': 180}, laag='achter', zicht=True, flip=False)}


def hoek(a, b, t):
    d = ((b - a + 540) % 360) - 180
    return a + d * t


def staat(keys, w, i):
    """Zelfde interpolatie als staat() in de tool."""
    k = {int(x): v for x, v in keys.get(w, {}).items()}
    if not k:
        return dict(STD[w])
    if i in k:
        return dict(k[i])
    n = sorted(k)
    lo = max([x for x in n if x < i], default=None)
    hi = min([x for x in n if x > i], default=None)
    if lo is None:
        return dict(k[hi])
    if hi is None:
        return dict(k[lo])
    A, B, t = k[lo], k[hi], (i - lo) / (hi - lo)
    L = lambda p, q: p + (q - p) * t
    return dict(x=L(A['x'], B['x']), y=L(A['y'], B['y']), rot=hoek(A['rot'], B['rot'], t), s=L(A['s'], B['s']),
                sq=L(A.get('sq', .75), B.get('sq', .75)), **{'as': (hoek(A.get('as', 0), B.get('as', 0), t) + 360) % 360},
                gum=A.get('gum', []), laag=A['laag'], zicht=A['zicht'] and B['zicht'], flip=A.get('flip', False))


def schildLaag(st, rot, fw, fh):
    """Het schild als RGBA-laag ter grootte van het frame (bronpixels)."""
    k = fw / VW
    i = round(((st.get('as', 0) % 360 + 360) % 360) / 360 * ROT['n']) % ROT['n']
    bron = rot.crop(((i % ROT['cols']) * ROT['fw'], (i // ROT['cols']) * ROT['fh'],
                     (i % ROT['cols'] + 1) * ROT['fw'], (i // ROT['cols'] + 1) * ROT['fh']))
    h = 55 * st['s'] * k
    w = h * ROT['fw'] / ROT['fh'] * st.get('sq', 1)
    sch = bron.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)
    if st.get('flip'):
        sch = sch.transpose(Image.FLIP_LEFT_RIGHT)
    sch = sch.rotate(-st['rot'], resample=Image.BICUBIC, expand=True)   # canvas draait met de klok mee
    laag = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
    laag.alpha_composite(sch, (round(st['x'] * k - sch.width / 2), round(st['y'] * k - sch.height / 2)))
    gum = st.get('gum') or []
    if gum:
        m = Image.new('L', (fw, fh), 255)
        d = ImageDraw.Draw(m)
        for x, y, r in gum:
            d.ellipse((x * k - r * k, y * k - r * k, x * k + r * k, y * k + r * k), fill=0)
        a = np.minimum(np.asarray(laag.getchannel('A')), np.asarray(m))
        laag.putalpha(Image.fromarray(a))
    return laag


def main():
    data = json.load(open(sys.argv[1]))
    anims = data.get('anims', data)          # tool-JSON heeft "anims", auto.json niet
    uit = sys.argv[2]
    hd = json.load(open(os.path.join(HIER, 'hd.json')))
    rot = Image.open(os.path.join(HIER, 'rot_c.webp')).convert('RGBA')
    meta = dict(fps=24, anims={})
    alleen = sys.argv[3:]
    for nm, h in hd.items():
        if alleen and nm not in alleen:
            continue
        keys = anims.get(nm, {})
        os.makedirs(os.path.join(uit, nm), exist_ok=True)
        vellen = [Image.open(os.path.join(HIER, s.replace('.webp', '_ng.webp'))).convert('RGBA') for s in h['sheets']]
        voeten = []
        ankers = []
        for f in range(h['n']):
            v = vellen[f // h['per']]
            q = f % h['per']
            x0, y0 = (q % h['cols']) * h['fw'], (q // h['cols']) * h['fh']
            fr = v.crop((x0, y0, x0 + h['fw'], y0 + h['fh']))
            st = {w: staat(keys, w, f) for w in ('voor', 'achter')}
            out = Image.new('RGBA', fr.size, (0, 0, 0, 0))
            for w in ('voor', 'achter'):
                if st[w]['laag'] == 'achter' and st[w]['zicht']:
                    out.alpha_composite(schildLaag(st[w], rot, h['fw'], h['fh']))
            out.alpha_composite(fr)
            for w in ('voor', 'achter'):
                if st[w]['laag'] != 'achter' and st[w]['zicht']:
                    out.alpha_composite(schildLaag(st[w], rot, h['fw'], h['fh']))
            out.save(os.path.join(uit, nm, f'{nm}_{f:03d}.png'))
            a = np.asarray(fr.getchannel('A')) > 128
            rij = np.where(a.any(1))[0]
            voeten.append(int(rij[-1]) if len(rij) else h['fh'])
            onder = a[max(0, voeten[-1] - 14):voeten[-1] + 1]
            kol = np.where(onder.any(0))[0]
            ankers.append(int((kol[0] + kol[-1]) / 2) if len(kol) else h['fw'] // 2)
        meta['anims'][nm] = dict(n=h['n'], w=h['fw'], h=h['fh'], voet=int(np.median(voeten)), voetx=ankers)
        print(nm, h['n'])
    json.dump(meta, open(os.path.join(uit, 'reina.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
