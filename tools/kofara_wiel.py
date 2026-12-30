#!/usr/bin/env python3
"""Het kapotte karrenwiel naast de kraam bij de toren in groot Kofara (kof_wiel): design/stad/kofara/wiel.webp.

Het rad van de haven, grauw en verweerd, met een hap uit de velg en gebroken spaken, scheef in de grond gezakt; ernaast een losgeraakt stuk
velg, vergane planken. Het gras erbij is los decor. Bewust geen ton of kooi erbij: dan denkt een speler dat hij er iets mee kan (Tom, 30-12-2026).
python3 tools/kofara_wiel.py
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

P = 320                                             # px per Amir
B, H = 480, 260


def laad(f):
    im = Image.open('design/' + f).convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())


def maat(im, breed):
    return im.resize((round(breed * P), round(im.height * breed * P / im.width)), Image.LANCZOS)


def oud(im, kleur=0.72, licht=0.86):
    return ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(kleur)).enhance(licht)


def hap(n, van, tot, r0, buiten, zaad, ruw=0.24):
    """Een masker (wit = weg): de taartpunt van..tot (graden, 0 = rechts, met de klok mee) buiten straal r0, met een gerafelde rand."""
    rnd = random.Random(zaad)
    m = Image.new('L', (n, n))
    c = n / 2
    pt = lambda g, r: (c + r * c * math.cos(math.radians(g)), c + r * c * math.sin(math.radians(g)))
    rand = [pt(van + rnd.uniform(-3.5, 3.5), r0 + (buiten - r0) * i / 9) for i in range(10)]
    rand += [pt(tot + rnd.uniform(-3.5, 3.5), buiten - (buiten - r0) * i / 9) for i in range(10)]
    # langs de naaf: elke spaak breekt op een andere hoogte
    k = max(3, round((tot - van) / 9))
    rand += [pt(tot - (tot - van) * i / k, r0 + rnd.uniform(0, ruw)) for i in range(1, k)]
    ImageDraw.Draw(m).polygon(rand, fill=255)
    return m


def breek(im, masker):
    a = np.asarray(im).copy()
    a[..., 3] = np.where(np.asarray(masker) > 0, 0, a[..., 3])
    # het verse breukvlak: een donker randje langs de snede
    rand = np.asarray(masker.filter(ImageFilter.MaxFilter(7))) > 0
    a[..., :3] = np.where(rand[..., None], (a[..., :3] * 0.5).astype('uint8'), a[..., :3])
    return Image.fromarray(a, 'RGBA')


def zonder_halo(im):
    """De brokken van de ton hebben een lichte snijrand: een paar pixels eraf."""
    im.putalpha(im.getchannel('A').filter(ImageFilter.MinFilter(7)))
    return im


def main():
    rad = laad('stad/haven/rad.webp')
    n = max(rad.size)
    vk = Image.new('RGBA', (n, n))
    vk.alpha_composite(rad, ((n - rad.width) // 2, (n - rad.height) // 2))
    wiel = breek(vk, hap(n, 196, 268, 0.42, 1.6, 4))
    wiel = oud(maat(wiel, 0.78)).rotate(-7, expand=True, resample=Image.BICUBIC)
    # het stuk velg dat eruit brak, plat op de grond
    los = Image.new('RGBA', (n, n))
    los.paste(vk, (0, 0), hap(n, 206, 254, 0.74, 1.6, 9, 0))
    los = los.crop(los.getbbox())
    los = oud(maat(los, 0.32)).rotate(-28, expand=True, resample=Image.BICUBIC)
    los = los.crop(los.getbbox())

    uit = Image.new('RGBA', (B, H))
    grond = H - 4

    def zet(im, x, diep=0):                         # x: de linkerkant; diep: zoveel px in de grond
        im = im.crop((0, 0, im.width, im.height - diep))
        uit.alpha_composite(im, (x, grond - im.height))

    zet(wiel.crop(wiel.getbbox()), B - 262, 26)
    zet(maat(oud(zonder_halo(laad('stad/ton/stuk_18.png')), 0.55, 0.7), 0.4), 60)
    zet(maat(oud(zonder_halo(laad('stad/ton/stuk_15.png')), 0.55, 0.62), 0.34).rotate(5, expand=True, resample=Image.BICUBIC), 300)
    zet(los, 150)
    uit = uit.crop(uit.getbbox())
    uit.save('design/stad/kofara/wiel.webp', quality=92, method=6)
    print(uit.size, 'h', round(uit.height / P, 3), 'r', round(uit.width / uit.height, 3))


if __name__ == '__main__':
    main()
