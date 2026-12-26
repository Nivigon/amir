#!/usr/bin/env python3
"""De flinch van de bandiet: van de Grok-clip naar enemies/bandiet/flinch/, op het canvas van de hoofdset (461 x 504, grond 497).

    python3 tools/bandiet_flinch_bak.py             het lijf, en dezelfde frames in de kleuren van de elite, de Duinwacht en de chaser
Daarna tools/sheet_bak.py en tools/gen-offline-manifest.py. De halve maat in klein/ schrijft dit script zelf.

Bron: enemies/bandiet/bron/flinch/<beeld>.webp, de gebruikte beelden (24 fps) van clip 9b2b36cd-ca3e-4f25-86f2-cf1be2a85d6d.
De clip begint op slag_32 op 1,435 keer zijn maat; dat geeft de schaal en de plek (nagemeten op kruin, voeten en zwaardpunt).
Het tempo en wanneer hij kort of helemaal dubbelklapt staan in het spel (BAN_FLINCH).
Vereist: opencv-python-headless, numpy, pillow, scipy, en node met playwright voor de elite.
"""
import os, shutil, subprocess, sys, tempfile
import cv2, numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = [14, 16, 18, 20, 58, 65, 70, 76, 82]          # 13 en 15 hebben een blauwe zweem op de kling
K = 1 / 1.435; DX, DY = 63 - 338 * K, 497 - 653 * K
rond = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))

def frame(n):
    a = cv2.imread(f'{REPO}/enemies/bandiet/bron/flinch/{n:03d}.webp').astype(np.float32); b, g, r = a[..., 0], a[..., 1], a[..., 2]
    X = np.arange(a.shape[1])[None]; Y = np.arange(a.shape[0])[:, None]; vol = np.minimum(r, b) - g < 45; v = a.max(2)
    # Grok kleurde de kling per beeld anders (groen, roze) en de hoofddoek in beeld 14: terug naar staal en naar het blauw van zijn doek
    kling = vol & (X < 462); grijs = g * .5 + np.minimum(r, b) * .25 + np.maximum(r, b) * .25
    for q, f in enumerate((.93, 1.0, .98)): a[..., q] = np.where(kling, grijs * f, a[..., q])
    if n == 14:
        doek = vol & (Y < 300) & (X > 540) & (v < 120) & (r < g * 1.45) | vol & (Y < 300) & (X > 540) & (v < 120) & (b > g * 1.2)
        for q, f in enumerate((1.0, .52, .47)): a[..., q] = np.where(doek, v * f, a[..., q])
    b, g, r = a[..., 0].copy(), a[..., 1].copy(), a[..., 2].copy()
    mag = np.minimum(r, b) - g; al = 1 - np.clip((mag - 45) / 150, 0, 1)
    kern = (cv2.erode((al > .97).astype(np.uint8), rond(3)) > 0)              # hier zit geen roze in
    _, lab = cv2.distanceTransformWithLabels((~kern).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    tab = np.zeros((lab.max() + 1, 3), np.float32); tab[lab[kern]] = a[kern]; rand = tab[lab]
    zoom = (al > 0) & ~kern; c = a.copy()
    helder = np.minimum(1, a[..., 1:2] / np.maximum(rand[..., 1:2], 1)); c[zoom] = (rand * np.clip(helder, .35, 1))[zoom]   # de rand: de kleur van binnen
    nn, lb, st, _ = cv2.connectedComponentsWithStats((al > .3).astype(np.uint8)); j = 1 + st[1:, 4].argmax()
    al[cv2.dilate((lb == j).astype(np.uint8), rond(3)) == 0] = 0
    p = np.dstack([c * al[..., None], al * 255]); im = cv2.warpAffine(cv2.GaussianBlur(p, (0, 0), .5), np.float32([[K, 0, DX], [0, K, DY]]), (461, 504), flags=cv2.INTER_AREA)
    im[..., :3] = np.where(im[..., 3:] > 0, im[..., :3] * 255 / np.maximum(im[..., 3:], 1), 0)
    return im.clip(0, 255).astype(np.uint8)

if __name__ == '__main__':
    bron = f'{REPO}/enemies/bandiet/flinch'; os.makedirs(bron, exist_ok=True)
    for i, n in enumerate(B): cv2.imwrite(f'{bron}/flinch_{i:02d}.png', frame(n))
    # de kleurscripts doen altijd de hele map: laat ze op een kopie met alleen de flinch los
    with tempfile.TemporaryDirectory() as t:
        os.makedirs(t + '/enemies/bandiet'); shutil.copytree(bron, t + '/enemies/bandiet/flinch'); shutil.copytree(REPO + '/tools', t + '/tools')
        subprocess.run([sys.executable, 'tools/bandiet_duin_kleur.py'], cwd=t, check=True)
        subprocess.run([sys.executable, 'tools/bandiet_as_kleur.py', 'enemies/bandiet', 'enemies/bandiet_as'], cwd=t, check=True)
        subprocess.run(['node', 'tools/bandiet_elite_kleur.js'], cwd=t, check=True)
        # de elite: het kleurscript ziet losse plekjes van de broek als huid of goud; die worden weer zo donker als wat eromheen zit
        for i in range(len(B)):
            q = f'{t}/enemies/bandiet_elite/flinch/flinch_{i:02d}.png'; a = cv2.imread(q, -1); m = cv2.medianBlur(a[..., :3], 21); v, w = a[..., :3].max(2).astype(int), m.max(2).astype(int)
            plek = (a[..., 3] > 200) & (v > w + 14) & (w < 50); plek[:235] = plek[440:] = plek[:, :150] = False
            nn, lb, st, _ = cv2.connectedComponentsWithStats(plek.astype(np.uint8)); klein = np.isin(lb, [j for j in range(1, nn) if st[j, 4] < 70])
            a[klein, :3] = m[klein]; cv2.imwrite(q, a)
        for v in ('as', 'duin', 'elite'): shutil.copytree(f'{t}/enemies/bandiet_{v}/flinch', f'{REPO}/enemies/bandiet_{v}/flinch', dirs_exist_ok=True)
    for v in ('', '_as', '_duin', '_elite'):
        k = f'{REPO}/klein/enemies/bandiet{v}/flinch'; os.makedirs(k, exist_ok=True)
        for i in range(len(B)):
            a = cv2.imread(f'{REPO}/enemies/bandiet{v}/flinch/flinch_{i:02d}.png', -1).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
            a = cv2.resize(a, (230, 252), interpolation=cv2.INTER_AREA); a[..., :3] = np.where(a[..., 3:] > 0, a[..., :3] * 255 / np.maximum(a[..., 3:], 1), 0)
            cv2.imwrite(f'{k}/flinch_{i:02d}.png', a.clip(0, 255).astype(np.uint8))
