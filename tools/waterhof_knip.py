#!/usr/bin/env python3
"""Knipt de art van de Waterhof (Stad 17) uit de Grok-platen in design/stad/waterhof/bron/.

Bron:
  aquaduct_grok.webp     drie stukken aquaduct naast elkaar op doorzichtig: het eind met de leeuw, het middenstuk met
                         twee bogen en het stuk met het torentje
  leeuwfontein_grok.jpg  de muurfontein met de gekroonde leeuw, de schaal en de lange bak, op wit
Uit (design/stad/waterhof/):
  aq_eind.png    het eind met de leeuw (de laatste pijler)
  aq_midden.png  een herhaalbaar stuk: van het midden van de ene boog tot het midden van de volgende, met een pijler
  aq_toren.png   het stuk met het torentje
  leeuwfontein.png  de fontein, het wit weg en bijgesneden

Alle drie de stukken aquaduct krijgen dezelfde onderkant (BODEM), zodat ze in het spel op een lijn staan. De maten die het
spel nodig heeft (waar de pijlers zitten, de bek van de leeuw) staan in AQUADUCT en WATER.soort.fontein.vormen.leeuw, in
pixels van deze uitvoer; dit script print ze.

    python3 tools/waterhof_knip.py

Daarna: python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy en scipy.
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'design', 'stad', 'waterhof')
BRON = os.path.join(DIR, 'bron')

# ---- het aquaduct ----
TOP, BODEM = 30, 960                      # bron-y: boven het torentje, en net onder de voet van alle drie
STUK = {                                  # bron-x van elk stuk (van, tot)
    'aq_eind':   (14, 516),
    'aq_midden': (759, 1063),             # midden boog 1 tot midden boog 2: herhaalt naadloos
    'aq_toren':  (1270, 1764),
}
aq = Image.open(os.path.join(BRON, 'aquaduct_grok.webp')).convert('RGBA')
for naam, (l, r) in STUK.items():
    c = aq.crop((l, TOP, r, BODEM))
    a = np.array(c)
    a[..., 3] = np.where(a[..., 3] < 12, 0, a[..., 3])
    Image.fromarray(a, 'RGBA').save(os.path.join(DIR, naam + '.png'), optimize=True)
    print(naam, c.size, 'bron-x', l, 'top', TOP)

# ---- de leeuwenfontein ----
WIT, RAND = 228, 2
b = np.array(Image.open(os.path.join(BRON, 'leeuwfontein_grok.jpg')).convert('RGB')).astype(float)
wit = b.min(axis=-1) > WIT
lab, _ = nd.label(wit)
rand_lab = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
leeg = np.isin(lab, rand_lab[rand_lab > 0])
buurt = nd.binary_dilation(leeg, iterations=RAND)
rand = (~leeg) & buurt
kern = (~leeg) & ~rand
_, (iy, ix) = nd.distance_transform_edt(~kern, return_indices=True)
rgb = np.where(rand[..., None], b[iy, ix], b)
alpha = np.full(leeg.shape, 255.0)
alpha[rand] = 190
alpha[leeg] = 0
img = Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), 'RGBA')
box = img.getchannel('A').getbbox()
img = img.crop(box)
img.save(os.path.join(DIR, 'leeuwfontein.png'), optimize=True)
print('leeuwfontein', img.size, 'bijgesneden op', box, '(trek box[0], box[1] af van de bronmaten)')
