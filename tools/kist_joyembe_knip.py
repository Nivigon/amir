# Het kistje van Joyembe: knipt de dichte en de open stand uit de Grok-beelden op wit (design/kist_joyembe/bron/) los.
# python3 tools/kist_joyembe_knip.py
# Zelfde aanpak als tools/kist_nondo_knip.py. De dichte stand is het eerste kistje op het vel met drie. De open stand komt op
# dezelfde breedte van de bak. Print de getallen voor KIST.joy.
import glob
import numpy as np
from PIL import Image
from scipy import ndimage
MAP = 'design/kist_joyembe/'
BREED = 400                                   # de dichte kist in px
def knip(pad, vak=None):
    im = Image.open(pad).convert('RGB'); im = np.array(im.crop(vak) if vak else im).astype(np.float32)
    wit = im.min(axis=2) > 205
    lab, n = ndimage.label(wit)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    groot = {i + 1 for i, v in enumerate(ndimage.sum(wit, lab, range(1, n + 1))) if v > 300}   # de kier bij de scharnieren
    fg = ~np.isin(lab, list(rand | groot))
    lab, n = ndimage.label(fg); s = ndimage.sum(fg, lab, range(1, n + 1))
    fg = ndimage.binary_erosion(lab == 1 + int(np.argmax(s)), iterations=1)
    a = np.clip((ndimage.gaussian_filter(fg.astype(np.float32), 0.8) - 0.15) / 0.7, 0, 1)
    vol = ndimage.binary_erosion(fg, iterations=2)
    ix = ndimage.distance_transform_edt(~vol, return_distances=False, return_indices=True)
    return np.where(vol[..., None], im, im[ix[0], ix[1]]), a
def bewaar(rgb, a, s, naam):
    ys, xs = np.where(a > 0.02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    p = np.dstack([rgb * a[..., None], a * 255])[y0:y1, x0:x1]     # voorvermenigvuldigd verkleinen, anders een lichte rand
    w, h = round((x1 - x0) * s), round((y1 - y0) * s)
    p = np.dstack([np.array(Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)])
    al = np.clip(p[..., 3], 0, 255); k = np.clip(p[..., :3] / np.maximum(al, 1)[..., None] * 255, 0, 255)
    Image.fromarray(np.dstack([k, al]).round().astype(np.uint8), 'RGBA').save(MAP + naam); print(naam, (w, h))
def breed(a): return max(np.ptp(np.where(r > 0.5)[0]) + 1 for r in a[-60:] if (r > 0.5).any())
d = knip(glob.glob(MAP + 'bron/drie_kistjes_*')[0], (72, 143, 633, 790)); o = knip(glob.glob(MAP + 'bron/joyembe_kist_open_*')[0])
def onder(x): ys = np.where((x[1] > 0.5).sum(axis=1) > 150)[0]; return x[0][:ys.max() + 1], x[1][:ys.max() + 1]
d, o = onder(d), onder(o)
bewaar(*d, BREED / breed(d[1]), 'kist_joyembe.png'); bewaar(*o, BREED / breed(o[1]), 'kist_joyembe_open.png')
