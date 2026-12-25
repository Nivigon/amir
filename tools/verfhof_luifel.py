"""Bakt de luifel en de kist van de Verfhof (VERFHOF.luifel, VERFHOF.krat) uit wat er al is.

De doek komt uit design/stad/kraam_doek.png (de kraam zonder kraam: palen en waren eraf, rood wordt indigo, oker wordt linnen), hij hangt
aan twee stijlen met schoren tegen de muur, van design/stad/verfhof/aankleding/doekstok.webp. De kist is design/stad/binnen/spul_kist.png
met ijzeren hoeken in plaats van koper, zodat hij geen buit lijkt.

    python3 tools/verfhof_luifel.py        schrijft in aankleding/: luifel, luifel_hout, luifel_schaduw en krat (.webp)
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', 'design', 'stad')
UIT = os.path.join(R, 'verfhof', 'aankleding')
W, H = 1105, 360                                     # het kader: de bovenkant van kraam_doek.png, 658 px per Amir

def hsv(a):
    return np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).astype(float)

kraam = np.asarray(Image.open(os.path.join(R, 'kraam_doek.png')).convert('RGBA')).copy()[:H]
# de omtrek van de doek met zijn franje; daarbinnen telt alleen de stof (feller dan het hout en touw)
om = [(133, 53), (220, 73), (300, 90), (450, 105), (575, 109), (720, 101), (850, 83), (960, 55), (978, 110), (1000, 150), (1026, 178), (1027, 256),
      (960, 276), (900, 288), (800, 312), (640, 336), (545, 342), (430, 326), (330, 304), (250, 292), (160, 268), (76, 240), (76, 178), (110, 145), (130, 105)]
masker = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(masker).polygon([(x * 2, y * 2) for x, y in om], fill=255)
m = np.asarray(masker.resize((W, H), Image.LANCZOS)).astype(float) / 255
q = hsv(kraam); hh, ss, vv = q[..., 0] / 255 * 360, q[..., 1] / 255, q[..., 2] / 255
rood = (hh < 21) | (hh > 330)
rand = np.zeros((H, W), bool); rand[:, :140] = True; rand[:, 955:] = True      # bij de hoeken zit het hout tegen de stof
hout = rand & ~((ss > 0.5) & (rood))
yy = np.arange(H)[:, None] * np.ones((1, W)); onder = (yy > 240) & (ss < 0.42) & (vv > 0.12)   # het touw onder de franje
a = kraam[..., 3] / 255 * m * ~(hout) * ~(onder & (np.arange(W) < 190))
kl = np.zeros((H, W, 3))
indigo = np.stack([vv * 0.22 + 0.02, vv * 0.36 + 0.03, vv * 0.62 + 0.04], -1)
linnen = np.stack([vv * 0.99 + 0.02, vv * 0.92 + 0.02, vv * 0.78 + 0.02], -1)
g = np.asarray(Image.fromarray((rood * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)[..., None] / 255
kl = indigo * g + linnen * (1 - g)
doek = Image.fromarray(np.dstack([np.clip(kl, 0, 1) * 255, a * 255]).astype('uint8'), 'RGBA')

# het hout: twee stijlen tegen de muur, een ligger erachter en een schoor naar elke voorhoek
stok = Image.open(os.path.join(UIT, 'doekstok.webp')).convert('RGBA')
frame = Image.new('RGBA', (W, H))
def balk(p, q, dik):
    L = math.hypot(q[0] - p[0], q[1] - p[1])
    s = stok.crop((0, 0, min(stok.width, int(L * stok.height / dik)), stok.height)).resize((int(L), int(dik)), Image.LANCZOS)
    t = s.rotate(-math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])), expand=True, resample=Image.BICUBIC)
    frame.alpha_composite(t, (max(0, int((p[0] + q[0]) / 2 - t.width / 2)), max(0, int((p[1] + q[1]) / 2 - t.height / 2))))
for s in (0, 1):
    x = lambda v: W - v if s else v
    balk((x(122), 14), (x(122), 346), 30)            # de stijl tegen de muur
    balk((x(116), 322), (x(80), 184), 20)            # de schoor naar de voorhoek
def knoop(vak, naar):                                # de touwen van de kraam zelf, om de hoeken
    t = Image.fromarray(kraam).crop(vak); d = hsv(np.asarray(t)); f = np.asarray(t).copy()
    f[..., 3] = np.where((d[..., 1] / 255 > 0.62) & ((d[..., 0] / 255 * 360 < 15)), 0, f[..., 3]); frame.alpha_composite(Image.fromarray(f), naar)
knoop((92, 36, 132, 80), (103, 36)); knoop((965, 36, 1003, 80), (963, 36))
frame.save(os.path.join(UIT, 'luifel_hout.webp'), quality=92, method=6)
# de slagschaduw op de muur (de zon van links), in een kader dat onder en rechts 90 px groter is
vorm = Image.new('L', (W + 90, H + 90)); vorm.paste(Image.fromarray((np.maximum(np.asarray(doek)[..., 3], np.asarray(frame)[..., 3]) * 0.42).astype('uint8')), (34, 62))
sch = Image.new('RGBA', vorm.size, (34, 20, 10, 0)); sch.putalpha(vorm.filter(ImageFilter.GaussianBlur(13))); sch.save(os.path.join(UIT, 'luifel_schaduw.webp'), quality=80, method=6)
doek.save(os.path.join(UIT, 'luifel.webp'), quality=92, method=6)

kist = np.asarray(Image.open(os.path.join(R, 'binnen', 'spul_kist.png')).convert('RGBA')).copy()
q = hsv(kist); koper = np.clip((q[..., 1] / 255 - 0.42) / 0.12, 0, 1)[..., None]
grijs = kist[..., :3].mean(-1, keepdims=True) * np.array([0.62, 0.58, 0.55])
kist[..., :3] = kist[..., :3] * (1 - koper) + grijs * koper
Image.fromarray(kist).resize((259, 183), Image.LANCZOS).save(os.path.join(UIT, 'krat.webp'), quality=92, method=6)
