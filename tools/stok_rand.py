#!/usr/bin/env python3
"""Een donkere buitenrand om de stokframes van Amir, alleen waar die rand nu ontbreekt.

De stokframes komen uit verschillende Grok-clips: de slag, het blok en de draaislag hebben een donkere omlijning van
zo'n vier px (bijna zwartbruin, half doorzichtig), de ren, de idles, de lage zwaai en slag2 veel minder of geen. In het
spel zie je dat als een Amir die bij de ren ineens zachter en vlakker wordt.

Dit script legt per frame een zachte donkere rand onder het silhouet, in de kleur van de bestaande omlijning: een
vervaagd silhouet (geen getrapte ring), waarvan de sterkte vloeiend de helderheid van de rand in de buurt volgt. Waar
de rand al donker is (de stokken, de bestaande omlijning) komt er weinig of niets bij. De dichte pixels blijven zoals
ze waren. Draai het een keer, op vers gebakken frames: een tweede keer legt er nog een laagje onder.

Gebruik:  python3 tools/stok_rand.py                      de sets uit STANDAARD, in alle stokmappen, groot en klein
          python3 tools/stok_rand.py --sets rennen,idle   alleen die sets
          python3 tools/stok_rand.py --proef map          niets schrijven, een voor/na-blad in map
Daarna:   node tools/vacht_bak.js en python3 tools/gen-offline-manifest.py
"""
import argparse, glob, os
import numpy as np
from PIL import Image, ImageFilter

KLEUR = (30, 20, 20)   # de omlijning van slag/blok/draaislag
DEKKING = 1.0          # hoogste dekking van de rand
VOL = 3.2              # hoe ver de rand op volle dekking blijft voor hij uitloopt
ZACHT = 1.6            # sigma van de vervaging: hoe breed de rand uitloopt (rond 3 px)
DREMPEL = (28, 55)     # lokale randhelderheid: daaronder geen rand erbij, daarboven de volle rand
# de sets met een zwakke rand (gemeten: gemiddelde luma van de buitenste pixelrij boven de 38); slag, blok, draaislag,
# draaiterug, springen, staan en bukken hebben hem al
STANDAARD = ['rennen', 'idle', 'idle_draai', 'idle_in', 'laag', 'slag2', 'grondklap', 'sluipen', 'stapslag', 'flinch']
ROOT = os.path.join(os.path.dirname(__file__), '..')


def vaag(m, r):
    return np.array(Image.fromarray(np.clip(m * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) / 255.0


def rand(im):
    """Een zachte donkere rand onder het frame. Alles loopt vloeiend: de rand is een vervaagd silhouet (geen
    getrapte ring), en hoe sterk hij is volgt de helderheid van de rand in de buurt (vervaagd, geen aan/uit per
    pixel). De rand gaat onder het frame, dus de dichte pixels blijven precies zoals ze waren en de zachte franje
    wordt alleen donkerder."""
    a = np.array(im.convert('RGBA')).astype(float)
    al = a[..., 3] / 255.0
    luma = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    vast = (al > 0.98).astype(float)
    # de dichte pixels vlak binnen de rand: die verandert dit script nooit, dus de meting is elke keer dezelfde
    randzone = vast * (1 - (vaag(vast, 2.0) > 0.99))
    gew = vaag(randzone, 4.0)
    lok = vaag(randzone * luma / 255.0, 4.0) * 255.0 / np.maximum(gew, 1e-4)
    w = np.clip((lok - DREMPEL[0]) / (DREMPEL[1] - DREMPEL[0]), 0, 1) * (gew > 0.01)
    halo = np.clip(vaag(vast, ZACHT) * VOL, 0, 1)
    o = halo * w * DEKKING * (1 - al)
    if o.max() < 0.02:
        return im, 0
    onder = np.zeros(a.shape, np.uint8)
    onder[..., 0], onder[..., 1], onder[..., 2] = KLEUR
    onder[..., 3] = np.clip(halo * w * DEKKING * 255, 0, 255).astype(np.uint8)
    uit = Image.fromarray(onder, 'RGBA')
    uit.alpha_composite(im.convert('RGBA'))
    return uit, int((o > 0.05).sum())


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
