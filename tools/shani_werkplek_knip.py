#!/usr/bin/env python3
"""Knipt de werkplek-spullen van Bibi Shani uit de Grok-bronnen (wit weg, bijsnijden).

In:  design/shani/werkplek/bron/<naam>_<volledige-grok-id>.jpg (18 stuks, wit #FFFFFF, een voorwerp per beeld)
Uit: design/shani/werkplek/<naam>.png (doorzichtig, strak bijgesneden)

Werkwijze (skill grok-environment-asset, verwerking): vul vanaf de rand alles wat bijna wit is (flood fill, zodat
lichte vlekken binnen het voorwerp blijven), zachte rand op de afstand tot wit, randkleur van de dichtstbijzijnde
volle pixel zodat er geen witte halo blijft, en weg met losse spikkels die niet aan het voorwerp vastzitten.
De schaduwtjes die Grok soms onder een tafelpoot zet (werktafel_b) vallen hierdoor ook weg.

    python3 tools/shani_werkplek_knip.py

Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py (zodra ze in het spel komen).
"""
import os
import re
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = os.path.join(ROOT, 'design', 'shani', 'werkplek')
BRON = os.path.join(MAP, 'bron')
VOL, LEEG = 50, 28          # afstand tot wit: tot LEEG doorzichtig, vanaf VOL dekkend, ertussen zacht
MIN_STUK = 400              # losse stukjes kleiner dan dit (pixels) gaan weg
GAT = 3000                  # een ingesloten bijna-wit vlak vanaf zoveel pixels is een gat, geen hooglicht


def knip(pad):
    rgb = np.asarray(Image.open(pad).convert('RGB')).astype(np.int16)
    afstand = 255 - rgb.min(axis=2)                       # hoe ver van wit
    bijna_wit = afstand < VOL
    # alleen het witte gebied dat met de rand verbonden is, telt als achtergrond
    lab, _ = ndimage.label(bijna_wit)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    # ook grote ingesloten witte vlakken (tussen tafelpoten, blad en dwarslat) zijn achtergrond
    maten = ndimage.sum(bijna_wit, lab, range(1, lab.max() + 1))
    rand |= {i + 1 for i, m in enumerate(maten) if m >= GAT}
    achter = np.isin(lab, list(rand))
    alfa = np.where(achter, np.clip((afstand - LEEG) * 255 / (VOL - LEEG), 0, 255), 255).astype(np.uint8)
    # losse spikkels weg
    vol = alfa > 0
    lab2, n = ndimage.label(vol)
    if n:
        maten = ndimage.sum(vol, lab2, range(1, n + 1))
        houd = np.isin(lab2, [i + 1 for i, m in enumerate(maten) if m >= MIN_STUK])
        alfa[~houd] = 0
    # randkleur: neem de kleur van de dichtstbijzijnde dekkende pixel (geen witte halo)
    dekkend = alfa == 255
    _, (iy, ix) = ndimage.distance_transform_edt(~dekkend, return_indices=True)
    kleur = rgb[iy, ix].astype(np.uint8)
    beeld = np.dstack([kleur, alfa])
    img = Image.fromarray(beeld, 'RGBA')
    return img.crop(img.getbbox())


def main():
    for f in sorted(os.listdir(BRON)):
        m = re.match(r'(.+)_([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jpg$', f)
        if not m:
            continue
        naam = m.group(1)
        img = knip(os.path.join(BRON, f))
        img.save(os.path.join(MAP, f'{naam}.png'))
        print(f'  {naam}.png: {img.width} x {img.height}')


if __name__ == '__main__':
    main()
