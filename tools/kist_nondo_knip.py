# De kist van N'dondo: knipt de dichte en de open stand uit de Grok-beelden op wit (design/kist_nondo/bron/) los.
# python3 tools/kist_nondo_knip.py
# Wit dat aan de rand hangt of groot is (het gat in het hengsel, de kier bij de scharnieren) gaat weg; de rand krijgt de kleur
# van de dichtstbijzijnde volle pixel. De open kist wordt geschaald op de breedte van de sjerp, zodat de bak even groot blijft
# (Grok tekende hem 3,5% kleiner). Print de getallen voor KIST.nando.
import glob
import numpy as np
from PIL import Image
from scipy import ndimage
MAP = 'design/kist_nondo/'
BREED = 526                                   # de dichte kist in px, net als die van Reinier
def knip(pad):
    im = np.array(Image.open(pad).convert('RGB')).astype(np.float32)
    wit = im.min(axis=2) > 205
    lab, n = ndimage.label(wit)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    groot = {i + 1 for i, v in enumerate(ndimage.sum(wit, lab, range(1, n + 1))) if v > 300}
    fg = ~np.isin(lab, list(rand | groot))
    lab, n = ndimage.label(fg)
    fg = lab == 1 + int(np.argmax(ndimage.sum(fg, lab, range(1, n + 1))))
    fg = ndimage.binary_erosion(fg, iterations=2)
    a = np.clip((ndimage.gaussian_filter(fg.astype(np.float32), 0.8) - 0.15) / 0.7, 0, 1)
    vol = ndimage.binary_erosion(fg, iterations=2)
    ix = ndimage.distance_transform_edt(~vol, return_distances=False, return_indices=True)
    rgb = np.where(vol[..., None], im, im[ix[0], ix[1]])
    return rgb, a
def breedte(a, y0, y1):                       # de breedste rij van de sjerp
    return max(np.ptp(np.where(r > 0.5)[0]) + 1 for r in a[y0:y1])
def schaal(rgb, a, s, naam):
    ys, xs = np.where(a > 0.02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    p = np.dstack([rgb * a[..., None], a * 255])[y0:y1, x0:x1]     # voorvermenigvuldigd verkleinen, anders een lichte rand
    w, h = round((x1 - x0) * s), round((y1 - y0) * s)
    p = np.dstack([np.array(Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)])
    al = np.clip(p[..., 3], 0, 255); k = np.clip(p[..., :3] / np.maximum(al, 1)[..., None] * 255, 0, 255)
    Image.fromarray(np.dstack([k, al]).round().astype(np.uint8), 'RGBA').save(MAP + naam)
    return (w, h), y0, (y1 - y0)
d = knip(glob.glob(MAP + 'bron/nondo_kist_dicht_*')[0]); o = knip(glob.glob(MAP + 'bron/nondo_kist_open_*')[0])
bd, bo = breedte(d[1], 740, 870), breedte(o[1], 940, 1065)
s = BREED / (np.ptp(np.where(d[1] > 0.02)[1]) + 1)
def onder(a): return np.where((a > 0.5).sum(axis=1) > 150)[0].max() + 1     # de onderrand, zonder de punt van de sjerp
for (rgb, a), sch, naam in ((d, s, 'kist_nondo.png'), (o, s * bd / bo, 'kist_nondo_open.png')):
    maat, y0, h = schaal(rgb, a, sch, naam)
    print(naam, maat, 'bodem', round((onder(a) - y0) / h, 4), *(('rand', round((775 - y0) / h, 4)) if 'open' in naam else ()))
