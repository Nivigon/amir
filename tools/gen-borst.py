#!/usr/bin/env python3
"""Meet per frame van Amir waar zijn borst zit, voor de krachten van het amulet (WARDK in de HTML, notities/amulet.md).

De effecten schieten uit zijn borst, dus dat punt moet met elke animatie meelopen. Per frame: het zwaartepunt van zijn
vachtje, een stuk richting zijn middel (de bovenkant van de paarse broek). Zit een kleur er niet genoeg in, dan het gemiddelde
van de buurframes. De uitkomst is een deel van de breedte en hoogte van het plaatje, dus hij klopt ook voor klein/ en voor de
varianten van de stokken (die staan op hetzelfde canvas: de HTML zoekt ze op onder stokken/).

    python3 tools/gen-borst.py                 schrijft karakters/amir/borst.json
    python3 tools/gen-borst.py --kijk map      ook contactvellen met een stip op de borst
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = 'karakters/amir'
OVER = ('bron', 'amulet', 'mkuki_spel', 'tau', 'tau1_spel', 'mikrig', 'trap')
SJAAL = (BRON + '/aanval/shove', BRON + '/idle/flex', BRON + '/flinch')


def mappen():
    for d, sub, fs in os.walk(os.path.join(ROOT, BRON)):
        sub[:] = sorted(s for s in sub if s not in OVER and not s.startswith('stokken_'))
        fs = sorted(f for f in fs if f.endswith('.png'))
        if fs:
            yield os.path.relpath(d, ROOT).replace(os.sep, '/'), fs


def meet(pad, sjaal=False):
    a = np.asarray(Image.open(pad).convert('RGBA')).astype(int)
    h, w = a.shape[:2]
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    vol = al > 200
    vacht = vol & (r > 165) & (g > 125) & (b > 80) & (r - b > 35) & (r - b < 130) & (r - g < 70)
    broek = vol & (b > r + 8) & (r > g + 10) & (b > 60) & (b < 170)
    lijf = max(1, int(vol.sum()))
    if vacht.sum() < lijf * 0.02:
        return None
    vy, vx = np.nonzero(vacht)
    if sjaal:                                       # de duw en de flex: een rode sjaal en een lendendoek van dezelfde kleur als de vacht
        doek = np.array([np.median(vx), np.median(vy)])
        ry, rx = np.nonzero(vol & (r > 95) & (g < 45) & (b < 50) & (np.indices(r.shape)[0] < doek[1]))
        if len(rx) < 10:
            return None
        d = np.hypot(rx - doek[0], ry - doek[1])
        n = np.argsort(d)[:max(10, len(d) // 3)]    # de sjaal, niet de wimpel aan de speer (die is verder weg)
        k = 0.45 if 'shove' in pad or 'flinch' in pad else 0.2           # in de duw buigt hij voorover: verder naar zijn middel
        p = np.array([rx[n].mean(), ry[n].mean()]) * (1 - k) + doek * k
        return [round(p[0] / w, 3), round(p[1] / h, 3)]
    if broek.sum() < lijf * 0.04:                   # geen broek te vinden (een donkere): alleen de vacht
        return [round(np.median(vx) / w, 3), round(np.median(vy) / h, 3)]
    v = np.array([np.median(vx), np.median(vy)])
    by, bx = np.nonzero(broek)
    d = np.hypot(bx - v[0], by - v[1])
    n = np.argsort(d)[:max(10, len(d) // 12)]       # het stuk broek het dichtst bij de vacht: zijn middel
    m = np.array([bx[n].mean(), by[n].mean()])
    p = v + (m - v) * 0.25
    return [round(p[0] / w, 3), round(p[1] / h, 3)]


def main():
    kijk = sys.argv[sys.argv.index('--kijk') + 1] if '--kijk' in sys.argv else None
    uit, mis = {}, []
    for d, fs in mappen():
        rij = [meet(os.path.join(ROOT, d, f), d in SJAAL) for f in fs]
        goed = [i for i, p in enumerate(rij) if p]
        if not goed:
            mis.append(d)
            continue
        for i, p in enumerate(rij):
            if p is None:
                j = min(goed, key=lambda k: abs(k - i))
                rij[i] = rij[j]
                mis.append(d + '/' + fs[i])
        uit[d] = {f[:-4]: p for f, p in zip(fs, rij)}
        if kijk:
            os.makedirs(kijk, exist_ok=True)
            n = len(fs); k = min(8, n); vel = Image.new('RGB', (k * 200, ((n + k - 1) // k) * 170), (110, 120, 130))
            for i, f in enumerate(fs):
                im = Image.open(os.path.join(ROOT, d, f)).convert('RGBA')
                im.thumbnail((200, 170))
                x, y = (i % k) * 200, (i // k) * 170
                vel.paste(im, (x, y), im)
                px, py = x + rij[i][0] * im.width, y + rij[i][1] * im.height
                ImageDraw.Draw(vel).ellipse((px - 4, py - 4, px + 4, py + 4), fill=(0, 255, 90), outline=(0, 0, 0))
            vel.save(os.path.join(kijk, d[len(BRON) + 1:].replace('/', '_') + '.png'))
    # de klem-ren is Mkuki (geen vacht om te meten): die punten staan er met de hand in (notities/ren.md) en blijven
    oud = os.path.join(ROOT, BRON, 'borst.json')
    if os.path.exists(oud):
        for d, v in json.load(open(oud)).items():
            if d.endswith('/run/klem'): uit[d] = v
    with open(oud, 'w') as f:
        json.dump(uit, f, separators=(',', ':'), sort_keys=True)
        f.write('\n')
    print(sum(len(v) for v in uit.values()), 'frames,', 'van de buren of zonder meting:', len(mis))
    for m in mis:
        print('  ', m)


main()
