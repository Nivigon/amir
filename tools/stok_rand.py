#!/usr/bin/env python3
"""Een donkere buitenrand om de stokframes van Amir, alleen waar die rand nu ontbreekt.

De stokframes komen uit verschillende Grok-clips: de slag, het blok en de draaislag hebben een donkere omlijning van
zo'n vier px (bijna zwartbruin, half doorzichtig), de ren, de idles, de lage zwaai en slag2 veel minder of geen. In het
spel zie je dat als een Amir die bij de ren ineens zachter en vlakker wordt.

Dit script legt per frame een ring van `DIKTE` px buiten het silhouet, in de kleur en dekking van de bestaande omlijning,
maar alleen in de buurt van een randpixel die lichter is dan de omlijning (luma boven `DREMPEL`). Waar de rand al donker is (de stokken, de bestaande
omlijning) komt er niets bij, dus een tweede keer draaien verandert niets. De zachte franje
van het frame in de ring gaat weg, de rest blijft staan.

Gebruik:  python3 tools/stok_rand.py                      de sets uit STANDAARD, in alle stokmappen, groot en klein
          python3 tools/stok_rand.py --sets rennen,idle   alleen die sets
          python3 tools/stok_rand.py --proef map          niets schrijven, een voor/na-blad in map
Daarna:   node tools/vacht_bak.js en python3 tools/gen-offline-manifest.py
"""
import argparse, glob, os
import numpy as np
from PIL import Image, ImageFilter

KLEUR = (30, 20, 20)       # de omlijning van slag/blok/draaislag
DEKKING = (215, 175, 90)  # per px afstand van het silhouet: 1, 2, 3 (en verder de laatste)
DIKTE = 3
DREMPEL = 40
# de sets met een zwakke rand (gemeten: gemiddelde luma van de buitenste pixelrij boven de 38); slag, blok, draaislag,
# draaiterug, springen, staan en bukken hebben hem al
STANDAARD = ['rennen', 'idle', 'idle_draai', 'idle_in', 'laag', 'slag2', 'grondklap', 'sluipen', 'stapslag']
ROOT = os.path.join(os.path.dirname(__file__), '..')


def rand(im):
    a = np.array(im.convert('RGBA'))
    al = a[..., 3]
    vast = al > 128
    luma = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    vm = Image.fromarray((vast * 255).astype(np.uint8))
    binnen = np.array(vm.filter(ImageFilter.MinFilter(3))) > 0
    licht = vast & ~binnen & (luma > DREMPEL)
    buiten = al < 128
    ring = np.zeros(al.shape, np.uint8)
    # alleen bij een lichte rand: een ringpixel op d px van het silhouet ligt binnen d+1 px van een lichte randpixel
    lm = Image.fromarray((licht * 255).astype(np.uint8))
    vorige = vast
    for d in range(1, DIKTE + 1):
        groei = np.array(vm.filter(ImageFilter.MaxFilter(2 * d + 1))) > 0
        bij = np.array(lm.filter(ImageFilter.MaxFilter(2 * d + 3))) > 0
        nieuw = groei & ~vorige & buiten & bij
        ring[nieuw] = DEKKING[min(d, len(DEKKING)) - 1]
        vorige = groei
    # de zachte franje in de ring gaat weg, anders legt hij zich over de rand
    a[..., 3] = np.where(ring > 0, 0, al)
    im = Image.fromarray(a, 'RGBA')
    if not ring.any():
        return im, 0
    onder = np.zeros_like(a)
    onder[..., 0], onder[..., 1], onder[..., 2] = KLEUR
    onder[..., 3] = ring
    uit = Image.fromarray(onder, 'RGBA')
    uit.alpha_composite(im.convert('RGBA'))
    return uit, int((ring > 0).sum())


def frames(sets):
    mappen = sorted(glob.glob(os.path.join(ROOT, 'karakters/amir/stokken*'))) + \
        sorted(glob.glob(os.path.join(ROOT, 'klein/karakters/amir/stokken*')))
    for m in mappen:
        for d in sorted(glob.glob(os.path.join(m, '*/'))):
            s = os.path.basename(d.rstrip('/'))
            if s == 'bron' or (sets and s not in sets):
                continue
            for f in sorted(glob.glob(os.path.join(d, '*.png'))):
                if not f.endswith('_zones.png'):
                    yield s, f


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sets', default='')
    ap.add_argument('--proef', default='')
    arg = ap.parse_args()
    sets = set(filter(None, arg.sets.split(','))) or set(STANDAARD)
    if arg.proef:
        os.makedirs(arg.proef, exist_ok=True)
        for s in sorted(sets):
            f = sorted(glob.glob(os.path.join(ROOT, f'karakters/amir/stokken/{s}/*.png')))[3]
            im = Image.open(f).convert('RGBA')
            na, n = rand(im)
            bb = im.getbbox()
            bb = (max(0, bb[0] - 8), max(0, bb[1] - 8), bb[2] + 8, bb[3] + 8)
            v, w = im.crop(bb), na.crop(bb)
            blad = Image.new('RGBA', (v.width * 2 + 20, v.height), (225, 200, 150, 255))
            blad.alpha_composite(v, (0, 0)); blad.alpha_composite(w, (v.width + 20, 0))
            blad.save(os.path.join(arg.proef, f'{s}.png'))
            print(s, n, 'px rand erbij')
        return
    tel = {}
    for s, f in frames(sets):
        im = Image.open(f)
        na, n = rand(im)
        if n:
            na.save(f)
            tel[s] = tel.get(s, 0) + 1
    for s, n in sorted(tel.items()):
        print(f'{s:12s} {n} frames bijgewerkt')


if __name__ == '__main__':
    main()
