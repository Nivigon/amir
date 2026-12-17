#!/usr/bin/env python3
"""Bakt het wachthuis en de graanschuren van het savannedorp uit de Grok-opnames in hun bron/-map.

Het wachthuis (Grok c6cd6401-a343-481d-adb0-e82d222165a4, een edit van ba9408e9-a833-4f58-864f-3aa3ef80fa9f zonder
ladders en met het rieten dakje links) staat op 140 px per Amir: de deur is 1,25 Amir. Twee ingrepen als tekenaar:
de palen van het zonnedak worden langer (1,74 Amir vrij boven het hoogste terras), en twee smalle stroken muur gaan uit
de bovenbouw, zodat de sprong van het dakje naar de top niet hoger is dan 0,7 Amir. De looplagen (in Amir boven de grond):
terras 1,97, dakje 2,67, top 3,36.

Daarnaast: de strakke luifel van Ishmul in het rood, 0,9 Amir lang, voor de zijmuur (bij de muur 1,35, laag eind 1,27),
het laagste opstapje van de arena (opblok laag) in het leem van het wachthuis, en het wachthuis compleet met die twee.

De graanschuren: drie ontwerpen naast elkaar (Grok e3024fc7-81de-43cd-b7b7-7bc2b55ef440) en de schuur op een houten dek
(Grok 3b922c37-cc0a-4db3-b153-59d300671884, een edit van 0702dcda-6f9e-4b99-9471-53fe3d8f5171).

    python3 tools/wachthuis_bak.py
daarna gen-offline-manifest.py. Zie notities/savanne-gebouwen.md.
"""
import os
import numpy as np
import cv2
from PIL import Image

W_DIR = 'design/savanne/wachthuis/'
G_DIR = 'design/savanne/graanschuur/'
PX = 140                      # px per Amir in de wachthuisplaten
WIT = 26                      # afstand tot wit die nog achtergrond is
GAT = 150                     # ingesloten wit groter dan dit gaat ook weg (tussen de palen van het zonnedak)


def key(rgb):
    """Witte achtergrond weg: wat aan de rand hangt en grote ingesloten witte vlakken."""
    d = np.sqrt(((255 - rgb.astype(int)) ** 2).sum(2))
    bg = (d <= WIT).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(bg)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    weg = np.zeros(bg.shape, bool)
    for i in range(1, n):
        if i in rand or st[i, 4] > GAT:
            weg |= lab == i
    a = np.where(weg, 0, 255).astype(np.uint8)
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), np.uint8)), (3, 3), 0)
    return np.dstack([rgb, a])


def bijsnijden(im):
    return im.crop(im.getbbox())


def wachthuis():
    bron = Image.open(W_DIR + 'bron/wachthuis_opname_c6cd6401-a343-481d-adb0-e82d222165a4.jpg').convert('RGB')
    p = bijsnijden(Image.fromarray(key(np.array(bron))))
    w = p.width
    rij = lambda a, b: p.crop((0, a, w, b))
    # rij 80-190: alleen de palen van het zonnedak, uitgerekt naar 173; 259-271 en 295-303: muur, eruit
    delen = [rij(0, 80), rij(80, 190).resize((w, 173), Image.LANCZOS), rij(190, 259), rij(271, 295), rij(303, p.height)]
    h = sum(d.height for d in delen)
    uit = Image.new('RGBA', (w, h))
    y = 0
    for d in delen:
        uit.paste(d, (0, y))
        y += d.height
    uit.save(W_DIR + 'wachthuis.png')
    return uit


def luifel_rood(breed=0.9, px=PX):
    """De strakke luifel (design/stad/luifel_strak.png), alleen het blauwe doek naar rood; het hout blijft.
    Los opgeslagen op de maat van de bron (927 px breed), in het wachthuis op 140 px per Amir."""
    lf = Image.open('design/stad/luifel_strak.png').convert('RGBA')
    s = breed * px / 927.0
    lf = lf.resize((int(927 * s), int(279 * s)), Image.LANCZOS)
    a = np.array(lf).astype(float) / 255
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    blauw = (b > r + 0.06) & (b > g + 0.02) & (a[:, :, 3] > 0)
    n = a.copy()
    n[:, :, 0] = np.where(blauw, b * 1.05, r)
    n[:, :, 1] = np.where(blauw, r * 0.75, g)
    n[:, :, 2] = np.where(blauw, r * 0.6, b)
    return Image.fromarray((np.clip(n, 0, 1) * 255).astype(np.uint8)), s


