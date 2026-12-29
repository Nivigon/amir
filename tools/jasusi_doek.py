#!/usr/bin/env python3
"""Jasusi onder de doek (sets doek en doekweg): hij gooit de doek van zich af, in een schuifrand van rechts naar links.

De bron is de Grok-clip enemies/jasusi/bron/onthul_doek_clip_grok_6f043293-....mp4 (24 fps, 145 beelden, magenta). Hier: magenta
eruit, de gele rok op de kleur van zijn kaftan, een valere doek, huid en schoenen op de kleur van de set onthul, en dan op de maat
en plek van die set (onthul 42 volgt er meteen op). In de eerste RAND beelden staat de schuifrand al in het beeld: links ervan is
hij leeg (daar tekent het spel de burger, jasRandPad in index.html met DEZELFDE formule), met een donkere zoom langs de rand.

python3 tools/jasusi_doek.py        (daarna figuur_palet.py, gen-klein.py en gen-offline-manifest.py)"""
import cv2, numpy as np, os, glob, subprocess, tempfile
from scipy import ndimage as nd
from multiprocessing import Pool
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/enemies/jasusi/'
CLIP = glob.glob(ROOT + 'bron/onthul_doek_clip_grok_*.mp4')[0]
PAK = [0, 0, 0, 3, 7, 11, 15, 18, 21, 24, 26, 28, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84, 90]
RAND = 12                               # zoveel beelden loopt de schuifrand
KJ = 1.22 * 202.5 / 352                 # de film van 29-12-2026: beeldpunten per canvas-px
MB = (.5811, 159.37, 23.60)             # van de clip (uitsnede vanaf x 362, y 2) naar het canvas van onthul
VOET, AX = 415, 238                     # het voetpunt van onthul
C, CV, CA = 480, 430, 65                 # canvas van doek, met zijn voet en ax (JAS.sets.doek)
W, WV, WA = 336, 332, -97               # canvas van doekweg (de losse doek): zijn voetpunt ligt links buiten het beeld
WEG = 14
def hsv(c):
    h = cv2.cvtColor((c[..., :3].clip(0, 255) / 255).astype(np.float32), cv2.COLOR_BGR2HSV); return h[..., 0], h[..., 1], h[..., 2] * 255
def lab(c): return cv2.cvtColor((c[..., :3].clip(0, 255) / 255).astype(np.float32), cv2.COLOR_BGR2LAB)
def bgr(q): return cv2.cvtColor(q.astype(np.float32), cv2.COLOR_LAB2BGR).clip(0, 1) * 255
def sleutel(im):
    """magenta eruit, met een zachte rand en zonder roze gloed"""
    c = im[2:718, 362:1277].astype(np.float32)
    bg = np.median(np.concatenate([c[4:40].reshape(-1, 3), c[:, -30:-4].reshape(-1, 3)]), 0)
    m = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; M = min(bg[0], bg[2]) - bg[1]
    al = 1 - np.clip((m - M * .25) / (M * .6), 0, 1)
    lb, n = nd.label(al > .3); sz = nd.sum(al > .3, lb, range(1, n + 1)); al = al * nd.binary_dilation(np.isin(lb, 1 + np.nonzero(sz > 150)[0]), iterations=2)
    a = al[..., None]; col = ((c - bg * (1 - a)) / np.maximum(a, .08)).clip(0, 255)
    ex = np.clip(np.minimum(col[..., 0], col[..., 2]) - col[..., 1] - 6, 0, None) * nd.binary_dilation(al < .99, iterations=3)
    col[..., 0] -= ex; col[..., 2] -= ex
    return np.dstack([col, al * 255]).clip(0, 255).astype(np.float32)
def rok(c):
    h, s, v = hsv(c); return np.clip((s - .58) / .1, 0, 1) * np.clip((h - 31) / 3, 0, 1) * np.clip((56 - h) / 4, 0, 1) * (c[..., 3] > 0)
