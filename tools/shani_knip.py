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
# Variaties (20-12-2026): elk twee clips, heen (vanaf de basis naar een piekbeeld) en terug (van het piekbeeld naar de
# basis), 960x960. Die clips zijn eerst op de 928-clips gelegd: schaal en verschuiving op de beste overlap van het
# silhouet: heen met zijn eerste beeld op de rusthouding (idle-clipbeeld 26), terug met zijn eerste beeld op het laatste
# beeld van heen (zo sluit de naad in het piekbeeld). Heen en terug
# sluiten met een harde knip in het piekbeeld; begin en eind vloeien over in de rusthouding (die haalt Grok nooit exact).
# - schenk: heen 944041c2 (beeld 0-136: bakje van de riem, schenken uit de kalebas), terug 58bf3d45 (0-96).
# - boos:   heen 5327d11c (0-132: kalebas aan de riem, vuisten in de zij, boos kijken), terug 068de921 (0-88).
# - schap:  heen 8635ecca (0-204: met passen naar achteren draaien, potje van een hoge plank), terug 08e60da4 (0-204).
#           In de heenclip tekent Grok vaag een kastje achter haar: het is magenta getint en valt weg bij het keyen.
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
# variaties: naam -> (heen-id, beelden, terug-id, beelden)
VAR = {
    'schenk': ('944041c2', (0, 136), '58bf3d45', (0, 96)),
    'boos':   ('5327d11c', (0, 132), '068de921', (0, 88)),
    'schap':  ('8635ecca', (0, 204), '08e60da4', (0, 204)),
}
# extra ruimte boven het doek (clippixels): bij schap komt het potje boven het gewone doek uit. 45 clippixels = 21 doekpixels,
# dus schap is 299x441 met de grond op rij 422 (in het spel: SHANI.anims.schap.h en .ground)
BOVEN = {'schap': 45}
REF = ('f1763208', 26)   # de rusthouding in de 928-clips (idle_00)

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

# het groene bakje (schenk) en potje (schap): Tom 20-12-2026 "gewoon even een kleur, wat donkerder bruin". Hoe groen een
# pixel is (groen boven rood en blauw) bepaalt hoeveel hij naar bruin gaat; de lichtheid van het groen blijft als schaduw
BRUIN = np.array([96, 60, 34], float)
KLEUR = {'schenk', 'schap'}

def groen_bruin(rgba):
    f = rgba[..., :3].astype(float); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    w = np.clip((g - np.maximum(r, b) - 8) / 40, 0, 1)[..., None]     # 0: geen groen, 1: duidelijk groen (ook het geschaduwde bakje)
    licht = np.clip(g / 200, 0, 1)[..., None]                          # hoe licht het groen was: schaduw en de rand naar zwart
    bruin = BRUIN * (0.35 + 0.65 * licht)
    out = rgba.copy(); out[..., :3] = np.clip(f * (1 - w) + bruin * w, 0, 255).astype(np.uint8)
    return out

def schrijf(naam, seq):
    d = os.path.join(MAP, naam); os.makedirs(d, exist_ok=True)
    for f in glob.glob(os.path.join(d, '*.png')): os.remove(f)
    s = DOEL_H / CH; w = round(CW * s); b = BOVEN.get(naam, 0); h = round((CH + b) * s)
    for i, bgr in enumerate(seq[::2]):                         # 24 -> 12 fps
        k = (bgr if bgr.shape[2] == 4 else key(bgr))[CY0:CY0 + CH + b, CX0:CX0 + CW]   # variaties zijn al gekeyd
        if naam in KLEUR: k = groen_bruin(k)
        Image.fromarray(k).resize((w, h), Image.LANCZOS).quantize(256, method=Image.Quantize.FASTOCTREE).save(os.path.join(d, f'{naam}_{i:02d}.png'))
    print(naam, len(seq[::2]), 'frames', (w, h))

def masker(im):
    M = fg(im).astype(np.uint8); n, L, st, _ = cv2.connectedComponentsWithStats(M)
    return (L == 1 + np.argmax(st[1:, 4])).astype(np.uint8)

