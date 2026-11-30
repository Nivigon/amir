"""Grok gaf een beeld met een andere verhouding of uitsnede: zet de figuur op dezelfde plek en grootte als in de invoer.
python3 pas_bbox.py grok.png invoer.png uit.png   (uit: zelfde maat als invoer, figuur op de bbox van de invoer)"""
import sys, numpy as np
from PIL import Image


def bbox(a):
    m = ~((a[..., 0] > 170) & (a[..., 1] < 110) & (a[..., 2] > 170)); m[:3] = m[-3:] = False; m[:, :3] = m[:, -3:] = False          # alles wat geen magenta is
    ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


g = Image.open(sys.argv[1]).convert('RGB'); i = Image.open(sys.argv[2]).convert('RGB')
gb = bbox(np.array(g)); ib = bbox(np.array(i))
c = g.crop(gb).resize((ib[2] - ib[0], ib[3] - ib[1]), Image.LANCZOS)
o = Image.new('RGB', i.size, (255, 0, 255)); o.paste(c, ib[:2]); o.save(sys.argv[3])
print('grok', gb, 'invoer', ib)
