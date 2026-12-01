#!/usr/bin/env python3
"""Kovu naast een winkelstok: een gemengd paar, Kovu in de ene vuist en Lion Claw, Gold King of Ardhi's Grip in de andere.

Uit drie gebakken sets op hetzelfde canvas, per frame:
  N  karakters/amir/stokken/        de gewone stokken
  K  karakters/amir/stokken_kovu1/  Kovu in de voorste vuist, de gewone stok in de andere (stok_variant.py --alleen voor)
  S  karakters/amir/<skin>/         twee winkelstokken (stok_variant.py)
Het resultaat begint als S. Waar de winkelstok in de Kovu-vuist ligt (zijn eigen vorm op die plek, plus de gewone stok
eromheen, wat ruimer) komt K, en overal waar K van N verschilt (Kovu zelf en wat ervoor wegging) ook K. Zo blijft de
winkelstok in de andere vuist staan zoals hij gebakken was.

Gebruik:  python3 tools/stok_kovu_mix.py            alle drie (klauw, goud, ardhi)
          python3 tools/stok_kovu_mix.py goud       alleen deze
          python3 tools/stok_kovu_mix.py --sets springen   alleen die sets opnieuw
Uit: karakters/amir/stokken_kovu_<skin>/ (met de slip van de winkelstok). Daarna de mappen naar klein/karakters/amir/
kopieren en tools/gen-offline-manifest.py.
"""
import json, os, shutil, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
import stok_variant as sv

SKINS = {   # map, plaat (vanaf de repo, None is de standaardplaat) en rij, zoals ze gebakken zijn
    'klauw': ('stokken_klauw', None, 1),
    'goud':  ('stokken_goud', None, 3),
    'ardhi': ('stokken_ardhi', 'design/ardhi/bron/stok_schoon.png', 0),
}


def maak(naam, sets=()):
    map_, plaat, rij = SKINS[naam]
    sv.PLAAT = os.path.join(sv.ROOT, plaat) if plaat else os.path.join(sv.BRON, 'stokken_vet_grok.jpg')
    sv.KOP_X = sv.GRIP_X = None
    H = json.load(open(os.path.join(sv.BRON, 'stokhoeken.json')))
    vh = sv.voor_hand(H)
    cache = {}
    def nieuw(k, kont):
        if (k, kont) not in cache: cache[(k, kont)] = sv.nieuwe_stok(rij, k, kont)[:2]
        return cache[(k, kont)]
    uit = os.path.join(sv.AMIR, 'stokken_kovu_' + naam)
    for zet, frames in H.items():
        if sets and zet not in sets: continue
        os.makedirs(os.path.join(uit, zet), exist_ok=True)
        for i, st in enumerate(frames):
            f = f'{zet}/{zet}_{i:02d}.png'
            N = np.array(Image.open(os.path.join(sv.AMIR, 'stokken', f)).convert('RGBA')).astype(int)
            K = np.array(Image.open(os.path.join(sv.AMIR, 'stokken_kovu1', f)).convert('RGBA')).astype(int)
            S = np.array(Image.open(os.path.join(sv.AMIR, map_, f)).convert('RGBA')).astype(int)
            Hh, W = N.shape[:2]
            deg, flip, k, kx, ky, *rest = st[vh[zet][i]]
            kont = rest[0] if rest else 0
            ni, nkn = nieuw(k, kont)
            m = np.array(sv.plaats(ni, nkn, (kx, ky), deg, flip, W, Hh))[..., 3] > 20
            oud, okn = sv.oude_stok(k)
            m |= np.array(sv.plaats(oud, okn, (kx, ky), deg, flip, W, Hh))[..., 3] > 20
            m = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
            anders = np.abs(K - N).sum(-1) > 12
            R = S.copy()
            R[m] = K[m]
            R[anders] = K[anders]
            Image.fromarray(R.astype(np.uint8)).save(os.path.join(uit, f), optimize=True)
        print(naam, zet, len(frames))
    shutil.copy(os.path.join(sv.AMIR, map_, 'slip.png'), os.path.join(uit, 'slip.png'))


if __name__ == '__main__':
    a = sys.argv[1:]
    sets = a[a.index('--sets') + 1].split(',') if '--sets' in a else ()
    if '--sets' in a: i = a.index('--sets'); a = a[:i] + a[i + 2:]
    for n in (a or SKINS): maak(n, sets)