def bruin(c):
    h, s, v = hsv(c); return ((h < 27) | (h > 345)) & (s > .36) & (v > .12 * 255) & (c[..., 3] > 250)
def op(im, s=1., dx=0., dy=0., maat=(464, 464), ax=AX, voet=VOET):
    """de uitsnede op een canvas, s keer groter vanaf zijn voetpunt en dx, dy verschoven; voorvermenigvuldigd, dus geen donkere rand"""
    p = im.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255
    k = MB[0] * s; M = np.float32([[k, 0, ax + dx - (AX - MB[1]) * s], [0, k, voet + dy - (VOET - MB[2]) * s]])
    p = cv2.GaussianBlur(p, (0, 0), .35 * (1 / k - 1) + .01); q = cv2.warpAffine(p, M, maat, flags=cv2.INTER_LINEAR)
    q[..., :3] /= np.maximum(q[..., 3:], 1) / 255; return q.clip(0, 255)
def kleur(c, f, K):
    """de gele rok naar zijn kaftan, een valere doek, en de onderrand die op de kaderrand afgesneden is weer een lijn"""
    c = c.copy(); h, s, v = hsv(c); yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
    extra = np.clip((s - .5) / .08, 0, 1) * np.clip((h - 21) / 3, 0, 1) * (h < 50) * (xx < 264) * (yy > 385) * (yy < 578) * (c[..., 3] > 0) * (f >= 48)
    w = nd.gaussian_filter(np.maximum(rok(c), extra), .6)[..., None]; v = c[..., 2:3]
    c[..., :3] = c[..., :3] * (1 - w) + np.concatenate([v * k[0] + k[1] for k in K], 2).clip(0, 255) * w
    h, s, v = hsv(c); q = lab(c); t = nd.gaussian_filter((nd.binary_dilation(w[..., 0] > .5, iterations=3) & (h > 26) & (h < 62) & (s > .38)).astype(np.float32), .6)[..., None]
    q[..., 1] = 1; q[..., 2] = 14 * np.clip(q[..., 0] / 60, 0, 1); c[..., :3] = c[..., :3] * (1 - t) + bgr(q) * t
    c[713:, :, :3] *= .18
    h, s, v = hsv(c); t = nd.gaussian_filter(((h > 190) & (h < 255) & (s > .12) & (c[..., 3] > 0)).astype(np.float32), .8)[..., None]
    q = lab(c); q[..., 2] = q[..., 2] * .68 + 1.5; q[..., 1] = q[..., 1] * .8 + .5
    c[..., :3] = c[..., :3] * (1 - t) + bgr(q) * t
    return c.clip(0, 255)
def huid(c, D):
    """huid, muts en schoenen op de kleur van het spel; de lappen op de doek blijven"""
    c = c.copy(); m = bruin(c); lb, n = nd.label(nd.binary_opening(m, iterations=1))
    for j in range(1, n + 1):
        q = lb == j
        if q.sum() <= 250: continue
        p = c[nd.binary_dilation(q, iterations=14) & ~nd.binary_dilation(q, iterations=8)]
        if (p[:, 0] > p[:, 2] * 1.02).mean() > .8: m &= ~nd.binary_dilation(q, iterations=4)
    t = nd.gaussian_filter(nd.binary_dilation(m).astype(np.float32), .8)[..., None]
    c[..., :3] = c[..., :3] * (1 - t) + bgr(lab(c) + D) * t; return c.clip(0, 255)
def rand(i, y):
    """de plek van de schuifrand in beeld i, in canvas-px vanaf zijn voetpunt (y: canvas-px, omhoog negatief); zelfde als jasRandPad"""
    return (152 - (i + .5) * 230 / RAND + 5 * np.sin(y * KJ / 34. + i * .8)) / KJ
