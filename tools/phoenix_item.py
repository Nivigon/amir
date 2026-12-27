#!/usr/bin/env python3
"""De Phoenix Seed (Torch, zie "Phoenix Seed" in notities/multiplayer.md): een eigen zaad, met de slapende vogel erin.

Uit:  items/phoenix/zaad.png en zaad_icoon.png (uit het vel van Grok in items/phoenix/bron/), en karakters/amir/tau/goud/tau_01.png en
verder (Tau in goud, uit karakters/amir/tau/). Alles vooraf omgekleurd, zodat het spel er geen filter voor nodig heeft.

    python3 tools/phoenix_item.py

Daarna: python3 tools/gen-klein.py en python3 tools/gen-offline-manifest.py. Vereist Pillow, numpy en opencv.
"""
import os
import cv2
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pad = lambda *d: os.path.join(ROOT, *d)
GLOED, MARGE = (255, 120, 30), 20             # de warme gloed eromheen, en de ruimte daarvoor (px)

def verloop(v, lijst):
    p = [a for a, _ in lijst]
    return np.stack([np.interp(v, p, [k[i] for _, k in lijst]) for i in range(3)], -1)
def waas(a, r):
    return np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r))) / 255.0

# ---- het zaad: uitgeknipt uit het vel van Grok met de drie ontwerpen. Tom koos nummer 2 (27-12-2026) en wil kunnen wisselen:
# zet KEUZE op een andere naam en draai dit script opnieuw. De drie losse zaden staan in items/phoenix/bron/
ONTWERPEN, KEUZE, HOOG = ('1_barsten', '2_slapende_vogel', '3_veren'), '2_slapende_vogel', 512
s = cv2.imread(pad('items', 'phoenix', 'bron', 'phoenix_seed_drie_grok_8dcef9fa-4954-4119-a9a5-819493ca8fb9.jpg'))
wit = (s.min(2) > 228).astype('uint8') * 255
g = cv2.copyMakeBorder(wit, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=255); mk = np.zeros((g.shape[0] + 2, g.shape[1] + 2), 'uint8'); cv2.floodFill(g, mk, (0, 0), 128)
leeg = g[1:-1, 1:-1] == 128
lus = ((s.min(2) > 165) & (s.max(2).astype(int) - s.min(2) < 28) & ~leeg).astype('uint8')     # licht en kleurloos: de open lus van het koord
n, l, st, _ = cv2.connectedComponentsWithStats(lus)
for i in range(1, n):
    if st[i, 4] > 250 and st[i, 3] > 60: leeg |= cv2.dilate((l == i).astype('uint8'), np.ones((3, 3), 'uint8')) > 0
n, l, st, _ = cv2.connectedComponentsWithStats((~leeg).astype('uint8')); drie = sorted([i for i in range(1, n) if st[i, 4] > 23000], key=lambda i: st[i, 0])
assert len(drie) == 3, len(drie)
for i, naam in zip(drie, ONTWERPEN):
    a = cv2.GaussianBlur(cv2.erode((l == i).astype('uint8'), np.ones((3, 3), 'uint8')) * 255, (3, 3), 0); y, x = np.where(a > 8)
    k = Image.fromarray(np.dstack([s[..., ::-1], a])[y.min():y.max() + 1, x.min():x.max() + 1], 'RGBA'); k.save(pad('items', 'phoenix', 'bron', 'zaad_' + naam + '.png'), optimize=True)
    if naam == KEUZE: los = k
los = los.resize((round(los.width * HOOG / los.height), HOOG), Image.LANCZOS)
b = np.pad(np.asarray(los) / 255.0, ((MARGE, MARGE), (MARGE, MARGE), (0, 0))); rgb, a = b[..., :3], b[..., 3]
halo = np.clip(waas(a, 9) * 0.85, 0, 1) * (1 - a); al = a + halo      # de warme gloed eromheen
uit = (rgb * 255 * a[..., None] + np.array(GLOED) * halo[..., None]) / np.maximum(al, 1e-6)[..., None]
im = Image.fromarray(np.uint8(np.clip(np.dstack([uit, al * 255]), 0, 255)), 'RGBA')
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
