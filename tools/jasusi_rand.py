#!/usr/bin/env python3
"""Een donkere buitenrand om de frames van Jasusi, de spion. NIET MEER GEBRUIKEN (07-12-2026).

Op verzoek van de opdrachtgever is de rand eraf: met de rand oogde hij te hard naast de bandiet. De frames zijn opnieuw
gemaakt uit de Grok-originelen zonder rand (zie notities/spion.md). Het script blijft staan voor als het ooit terug moet.


De Grok-frames van de spion hebben bijna geen omlijning: zijn mosterdgele kaftan loopt tegen de warme savannegrond en
de avondlucht weg, en naast Amir en de bandiet (die wel een donkere rand hebben) oogt hij vlak en uitgeknipt. Dit legt
dezelfde zachte rand eronder als tools/stok_rand.py bij de stokken van Amir (de functie rand daaruit): een vervaagd
silhouet, alleen waar de rand licht is, de dichte pixels blijven zoals ze waren.

Draai het een keer, op vers geknipte frames: een tweede keer legt er nog een laagje onder.
Gebruik:  python3 tools/jasusi_rand.py                 alle sets, groot en klein
          python3 tools/jasusi_rand.py --sets idle,ren  alleen die sets
Daarna:   python3 tools/gen-offline-manifest.py
"""
import argparse, glob, os
from PIL import Image
from stok_rand import rand

ROOT = os.path.join(os.path.dirname(__file__), '..')
MAPPEN = ['enemies/jasusi', 'klein/enemies/jasusi']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sets', default='')
    sets = set(filter(None, ap.parse_args().sets.split(',')))
    tel = {}
    for m in MAPPEN:
        for d in sorted(glob.glob(os.path.join(ROOT, m, '*/'))):
            s = os.path.basename(d.rstrip('/'))
            if s == 'bron' or (sets and s not in sets):
                continue
            for f in sorted(glob.glob(os.path.join(d, '*.png'))):
                na, n = rand(Image.open(f))
                if n:
                    na.save(f)
                    tel[m + '/' + s] = tel.get(m + '/' + s, 0) + 1
    for k, n in sorted(tel.items()):
        print(f'{k:36s} {n} frames bijgewerkt')


if __name__ == '__main__':
    main()
