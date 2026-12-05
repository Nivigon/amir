#!/usr/bin/env python3
"""De huid als zevende zone in de zonekaarten van de Mkuki-skin (HUID in het spel: de huidtinten van de Wardrobe).

De zonekaarten (<frame>_zones.png, van tools/mkuki_spel_zones.py en tools/neer_zones.py) kennen zes kledingstukken; de
rest is doorzichtig. Dit script zet daar de huid bij in magenta #FF00FF: een pixel zonder zone, niet doorzichtig, warm
(rood >= groen >= blauw), met wat verzadiging (geen oogwit) en niet zwart. Zo kan het spel de huid apart inkleuren.

Een vol frame met een _lijf.png ernaast (het lijf zonder speer, MK_LOS) neemt de huid van dat lijf over, alleen waar het
frame hetzelfde is als het lijf: de houten speer heeft dezelfde kleuren als de huid en mag niet meekleuren. Een frame
zonder lijf (de val, NEER) gebruikt alleen de kleurregel en laat lange smalle stukken (de schacht) weg.

Draai het opnieuw na tools/mkuki_spel_zones.py en tools/neer_zones.py (die schrijven de kaarten zonder huid).
Het kan vaker: de oude huid gaat er eerst af.

  python3 tools/mkuki_huid_zone.py [--toon uit.png]

Schrijft de kaarten in karakters/amir/mkuki_spel/ en de helft in klein/ (NEAREST, zoals de andere zonescripts).
"""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIN = os.path.join(REPO, 'karakters/amir/mkuki_spel')
KLEIN = os.path.join(REPO, 'klein/karakters/amir/mkuki_spel')
HUID = (255, 0, 255)


def lees(p):
    return np.array(Image.open(p).convert('RGBA')).astype(int)


def huid(px, z):
    r, g, b, a = px[..., 0], px[..., 1], px[..., 2], px[..., 3]
    mx, mn = px[..., :3].max(-1), px[..., :3].min(-1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    vrij = z[..., 3] == 0
    return (a > 0) & vrij & (r >= g - 2) & (g >= b - 6) & (s > 0.12) & (mx > 15)


def zonder_schacht(m):
    """Lange smalle stukken eruit (de speer in een frame zonder lijf): wat na een opening van 3 px verdwijnt en niet aan
    het lijf vast zit."""
    lab, n = nd.label(m)
    if n == 0:
        return m
    groot = nd.binary_opening(m, structure=np.ones((5, 5)))
    hou = np.zeros(n + 1, bool)
    hou[np.unique(lab[groot])] = True
    hou[0] = False
    return hou[lab]


def main():
    toon = sys.argv[sys.argv.index('--toon') + 1] if '--toon' in sys.argv else None
    kaarten = sorted(p for p in glob.glob(os.path.join(SKIN, '**/*_zones.png'), recursive=True) if '/bron/' not in p)
    n = 0
    for zp in kaarten:
        fp = zp[:-10] + '.png'
        if not os.path.exists(fp):
            continue
        z = lees(zp)
        oud = np.all(z[..., :3] == HUID, -1) & (z[..., 3] > 0)
        z[oud] = 0
        px = lees(fp)
        if px.shape != z.shape:
            continue
        lp = fp[:-4] + '_lijf.png'
        if not fp.endswith(('_lijf.png', '_boven.png')) and os.path.exists(lp) and os.path.exists(lp[:-4] + '_zones.png'):
            lijf, lz = lees(lp), lees(lp[:-4] + '_zones.png')
            lz[np.all(lz[..., :3] == HUID, -1)] = 0
            m = huid(lijf, lz) & huid(px, z) & (np.abs(px - lijf).max(-1) <= 6)
        else:
            m = huid(px, z)
            if '/neer/' in zp:
                m = zonder_schacht(m)
        z[m, :3] = HUID
        z[m, 3] = 255
        Image.fromarray(z.astype(np.uint8)).save(zp, optimize=True)
        rel = os.path.relpath(zp, SKIN)
        kp = os.path.join(KLEIN, rel)
        if os.path.exists(kp):
            H, W = z.shape[:2]
            Image.fromarray(z.astype(np.uint8)).resize((max(1, W // 2), max(1, H // 2)), Image.NEAREST).save(kp, optimize=True)
        n += 1
        if toon and rel in ('idle/idle_sp.png'[:-4] + '_zones.png',):
            vis = px.copy(); vis[m] = [255, 0, 255, 255]
            Image.fromarray(vis.astype(np.uint8)).save(toon)
    print(n, 'zonekaarten met huid')


if __name__ == '__main__':
    main()
