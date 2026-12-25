#!/usr/bin/env python3
"""De Phoenix Seed (Torch, zie "Phoenix Seed" in notities/multiplayer.md): het zilveren hart van Silver Pride in vuur en goud.

Uit:  items/phoenix/zaad.png en zaad_icoon.png (uit items/zilverhart/hart.png), en karakters/amir/tau/goud/tau_01.png en
verder (Tau in goud, uit karakters/amir/tau/). Alles vooraf omgekleurd, zodat het spel er geen filter voor nodig heeft.

Het grijs van het hart wordt een verloop van donkerrood naar oranje, de lichte vegen, de aderen en de rand worden goud.
Het koord met de kralen houdt zijn eigen kleur.

    python3 tools/phoenix_item.py

Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py. Vereist Pillow en numpy.
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pad = lambda *d: os.path.join(ROOT, *d)
VERLOOP = [(0, (26, 6, 6)), (0.16, (74, 12, 8)), (0.34, (150, 30, 10)), (0.52, (214, 66, 14)), (0.7, (246, 122, 28)), (0.86, (255, 188, 72)), (1, (255, 240, 176))]
GOUD = [(0, (92, 44, 8)), (0.4, (206, 136, 34)), (0.75, (255, 206, 92)), (1, (255, 246, 196))]
GLOED, MARGE = (255, 120, 30), 20             # de warme gloed eromheen, en de ruimte daarvoor (px)

def verloop(v, lijst):
    p = [a for a, _ in lijst]
    return np.stack([np.interp(v, p, [k[i] for _, k in lijst]) for i in range(3)], -1)
def waas(a, r):
    return np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r))) / 255.0

b = np.asarray(Image.open(pad('items', 'zilverhart', 'hart.png')).convert('RGBA')) / 255.0
b = np.pad(b, ((MARGE, MARGE), (MARGE, MARGE), (0, 0)))
rgb, a = b[..., :3], b[..., 3]
licht = rgb @ np.array([0.3, 0.59, 0.11])
warm = rgb[..., 0] - rgb[..., 2]              # het koord en de kralen zijn warm, het zilver is koel
koord = waas(((warm > 0.13) & (licht < 0.72)).astype(float), 1.0)
v = np.clip((licht - 0.05) / 0.62, 0, 1)
ader = np.clip((licht - waas(licht, 7)) * 7, 0, 1) * (licht > 0.3)
veeg = np.clip((licht - 0.62) / 0.15, 0, 1)   # de lichte vegen: bladgoud
binnen = np.clip((waas(a, 7) - 0.5) * 2, 0, 1)   # 0 aan de rand, 1 een stuk naar binnen
rand = np.clip(1 - binnen / 0.72, 0, 1) * np.clip((licht - 0.12) / 0.12, 0, 1)   # de zwarte contour blijft donker
kern = np.exp(-(((np.arange(a.shape[1]) / a.shape[1] - 0.45) / 0.3) ** 2)[None, :] - (((np.arange(a.shape[0]) / a.shape[0] - 0.62) / 0.24) ** 2)[:, None])
uit = verloop(np.clip(v * 0.66 + 0.13 * kern * (v > 0.12), 0, 1), VERLOOP)   # in het midden gloeit hij van binnen
goud = verloop(np.clip(v * 1.05 + 0.12, 0, 1), GOUD)
g = np.clip(np.maximum(np.maximum(ader * 0.75, veeg * 0.8), rand * 0.95), 0, 1)[..., None]
uit = uit * (1 - g) + goud * g
uit = uit * (1 - koord[..., None]) + rgb * 255 * koord[..., None]
halo = np.clip(waas(a, 9) * 0.85, 0, 1) * (1 - a)
al = a + halo
uit = (uit * a[..., None] + np.array(GLOED) * halo[..., None]) / np.maximum(al, 1e-6)[..., None]
im = Image.fromarray(np.uint8(np.clip(np.dstack([uit, al * 255]), 0, 255)), 'RGBA')
os.makedirs(pad('items', 'phoenix'), exist_ok=True)
im.save(pad('items', 'phoenix', 'zaad.png'), optimize=True)
ic = im.copy(); ic.thumbnail((84, 128), Image.LANCZOS); ic.save(pad('items', 'phoenix', 'zaad_icoon.png'), optimize=True)

# Tau: de lijnen boven licht goud, naar onderen vuur; de vorm (alpha) blijft
van, naar = pad('karakters', 'amir', 'tau'), pad('karakters', 'amir', 'tau', 'goud')
os.makedirs(naar, exist_ok=True)
n = 0
for f in sorted(os.listdir(van)):
    if not f.startswith('tau_') or f == 'tau_00.png': continue   # de rustige kop komt boven het hart niet voor
    t = Image.open(os.path.join(van, f)).convert('RGBA'); y = np.linspace(0, 1, t.height)
    kl = verloop(y, [(0, (255, 232, 150)), (0.5, (255, 196, 84)), (1, (255, 132, 40))])[:, None, :].repeat(t.width, 1)
    Image.fromarray(np.uint8(np.dstack([kl, np.asarray(t)[..., 3]])), 'RGBA').save(os.path.join(naar, f), optimize=True); n += 1
print('zaad', im.size, 'icoon', ic.size, 'gouden tau-frames', n)
