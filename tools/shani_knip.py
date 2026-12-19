# Bibi Shani, de kruidenvrouw (karakters/shani/): Toms Grok-clips (mp4 in karakters/shani/bron/) naar losse frames.
# python3 tools/shani_knip.py            alle clips uit karakters/shani/bron/ opnieuw knippen
# Basis (rusthouding, driekwart naar links): Grok 2f8591b7-e6b8-493b-91f9-a5b5b9b9e9fb. Elke clip begint daarvandaan.
# Werkwijze (19-12-2026, zie notities/shani.md):
# - 24 fps uit de clip, naar 12 fps (om de 2), van het magenta gehaald, in de originele kleuren (zoals Duka), 256 kleuren.
# - Een vast doek voor alle clips (dezelfde uitsnede in de 928-clips), zodat de figuur tussen clips niet verspringt.
# - idle:      lus van clipbeeld 26 tot 119, de laatste 6 beelden vloeien over in 20..25 (geen naad).
# - praat:     clipbeeld 2 tot 84 (hand in de zij, praten en knikken); het spel speelt dit heen en terug.
# - aanbieden: lus van 8 tot 232 met 6 beelden overvloei. Bij het aanbieden komt de kalebas naar de camera en werd hij
#              ~1,5x zo groot. Alles links van de rokrand (onderarm, hand, kalebas) wordt verkleind rond het punt waar de
#              arm het lijf verlaat: schaal 1 bij de rok, 0,68 vanaf 90 px daarbuiten (remap, dus geen naad), per beeld
#              afgeleid van hoe ver het stuk naar links steekt, over 5 beelden gladgestreken.
# - loop:      (5a89475f-940b-41cc-a325-99abbe014c04) lus van clipbeeld 71 tot 102 (16 unieke beelden, Grok dubbelt elk
#              beeld, dus de oneven clipbeelden); naad gemeten 0,47 tegen 2,1 per beeld. De staande voet schuift 32
#              clippixels per beeld (12 fps), op het doek 14,9 px: dat is de vooruitgang, niet schatten.
import numpy as np, os, sys, glob, subprocess, tempfile
import cv2
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, '..', 'karakters', 'shani')
BRON = os.path.join(MAP, 'bron')
CLIPS = {  # deel van de bestandsnaam van de mp4 (Grok-conversatie of post) -> map
    'f1763208': 'idle', '38915bd2': 'idle',
    '9d8cb96c': 'praat', 'f48c6608': 'praat',
    '6ecbe578': 'aanbieden', 'ed7add85': 'aanbieden',
    '5a89475f': 'loop',
}
# het vaste doek in clip-coordinaten (928x928) en de doelmaat
CX0, CY0, CW, CH = 140, 20, 640, 900
DOEL_H = 420

def frames(mp4):
    d = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, os.path.join(d, 'f_%03d.png')], check=True)
    return [cv2.imread(f) for f in sorted(glob.glob(os.path.join(d, 'f_*.png')))]

def fg(im):
    f = im.astype(float); b, g, r = f[..., 0], f[..., 1], f[..., 2]
    return ((np.minimum(r, b) - g) / np.maximum(1, np.maximum(r, b))) < 0.45

def key(bgr):
    im = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(float)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    m = (np.minimum(r, b) - g) / np.maximum(1, np.maximum(r, b))
    al = np.clip((0.62 - m) / 0.3, 0, 1)
    lab = (al > 0.5).astype(np.uint8)
    n, L, st, _ = cv2.connectedComponentsWithStats(lab)
    k = 1 + np.argmax(st[1:, 4])
    al *= cv2.dilate((L == k).astype(np.uint8), np.ones((5, 5), np.uint8))
    sp = np.clip(np.minimum(r, b) - g, 0, None) * (1 - al)      # magenta van de rand af
    im[..., 0] -= sp * 0.9; im[..., 2] -= sp * 0.9
    return np.dstack([np.clip(im, 0, 255), al * 255]).astype(np.uint8)

def kalebas_klein(F, fmin=0.68, R=90):
    # zie de kop: het aangeboden stuk (arm, hand, kalebas) terug op rustmaat
    info = []
    for im in F:
        M = fg(im); ys, xs = np.nonzero(M[620:760]); cut = xs.min()
        yy, xx = np.nonzero(M[240:660, :cut - 3])
        left = xx.min() if len(xx) else cut
        col = np.nonzero(M[200:660, cut - 5])[0] + 200
        info.append((cut, left, col.mean() if len(col) else 400.0))
    left = np.array([i[1] for i in info], float)
    f = 1 - (1 - fmin) * np.clip((238 - left) / 142, 0, 1)
    fs = np.convolve(np.pad(f, 2, mode='edge'), np.ones(5) / 5, mode='valid')
    H, W = F[0].shape[:2]
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    uit = []
    for im, (cut, _, ay), s0 in zip(F, info, fs):
        if s0 > 0.99: uit.append(im); continue
        ax = float(cut)
        s = 1 - (1 - s0) * np.clip((ax - X) / R, 0, 1)
        box = (X < ax) & (Y >= 150) & (Y < 700)
        mx = np.where(box, ax + (X - ax) / s, X).astype(np.float32)
        my = np.where(box, ay + (Y - ay) / s, Y).astype(np.float32)
        uit.append(cv2.remap(im, mx, my, cv2.INTER_LINEAR, borderValue=(255, 0, 255)))
    return uit

def overvloei(F, a, b, m=6):
    seq = []
    for k in range(a, b):
        im = F[k].astype(float); j = k - (b - m)
        if j >= 0:
            w = (j + 1) / (m + 1); im = im * (1 - w) + F[a - m + j].astype(float) * w
        seq.append(im.astype(np.uint8))
    return seq

def schrijf(naam, seq):
    d = os.path.join(MAP, naam); os.makedirs(d, exist_ok=True)
    for f in glob.glob(os.path.join(d, '*.png')): os.remove(f)
    s = DOEL_H / CH; w = round(CW * s)
    for i, bgr in enumerate(seq[::2]):                         # 24 -> 12 fps
        k = key(bgr)[CY0:CY0 + CH, CX0:CX0 + CW]
        Image.fromarray(k).resize((w, DOEL_H), Image.LANCZOS).quantize(256, method=Image.Quantize.FASTOCTREE).save(os.path.join(d, f'{naam}_{i:02d}.png'))
    print(naam, len(seq[::2]), 'frames', (w, DOEL_H))

def main():
    gedaan = set()
    for mp4 in sorted(glob.glob(os.path.join(BRON, '*.mp4'))):
        naam = next((v for k, v in CLIPS.items() if k in os.path.basename(mp4)), None)
        if not naam or naam in gedaan: continue
        F = frames(mp4)
        if naam == 'idle': seq = overvloei(F, 26, 120)
        elif naam == 'praat': seq = F[2:85]
        elif naam == 'aanbieden': seq = overvloei(kalebas_klein(F), 8, 232)
        elif naam == 'loop': seq = F[71:103]
        schrijf(naam, seq); gedaan.add(naam)

if __name__ == '__main__':
    main()
