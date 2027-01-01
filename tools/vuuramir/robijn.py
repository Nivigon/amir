# De robijnfakkel van Mwenge (ROB, VA.robijn): Brinta's brandijzer als fakkel, met de robijn in de barsten (keuze D van Tom, 1-1-2027). Losknippen, rechtop draaien, 5 kantelstanden
# (platgedrukt), en de gloeiende ring apart (robijn_N_heet: alleen de ring, het spel tekent hem eroverheen).
# python3 tools/vuuramir/robijn.py: schrijft items/robijn_N(.|_uit|_heet).webp en print de maten voor VA.robijn
import glob
import cv2, numpy as np
D = 'karakters/amir/vuur/'; KORT = [1, .955, .83, .585, .34]; OS = 3.2258; LANG = 128   # LANG: de hele fakkel in spelmaat
im = cv2.imread(glob.glob(D + 'bron/robijnfakkel/fakkel_ring_*.jpg')[0]).astype(np.float32); bg = np.median(im[:60].reshape(-1, 3), 0)
m = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]; al = 1 - np.clip((m / (min(bg[0], bg[2]) - bg[1]) - .22) / .5, 0, 1)
l = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); al = al * cv2.dilate((l[1] == 1 + l[2][1:, 4].argmax()).astype(np.uint8), np.ones((3, 3)))
c = ((im - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .08)).clip(0, 255); rand = cv2.erode(al, np.ones((5, 5))) < .98   # het magenta uit de rand
c[..., 0] = np.where(rand, np.minimum(c[..., 0], c[..., 1] + 16), c[..., 0]); c[..., 2] = np.where(rand & (c[..., 2] < 150), np.minimum(c[..., 2], c[..., 1] + 45), c[..., 2])
A = np.dstack([c * al[..., None], al * 255])
p = np.argwhere(al > .5)[:, ::-1].astype(np.float32); st = p[p[:, 0] > p[:, 0].min() + .45 * np.ptp(p[:, 0])]; v = cv2.fitLine(st, cv2.DIST_L2, 0, .01, .01).ravel(); h = np.degrees(np.arctan2(v[1], v[0])); h = h if abs(h) < 45 else h - 180
R = cv2.getRotationMatrix2D((896, 504), h - 90, 1); R[:, 2] += [104, 496]; A = cv2.warpAffine(A, R, (2000, 2000), flags=cv2.INTER_CUBIC).clip(0, 255)
ys, xs = np.where(A[..., 3] > 40); A = A[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; H, W = A.shape[:2]
gy = .84 * H; r = np.where(A[int(gy), :, 3] > 128)[0]; gx = (r[0] + r[-1]) / 2; s = LANG / H; M = []
def los(Q): q = Q[..., 3:] / 255; return np.dstack([np.where(q > .01, Q[..., :3] / np.maximum(q, .01), 0), Q[..., 3]]).clip(0, 255)
def trap(l, S): S = np.array(S, float); return np.dstack([np.interp(l, S[:, 0], S[:, k]) for k in (3, 2, 1)])
def heet(Q):                                       # het ijzer roodgloeiend, de robijn bijna wit; alleen binnen de ellips van de ring
    h, w = Q.shape[:2]; y, x = np.mgrid[:h, :w]; d = ((x - .5 * w) / (.5 * w + 1)) ** 2 + ((y - .14 * h) / (.142 * h + 1)) ** 2
    b, g, r = Q[..., 0].astype(float), Q[..., 1].astype(float), Q[..., 2].astype(float); licht = (.3 * r + .59 * g + .11 * b) / 255; rood = np.clip((r - np.maximum(g, b) - 40) / 50, 0, 1)[..., None]
    ijzer = trap(licht, [[0, 34, 3, 4], [.08, 70, 8, 6], [.2, 140, 22, 12], [.34, 206, 48, 18], [.6, 255, 130, 60], [1, 255, 220, 170]])
    steen = trap(r / 255, [[0, 170, 10, 14], [.35, 255, 70, 40], [.6, 255, 160, 90], [.8, 255, 226, 170], [1, 255, 252, 236]])
    return np.dstack([ijzer * (1 - rood) + steen * rood, Q[..., 3] * np.clip((1.1 - d) / .05, 0, 1)]).clip(0, 255)
def schrijf(n, Q): cv2.imwrite(D + 'items/robijn_' + n + '.webp', Q.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
for i, f in enumerate(KORT):
    w, h = round(W * s * OS), round(H * s * OS * f); Q = los(cv2.resize(A, (w, h), interpolation=cv2.INTER_AREA))
    schrijf(str(i), Q); schrijf(str(i) + '_uit', Q); schrijf(str(i) + '_heet', heet(Q)); M.append([round(float(n), 2) for n in (w / OS, h / OS, gx * s, gy * s * f)])
print('robijn:', M)
