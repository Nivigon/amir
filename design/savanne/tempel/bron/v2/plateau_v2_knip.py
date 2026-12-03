# Tempelplateau v2: elk loopvlak een echte vloer van 52 px, en een zachte voet.
# Bron: plateau_grok_960a1379.png (de rijen y 250 tot 850 van Grok 960a1379, 1888 x 1040), een edit van de
# silhouetgids gids_plateau2.png. Draai vanuit design/savanne/tempel/:  python3 bron/v2/plateau_v2_knip.py [uit.png]
#
# Doelmaten (vast, de botsing hangt eraan): 1716 x 200, 259 px per Amir, looplijn grond y 146, treden 112 px breed en
# 29 px hoog, stootborden x 116, 228, 340 en 1376, 1488, 1600, looplijnen 117, 88, 59, 30, bovenvlak x 340 tot 1376.
# Elk loopvlak loopt van zijn voorrand F tot F - 52, de looplijn op F - 26 (dus F = looplijn + 26).
# Per trede uit de bron: het bovenvlak [T, S) naar [F - 52, F), daaronder de afgeronde voorrand en de voorkant met een
# vaste schaal S_V; onderaan de voet van aangestampte aarde en platte stenen, van VOET_TOP tot VOET_ONDER.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

D, RISE, N, W_TR, TOP, M = 52, 29, 3, 112, 1036, 4
W = TOP + 2 * N * W_TR
L = 146
H = 200
VOET_TOP, VOET_ONDER = L + 14, L + 50          # de voet: de onderrand van de voorkant valt erin weg
def F(k): return L - RISE * k + D // 2
def band(k):
    i = min(k - 1, N)
    return M + i * W_TR, M + W - i * W_TR

src = np.asarray(Image.open('bron/v2/plateau_grok_960a1379.png').convert('RGB')).astype(float)
SRC_X = [48, 166, 283, 401, 1487, 1605, 1722, 1840]       # voorhoeken van de treden in de bron
DST_X = [M, M + W_TR, M + 2 * W_TR, M + 3 * W_TR, M + W - 3 * W_TR, M + W - 2 * W_TR, M + W - W_TR, M + W]
SRC_T = {1: 223, 2: 189, 3: 156, 4: 125}                  # achterrand van het bovenvlak
SRC_G = {1: 318, 2: 281, 3: 246, 4: 210}                  # onderkant van de afgeronde voorrand
LIP = 21                                                  # dikte van die voorrand in de bron
SRC_S = {k: SRC_G[k] - LIP for k in SRC_G}                # bovenkant van de voorrand: de voorrand van het loopvlak
S_V = RISE / 36.0                                         # de treden waren 36 px in de bron
SRC_VOET = (350, 400)                                     # de voet in de bron (rijen)
INSET = 46                                                # de schuine zijkant van een hogere trede in de bron

# alfa uit de afstand tot wit, en het wit uit de randkleur
dist = 255 - src.min(2)
alfa = np.clip((dist - 8) / 26, 0, 1)
kleur = (src - (1 - alfa[..., None]) * 255) / np.maximum(alfa[..., None], 1e-3)
bron = np.dstack([kleur.clip(0, 255), alfa * 255])

def sx(xd):
    return np.interp(xd, DST_X, SRC_X, left=None, right=None) if True else None

def neem(xs, ys):
    return np.stack([ndimage.map_coordinates(bron[..., c], [ys, xs], order=1, mode='constant', cval=(255 if c < 3 else 0))
                     for c in range(4)], -1)

Wt = W + 2 * M
yy, xx = np.mgrid[0:H, 0:Wt].astype(float)
uit = np.zeros((H, Wt, 4))
# de buitenste x lineair doorgetrokken (voor de voet die iets voorbij de treden uitloopt)
def sx_vrij(x):
    a = (SRC_X[1] - SRC_X[0]) / (DST_X[1] - DST_X[0]); b = (SRC_X[-1] - SRC_X[-2]) / (DST_X[-1] - DST_X[-2])
    return np.where(x < DST_X[0], SRC_X[0] + (x - DST_X[0]) * a,
           np.where(x > DST_X[-1], SRC_X[-1] + (x - DST_X[-1]) * b, np.interp(x, DST_X, SRC_X)))

for k in range(1, N + 2):
    l, r = band(k)
    inb = (xx >= l) & (xx < r)
    vl = inb & (yy >= F(k) - D) & (yy < F(k))
    t = (yy - (F(k) - D)) / D
    ys = np.where(vl, SRC_T[k] + t * (SRC_S[k] - SRC_T[k]), SRC_S[k] + (yy - F(k)) / S_V)
    m = inb & (yy >= F(k) - D) & (yy < VOET_TOP + 14)       # de voorkant stopt onder de voet
    # het loopvlak met een eigen x-afbeelding: het zichtbare stuk van deze trede, zonder de schuine zijkant van de
    # hogere trede (die zit in de bron tot zo'n INSET px voorbij het stootbord); de voorkant met de gewone afbeelding
    xs = sx_vrij(xx)
    i = min(k - 1, N)
    if k <= N:
        a0, a1, b0, b1 = DST_X[i], DST_X[i + 1], DST_X[6 - i], DST_X[7 - i]
        links = SRC_X[i] + (xx - a0) / (a1 - a0) * (SRC_X[i + 1] - INSET - SRC_X[i])
        rechts = SRC_X[6 - i] + INSET + (xx - b0) / (b1 - b0) * (SRC_X[7 - i] - SRC_X[6 - i] - INSET)
        xs = np.where(vl & (xx < a1), links, np.where(vl & (xx >= b0), rechts, xs))
    p = neem(xs[m], ys[m])
    uit[m] = p
