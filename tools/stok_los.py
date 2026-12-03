#!/usr/bin/env python3
"""De losse stok per stoksoort: wat er op de grond ligt als de draaizwaai van Reinier je stokken uit je hand slaat (ONTW).

design/stokken/los.png is de gewone stok (en Hardwood). Dit script maakt dezelfde losse stok voor de stokken uit de winkel
van Co-op en voor Kovu, uit dezelfde platen en met dezelfde stok als hun animaties (stok_variant.nieuwe_stok,
kovu_frames.Kovu), met hun eigen slip of kwast aan de knoop:

  design/stokken/los_klauw.png   Lion Claw sticks
  design/stokken/los_goud.png    Gold King sticks
  design/stokken/los_ardhi.png   Ardhi's Grip
  design/stokken/los_kovu.png    Kovu (de andere stok van het paar is een van de vier hierboven)

Op de schaal van los.png (360 px voor de gewone stok van 155 framepx), de kop links en de grip rechts zoals los.png, en de
as van de schacht op LOS_AS van de hoogte (ontwStokTeken legt de stok op zijn as). Het spel tekent hem zo breed als
ONTW.len maal zijn breedte gedeeld door 360.

Gebruik:  python3 tools/stok_los.py   daarna python3 tools/gen-offline-manifest.py
"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stok_variant as sv
from stok_kovu_mix import SKINS
from kovu_frames import Kovu

K = 360 / 155           # los.png op de schaal van de frames
LOS_AS = 0.32           # de as van de schacht, als deel van de hoogte (zoals ontwStokTeken)
UIT = os.path.join(sv.ROOT, 'design', 'stokken')


def met_slip(stok, kn, slip, sw, sh, piv, cy=None):
    """De stok met de slip (of kwast) aan de knoop, op een canvas met de as op LOS_AS van de hoogte."""
    kx, ky = stok.width / 2 + kn[0], stok.height / 2 + kn[1]
    if cy is None: cy = stok.height / 2                    # de as van de schacht (nieuwe_stok: het midden van het canvas)
    _, t0, _, t1 = stok.getbbox()                          # alleen wat er staat, in de hoogte
    stok = stok.crop((0, t0, stok.width, t1)); cy -= t0; ky -= t0
    if slip is None: sh = 0
    else:
        sw, sh, piv = sw * K, sh * K, piv * K
        slip = slip.resize((round(sw), round(sh)), Image.LANCZOS)
    boven = cy                                             # boven de as: wat de stok heeft
    onder = max(stok.height - cy, ky + sh - cy) + 4        # onder de as: de stok of de slip, wat verder hangt
    H = max(boven / LOS_AS, onder / (1 - LOS_AS))
    top = H * LOS_AS - cy                                  # verschuiving zodat de as op LOS_AS komt
    can = Image.new('RGBA', (stok.width, round(H)))
    can.alpha_composite(stok, (0, round(top)))
    if slip is not None: can.alpha_composite(slip, (round(kx - piv), round(ky + top)))
    # alleen wat er staat: links en rechts strak, de hoogte blijft (de as)
    l, _, r, _ = can.getbbox()
    return can.crop((l, 0, r, can.height))


def main():
    gemaakt = []
    for naam, (map_, plaat, rij) in SKINS.items():
        sv.PLAAT = os.path.join(sv.ROOT, plaat) if plaat else os.path.join(sv.BRON, 'stokken_vet_grok.jpg')
        sv.KOP_X = sv.GRIP_X = None
        stok, kn, kwast = sv.nieuwe_stok(rij, K)
        slip = Image.open(os.path.join(sv.AMIR, map_, 'slip.png')).convert('RGBA')
        sw, sh, piv = (24, 30, 12) if naam == 'goud' else (17, 26, 7.9)   # STOK.skins[naam].slip of STOK.slip
        gemaakt.append((naam, met_slip(stok, kn, slip, sw, sh, piv)))
    can, kn, _ = Kovu().stok(K)
    import kovu_frames as kf                               # Kovu heeft zijn eigen groene doek: geen slip erbij
    gemaakt.append(('kovu', met_slip(can, kn, None, 0, 0, 0, 40 + kf.GRIP[1] * kf.SCHAAL * K)))
    for naam, im in gemaakt:
        pad = os.path.join(UIT, f'los_{naam}.png')
        im.save(pad, optimize=True)
        print(os.path.relpath(pad, sv.ROOT), im.size)


if __name__ == '__main__':
    main()