def losse(D, t):
    """de doek los van zijn hand: hij draait en golft; hoe ver hij wegvliegt rekent het spel (JAS.doekWeg)"""
    im = cv2.copyMakeBorder(D, 200, 200, 200, 200, cv2.BORDER_CONSTANT).astype(np.float32); h, w = im.shape[:2]; im[..., :3] *= im[..., 3:] / 255
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = np.clip((x - 580) / 450, 0, 1); A = min(1, t / 6)
    im = cv2.remap(im, x + A * 16 * np.sin((y - 500) / 110 + t * .6), y + A * 34 * np.sin(u * 5.5 - t * .75) * (.35 + u * .65), cv2.INTER_LINEAR)
    im = cv2.warpAffine(im, cv2.getRotationMatrix2D((780, 560), -1.7 * t, 1), (w, h)); im[..., :3] /= np.maximum(im[..., 3:], 1) / 255
    k = MB[0]; return op(im.clip(0, 255), 1, -200 * k, -200 * k, (W, W), WA, WV)
def rapport(n, q, c):
    y, x = np.nonzero(q[..., 3] > 8); assert len(x) and x.min() > 1 and y.min() > 1 and x.max() < c - 2 and y.max() < c - 2, (n, x.min(), x.max(), y.min(), y.max())
    return x.min(), x.max(), y.min(), y.max()
def main():
    with tempfile.TemporaryDirectory() as T:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', CLIP, '-fps_mode', 'passthrough', T + '/%03d.png'], check=True)
        F = sorted(set(PAK))
        with Pool() as p: B = dict(zip(F, p.map(sleutel, [cv2.imread(f'{T}/{f + 1:03d}.png') for f in F])))
    b = cv2.imread(ROOT + 'onthul/onthul_042.png', -1).astype(np.float32); a = op(B[90])
    m = (rok(a) > .9) & (b[..., 3] > 250) & (a[..., 3] > 250); v = a[..., 2][m]; X = np.stack([v, np.ones_like(v)], 1)
    K = [np.linalg.lstsq(X, b[..., k][m], rcond=None)[0] for k in range(3)]
    B = {f: kleur(B[f], f, K) for f in F}
    a = op(B[90]); m = nd.binary_erosion(bruin(a) & bruin(b)); d = (lab(b) - lab(a))[m]; D = np.median(d[np.abs(d[:, 0]) < 12], 0); print('huid', D)
    vlak = np.zeros(B[90].shape[:2], np.uint8)
    cv2.fillPoly(vlak, [np.int32([[381, 280], [383, 300], [376, 316], [356, 328], [340, 322], [326, 318], [322, 340], [360, 430], [480, 620], [900, 620], [900, 60], [500, 60], [420, 270]])], 255)
    doek = B[90].copy(); doek[..., 3] *= cv2.GaussianBlur(vlak, (0, 0), .7) / 255.
    B = {f: huid(B[f], D) for f in F}
    for s in ('doek', 'doekweg'): os.makedirs(ROOT + s, exist_ok=True); [os.remove(f) for f in glob.glob(ROOT + s + '/*.png')]
    y, x = np.mgrid[0:C, 0:C].astype(np.float32); V = []
    for i, f in enumerate(PAK):
        u = min(1, max(0, (i - 7) / 8)); q = op(B[f], 1 + .14 * (1 - u * u * (3 - 2 * u)), maat=(C, C), ax=CA, voet=CV)   # de doek hangt eerst ruim om hem heen
        if i < RAND:
            d = x - CA - rand(i, y - CV); q[..., 3] *= np.clip(d, 0, 1); q[..., :3] *= np.where(d < 3.1, .18, 1)[..., None]
        V.append(rapport(('doek', i), q, C)); cv2.imwrite(f'{ROOT}doek/doek_{i:03d}.png', q.round().astype(np.uint8))
    print('doek', np.min(V, 0), np.max(V, 0)); V = []
    for i in range(WEG):
        q = losse(doek, i + .6); V.append(rapport(('weg', i), q, W)); cv2.imwrite(f'{ROOT}doekweg/doekweg_{i:03d}.png', q.round().astype(np.uint8))
    print('doekweg', np.min(V, 0), np.max(V, 0))
if __name__ == '__main__': main()
