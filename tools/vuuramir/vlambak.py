#!/usr/bin/env python3
"""Bakt de vlammen van de vuurspuwer (VF in de HTML) uit de drie Grok-clips naar karakters/amir/vuur/vlammen/*.webp.

    python3 tools/vuuramir/vlambak.py <map>

<map> bevat de drie video's, met het Grok-nummer of de clipnaam (vlam, straal, grond) in de bestandsnaam, of losse uitsneden
als <clip>_<beeldnummer>.png (zo zijn de eerste vellen gemaakt, uit schermopnames). Beelden tellen vanaf 0, 24 per seconde.

De clips staan op effen zwart: de dekking is het felste kleurkanaal, de kleur wordt teruggedeeld (zw). Zie notities/vuurspuwer.md.
Vereist: pip install opencv-python-headless numpy pillow
"""
import glob, os, sys
import cv2, numpy as np
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UIT = os.path.join(REPO, 'karakters/amir/vuur/vlammen')
# vak: x, y, b, h in de video; cel: de maat in het vel; kol: beelden naast elkaar. De cellen en ankers staan ook in VF in de HTML
CLIPS = {
    'vlam': dict(id='ac95ed83-2fcc-4245-a25b-26ec7e368b11', vak=(230, 20, 500, 840), cel=(155, 260), kol=8, b=list(range(120, 143))),
    # 0 t/m 35 branden (een lus), 36 en verder losscheuren en doven. In de hoogte op 72%: anders is hij te dik voor het spel
    'straal': dict(id='b76c7e14-e4bd-430a-a6ce-281328baa54e', vak=(0, 130, 1280, 410), cel=(754, 174), kol=5, b=list(range(36, 72)) + list(range(106, 144))),
    # de lus herhaalt niet precies: de laatste vier lopen over in de beelden voor het begin
    'grond': dict(id='4cbc8b35-8076-4bef-93ee-d581a9192b8d', vak=(70, 90, 1300, 310), cel=(440, 105), kol=6, b=list(range(67, 99)), over=[63, 64, 65, 66]),
}

def lezer(map_, naam, C):
    los = {int(os.path.basename(p).split('_')[1][:-4]): p for p in glob.glob(os.path.join(map_, naam + '_*.png'))}
    if los: return lambda n: cv2.imread(los[n])
    vids = [p for p in glob.glob(os.path.join(map_, '*.mp4')) if C['id'] in p or os.path.basename(p).startswith(naam)]
    if not vids: sys.exit(f'geen bron voor {naam} ({C["id"]}) in {map_}')
    cap, B = cv2.VideoCapture(vids[0]), []
    while True:
        ok, im = cap.read()
        if not ok: break
        x, y, b, h = C['vak']; B.append(im[y:y + h, x:x + b])
    return lambda n: B[min(n, len(B) - 1)]

def zw(im):                                           # zwart eruit, voorvermenigvuldigd terug
    f = im.astype(np.float32); m = f.max(2); a = np.clip((m - 16) / 202, 0, 1)
    c = np.clip(f / np.maximum(np.clip(m / 218, 0.03, 1)[..., None], 0.03), 0, 255)
    return np.dstack([c * a[..., None], a * 255])

def main(map_):
    os.makedirs(UIT, exist_ok=True)
    for naam, C in CLIPS.items():
        lees = lezer(map_, naam, C); w, h = C['cel']; L = [lees(n).astype(np.float32) for n in C['b']]
        for j, n in enumerate(C.get('over', [])):
            i = len(L) - len(C['over']) + j; q = (j + 1) / (len(C['over']) + 1); L[i] = L[i] * (1 - q) + lees(n) * q
        kol = C['kol']; V = np.zeros((h * -(-len(L) // kol), w * kol, 4), np.float32)
        for i, im in enumerate(L):
            c = cv2.resize(zw(im), (w, h), interpolation=cv2.INTER_AREA)
            if naam == 'straal':                      # links loopt hij zacht uit; ver van de fakkel is hij half doorzichtig, zodat je ziet wie erachter staat
                x = np.arange(w) / w; ver = np.clip((0.96 - x) / 0.925, 0, 1)
                c *= (np.clip(x / 0.045, 0, 1) * np.interp(ver, [0, 0.3, 0.62, 1], [0.92, 0.92, 0.57, 0.51]))[None, :, None]
            if naam == 'grond': c[-1:] = 0
            c[:1] = 0; c[:, :1] = 0; c[:, -1:] = 0
            V[i // kol * h:i // kol * h + h, i % kol * w:i % kol * w + w] = c
        a = V[..., 3:]; V[..., :3] = np.where(a > 0, V[..., :3] * 255 / np.maximum(a, 1), 0)
        p = os.path.join(UIT, naam + '.webp')
        Image.fromarray(cv2.cvtColor(np.clip(V, 0, 255).astype(np.uint8), cv2.COLOR_BGRA2RGBA)).save(p, quality=88, method=6)
        print(naam, len(L), 'beelden', V.shape[1::-1], os.path.getsize(p) // 1024, 'KB')

if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
