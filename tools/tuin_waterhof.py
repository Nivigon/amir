#!/usr/bin/env python3
"""Bakt de ommuurde tuin van de Water Court (Stad 22) tot een plaat: design/stad/waterhof/tuin.png.

Losse props naast elkaar schuiven uit elkaar op een ander scherm: de maat van een prop schaalt met het scherm
(CHAR_H * scale), de afstand tussen props (wereld-x) niet. Daarom staat de tuin als een prop in het spel, en
bouwt dit script hem uit de onderdelen zoals ze op een scherm van 1080 hoog stonden (U = 270 px per hoogte 1).

    python3 tools/tuin_waterhof.py        schrijft tuin.png en print h, r, sink en x voor PROPS/het level
"""
from PIL import Image, ImageDraw, ImageFilter
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
WH = os.path.join(ROOT, 'design/stad/waterhof')
U = 270.0            # px per hoogte-eenheid op 1080 hoog (CHAR_H 251 x scale 1,0757)
F = 1.5              # de plaat op 1,5 keer, voor scherpte op grote schermen
# (bestand, h, sink, wereld-x, schaal, spiegel), in tekenvolgorde: de diepte, de bomen, de goot, de muur, de potten
DELEN = [('tuin/tuin_achter.png', 2.23, 0.001, 5383, 1, 0),
         ('boom_a.png', 2.7, 0.02, 5050, 1, 0), ('palm_a.png', 3.3, 0.02, 5240, 1, 0), ('boom_b.png', 2.7, 0.02, 5430, 1, 0),
         ('tuin/tuin_goot.png', 0.473, 0.987, 5400, 1, 0), ('tuin/tuin_muur.png', 1.358, 0.06, 5307, 1, 0),
         ('pot_e.png', 1.05, 0.03, 4930, 0.62, 1), ('pot_a.png', 1.0, 0.03, 5600, 0.6, 1)]
rects = []
for f, h, sink, x, s, fl in DELEN:
    im = Image.open(os.path.join(WH, f)).convert('RGBA')
    ph = U * h * s; pw = im.width * ph / im.height
    rects.append((im, x - pw / 2, sink * ph - ph, pw, ph, fl))     # y: ten opzichte van de looplijn (0), omhoog negatief
L = min(r[1] for r in rects); R = max(r[1] + r[3] for r in rects)
T = min(r[2] for r in rects); B = max(r[2] + r[4] for r in rects)
W, H = round((R - L) * F), round((B - T) * F)
uit = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for im, x, y, pw, ph, fl in rects:
    if 'pot_' in getattr(im, 'filename', ''):
        pass
    st = im.resize((max(1, round(pw * F)), max(1, round(ph * F))), Image.LANCZOS)
    if fl: st = st.transpose(Image.FLIP_LEFT_RIGHT)
    uit.alpha_composite(st, (round((x - L) * F), round((y - T) * F)))
uit.save(os.path.join(WH, 'tuin.png'))
hT = (B - T) / U
print('tuin.png %dx%d  h %.3f  r %.3f  sink %.3f  x %.0f' % (W, H, hT, W / H, B / (B - T), (L + R) / 2))