# de voet over de onderrand van de voorkant heen, over de hele breedte
vm = (yy >= VOET_TOP) & (yy < VOET_ONDER + 1)
ys = SRC_VOET[0] + (yy[vm] - VOET_TOP) / (VOET_ONDER - VOET_TOP) * (SRC_VOET[1] - SRC_VOET[0])
p = neem(sx_vrij(xx[vm]), ys)
a = p[:, 3:4] / 255; o = uit[vm]; ao = o[:, 3:4] / 255
uit_a = a + ao * (1 - a)
o[:, :3] = (p[:, :3] * a + o[:, :3] * ao * (1 - a)) / np.maximum(uit_a, 1e-3); o[:, 3:4] = uit_a * 255
uit[vm] = o
# een pixel naar binnen aan de rand, randkleur van de dichtstbijzijnde volle pixel (geen witte halo)
al = uit[..., 3] / 255
al = np.minimum(al, ndimage.minimum_filter(al, size=3))
vol = al > 0.95
_, (iy, ix) = ndimage.distance_transform_edt(~vol, return_indices=True)
rand = (al > 0) & ~vol
uit[..., :3][rand] = uit[..., :3][iy[rand], ix[rand]]
uit[..., 3] = al * 255
# de voet valt naar onderen zacht weg: de laatste 12 px lopen uit in doorzichtig (geen harde onderrand)
uit[..., 3] *= np.clip((VOET_ONDER - yy) / 12, 0, 1)
uit[yy >= VOET_ONDER] = 0
naar = sys.argv[1] if len(sys.argv) > 1 else 'tempel_plateau.png'
Image.fromarray(uit.clip(0, 255).astype(np.uint8), 'RGBA').save(naar)
print(naar, Wt, 'x', H, 'looplijnen', [L - RISE * k for k in range(1, 5)], 'voorranden', [F(k) for k in range(1, 5)])

# ---- kleur voor The Raid ----
# Grok gaf een lichter, roziger leem dan de rest van het dorp. In Lab zetten we het gemiddelde en de spreiding van de
# plateau (vloeren en voorkant) op die van de muur van het heiligdom (tempel.png), zodat plateau en heiligdom een geheel
# zijn en bij de wal passen; de vloeren blijven daarbij lichter dan de voorkant. De voet gaat naar de kleur van de
# kleigrond (savanne/grond/grond.png), zodat hij in de grond wegloopt in plaats van als een lichte streep erop te liggen.
from skimage import color as skc
def lab_stats(rgb):
    lab = skc.rgb2lab(rgb / 255.0); return lab.reshape(-1, 3).mean(0), lab.reshape(-1, 3).std(0)
def overzet(rgb, bron_st, doel_st, sterk=1.0):
    lab = skc.rgb2lab(rgb / 255.0)
    m0, s0 = bron_st; m1, s1 = doel_st
    nieuw = (lab - m0) / np.maximum(s0, 1e-3) * (s0 + (s1 - s0) * sterk * np.array([0.6, 1, 1])) + m0 + (m1 - m0) * sterk
    return (skc.lab2rgb(nieuw) * 255).clip(0, 255)
def vol(f, rij=None):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float)
    if rij is not None: a = a[rij[0]:rij[1]]
    return a[..., :3][a[..., 3] > 240]
img = np.asarray(Image.open(naar).convert('RGBA')).astype(float)
rgb, alf = img[..., :3], img[..., 3]
muur = vol('tempel.png', (150, 500))
muur = muur[(muur[:, 0] - muur[:, 2]) > 45]                 # alleen het warme leem van de muur, niet de palen en het altaarsteen
grond = vol('../grond/grond.png')
lijf = (alf > 240) & (yy < VOET_TOP)
voet = (alf > 40) & (yy >= VOET_TOP)
st_lijf = lab_stats(rgb[lijf][None]); st_muur = lab_stats(muur[None])
st_voet = lab_stats(rgb[voet][None]); st_grond = lab_stats(grond[None])
LIJF_K, VOET_K = 0.7, 0.75
uitrgb = rgb.copy()
a = overzet(rgb, st_lijf, st_muur, LIJF_K)
b = overzet(rgb, st_voet, st_grond, VOET_K)
w = np.clip((yy - (VOET_TOP - 6)) / 12, 0, 1)[..., None]  # zacht van lijf naar voet
uitrgb = a * (1 - w) + b * w
Image.fromarray(np.dstack([uitrgb, alf]).clip(0, 255).astype(np.uint8), 'RGBA').save(naar)
print('kleur: lijf naar de muur van het heiligdom, voet naar de kleigrond')
