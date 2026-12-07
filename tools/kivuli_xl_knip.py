#!/usr/bin/env python3
"""Knipt de grote spullen van Kivuli (Larger Sack o' Bones, Fangs en Jar o' Fire Ants) uit de Grok-vellen.

Elk vel in items/kivuli/bron/ (op wit) heeft drie versies naast elkaar; de rechtse is het grote ding.
Het wit eromheen gaat weg (vanaf de rand van het vel), de buitenrand wordt van het wit losgerekend
(ontmengen: een half doorzichtige pixel krijgt zijn eigen kleur terug, geen lichte franje), en dan
krijgt elk ding een kleine kleurvariant zodat hij net anders is dan de gewone, maar herkenbaar blijft.

    python3 tools/kivuli_xl_knip.py            alle drie, naar items/kivuli/*_xl.png
    python3 tools/kivuli_xl_knip.py --blad f   ook een contactblad (zonder en met variant) naar f
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

HOOG = 300        # de hoogte van de uitsnede (de gewone spullen zijn 256 hoog; het spel tekent ze nog eens groter)
WIT = 236         # lichter dan dit op alle kanalen (en grijs) is achtergrond, als het aan de rand vastzit
BAND = 3          # zoveel px rond de figuur wordt ontmengd van het wit

# per ding: het vel, vanaf welke x het rechtse ding begint, en de kleurvariant (en eventueel hoe ver ingesloten wit nog als achtergrond telt)
# variant: (van tint, tot tint) in graden, verschuiving in graden, verzadiging x, helderheid x
DINGEN = {
    'sack_o_fangs_xl':    ('fangs_vel.jpg', 1190, [((330, 30), -16, 1.0, 0.86)]),        # het rood iets dieper, naar wijnrood
    'sack_o_bones_xl':    ('bones_vel.jpg', 1000, [((15, 50), -14, 0.75, 0.88),            # het jute iets koeler en grijzer
                                                   ((60, 110), 28, 0.95, 1.0)]),          # de rook iets blauwer groen
    'jar_o_fire_ants_xl': ('ants_vel.jpg', 1185, [((25, 50), -9, 1.12, 0.96)], 10),          # de klei iets roder, naar terracotta
}


def knip(vel, x0, los=0):
    im = np.array(Image.open('items/kivuli/bron/' + vel).convert('RGB')).astype(np.float32)
    im = im[:, x0:]
    mn, mx = im.min(-1), im.max(-1)
    licht = (mn > WIT) & (mx - mn < 18)
    lab, _ = ndimage.label(licht)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    achter = np.isin(lab, list(rand))
    if los:   # ingesloten wit vlak bij de buitenkant (tussen de grassprieten): ook achtergrond
        licht2 = (mn > 200) & (mx - mn < 30)
        lab2, _ = ndimage.label(licht2)
        bij = ndimage.binary_dilation(achter, iterations=los)
        achter = achter | np.isin(lab2, list(set(np.unique(lab2[bij & licht2])) - {0}))
    fig = ~achter
    # losse stipjes weg: alleen de grootste figuren houden
    fl, n = ndimage.label(fig)
    maten = ndimage.sum(fig, fl, range(1, n + 1))
    groot = np.zeros(n + 1, bool); groot[1:] = maten > maten.max() * 0.002
    fig = groot[fl]
    al = fig.astype(np.float32)
    # de rand: ontmengen van het wit (alfa uit hoe ver de pixel van wit is)
    band = ndimage.binary_dilation(fig, iterations=BAND) & ~ndimage.binary_erosion(fig, iterations=BAND)
    a_ont = np.clip((255 - mn) / 255 * 1.6, 0, 1)
    al = np.where(band, a_ont, al)
    rgb = np.where(al[..., None] > 0.02, (im - (1 - al[..., None]) * 255) / np.maximum(al[..., None], 0.02), 0)
    rgb = np.clip(rgb, 0, 255)
    out = np.dstack([rgb, al * 255]).astype(np.uint8)
    bb = Image.fromarray(out).getbbox()
    out = Image.fromarray(out).crop(bb)
    w, h = out.size
    return out.resize((round(w * HOOG / h), HOOG), Image.LANCZOS)


def variant(img, regels):
    a = np.array(img).astype(np.float32)
    hsv = np.array(img.convert('RGB').convert('HSV')).astype(np.float32)
    hue = hsv[..., 0] * 360 / 255
    for (van, tot), schuif, sat, hel in regels:
        sel = (hue >= van) & (hue <= tot) if van < tot else (hue >= van) | (hue <= tot)
        sel = sel & (hsv[..., 1] > 25)
        hsv[..., 0] = np.where(sel, ((hue + schuif) % 360) * 255 / 360, hsv[..., 0])
        hsv[..., 1] = np.where(sel, np.clip(hsv[..., 1] * sat, 0, 255), hsv[..., 1])
        hsv[..., 2] = np.where(sel, np.clip(hsv[..., 2] * hel, 0, 255), hsv[..., 2])
        hue = hsv[..., 0] * 360 / 255
    rgb = np.array(Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB'))
    return Image.fromarray(np.dstack([rgb, a[..., 3].astype(np.uint8)]))


def main():
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    paren = []
    for naam, (vel, x0, regels, *los) in DINGEN.items():
        schoon = knip(vel, x0, *los)
        schoon.save('items/kivuli/bron/' + naam + '_schoon.png')
        v = variant(schoon, regels)
        v.save('items/kivuli/' + naam + '.png')
        print(naam, v.size)
        paren.append((schoon, v))
    if blad:
        W = sum(max(s.width, v.width) for s, v in paren) + 40 * len(paren)
        b = Image.new('RGBA', (W, HOOG * 2 + 60), (52, 44, 36, 255))
        x = 20
        for s, v in paren:
            b.alpha_composite(s, (x, 20)); b.alpha_composite(v, (x, HOOG + 40))
            x += max(s.width, v.width) + 40
        b.save(blad)


if __name__ == '__main__':
    main()
