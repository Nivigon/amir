#!/usr/bin/env python3
"""Knipt de vlecht, het lapje en de speerscheuren uit de drie Grok-originelen in enemies/schildbandiet/bron/wachten/.

De scheuren worden recht gelegd: een strook van boven naar beneden, met de scheur in het midden. Rood kanaal enzovoort is de
kleur; alpha 0 = de mantel zelf (daar verandert niets), 255 = rafel of inktlijn, en 128 = het gat waar je doorheen kijkt.
tools/joyembe_uiterlijk.py legt ze per beeld terug op de mantel. Vereist Pillow, numpy en opencv.
"""
import os, sys, glob
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kooiman_kleur import naar_hsv

MAP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'enemies/schildbandiet/bron/wachten/')
lees = lambda n: np.array(Image.open(glob.glob(MAP + n + '_grok_*.jpg')[0]).convert('RGB')).astype(float)


def grootste(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype('uint8'))
    m = (lab == 1 + st[1:, 4].argmax()).astype('uint8')
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return cv2.drawContours(m * 0, cs, -1, 1, -1)


def vlecht(im, doos, leer, naam):
    x0, y0, x1, y1 = doos
    c = im[y0:y1, x0:x1].copy(); mx, mn = c.max(-1), c.min(-1)
    m = (mx - mn < 42) & (mx > 95)
    k = np.zeros_like(m); k[leer[1] - y0:leer[3] - y0, leer[0] - x0:leer[2] - x0] = 1
    m |= k & (c[..., 0] > c[..., 2] + 16) & (c[..., 2] < 110)
    m = grootste(cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))))
    al = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), 'uint8')).astype('float32'), (0, 0), .8)
    roze = (np.minimum(c[..., 0], c[..., 2]) > c[..., 1] + 18); c[roze] = c[roze][:, 1:2] * .6
    c[cv2.distanceTransform(1 - m, cv2.DIST_L2, 5) > 1] = (16, 12, 10)          # de ring om het haar is inkt
    wit = (c.max(-1) - c.min(-1)) < 42; c[wit] *= 1.06
    Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype('uint8')).save(MAP + naam)


def lapje(im):
    c = im[340:520, 1490:1650]; h, s, v = naar_hsv(c)
    stof = ((h >= 20) & (h < 58) & (s > .42) & (v > .33)) | ((v > .42) & (s < .5) & (c[..., 1] > 85))
    m = grootste(cv2.morphologyEx(stof.astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8')))
    al = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), 'uint8')).astype('float32'), (0, 0), .8)
    g = c.mean(-1, keepdims=True); doek = ((h >= 20) & (h < 58) & (s > .42))[..., None]
    c = np.where(doek, (g + (c - g) * .80) * np.array([.74, .66, .72]), c * .9)   # bruiner en donkerder dan Grok hem gaf
    Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype('uint8')).save(MAP + 'lapje.png')


# de middellijn van elke scheur in het Grok-beeld, van de punt naar de zoom
SCHEUR = {'scheur_a': [(1349, 455), (1366, 520), (1386, 590), (1402, 650), (1418, 700), (1436, 770), (1448, 830)],
          'scheur_b': [(1386, 418), (1418, 480), (1452, 545), (1486, 610), (1520, 670), (1566, 745)],
          'scheur_c': [(1538, 440), (1568, 500), (1602, 565), (1636, 622), (1664, 668), (1700, 720), (1722, 752)],
          'scheur_v': [(660, 385), (684, 445), (708, 505), (734, 565), (757, 610), (775, 660), (788, 700)]}
HALF, LANG = 26, 320


def scheur(im, naam, pad):
    p = np.array(pad, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; t = np.linspace(0, L[-1], LANG)
    x = cv2.GaussianBlur(np.interp(t, L, p[:, 0])[:, None], (1, 41), 12)[:, 0]; y = cv2.GaussianBlur(np.interp(t, L, p[:, 1])[:, None], (1, 41), 12)[:, 0]
    dx, dy = np.gradient(x), np.gradient(y); q = np.hypot(dx, dy); nx, ny = dy / q, -dx / q
    u = np.arange(-HALF, HALF + 1)
    s = cv2.remap(im.astype('float32'), (x[:, None] + nx[:, None] * u).astype('float32'), (y[:, None] + ny[:, None] * u).astype('float32'), cv2.INTER_LINEAR)
    h, sat, v = naar_hsv(s); r, g, b = s[..., 0], s[..., 1], s[..., 2]
    roze = (np.minimum(r, b) > g + 70)
    mantel = (h > 205) & (h < 262) & (sat > .22) & ~roze
    gat = roze | ((h < 75) & (sat > .22) & (v < .52) & (v > .10))
    gat = cv2.morphologyEx(gat.astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 3), 'uint8')) > 0
    licht = (v > .36) & (sat < .35) & ~roze; gat &= ~licht
    dicht = cv2.dilate(gat.astype('uint8'), np.ones((9, 9), 'uint8')) > 0
    rand = ~gat & dicht & (~mantel | (v < .13))
    rand |= licht & (cv2.dilate(gat.astype('uint8'), np.ones((13, 13), 'uint8')) > 0)
    # alleen wat aan het gat in het midden vastzit
    n, lab = cv2.connectedComponents((gat | rand).astype('uint8')); houd = np.unique(lab[:, HALF - 9:HALF + 10]); houd = houd[houd > 0]
    m = np.isin(lab, houd); gat &= m; rand &= m
    n, lab, st, _ = cv2.connectedComponentsWithStats(rand.astype('uint8'), connectivity=4)   # losse spikkels in het gat
    for i in range(1, n):
        if st[i, 4] < 40:
            k = lab == i; rand &= ~k; gat |= k
    c = s.copy(); rz = np.minimum(r, b) > g + 12; c[rz & rand] = np.array([16, 13, 14])
    a = np.where(rand, 255, np.where(gat, 128, 0))
    Image.fromarray(np.dstack([c, a]).clip(0, 255).astype('uint8')).save(MAP + naam + '.png')


if __name__ == '__main__':
    v = lees('vlecht')
    vlecht(v, (505, 105, 605, 240), (515, 150, 545, 195), 'vlecht_voor.png')
    vlecht(v, (1645, 165, 1820, 600), (1745, 465, 1795, 515), 'vlecht_achter.png')
    lapje(lees('lapje')); s = lees('scheuren')
    for n, p in SCHEUR.items():
        scheur(s, n, p)
