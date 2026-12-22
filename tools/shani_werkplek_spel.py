#!/usr/bin/env python3
"""Maakt de speelversies van de werkplek van Bibi Shani (opstelling 1, "werken in het licht", Tom 20-12-2026).

In:  design/shani/werkplek/<naam>.png (uitgeknipt door tools/shani_werkplek_knip.py, groot en fotoachtig)
Uit: design/shani/werkplek/spel/<naam>.png (wat het spel laadt, SHANI.werkplek)

Per spul, in deze volgorde:
- de schilderstijl van Ishmul: het Kuwahara-filter van de kar (tools/kar_stijlfilter.py, straal 4) haalt de fijne
  nerf en het fijne vlechtwerk weg en laat rustige vlakken over;
- iets doffer, zoals Shani zelf: verzadiging 0,85, contrast 0,92, helderheid 0,92 (in de plaat gebakken: een
  ctx.filter in het spel kost tijd bij elk beeld, zie de meter F9);
- verkleind tot ongeveer twee keer de maat op een scherm van 1920 breed (BREED, in pixels).

    python3 tools/shani_werkplek_spel.py

Vereist opencv (pip install opencv-python-headless), numpy en Pillow. Daarna: python3 tools/gen-offline-manifest.py.
"""
import os
import subprocess
import sys
import tempfile
from PIL import Image, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = os.path.join(ROOT, 'design', 'shani', 'werkplek')
UIT = os.path.join(MAP, 'spel')
FILTER = os.path.join(ROOT, 'tools', 'kar_stijlfilter.py')

# de gekozen spullen en hun breedte in de speelversie (px); in het spel tekent SHANI.werkplek ze op maat in Amir
BREED = {
    'werktafel_c': 800,
    'vijzel_c': 150,
    'potje_kurk': 112,
    'potje_doek': 78,
    'mand_wortels': 280,
    'kookpot_a': 190,
    'kruidenbos_groen': 136,
    'kruidenbos_bessen': 136,
    'kruidenbos_oker': 136,
}


def main():
    os.makedirs(UIT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for naam, breed in BREED.items():
            bron = os.path.join(MAP, naam + '.png')
            if not os.path.exists(bron):
                print('FOUT ontbreekt:', bron)
                sys.exit(1)
            tus = os.path.join(tmp, naam + '.png')
            subprocess.run([sys.executable, FILTER, bron, tus, '--r', '4'], check=True)
            im = Image.open(tus).convert('RGBA')
            a = im.split()[3]
            rgb = im.convert('RGB')
            rgb = ImageEnhance.Color(rgb).enhance(0.85)
            rgb = ImageEnhance.Contrast(rgb).enhance(0.92)
            rgb = ImageEnhance.Brightness(rgb).enhance(0.92)
            rgb.putalpha(a)
            h = round(rgb.height * breed / rgb.width)
            rgb = rgb.resize((breed, h), Image.LANCZOS)
            rgb.save(os.path.join(UIT, naam + '.png'), optimize=True)
            print(naam, breed, 'x', h)


if __name__ == '__main__':
    main()
