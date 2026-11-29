"""De kop uit het ontwerp (Grok 2dc8edd1) als vaste laag op elk frame.

De kap, tanden, schaduw, het oog en het gezicht komen allemaal rechtstreeks uit het ontwerp (hoge resolutie),
per frame met een gelijkvormigheidstransformatie (schaal, draaiing, verschuiving) op het hoofd gezet en pas dan
verkleind naar spelresolutie. Zo is elk frame letterlijk het ontwerp, en verspringt er niets.

python3 ontwerpkop.py SET REF UITMAP
  REF: het frame waarop de ijkpunten (oog, neus, mond, kin) gemeten zijn (IJK hieronder).
"""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
import scipy.ndimage as nd
from skimage.transform import rotate, warp, AffineTransform
sys.path.insert(0, '/home/claude/amir/tools/tau1')
import tau, raster
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kopbewerk as kb
from matplotlib.colors import rgb_to_hsv

W = '/home/claude/werk/'
SET = sys.argv[1] if len(sys.argv) > 1 else 'sluipen'
REF = int(sys.argv[2]) if len(sys.argv) > 2 else 0
OUT = sys.argv[3] if len(sys.argv) > 3 else W + 'uit_ontwerpkop'
SS = 4  # supersampling

# ijkpunten in ontwerp_kop_hr.png (zoom van de Grok-post, 1,25 x natuurlijke maat)
BRONNEN = {
    # profiel (het ontwerp zelf): oog, neus, mond (linkerhoek), kin
    'profiel': ('ontwerp_kop_hr.png', [[176.2, 234.4], [128.1, 278.1], [156.0, 305.0], [193.8, 340.6]]),
    # driekwart (Grok d2fe7961, het ontwerp met twee ogen): oog, ver oog, neus, mond (midden), kin
    'driekwart': ('ontwerp34_kop_hr.png', [[198.75, 226.25], [152.5, 236.25], [151.25, 267.5], [182.5, 297.5], [195.0, 332.5]]),
}
BRON = os.environ.get('BRON', 'profiel')
ONTW = np.array(BRONNEN[BRON][1])
# dezelfde punten in het referentieframe (spelcanvas)
IJK = {('sluipen', 0, 'profiel'): [[241.8, 236.3], [229.5, 246.0], [235.0, 253.0], [242.0, 263.0]],
       ('sluipen', 0, 'driekwart'): [[241.8, 236.3], [230.0, 238.8], [229.5, 246.0], [237.0, 253.5], [242.0, 263.0]]}
POLY = [(60, 140), (130, 40), (240, 20), (330, 40), (380, 120), (405, 215), (330, 260), (290, 330),
        (250, 375), (205, 395), (150, 370), (110, 320), (60, 200)]


def laag_ontwerp():
    im = np.asarray(Image.open(os.path.join(tau.A, 'tau1/bron/', BRONNEN[BRON][0])).convert('RGB')).astype(float)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mag = (np.minimum(r, b) - g) / np.maximum(1, np.maximum(r, b))  # magenta-verhouding
    vg = np.clip((0.55 - mag) / 0.35, 0, 1)                          # 1 = figuur
    pm = Image.new('L', (im.shape[1], im.shape[0]), 0); ImageDraw.Draw(pm).polygon(POLY, fill=255)
    pm = nd.gaussian_filter(np.asarray(pm).astype(float) / 255, 2.0)
    lab, n = nd.label(vg > 0.5); sz = nd.sum(vg > 0.5, lab, range(1, n + 1))
    hoofd = nd.binary_dilation(lab == (np.argmax(sz) + 1), iterations=2)
    a = vg * pm * hoofd
    # despill magenta op de rand
    rgb = im.copy(); spill = np.clip(np.minimum(r, b) - g, 0, None) * (1 - vg)
    rgb[..., 0] -= spill; rgb[..., 2] -= spill
    L = np.dstack([np.clip(rgb, 0, 255), a * 255])
    return L


def gelijkvormig(src, dst):
    """kleinste-kwadraten gelijkvormigheid src -> dst (2x3)."""
    t = AffineTransform();
    from skimage.transform import SimilarityTransform
    s = SimilarityTransform(); s.estimate(src, dst); return s


def orig(k): return raster.laad(tau.pad(SET, k))


def kop(o):
    a = o[..., 3] > 100; ys, xs = np.where(a); top = ys.min()
    cx = int(np.where(a[top:top + 12].any(0))[0].mean())
    m = np.zeros_like(a); m[top:top + 48, max(0, cx - 38):cx + 38] = a[top:top + 48, max(0, cx - 38):cx + 38]
    return m, (top, cx)


o_r = orig(REF); mr, (top, cx) = kop(o_r); C = (cx, top + 24)


