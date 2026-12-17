#!/usr/bin/env python3
"""Bakt de ommuurde tuin van de Water Court (Stad 22) tot twee platen: design/stad/waterhof/tuin.png en tuin_diepte.png.

Losse props naast elkaar schuiven uit elkaar op een ander scherm: de maat van een prop schaalt met het scherm
(CHAR_H * scale), de afstand tussen props (wereld-x) niet. Daarom staat de tuin als een prop in het spel, en
bouwt dit script hem uit de onderdelen precies zoals in de goedgekeurde schets (render van Ishmul op 3700 x 1080:
U = 216 schermpx per hoogte 1 en K = 0,76 schermpx per wereldeenheid).

    python3 tools/tuin_waterhof.py        schrijft tuin.png en print h, r, sink en x voor PROPS/het level
"""
from PIL import Image, ImageDraw, ImageFilter
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
WH = os.path.join(ROOT, 'design/stad/waterhof')
U = 216.0            # schermpx per hoogte-eenheid in de schets
K = 0.76             # schermpx per wereldeenheid in de schets
F = 1.5              # de plaat op 1,5 keer, voor scherpte op grote schermen
# (bestand, h, sink, wereld-x, schaal, spiegel), in tekenvolgorde: de diepte, de bomen, de goot, de muur, de potten
DELEN = [('tuin/tuin_achter.png', 602 / U, 0.001, 5100 + (1800 - 1780) / K, 1, 0),
         ('boom_a.png', 2.7, 0.02, 5050, 1, 0), ('palm_a.png', 3.3, 0.02, 5240, 1, 0), ('boom_b.png', 2.7, 0.02, 5430, 1, 0),
         ('tuin/tuin_goot.png', 127.7 / U, 0.987, 5400, 1, 0), ('tuin/tuin_muur.png', 719 * 0.51 / U, 0.006, 5307, 1, 0),
         ('pot_e.png', 1.05, 0.03 + 33 / (0.75 * U), 4930, 0.75 / 1.05, 1), ('pot_a.png', 1.0, 0.03 + 33 / (0.7 * U), 5600, 0.7, 1)]
# de potten staan 33 px (in de schets) voor de muur, op de looplijn van Amir; met een zachte schaduw eronder
rects = []
for f, h, sink, x, s, fl in DELEN:
    im = Image.open(os.path.join(WH, f)).convert('RGBA'); im.naam = f
    ph = U * h * s; pw = im.width * ph / im.height
    rects.append((im, x * K - pw / 2, sink * ph - ph, pw, ph, fl))
     # y: ten opzichte van de looplijn (0), omhoog negatief
L = min(r[1] for r in rects); R = max(r[1] + r[3] for r in rects)
T = min(r[2] for r in rects); B = max(r[2] + r[4] for r in rects)
W, H = round((R - L) * F), round((B - T) * F)
# twee platen van dezelfde maat: tuin_diepte.png (de diepte, getekend voor het water: achter de castellum langs, PROPS
# achterWater) en tuin.png (de rest); met dezelfde x, h en sink liggen ze op elk scherm precies over elkaar
diepte = Image.new('RGBA', (W, H), (0, 0, 0, 0))
uit = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for im, x, y, pw, ph, fl in rects:
    if im.naam == 'tuin/tuin_achter.png':
        st = im.resize((max(1, round(pw * F)), max(1, round(ph * F))), Image.LANCZOS)
        diepte.alpha_composite(st, (round((x - L) * F), round((y - T) * F))); continue
    st = im.resize((max(1, round(pw * F)), max(1, round(ph * F))), Image.LANCZOS)
    if fl: st = st.transpose(Image.FLIP_LEFT_RIGHT)
    laag = Image.new('RGBA', uit.size, (0, 0, 0, 0))
    if 'pot_' in im.naam:
        sch = Image.new('RGBA', uit.size, (0, 0, 0, 0)); bx = (x - L + pw / 2) * F; by = (y + ph * 0.97 - T) * F
        ImageDraw.Draw(sch).ellipse((bx - pw * 0.45 * F, by - 12 * F, bx + pw * 0.45 * F, by + 6 * F), fill=(40, 30, 20, 100))
        uit.alpha_composite(sch.filter(ImageFilter.GaussianBlur(5 * F)))
    laag.alpha_composite(st, (round((x - L) * F), round((y - T) * F)))
    if fl == 2 or any(n in getattr(im, 'naam', '') for n in ('boom_', 'palm_')):
        laag.paste((0, 0, 0, 0), (0, round(-T * F) - 2, W, H))   # de bomen staan achter de muur: hun voet (een plekje grond) weg
    uit.alpha_composite(laag)
uit.save(os.path.join(WH, 'tuin.png')); diepte.save(os.path.join(WH, 'tuin_diepte.png'))
hT = (B - T) / U
print('tuin.png %dx%d  h %.3f  r %.3f  sink %.3f  x %.0f' % (W, H, hT, W / H, B / (B - T), (L + R) / 2 / K))
