#!/usr/bin/env python3
"""Waar een stok voor Amirs borst langs gaat, gaat hij ook voor het amulet langs (notities/amulet-dragen.md).

De stokken zitten in de speelframes gebakken, dus het amulet wordt er in het spel overheen getekend. Dit script vergelijkt
elk stokframe met het lijf zonder stokken (stokken/bron/lijf/) en zet wat daar voor het lijf ligt in het masker van het
amulet, samen met de armen en vuisten (amulet/bron/arm/, met de hand gezet). Zonder overlap komt er geen masker.

    python3 tools/amulet_masker.py [map]     map: waar de stokframes staan (standaard karakters/amir/stokken)

Draai het opnieuw na elke stok_bak.py. De ren, de idles op de schouders (geen los lijf in de repo) en de lage slag (schuift per frame) hebben een vast masker.
Schrijft amulet/masker/stokken/... en het veld m in amulet/amulet.json. Daarna gen-klein.py en gen-offline-manifest.py.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stok_bak as sb

A = os.path.join(sb.ROOT, 'karakters', 'amir')
W, H, DX, DY = 511, 384, 1, 82                 # het canvas van STOK, en de Animeer tool daarin (nagemeten)


def schrijf_amulet(pad, J):
    """amulet.json met een regel per frame, zodat een wijziging leesbaar blijft (ook gebruikt door tools/flinch_bak.py)."""
    blok = lambda D: '{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in D.items()) + '\n}'
    kop = json.dumps({k: v for k, v in J.items() if k not in ('frames', 'vuur')}, separators=(',', ':'))[:-1]
    uit = kop + ',\n"frames":' + blok(dict(sorted(J['frames'].items()))) + (',\n"vuur":' + blok(J['vuur']) if 'vuur' in J else '') + '}\n'
    with open(pad, 'w') as f:
        f.write(uit)


def main():
    bron = sys.argv[1] if len(sys.argv) > 1 else sb.DIR
    pad = os.path.join(A, 'amulet', 'amulet.json')
    J = json.load(open(pad)); n = 0
    for sl, d in J['frames'].items():
        dl = sl.split('/')
        if dl[0] != 'stokken' or dl[1] in ('rennen', 'laag', 'idle', 'idle_in', 'idle_draai'): continue
        zet, i = dl[1], int(dl[2].rsplit('_', 1)[1])
        lijfnaam = f'draaislag_{sb.DRAAITERUG[i]:02d}' if zet == 'draaiterug' else f'{zet}_{i:02d}'
        lp = os.path.join(sb.DIR, 'bron', 'lijf', lijfnaam + '.png')
        m = np.zeros((H, W), np.uint8)
        arm = os.path.join(A, 'amulet', 'bron', 'arm', sl + '.png')
        if os.path.exists(arm): m = np.array(Image.open(arm).getchannel('A'))
        if os.path.exists(lp) and d['l'] == 'v':
            l = sb.olijf_weg(Image.open(lp).convert('RGBA'))
            if zet in sb.GESPIEGELD: l = l.transpose(Image.FLIP_LEFT_RIGHT)
            lijf = Image.new('RGBA', (W, H)); lijf.alpha_composite(l.crop((0, 0, W - DX, sb.AH)), (DX, DY))
            f = np.array(Image.open(os.path.join(bron, zet, dl[2] + '.png')).convert('RGBA')).astype(int); l = np.array(lijf).astype(int)
            los = (np.abs(f[..., :3] - l[..., :3]).max(2) > 22) & (l[..., 3] > 200) & (f[..., 3] > 200)
            los = ndimage.binary_opening(ndimage.binary_closing(los, iterations=1), iterations=1)
            buiten = (l[..., 3] < 60) & (f[..., 3] > 120)                       # een stok naast het lijf: alleen als hij aan een stok ervoor vastzit
            lab, k = ndimage.label(los | buiten)
            goed = [q for q in range(1, k + 1) if (los & (lab == q)).sum() > 25]
            stok = Image.fromarray((np.isin(lab, goed) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
            m = np.maximum(m, np.array(stok))
        w = d['w'] * W * 0.75; cx, cy = d['x'] * W, d['y'] * H                   # alleen rond het amulet
        yy, xx = np.mgrid[:H, :W]; m = np.where(np.hypot(xx - cx, yy - cy) < w * 1.4, m, 0).astype(np.uint8)
        uit = os.path.join(A, 'amulet', 'masker', sl + '.png')
        im = np.array(Image.open(os.path.join(A, 'amulet', d.get('beeld', 'slang') + '.png')).getchannel('A').resize((max(1, round(d['w'] * W)), max(1, round(d['w'] * W * J['verhouding'])))))
        v = Image.new('L', (W, H)); r = Image.fromarray(im).rotate(-d['r'], expand=True); v.paste(r, (round(cx - r.width / 2), round(cy - r.height / 2)))
        if ((np.array(v) > 100) & (m > 100)).sum() >= 4:
            o = np.zeros((H, W, 4), np.uint8); o[..., 3] = m
            os.makedirs(os.path.dirname(uit), exist_ok=True); Image.fromarray(o).save(uit, optimize=True); d['m'] = 1; n += 1; print(sl)
        else:
            d.pop('m', None)
            if os.path.exists(uit): os.remove(uit)
    schrijf_amulet(pad, J)
    print(n, 'frames met een masker')


if __name__ == '__main__':
    main()