def zoek(o):
    """draaiing en verschuiving van het kale hoofd van REF naar dit frame (IoU), zoals vast.py."""
    mk, _ = kop(o); best = (-1, 0, 0, 0)
    for r in range(-12, 13, 2):
        R = rotate(mr.astype(float), r, center=C, order=0) > 0.5 if r else mr
        for dy in range(-30, 31, 2):
            Ry = np.roll(R, dy, 0)
            for dx in range(-30, 31, 2):
                S = np.roll(Ry, dx, 1); v = (S & mk).sum() / (S | mk).sum()
                if v > best[0]: best = (v, r, dx, dy)
    v, r, dx, dy = best
    for r2 in (r - 1, r, r + 1):
        R = rotate(mr.astype(float), r2, center=C, order=0) > 0.5
        for dy2 in range(dy - 1, dy + 2):
            for dx2 in range(dx - 1, dx + 2):
                S = np.roll(np.roll(R, dy2, 0), dx2, 1); vv = (S & mk).sum() / (S | mk).sum()
                if vv > best[0]: best = (vv, r2, dx2, dy2)
    return best


def plaats(L, M, shape):
    """laag L (hoge resolutie, RGBA float) met matrix M (ontwerp -> spel) op het spelcanvas, supersampled."""
    H, Wd = shape[:2]
    S = np.diag([SS, SS, 1.0]) @ M
    inv = np.linalg.inv(S)
    pre = L.copy(); pre[..., :3] *= pre[..., 3:] / 255.  # premultiplied
    big = np.dstack([warp(pre[..., c], inv, output_shape=(H * SS, Wd * SS), order=1, preserve_range=True) for c in range(4)])
    sm = big.reshape(H, SS, Wd, SS, 4).mean((1, 3))
    a = sm[..., 3:] / 255.
    rgb = np.where(a > 1e-3, sm[..., :3] / np.maximum(a, 1e-3), 0)
    return rgb, a[..., 0]


def oogwit(o, x, y, R):
    h = rgb_to_hsv(o[..., :3] / 255.)
    ys, xs = np.mgrid[0:o.shape[0], 0:o.shape[1]]
    return int((((xs - x) ** 2 + (ys - y) ** 2 < R * R) & (h[..., 2] > 0.6) & (h[..., 1] < 0.35) & (o[..., 3] > 200)).sum())


DIEP = float(os.environ.get('DIEP', '0'))   # 0 = bron zoals hij is, anders de sterkte van de diepere schaduw (0,85)


def main():
    L = laag_ontwerp()
    if DIEP: L[..., :3] = kb.schaduw(L[..., :3], L[..., 3], BRON, DIEP)
    lagen = {1.0: L}
    if BRON in kb.OGEN:
        for f in (0.5, 0.0):
            Lf = L.copy(); Lf[..., :3] = kb.knipper(L[..., :3], BRON, f); lagen[f] = Lf
    oog0 = IJK[(SET, REF, BRON)][0]; wit0 = max(1, oogwit(o_r, oog0[0], oog0[1], 7))
    s = gelijkvormig(ONTW, np.array(IJK[(SET, REF, BRON)]))
    M0 = s.params
    print('schaal %.3f draai %.1f' % (s.scale, np.degrees(s.rotation)))
    os.makedirs(OUT, exist_ok=True); res = {}
    n = len([f for f in os.listdir(os.path.dirname(tau.pad(SET, 0))) if f.startswith(SET + '_') and f.endswith('.png')])
    for k in range(n):
        o = orig(k)
        v, r, dx, dy = zoek(o) if k != REF else (1.0, 0, 0, 0)
        # rotate(img, r) in skimage draait tegen de klok in (beeld): punten draaien met -r om C
        th = np.radians(-r); c, si = np.cos(th), np.sin(th)
        T = np.array([[1, 0, C[0] + dx], [0, 1, C[1] + dy], [0, 0, 1]]) @ np.array([[c, -si, 0], [si, c, 0], [0, 0, 1]]) @ np.array([[1, 0, -C[0]], [0, 1, -C[1]], [0, 0, 1]])
        p = T @ np.array([oog0[0], oog0[1], 1.0])
        f = oogwit(o, p[0], p[1], 7) / wit0
        f = 1.0 if f >= 0.7 or BRON not in kb.OGEN else (0.5 if f >= 0.3 else 0.0)
        rgb, a = plaats(lagen[f], T @ M0, o.shape)
        out = o.astype(float)
        out[..., :3] = out[..., :3] * (1 - a[..., None]) + rgb * a[..., None]
        out[..., 3] = np.maximum(out[..., 3], a * 255)
        out = tau.met_stokken(SET, k, out.clip(0, 255).astype(np.uint8))
        Image.fromarray(out).save(OUT + '/%s_%02d.png' % (SET, k)); res[k] = (round(v, 3), r, dx, dy, f)
    print(res)


if __name__ == '__main__':
    main()
