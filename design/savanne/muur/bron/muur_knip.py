import numpy as np
from PIL import Image
from scipy import ndimage

PX_AMIR = 259            # zelfde schaal als de hutten (hut_rond: 673 px = 2,6 Amir)
LOOP_HOOG = 1.8          # loopvlakte boven de grond, in Amir
STA_Y = 90               # loopvlakte in elk uitvoerplaatje
GROND_Y = STA_Y + round(LOOP_HOOG*PX_AMIR)   # 323
H_UIT = GROND_Y + 1
BOVEN_TOT, VOET_VAN = 150, 463
K = 36   # overvloei horizontaal
KV = 24  # overvloei verticaal

def key(rgb):
    a = rgb.astype(float)
    mn = a.min(2); lum = a.mean(2)
    wit = (mn > 228)
    lab, n = ndimage.label(wit)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
    bg = np.isin(lab, list(rand))
    # ingesloten witte gaatjes (tussen puin) ook weg als ze groot genoeg zijn
    binnen = wit & ~bg
    lab2, n2 = ndimage.label(binnen)
    if n2:
        maat = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2+1))
        groot = np.isin(lab2, [i+1 for i, m in enumerate(maat) if m > 150])
        bg |= groot
    alpha = np.ones(mn.shape)
    alpha[bg] = 0
    rand_zone = ndimage.binary_dilation(bg, iterations=3) & ~bg
    w = np.clip((mn - 170) / (255 - 170), 0, 1)
    alpha[rand_zone] = np.minimum(alpha[rand_zone], 1 - w[rand_zone])
    # ontwit
    al = np.clip(alpha, 1e-3, 1)[..., None]
    kleur = np.clip((a - (1 - al) * 255) / al, 0, 255)
    rgba = np.dstack([kleur, alpha * 255])
    # 1 px krimp op de harde rand
    return rgba

def naar_uit(rgba, sta_src, grond_src):
    s = (GROND_Y - STA_Y) / (grond_src - sta_src)
    H, W = rgba.shape[:2]
    im = Image.fromarray(rgba.astype(np.uint8), 'RGBA')
    # premultiplied schalen
    pm = rgba.copy(); pm[..., :3] *= pm[..., 3:4] / 255
    pim = Image.fromarray(pm.astype(np.uint8), 'RGBA')
    nw, nh = round(W * s), round(H * s)
    pim = pim.resize((nw, nh), Image.LANCZOS)
    p = np.asarray(pim).astype(float)
    al = np.clip(p[..., 3:4], 1, 255) / 255
    p[..., :3] = np.clip(p[..., :3] / al, 0, 255)
    p[p[..., 3] < 1] = 0
    # plaats: sta_src -> STA_Y
    dy = round(STA_Y - sta_src * s)
    out = np.zeros((H_UIT, nw, 4))
    y0 = max(0, dy); y1 = min(H_UIT, dy + nh)
    out[y0:y1] = p[y0 - dy:y1 - dy]
    return out, s

def kleurmatch(bron, doel, zone):
    b = bron.copy()
    m = (bron[..., 3] > 250)
    for c in range(3):
        bs = bron[zone][..., c][m[zone]]; ds = doel[c]
        b[..., c] = np.clip((bron[..., c] - bs.mean()) / bs.std() * ds[1] + ds[0], 0, 255)
    return b

def vloei_h(a, b, k=K):
    w = np.linspace(0, 1, k)[None, :, None]
    return a * (1 - w) + b * w

D, sD = naar_uit(key(np.asarray(Image.open('bron_6827c999.png').convert('RGB'))), 255, 888)
E, sE = naar_uit(key(np.asarray(Image.open('bron_06f695e9.png').convert('RGB'))), 255, 888)
P, sP = naar_uit(key(np.asarray(Image.open('bron_ac84ed79.png').convert('RGB'))), 255, 888)
print('schalen', sD, sE, sP)

def stat(img, x0, x1):
    z = img[160:540, x0:x1]; m = z[..., 3] > 250
    return [(z[..., c][m].mean(), z[..., c][m].std()) for c in range(3)]
ref = stat(D, 150, 1200)
E = kleurmatch(E, ref, (slice(160, 540), slice(300, 1100)))
P = kleurmatch(P, ref, (slice(160, 540), slice(150, 450)))

X = lambda xs, s: round(xs * s)
# midden: D bron-kolommen 280..1080
a0, a1 = X(545, sD), X(1340, sD)
mid = D[:, a0:a1].copy()
# rechterrand vloeit naar de kolommen net links van a0, zodat hij naadloos op zijn eigen linkerkant aansluit
mid[:, -K:] = vloei_h(mid[:, -K:], D[:, a0 - K:a0])
links_van_mid = D[:, a0 - K:a0]      # waar een stuk links van het midden in moet eindigen
begin_mid = D[:, a0:a0 + K]          # waar een stuk rechts van het midden mee moet beginnen

def eindigt_in_mid(img):  # laatste K kolommen vloeien naar wat er links van het midden hoort
    img = img.copy(); img[:, -K:] = vloei_h(img[:, -K:], links_van_mid); return img
def begint_uit_mid(img):
    img = img.copy(); img[:, :K] = vloei_h(begin_mid, img[:, :K]); return img

stukken = {
    'muur_midden': mid,
    'muur_midden_b': eindigt_in_mid(begint_uit_mid(D[:, X(1340, sD):X(1660, sD)])),
    'muur_eind_l': eindigt_in_mid(E[:, X(15, sE):X(560, sE)]),
    'muur_eind_r': begint_uit_mid(E[:, X(1340, sE):X(1838, sE)]),
    'muur_poort_l': begint_uit_mid(P[:, X(520, sP):X(845, sP)]),
    'muur_poort_r': eindigt_in_mid(P[:, X(1032, sP):X(1360, sP)]),
}

def delen(img):
    b = img[:BOVEN_TOT].copy()
    v = img[BOVEN_TOT:VOET_VAN].copy()
    w = np.linspace(0, 1, KV)[:, None, None]
    v[-KV:] = v[-KV:] * (1 - w) + img[BOVEN_TOT - KV:BOVEN_TOT] * w
    f = img[VOET_VAN:].copy()
    f[:KV] = img[BOVEN_TOT:BOVEN_TOT + KV] * (1 - w) + f[:KV] * w
    return b, v, f

def bewaar(arr, naam, bijsnijden_x=False):
    a = np.clip(arr, 0, 255).astype(np.uint8)
    Image.fromarray(a, 'RGBA').save(f'uit18/{naam}.png', optimize=True)
    return a.shape

info = {}
for naam, img in stukken.items():
    img[..., 3][img[..., 3] < 8] = 0
    info[naam] = bewaar(img, naam)
    if naam in ('muur_midden', 'muur_midden_b', 'muur_poort_l', 'muur_poort_r'):
        b, v, f = delen(img)
        for d, x in (('boven', b), ('vlak', v), ('voet', f)):
            info[f'{naam}_{d}'] = bewaar(x, f'{naam}_{d}')
for k, v in info.items(): print(k, v[1], 'x', v[0])
print('STA_Y', STA_Y, 'GROND_Y', GROND_Y, 'BOVEN_TOT', BOVEN_TOT, 'VOET_VAN', VOET_VAN)
