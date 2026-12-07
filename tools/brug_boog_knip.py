#!/usr/bin/env python3
"""Knipt de stenen boogbrug van de Waterhof (Stad 18) uit de Grok-plaat op wit.

Bron: design/stad/waterhof/bron/brug_boog_uitsnede.jpg (een uitsnede uit de browser; komt het origineel van Grok, zet het
dan ernaast als brug_boog_grok_<id>.jpg en wijs BRON erheen).
Uit:  design/stad/waterhof/brug_boog.png: het wit weg met een flood fill vanaf de rand, een zachte rand, bijgesneden, en daarna
de witte franje weg met tools/rand_ontwit.py.

De maten in de plaat (de boogopening, de voet, de deklijst) staan in BOOG; een andere plaat vraagt nieuwe maten.
De kleur van Ishmul legt het spel er zelf over (BOOG.tint).

    python3 tools/brug_boog_knip.py

Daarna: python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy en scipy.
"""
import os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = os.path.join(ROOT, 'design', 'stad', 'waterhof', 'bron', 'brug_boog_uitsnede.jpg')
UIT = os.path.join(ROOT, 'design', 'stad', 'waterhof', 'brug_boog.png')

im = np.asarray(Image.open(BRON).convert('RGB')).astype(np.float32)
mx, mn = im.max(2), im.min(2)
wit = (mn > 228) & (mx - mn < 22)               # bijna wit en grijsachtig
lab, _ = ndimage.label(wit)
rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
achter = np.isin(lab, list(rand))
dicht = ndimage.binary_dilation(achter, iterations=3)
witheid = np.clip((mn - 200) / 40, 0, 1)        # hoe witter, hoe doorzichtiger, alleen vlak bij de achtergrond
alfa = np.where(achter, 0, np.where(dicht, 1 - witheid * 0.85, 1))
alfa = ndimage.gaussian_filter(alfa, 0.7)
uit = np.dstack([im, alfa * 255]).clip(0, 255).astype(np.uint8)
ys, xs = np.where(alfa > 0.05)
uit = uit[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
Image.fromarray(uit, 'RGBA').save(UIT)
print('brug_boog.png', uit.shape[1], 'x', uit.shape[0])
subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'rand_ontwit.py'), UIT], check=True)
