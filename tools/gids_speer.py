#!/usr/bin/env python3
"""De speer van de gids: de Mkuki-speer van Amir met een geel lint, in het geel van zijn sjaal (Tom, 29-12-2026).
Schrijft design/tutorial/gids/bron/speer.png. Daarna tools/gids_bouw.py."""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = Image.open(os.path.join(ROOT, 'karakters/amir/mkuki_spel/bron/amirspeer_proj.png')).convert('RGBA')
a = np.asarray(im).astype(float)
h = np.asarray(im.convert('RGB').convert('HSV')).astype(float)
lint = ((h[..., 0] < 10) | (h[..., 0] > 240)) & (h[..., 1] > 120) & (h[..., 2] > 45) & (a[..., 3] > 0)
lint[:, :400] = False                                          # alleen bij het blad, niet het hout
f = np.clip(h[..., 2] / 255 / 0.74, 0, 1.12)[..., None]        # licht en donker van het lint blijven
a[lint, :3] = np.clip(np.array([224, 164, 30]) * f, 0, 255)[lint]
Image.fromarray(a.astype(np.uint8)).save(os.path.join(ROOT, 'design/tutorial/gids/bron/speer.png'))
