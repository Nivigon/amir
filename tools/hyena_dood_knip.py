#!/usr/bin/env python3
"""De dood van de gewone hyena (smak uit de ren) uit de Grok-clip knippen.

Bron: enemies/hyena/dood/bron/clip_grok_377fdf98-4e99-4733-b899-42fb9962f055.mp4
(begin het rennende frame uit ren_lijf, eind dood op zijn zij). Grok kadreert de
clip na een seconde opnieuw, en de beelden 26 tot 31 morphen (groen en paars), dus
de reeks begint op beeld 32 (hij duikt al) en loopt tot 56 (17 beelden op 16 fps) (dood, ogen dicht);
daarna gaan zijn bek en oog weer open.

Uit: enemies/hyena/dood/dood_NN.png, canvas 940x470 met de grondlijn op 456,
zoals de andere hyenasets. Daarna tools/gen-klein.py en gen-offline-manifest.py.
Gebruik: python3 tools/hyena_dood_knip.py [clip.mp4]
"""
import os, sys, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIP = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    ROOT, 'enemies/hyena/dood/bron/clip_grok_377fdf98-4e99-4733-b899-42fb9962f055.mp4')
UIT = os.path.join(ROOT, 'enemies/hyena/dood')
# beeldnummers in de clip (1-geteld, 24 fps): van 32 tot 56 om de anderhalf beeld, zodat hij op 16 fps
# (animatie-richtlijnen: 12 tot 24 fps, niet meer beelden dan nodig) even snel valt als in de clip
BEELDEN = [32, 33, 35, 36, 38, 39, 41, 42, 44, 45, 47, 48, 50, 51, 53, 54, 56]
S, DX = 1.15, -165         # schaal en verschuiving: de rennende kop op de plek van ren_lijf, het lijk binnen het canvas
ONDER = 585                # onderkant van het lijk in de clip; die komt op de grondlijn
W, H, GROND = 940, 470, 456
ACHTER = 430              # vanaf hier (canvas-x) liggen alleen lijf, achterpoten en staart

def key(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1)       # magenta-verhouding
    al = np.clip((0.5 - m) / (0.5 - 0.28), 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (1 - al)
    r = r - spill; b = b - spill
    L = 0.299 * r + 0.587 * g + 0.114 * b
    # Grok kleurt poten en staart soms groen of paars: terug naar het bruin van het lijf
    fout = ((g > r + 4) | ((b > g + 8) & (r > g + 8) & (b > r * 0.75))) & (al > 0)
    ch = [np.where(fout, np.clip(L * f, 0, 255), x) for f, x in zip((1.18, 1.0, 0.68), (r, g, b))]
    lab, n = ndimage.label(al > 0.1)                                   # losse vlekjes weg
    if n > 1:
        sz = ndimage.sum(al > 0.1, lab, range(1, n + 1))
        al = al * np.isin(lab, 1 + np.nonzero(sz >= sz.max() * 0.02)[0])
    return np.dstack(ch + [al * 255]).clip(0, 255).astype(np.uint8)

def achterkant(c):
    # Grok kleurt de achterpoten en de staart olijfgroen en soms roze. Rechts van ACHTER
    # (geen oog en geen tong daar) gaat elke olijf- of roze tint terug naar het bruin van
    # het lijf, met dezelfde helderheid en verzadiging.
    import colorsys
    a = np.array(c).astype(np.float32) / 255
    hsv = np.array(c.convert('RGB').convert('HSV')).astype(np.float32) / 255
    h, s, v = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    zone = np.zeros(h.shape, bool); zone[:, ACHTER:] = True
    olijf = (h > 44) & (h < 100) & (s > 0.12)
    roze = ((h > 290) | (h < 12)) & (s > 0.25)
    fout = zone & (olijf | roze) & (a[..., 3] > 0)
    hsv[..., 0] = np.where(fout, 33 / 360, hsv[..., 0])
    rgb = np.array(Image.fromarray((hsv * 255).clip(0, 255).astype(np.uint8), 'HSV').convert('RGB')).astype(np.float32) / 255
    a[..., :3] = np.where(fout[..., None], rgb, a[..., :3])
    return Image.fromarray((a * 255).round().astype(np.uint8), 'RGBA')

def main():
    os.makedirs(UIT, exist_ok=True)
    tmp = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-v', 'error', '-i', CLIP, os.path.join(tmp, '%03d.png')], check=True)
    dy = round(GROND + 2 - ONDER * S)
    for k, i in enumerate(BEELDEN):
        a = np.array(Image.open(os.path.join(tmp, f'{i:03d}.png')).convert('RGB')).astype(np.float32)
        fr = Image.fromarray(key(a), 'RGBA')
        big = fr.resize((round(fr.width * S), round(fr.height * S)), Image.LANCZOS)
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        c.paste(big.crop((-DX, -dy, -DX + W, -dy + H)), (0, 0))
        c = achterkant(c)
        c.save(os.path.join(UIT, f'dood_{k:02d}.png'))
    print(f'{len(BEELDEN)} beelden naar {UIT}')

if __name__ == '__main__':
    main()
