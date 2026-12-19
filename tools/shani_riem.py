#!/usr/bin/env python3
"""Maakt de riem-plaat van Bibi Shani (haar winkelscherm) uit de Grok-bron.

    python3 tools/shani_riem.py [bron.png]

Bron: Grok 89eaf704-6147-459c-93fb-9eca6d5723a7, de jurk met riem, schouderband, mandje en zes leren labeltjes op
egaal magenta. Standaard de schermafdruk in design/shani/bron/; zet Tom het origineel uit Grok erbij, geef dat mee.
Stappen: magenta eruit (afstand tot de achtergrondkleur, rand 1 px ingekrompen en ontmengd), magenta-zweem van de
rand (blauw nooit boven groen), het bruin per kanaal met een gamma naar de jurk van Shani in het spel (mediaan van de
rok ~102,60,33, iets donkerder dan haar jurk zodat de spullen erop opvallen), en alleen de bovenkant zacht laten
vervagen (daar loopt haar lijf door, zoals bij de mantel van Kivuli). Uit: design/shani/riem.png.
"""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import grey_erosion

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'design/shani/bron/riem_schermafdruk_89eaf704-6147-459c-93fb-9eca6d5723a7.png')
DOEL = np.array([102., 60., 33.])      # mediaan van de rok na het kleuren

p = np.array(Image.open(BRON).convert('RGB')).astype(float)
h, w, _ = p.shape
bg = np.median(np.concatenate([p[:h // 15, :w // 15].reshape(-1, 3), p[:h // 15, -w // 15:].reshape(-1, 3)]), 0)
d = np.sqrt(((p - bg) ** 2).sum(2))
a = grey_erosion(np.clip((d - 50) / 60, 0, 1), size=(3, 3))
c = np.clip((p - bg * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0, 255)
c[..., 2] = np.minimum(c[..., 2], c[..., 1])
c[..., 0] = np.minimum(c[..., 0], c[..., 1] * 2.2 + 20)
# de rok: het onderste derde, midden
rok = c[int(h * .7):int(h * .92), int(w * .25):int(w * .5)].reshape(-1, 3)
med = np.maximum(np.median(rok, 0), 1)
g = np.log(DOEL / 255) / np.log(med / 255)
c = 255 * (c / 255) ** g
y = np.arange(h)[:, None]
a = a * np.clip((y - h * .025) / (h * .13), 0, 1)
Image.fromarray(np.dstack([c, a * 255]).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, 'design/shani/riem.png'))
print('gamma', np.round(g, 3), '->', 'design/shani/riem.png')
