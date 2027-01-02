#!/usr/bin/env python3
"""Bakt de zijdeur van de koepelhutten (design/kamer/hut_zijdeur.webp): een recht stuk leem met een houten kozijn, zoals bij Duka in Ishmul.

    python3 tools/kamer_hutdeur_bak.py

Alles komt uit bestaande platen: het leem uit design/kamer/koepel.webp, het kozijn en de dag uit design/kamer/kofara_muur.webp, in de kleur
van de hut. In de plaat (KAMER.hutZij in index.html): links de muur met het gat (452 x 822, de onderste 592 als de eindmuur van een stadskamer),
dan het stuk leem over de oude boog in de achterwand, dan de dag (de dikte van de muur). Zie notities/kamers.md. Vereist: pillow, numpy.
Daarna `python3 tools/gen-offline-manifest.py`.
"""
import os
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/design/kamer/'
koepel, kof = Image.open(D + 'koepel.webp').convert('RGB'), Image.open(D + 'kofara_muur.webp').convert('RGB')
bruin = lambda im: Image.fromarray((np.asarray(im).astype(float) * np.array([196, 178, 176]) / 255).astype('uint8'))   # Kofara in de kleur van de hut
uit = Image.new('RGBA', (760, 822))
# de muur: rustig leem zonder ringen, om en om gespiegeld omhoog, met het kozijn erin en het gat eruit
leem = koepel.crop((1060, 735, 1300, 971)).resize((452, 296), Image.LANCZOS); om = ImageOps.flip(leem)
for y, im in ((526, leem), (230, om), (-66, leem)): uit.paste(im, (0, y))
hout = bruin(kof)
for x0, y0, x1, y1 in ((176, 230, 427, 264), (190, 262, 212, 592), (380, 262, 410, 592)): uit.paste(hout.crop((x0 + 67, y0, x1 + 67, y1)), (x0, y0 + 230))
uit.paste((0, 0, 0, 0), (211, 230 + 263, 382, 822))
# het leem over de boog, met zachte randen
lap = ImageOps.mirror(koepel.crop((1482, 700, 1666, 972))).resize((232, 286), Image.LANCZOS)
x, y = np.arange(232) / 232, np.arange(286); a = np.clip(np.minimum(x, 1 - x) / .1, 0, 1)[None, :] * np.clip(y / 24, 0, 1)[:, None]
lap.putalpha(Image.fromarray((a * 255).astype('uint8'))); uit.paste(lap, (460, 0))
uit.paste(hout.crop((640, 60, 700, 460)), (696, 0))
uit.save(D + 'hut_zijdeur.webp', quality=90, method=6, exact=True); print(uit.size, os.path.getsize(D + 'hut_zijdeur.webp'))
