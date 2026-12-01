#!/usr/bin/env python3
"""De breek-animatie van de bijl van Reinier naar Kovu (voor later: Duka breekt hem op de toonbank).

Bron: design/kovu/bron/breek_4a03acf7.mp4, de Grok-clip (24 fps, 145 beelden, 1280x720 op wit) met als beginbeeld de
nieuwe bijl (Grok-post c36ea7db) en als eindbeeld de lange Kovu (6eeb0c02). De scheuren in het blad gloeien groen, de
punt knapt links af met splinters, het blad breekt af en vliegt weg, dan staat Kovu stil.

Uit: design/kovu/breek/breek_<beeld>.webp (lossless, transparant, allemaal hetzelfde kader) en breek.json met de reeks
([naam, ticks] op 24 fps, samen 2,2 s). Het wit is weggekeyd met een flood fill vanaf de rand (wit binnen in de bijl
blijft), de rand ontmengd van wit, en wat de rand van de video raakt vervaagt zacht zodat niets recht wordt afgesneden.

Ook de bronplaten van het nieuwe ontwerp, uit hetzelfde kader: design/kovu/bron/bijl_nieuw.png (beeld 1) en
design/kovu/bron/kovu_lang.png (beeld 145), allebei transparant.

  python3 tools/kovu_breek.py              alles
  python3 tools/kovu_breek.py --preview    ook design/kovu/bron/breek_preview.mp4 op zandkleur
Nodig: ffmpeg, opencv-python-headless, numpy, pillow.
"""
import json, os, shutil, subprocess, sys, tempfile
import numpy as np
import cv2
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BRON = os.path.join(ROOT, 'design', 'kovu', 'bron')
CLIP = os.path.join(BRON, 'breek_4a03acf7.mp4')
UIT = os.path.join(ROOT, 'design', 'kovu', 'breek')

# de reeks: (beeld, ticks op 24 fps). Het blad zweeft in de clip rustig weg; daar dubbel tempo.
REEKS = [(1, 10)]                                   # de hele bijl, even stil
REEKS += [(i, 1) for i in range(13, 22)]            # de scheuren gloeien op, de punt knapt af
REEKS += [(22, 2)]                                  # de gloed op zijn felst
REEKS += [(23, 1), (24, 1)]
REEKS += [(i, 1) for i in range(25, 47, 2)]         # het blad vliegt weg (dubbel tempo)
REEKS += [(i, 1) for i in range(47, 61, 3)]         # de laatste splinters
REEKS += [(145, 14)]                                # Kovu blijft over

RAND_Y, RAND_X = 70.0, 60.0                         # zo ver van de videorand vervaagt een stuk
SCHAAL = 0.5                                        # de beelden op halve grootte (nog twee keer de spelmaat); de clip
                                                    # en dit script staan erbij, dus groter kan altijd opnieuw


def key(rgb, rand=True):
    mn = rgb.min(2)
    wit = (mn > 236).astype(np.uint8)
    n, lab = cv2.connectedComponents(wit, connectivity=4)
    rnd = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(rnd))
    a = np.where(bg, 0.0, 1.0)
    rim = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~bg
    a[rim] = np.clip((250 - mn[rim]) / 45.0, 0, 1)
    f = rgb.astype(np.float32)
    am = np.maximum(a, 1e-3)[..., None]
    f = np.where(rim[..., None], np.clip((f - (1 - am) * 255) / am, 0, 255), f)
    if rand:
        h, w = a.shape
        yy = np.arange(h)[:, None]; xx = np.arange(w)[None, :]
        a = a * np.clip(yy / RAND_Y, 0, 1) * np.clip(xx / RAND_X, 0, 1) * np.clip((w - 1 - xx) / RAND_X, 0, 1)
    out = np.dstack([f, a * 255]).astype(np.uint8)
    out[..., :3][out[..., 3] == 0] = 0
    return out


def main():
    tmp = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-v', 'error', '-i', CLIP, os.path.join(tmp, 'f%03d.png')], check=True)
    lees = lambda i: np.asarray(Image.open(os.path.join(tmp, f'f{i:03d}.png')).convert('RGB'))
    nodig = sorted({f for f, _ in REEKS})
    beelden = {f: key(lees(f)) for f in nodig}
    ys, xs = [], []
    for b in beelden.values():
        yy, xx = np.where(b[..., 3] > 8); ys += [yy.min(), yy.max()]; xs += [xx.min(), xx.max()]
    x0, x1 = max(min(xs) - 4, 0), min(max(xs) + 5, 1280)
    y0, y1 = max(min(ys) - 4, 0), min(max(ys) + 5, 720)
    os.makedirs(UIT, exist_ok=True)
    for f in os.listdir(UIT):
        if f.startswith('breek_') and f.endswith('.webp'):
            os.remove(os.path.join(UIT, f))
    for f, b in beelden.items():
        im = Image.fromarray(b[y0:y1, x0:x1])
        im = im.resize((round(im.width * SCHAAL), round(im.height * SCHAAL)), Image.LANCZOS)
        im.save(os.path.join(UIT, f'breek_{f:03d}.webp'), 'WEBP', lossless=True, method=6)
    json.dump({'fps': 24, 'kader': [int(x0), int(y0), int(x1), int(y1)], 'schaal': SCHAAL, 'bron': 'Grok 4a03acf7',
               'reeks': [[f'breek_{f:03d}', t] for f, t in REEKS]}, open(os.path.join(UIT, 'breek.json'), 'w'), indent=1)
    # de bronplaten van het ontwerp (zonder randvervaging)
    for i, naam in ((1, 'bijl_nieuw.png'), (145, 'kovu_lang.png')):
        b = key(lees(i), rand=False)
        yy, xx = np.where(b[..., 3] > 8)
        Image.fromarray(b[max(yy.min() - 4, 0):yy.max() + 5, max(xx.min() - 4, 0):xx.max() + 5]).save(os.path.join(BRON, naam))
    print(f'{len(nodig)} beelden, {sum(t for _, t in REEKS)} ticks ({sum(t for _, t in REEKS) / 24:.2f} s), kader {x0},{y0},{x1},{y1}')
    if '--preview' in sys.argv:
        zand = np.array([214, 176, 120], np.float32); k = 0
        for f, t in REEKS:
            b = beelden[f][y0:y1, x0:x1].astype(np.float32)
            b = cv2.resize(b, (int(b.shape[1] * 0.5) // 2 * 2, int(b.shape[0] * 0.5) // 2 * 2), interpolation=cv2.INTER_AREA)
            a = b[..., 3:4] / 255.0
            img = (b[..., :3] * a + zand * (1 - a)).astype(np.uint8)
            for _ in range(t):
                Image.fromarray(img).save(os.path.join(tmp, f'p{k:04d}.png')); k += 1
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', os.path.join(tmp, 'p%04d.png'), '-c:v', 'libx264',
                        '-preset', 'veryfast', '-pix_fmt', 'yuv420p', os.path.join(BRON, 'breek_preview.mp4')], check=True)
    shutil.rmtree(tmp)


if __name__ == '__main__':
    main()
