#!/usr/bin/env python3
"""De slangen op volle grootte voor hun kaart in The Snake Pit (DIERKAART in index.html).

    python3 tools/slang_kaart.py            # enemies/slang_kaart/{zwart,knock,zand}.webp

De spelsprites van de slangen zijn 255 bij 140 px: goed in het spel, wazig op een kaart. De clip waar ze uit komen
(enemies/slang1/snakeattack.mp4: opgericht, uitvallen, weer opgericht) is bijna twee keer zo groot. Dit script keyt
die clip (magenta, de grondlijn eronder weg) en kleurt hem om met dezelfde kleuren als tools/slang_kleur.py. Per
kleur een vel van KOLOM beelden breed; de maten staan ook in DIERKAART. De Stoneglow maakt het spel zelf uit het
zandvel (fosforKopie). Daarna: tools/gen-offline-manifest.py.

Nodig: ffmpeg, pillow, numpy.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import slang_kleur  # noqa: E402
from slang_kleur import ROOT, groei, hertint, knockslang, naar_hsv, zandslang  # noqa: E402

CLIP = "enemies/slang1/snakeattack.mp4"
# clipframes (24 per s): opgericht met de tong, opgericht zonder, en de uitval; de overgangsbeelden waar Grok de tanden of de
# tong verknoeit doen niet mee. In welke volgorde ze spelen staat in DIERKAART.slanglus
BEELDEN = [36, 40, 44, 48, 52, 60, 64, 68, 72, 76, 80, 84, 88, 104, 124, 128, 132, 136, 140, 144, 148]
KOLOM = 6
VAK = (16, 104, 536, 383)              # uitsnede uit de clip van 544 bij 544: links, boven, rechts, onder (de grond)
GROND = 381                            # hier begint de zwarte grondlijn


def sleutel(im):
    """magenta naar doorzichtig, met de zweem uit de rand; de grondlijn valt weg waar er geen buik boven zit"""
    a = np.array(im.convert("RGB")).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    roze = np.minimum(r, b) - g                     # 0 bij de slang, ruim 100 bij de achtergrond
    alfa = np.clip((105 - roze) / 70, 0, 1)
    alfa[(b < 100) & (r > 90)] = 1                  # het vlees in de muil is rood, geen magenta
    te_veel = np.clip(roze, 0, None) * (alfa < 1)   # de zweem eruit
    a[..., 0] -= te_veel
    a[..., 2] -= te_veel
    buik = alfa[GROND - 3] > 0.6
    alfa[GROND - 1:][:, ~buik] = 0
    # losse spetters en de tongresten die de clip in de lucht laat hangen: alleen het grootste vlak blijft
    vast = alfa > 0.3
    zaad = np.zeros(vast.shape, bool)
    zaad[GROND - 30, 60:260] = True
    zaad &= vast
    while True:
        n = groei(zaad, 2) & vast
        if n.sum() == zaad.sum():
            break
        zaad = n
    alfa[~groei(zaad, 2)] = 0
    # de omtrek is zwart, maar de clip mengt er magenta in: in de buitenste rand alles wat rozig is terug naar donkergrijs,
    # anders ziet het omkleuren er een zadel in (felle spikkels langs de Stoneglow, een rode rand om de Nightfang)
    dicht = alfa > 0.5
    rand = groei(~dicht, 5) & (alfa > 0)
    rozig = rand & (a[..., 0] > a[..., 1] * 1.04) & (a[..., 2] > a[..., 1] * 0.8)
    a[rozig] = (a[..., 1][rozig] * 0.7)[:, None]
    uit = np.dstack([np.clip(a, 0, 255), alfa * 255]).astype(np.uint8)
    return Image.fromarray(uit).crop(VAK)


iris_klein = slang_kleur.iris


def iris(rgb, zichtbaar, geel):
    """het oog zoeken op de maat van de spelsprites (0,56), daar kloppen de drempels van slang_kleur.iris"""
    h, w = geel.shape
    kop = np.zeros(geel.shape, bool)
    kop[:115, 230:] = True                          # alleen bij de kop zoeken, anders wint een schub onderaan
    geel = geel & kop
    maat = (round(w * 0.56), round(h * 0.56))
    klein = np.array(Image.fromarray(rgb.astype(np.uint8)).resize(maat, Image.LANCZOS)).astype(float)
    mask = lambda m: np.array(Image.fromarray(m.astype(np.uint8) * 255).resize(maat, Image.BILINEAR)) > 127
    oog = iris_klein(klein, mask(zichtbaar & kop), mask(geel))
    if not oog.any():
        print("let op: geen oog gevonden")
    return np.array(Image.fromarray(oog.astype(np.uint8) * 255).resize((w, h), Image.BILINEAR)) > 110


slang_kleur.iris = iris


def roet(beeld):
    """de zwarte slang uit de gele clip: dezelfde tinten als roetslang() in slang_kleur.py"""
    arr = np.array(beeld).astype(float)
    rgb = arr[..., :3]
    h, s, _ = naar_hsv(rgb)
    zichtbaar = arr[..., 3] > 128
    geel = zichtbaar & (s > 0.25) & (h >= 25) & (h < 72)
    groen = zichtbaar & (s > 0.25) & (h >= 72) & (h < 150)
    oog = iris(rgb, zichtbaar, geel)
    rgb = hertint(rgb, geel & ~oog, tint=25, verz=0.28, laag=0.05, hoog=0.20)
    rgb = hertint(rgb, geel & oog, tint=42, verz=0.55, laag=0.22, hoog=0.62)   # in het spel is zijn oog dof
    rgb = hertint(rgb, groen, tint=28, verz=0.22, laag=0.24, hoog=0.46)
    arr[..., :3] = rgb
    return Image.fromarray(arr.astype(np.uint8))


def main():
    doel = os.path.join(ROOT, "enemies/slang_kaart")
    os.makedirs(doel, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(ROOT, CLIP), os.path.join(tmp, "%03d.png")], check=True)
        beelden = [sleutel(Image.open(os.path.join(tmp, f"{n:03d}.png"))) for n in BEELDEN]
    w, h = beelden[0].size
    for naam, kleur in (("zwart", roet), ("knock", knockslang), ("zand", zandslang)):
        vel = Image.new("RGBA", (KOLOM * w, -(-len(beelden) // KOLOM) * h))
        for i, im in enumerate(beelden):
            vel.paste(kleur(im), (i % KOLOM * w, i // KOLOM * h))
        pad = os.path.join(doel, naam + ".webp")
        vel.save(pad, quality=80, method=6)
        print(f"enemies/slang_kaart/{naam}.webp: {len(beelden)} beelden van {w}x{h}, {os.path.getsize(pad) // 1024} kB")


if __name__ == "__main__":
    main()