def opstap_leem():
    """Het laagste opblok van de arena (looplijn 0,6) in het leem van het wachthuis."""
    muur = np.array([163.9, 114.6, 72.1])
    im = bijsnijden(Image.open('design/opblok/laag.webp').convert('RGBA'))
    b = np.array(im).astype(float)
    rgb = b[:, :, :3]
    licht = rgb.mean(2)
    verz = (rgb.max(2) - rgb.min(2)) / (rgb.max(2) + 1)
    leem = (licht > 140) & (verz < 0.35)
    rgb[leem] = np.clip((muur[None, None, :] * (licht[:, :, None] / licht[leem].mean()) * 0.97)[leem], 0, 255)
    b[:, :, :3] = rgb
    uit = Image.fromarray(b.astype(np.uint8))
    uit.save(W_DIR + 'opstap_leem.png')                  # op de maat van de bron
    hoog = int(0.62 * PX)
    return uit.resize((int(uit.width * hoog / uit.height), hoog), Image.LANCZOS)


def compleet(huis, lf, s, op):
    """Het wachthuis met de rode luifel op de linkermuur en het opstapje ervoor."""
    al = np.array(huis)[:, :, 3]
    grond = huis.height
    y = lambda v: grond - v * PX
    rand = lambda yy: np.where(al[int(yy)] > 40)[0][0]
    oy = int(y(1.35) - 99 * s)                            # stallijn bij de muur (bron 836, 99) op 1,35 Amir
    ox = rand(oy + int(140 * s)) - int(880 * s) + 3        # de paal (bron-x 880) tegen de muur
    links = max(0, -(ox - 25 - op.width)) + 10
    c = Image.new('RGBA', (huis.width + links, huis.height))
    c.paste(huis, (links, 0), huis)
    c.paste(lf, (links + ox, oy), lf)
    c.paste(op, (links + ox - 25 - op.width, grond - op.height + 3), op)
    c.save(W_DIR + 'wachthuis_compleet.png')
    return c


def graanschuren():
    bron = Image.open(G_DIR + 'bron/graanschuren_opname_e3024fc7-81de-43cd-b7b7-7bc2b55ef440.jpg').convert('RGB')
    k = key(np.array(bron))
    kol = k[:, :, 3].max(0) > 0
    stukken, x = [], 0
    while x < len(kol):
        if kol[x]:
            s0 = x
            while x < len(kol) and kol[x]:
                x += 1
            if x - s0 > 60:
                stukken.append((s0, x))
        x += 1
    namen = ['graanschuur_slank', 'graanschuur_breed', 'graanschuur_steen']
    for naam, (a, b) in zip(namen, stukken):
        bijsnijden(Image.fromarray(k[:, a:b])).save(G_DIR + naam + '.png')
    dek = Image.open(G_DIR + 'bron/graanschuur_dek_opname_3b922c37-cc0a-4db3-b153-59d300671884.jpg').convert('RGB')
    bijsnijden(Image.fromarray(key(np.array(dek)))).save(G_DIR + 'graanschuur_dek.png')


if __name__ == '__main__':
    huis = wachthuis()
    lf, s = luifel_rood()
    luifel_rood(px=927 / 0.9)[0].save(W_DIR + 'luifel_rood.png')
    op = opstap_leem()
    c = compleet(huis, lf, s, op)
    graanschuren()
    for d in (W_DIR, G_DIR):
        for f in sorted(os.listdir(d)):
            if f.endswith('.png'):
                im = Image.open(d + f)
                print(d + f, im.size, 'r %.3f' % (im.width / im.height))
    print('wachthuis h %.3f Amir, compleet h %.3f Amir' % (huis.height / PX, c.height / PX))
