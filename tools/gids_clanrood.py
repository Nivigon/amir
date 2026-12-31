"""De gids van de lessen in Clanrood (31-12-2026): Tom koos dit in plaats van Indigo Sage met geel.
De jas en de broek worden diep nachtblauw; de sjaal, de sjerp, de kralen en het speerlint worden het rood van Amir.
Huid, zandrand, koper en de houten speer blijven.
  python3 tools/gids_clanrood.py      kleurt de kant-en-klare vellen in design/tutorial/gids/ en klein/design/tutorial/gids/ om
Draai dit als allerlaatste, na gids_bouw.py, gids_uiterlijk.py of gids_draai.py: die maken de vellen in indigo en geel.
Een vel dat al Clanrood is slaat hij over (er zit dan geen geel meer in). Met `meet` meldt hij alleen de helderheid per vel.

Licht en schaduw blijven staan. REF is een lichte plek van de stof in idle; een vaste maat, anders verspringt de kleur tussen
twee animaties."""
import os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JAS, ROOD = (29, 33, 62), (140, 32, 26)          # het blauw was (20, 22, 44): te donker in beweging (Tom, 31-12-2026)
REF = {'jas': 0.325, 'geel': 0.68}


def zones(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; c = a[..., :3]; mx = c.max(-1); d = mx - c.min(-1) + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = d / (mx + 1e-6); z = a[..., 3] > 0
    return z & (h > 195) & (h < 280) & (s > .25), z & (h > 33) & (h < 65) & (s > .55) & (mx > .2), mx


def buren(m, r):
    # hoeveel punten van m er in het vierkant van r om elk punt liggen
    k = 2 * r + 1; c = np.pad(m.astype(np.int32), r + 1)[:-1, :-1].cumsum(0).cumsum(1)
    return c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]


def kleur(p):
    im = Image.open(p).convert('RGBA'); a = np.asarray(im).astype(np.float64) / 255
    jas, geel, v = zones(a)
    if geel.sum() < 0.002 * (a[..., 3] > 0).sum(): return None
    # de schaduw in de sjaal is okerbruin en lijkt op huid: die gaat alleen mee als hij tussen het geel ligt
    c = a[..., :3]; mx = c.max(-1); d = mx - c.min(-1); g = (c[..., 1] - c[..., 2]) / (d + 1e-6) * 60
    mag = (a[..., 3] > 0) & (mx == c[..., 0]) & (g > 24) & (g < 66) & (d / (mx + 1e-6) > .6) & ~geel
    for _ in range(6): geel = geel | (mag & (buren(geel, 1) >= 3))
    diep = (a[..., 3] > 0) & (mx == c[..., 0]) & (g > 28) & (g < 66) & (d / (mx + 1e-6) > .78) & ~geel   # zo fel is huid nooit
    for _ in range(3): geel = geel | (diep & (buren(geel, 8) >= 12))
    for m, doel, ref in ((jas, JAS, REF['jas']), (geel, ROOD, REF['geel'])):
        a[m, :3] = np.clip(np.array(doel) / 255 * np.clip(v[m] / ref, 0, 1.5)[:, None], 0, 1)
    uit = Image.fromarray((a * 255 + .5).astype(np.uint8))
    return uit, jas, geel, v


if __name__ == '__main__':
    for map_ in ('design/tutorial/gids', 'klein/design/tutorial/gids'):
        for f in sorted(os.listdir(os.path.join(ROOT, map_))):
            if not f.endswith('.png'): continue
            p = os.path.join(ROOT, map_, f); u = kleur(p)
            if u is None: print('al clanrood:', p); continue
            uit, jas, geel, v = u
            if 'meet' in sys.argv: print(map_, f, Image.open(p).mode, uit.size, np.percentile(v[jas], 70).round(3), np.percentile(v[geel], 70).round(3)); continue
            uit.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(p, optimize=True); print(p)