def leg(Fm, ref, maat=(928, 928)):
    # schaal s en verschuiving (tx, ty) waarmee masker Fm het best op ref valt (grootste overlap)
    def bb(M): ys, xs = np.nonzero(M); return ys.min(), ys.max(), xs.min(), xs.max()
    def wp(M, s, tx, ty): return cv2.warpAffine(M, np.float32([[s, 0, tx], [0, s, ty]]), maat, flags=cv2.INTER_NEAREST)
    def iou(a): return (a & ref).sum() / max(1, (a | ref).sum())
    y0, y1, x0, x1 = bb(Fm); r0, r1, c0, c1 = bb(ref); s = (r1 - r0) / (y1 - y0)
    best = (iou(wp(Fm, s, c0 - x0 * s, r1 - y1 * s)), s, c0 - x0 * s, r1 - y1 * s)
    for st in (4, 2, 1, 0.5):
        beter = True
        while beter:
            beter = False; _, s, tx, ty = best
            for ds, dx, dy in ((st / 1000, 0, 0), (-st / 1000, 0, 0), (0, st, 0), (0, -st, 0), (0, 0, st), (0, 0, -st)):
                v = iou(wp(Fm, s + ds, tx + dx, ty + dy))
                if v > best[0] + 1e-5: best = (v, s + ds, tx + dx, ty + dy); beter = True
    return best[1:]

def mix(a, b, w):
    # overvloeien na het keyen (RGBA, voorvermenigvuldigd): anders mengt een arm met het magenta en wordt hij paars
    a = a.astype(float); b = b.astype(float)
    al = a[..., 3:] * (1 - w) + b[..., 3:] * w
    c = (a[..., :3] * a[..., 3:] * (1 - w) + b[..., :3] * b[..., 3:] * w) / np.maximum(al, 1e-3)
    return np.dstack([c, al]).clip(0, 255).astype(np.uint8)

def variatie(naam, rust):
    hid, (ha, hb), tid, (ta, tb) = VAR[naam]
    ref = masker(rust); delen = []
    for gid, (a, b) in ((hid, (ha, hb)), (tid, (ta, tb))):
        mp4 = next(m for m in glob.glob(os.path.join(BRON, '*.mp4')) if gid in os.path.basename(m))
        F = frames(mp4)
        # heen: het eerste beeld op de rusthouding; terug: het eerste beeld op het laatste van heen (de naad)
        doel = ref if not delen else (delen[0][-1][BOVEN.get(naam, 0):, :, 3] > 128).astype(np.uint8)
        s, tx, ty = leg(masker(F[a]), doel)
        A = np.float32([[s, 0, tx], [0, s, ty]])
        A[1, 2] += BOVEN.get(naam, 0)                 # het doek hoger: alles zakt evenveel, de grond ook
        delen.append([key(cv2.warpAffine(f, A, (928, 928 + BOVEN.get(naam, 0)), borderValue=(255, 0, 255))) for f in F[a:b]])
        print(naam, gid, 'schaal %.4f verschuiving %.1f %.1f' % (s, tx, ty))
    H, T = delen; rust = key(rust)
    b = BOVEN.get(naam, 0)
    if b: rust = np.vstack([np.zeros((b, 928, 4), np.uint8), rust])
    seq = H + T                                      # de naad in het piekbeeld: een harde knip (overvloeien gaf een dubbel hoofd)
    for j in range(4): seq[j] = mix(rust, seq[j], (j + 1) / 5)               # begin: uit de rusthouding
    for j in range(6): k = len(seq) - 6 + j; seq[k] = mix(seq[k], rust, (j + 1) / 6)   # eind: in de rusthouding
    return seq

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
    ref = next(m for m in glob.glob(os.path.join(BRON, '*.mp4')) if REF[0] in os.path.basename(m))
    rust = frames(ref)[REF[1]]
    for naam in VAR: schrijf(naam, variatie(naam, rust))

if __name__ == '__main__':
    main()
