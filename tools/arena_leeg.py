#!/usr/bin/env python3
"""De lege arena: design/arena/achter4.webp zonder publiek en zonder de mensen op de looprand.

Voor The Snake Pit (TUT_3, Rites of the Hunt): Mfalme Mchanga oefent met Amir in een lege arena.
Geen Grok-bron: het publiek wordt weggerekend. Per rij van de tribune nemen we de kleur van de steen
(de mediaan van de lichte, grijze pixels in die rij); wat daar ver van af zit is een mens en krijgt de
steenkleur met een beetje korrel. Op de looprand (keien, met reliëf) halen we het stuk ernaast op.
De kraampjes, de bogen en de luifels blijven staan (BEWAAR). De zwevende mensen links en rechts van de
tribune (op doorzichtig) gaan weg.

Gebruik: python3 tools/arena_leeg.py [--blad pad.png]   schrijft design/arena/achter4_leeg.webp
"""
import sys
import numpy as np
from PIL import Image

BRON = 'design/arena/achter4.webp'
UIT = 'design/arena/achter4_leeg.webp'
# plaatpixels (4000 x 1144)
TRIBUNE = (258, 600)          # de rijen van de tribune en de muur achter de looprand
VLOER = (600, 668)            # de voeten op de looprand
# x-stukken die blijven zoals ze zijn: de kraampjes met luifel, de twee bogen in de muur
BEWAAR = [(788, 1012, 230, 412), (1784, 2218, 302, 668), (2985, 3215, 230, 412),
          (985, 1215, 506, 612), (2805, 3035, 506, 612)]
# de mensen op de looprand: x-stuk en waar de keien vandaan komen (een stuk zonder mensen)
STUKKEN = [(790, 935, -400), (1305, 1655, -1000), (2385, 2785, 600)]
RAND = 132                    # buiten deze rand naast de tribune: zwevende mensen op doorzichtig
DREMPEL = 30                  # zoveel verschil met de steen: dit is een mens


def bewaar_masker(h, w):
    m = np.zeros((h, w), bool)
    for x0, x1, y0, y1 in BEWAAR:
        m[y0:y1, x0:x1] = True
    return m


def groei(m, n):
    """het masker n pixels dikker (zonder scipy)"""
    out = m.copy()
    for _ in range(n):
        g = out.copy()
        g[1:] |= out[:-1]; g[:-1] |= out[1:]; g[:, 1:] |= out[:, :-1]; g[:, :-1] |= out[:, 1:]
        out = g
    return out


def main():
    im = np.array(Image.open(BRON).convert('RGBA')).astype(np.float32)
    h, w = im.shape[:2]
    rgb, a = im[..., :3], im[..., 3]
    bew = bewaar_masker(h, w)
    rng = np.random.default_rng(19)
    # 1. de tribune: per rij de steenkleur
    y0, y1 = TRIBUNE
    mens = np.zeros((h, w), bool)
    ref = np.zeros((h, 3), np.float32)
    for y in range(y0, y1):
        r = rgb[y]; L = r.mean(1); sat = r.max(1) - r.min(1)
        vol = (a[y] > 250) & ~bew[y]
        if vol.sum() < 50:
            continue
        hoog = np.percentile(L[vol], 70)
        steen = vol & (L > hoog - 18) & (sat < 60)
        if steen.sum() < 30:
            steen = vol
        ref[y] = np.median(r[steen], 0)
        d = np.abs(r - ref[y]).max(1)
        mens[y] = vol & (d > DREMPEL)
    # rijen met een rand van een trede (veel donker over de hele breedte) zijn geen mensen: alleen waar het
    # in de kolom ook boven of onder afwijkt (een mens is hoger dan een rand)
    kol = mens.copy()
    for y in range(y0 + 3, y1 - 3):
        kol[y] = mens[y] & ((mens[y - 3] & mens[y + 3]) | (mens[y - 3] & mens[y - 2]) | (mens[y + 2] & mens[y + 3]))
    mens = groei(kol, 3) & ~bew
    mens[:y0] = False; mens[y1:] = False
    korrel = rng.normal(0, 2.5, (h, w, 1)).astype(np.float32)
    uit = im.copy()
    for y in range(y0, y1):
        xs = mens[y]
        if xs.any():
            uit[y, xs, :3] = ref[y] + korrel[y, xs]
    # 2. de looprand: de voeten en schaduwen weg met het stuk keien ernaast (dezelfde rijen, verschoven)
    v0, v1 = VLOER
    voet = np.zeros((h, w), bool)
    # de mensen op de looprand staan op vaste plekken (plaat), hun voeten tot de rand
    for x0, x1, _ in STUKKEN:
        voet[v0 - 150:v1, x0:x1] = True
    voet &= ~bew
    # alleen waar het niet op de keien lijkt: vergelijk met hetzelfde stuk 260 px verder
    for y in range(v0 - 150, v1):
        if y < v0:
            continue                  # boven de vloer deed de tribune het al
        for x0, x1, dx in STUKKEN:
            uit[y, x0:x1, :3] = im[y, x0 + dx:x1 + dx, :3]
    # de lijven boven de vloer, op de muur achter de looprand: daar staat de muur, die heeft al een ref
    # 3. de zwevende mensen naast de tribune: weg
    uit[255:598, :RAND, 3] = 0
    uit[255:598, w - RAND:, 3] = 0
    Image.fromarray(np.clip(uit, 0, 255).astype(np.uint8), 'RGBA').save(UIT, 'WEBP', quality=88, method=6)
    print('geschreven:', UIT)
    if '--blad' in sys.argv:
        p = sys.argv[sys.argv.index('--blad') + 1]
        b = Image.new('RGBA', (w, h), (255, 0, 255, 255)); b.alpha_composite(Image.open(UIT).convert('RGBA'))
        b.convert('RGB').resize((w // 2, h // 2)).save(p)
        print('blad:', p)


if __name__ == '__main__':
    main()
