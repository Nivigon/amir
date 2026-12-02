# Knipt de tempelplaten uit de Grok-originelen in deze map, op 259 px per Amir.
# Draai vanuit design/savanne/tempel/:  python3 bron/tempel_knip.py
#
# Het plateau komt op exacte maat: de vorm (masker) wordt hier uit de maten getekend en
# gevuld met het leem van Grok (949411db). Grok hield de treden even hoog (33 px), maar niet
# op de maat van de gids; daarom wordt elke trede op zijn plek gezet:
#  - het bovenvlak (de donkere strook) per trede herschaald naar D px diep;
#  - de voorkant met een vaste schaal S_V, vanaf de voorrand van de trede naar beneden,
#    afgesneden op de voet.
# In x een stuksgewijs lineaire afbeelding, zodat de stootborden van Grok op de juiste x vallen.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

A = 259                  # px per Amir
D = 52                   # diepte van elk loopvlak (zichtbaar bovenvlak), een vijfde Amir
RISE = 29                # hoogte per trede, 0,11 Amir
N = 3                    # treden onder het bovenvlak; de vierde stap is het plateau zelf
W_TR = 112               # breedte per trede (minstens 0,4 Amir = 104)
TOP = 1036               # breedte van het bovenvlak, 4 Amir
VOET = 50                # de voorkant loopt zoveel onder de looplijn door (zoals de wal)
M = 4                    # witruimte rond de plaat
W = TOP + 2 * N * W_TR
L = M + 4 * RISE - D // 2 + D     # looplijn in de plaat; bovenrand van het plateau op y = M
H = L + VOET + M
def F(k): return L - RISE * k + D // 2     # voorrand van trede k (k = 4: het plateau)
def band(k):
    i = min(k - 1, N)
    return M + i * W_TR, M + W - i * W_TR  # x-bereik van trede k

# ---- de bron ----
src = np.asarray(Image.open('bron/plateau_grok_949411db.png').convert('RGB')).astype(float)
# gemeten in de bron (zie de README): stootborden, bovenrand en grens strook/voorkant per trede
SRC_X = [44, 150, 260, 370, 1366, 1474, 1582, 1687]
SRC_T = {1: 198, 2: 166, 3: 133, 4: 92}
SRC_G = {1: 246, 2: 213, 3: 180, 4: 146}
SRC_BODEM = 328
S_V = RISE / 33.3        # Grok-treden waren 33,3 px; zo wordt het 29
DST_X = [M, M + W_TR, M + 2 * W_TR, M + 3 * W_TR, M + W - 3 * W_TR, M + W - 2 * W_TR, M + W - W_TR, M + W]

def sx(xd):  # doel-x naar bron-x
    return np.interp(xd, DST_X, SRC_X)

def kolom(xs, ys):  # bilineair bemonsteren
    return np.stack([ndimage.map_coordinates(src[:, :, c], [ys, xs], order=1, mode='nearest') for c in range(3)], -1)

yy, xx = np.mgrid[0:H, 0:W + 2 * M].astype(float)
uit = np.zeros((H, W + 2 * M, 3))
heeft = np.zeros((H, W + 2 * M), bool)
for k in range(1, N + 2):
    l, r = band(k)
    inb = (xx >= l) & (xx < r)
    # strook: van F-D tot F, uit [T, G) van de bron
    st = inb & (yy >= F(k) - D) & (yy < F(k))
    t = (yy - (F(k) - D)) / D
    ys = SRC_T[k] + 5 + t * (SRC_G[k] - SRC_T[k] - 5)
    # de strook met een eigen x-afbeelding, 12 px binnen de afgeronde hoeken van Grok
    # (alleen het zichtbare stuk: links en rechts van de hogere trede)
    i = min(k - 1, N)
    if k <= N:
        l2, r2 = band(k + 1)
        links = sl_ = SRC_X[i] + 12, SRC_X[i + 1] - 3
        xs_st = np.where(xx < l2, links[0] + (xx - l) / (l2 - l) * (links[1] - links[0]),
                         SRC_X[7 - i - 1] + 3 + (xx - r2) / (r - r2) * (SRC_X[7 - i] - 12 - SRC_X[7 - i - 1] - 3))
    else:
        xs_st = SRC_X[i] + 12 + (xx - l) / (r - l) * (SRC_X[7 - i] - 12 - SRC_X[i] - 12)
    # voorkant: vanaf F naar beneden
    vk = inb & (yy >= F(k))
    ys = np.where(vk, SRC_G[k] + (yy - F(k)) / S_V, ys)
    m = st | vk
    xs = np.where(st, xs_st, np.clip(sx(xx), SRC_X[0] + 8, SRC_X[-1] - 8))
    uit[m] = kolom(xs[m], ys[m])
    heeft |= m

# ---- het masker op exacte maat, met afgeronde hoeken ----
SS = 4
mk = Image.new('L', ((W + 2 * M) * SS, H * SS), 0); d = ImageDraw.Draw(mk)
for k in range(1, N + 2):
    l, r = band(k)
    d.rounded_rectangle([l * SS, (F(k) - D) * SS, r * SS - 1, (H - M) * SS - 1], radius=10 * SS, fill=255)
mk = np.asarray(mk.resize((W + 2 * M, H), Image.LANCZOS)).astype(float) / 255
# de onderkant is recht afgesneden (de voorrand van de vloer), niet afgerond
mk[L + VOET - 12:L + VOET] = np.maximum(mk[L + VOET - 12:L + VOET], (heeft[L + VOET - 12:L + VOET] * 1.0))
mk[L + VOET:] = 0
rgba = np.dstack([uit, mk * 255]).clip(0, 255).astype(np.uint8)
Image.fromarray(rgba, 'RGBA').save('tempel_plateau.png')
print('tempel_plateau.png', W + 2 * M, 'x', H, 'looplijn', L,
      'treden (voorrand, looplijn):', [(k, F(k), L - RISE * k) for k in range(1, N + 2)],
      'banden:', [band(k) for k in range(1, N + 2)])


# ================= het heiligdom (tempel.png) =================
# Bron: bron/tempel_grok_7a24b336.png, het hele origineel van Grok 7a24b336 (2336 x 848), op ware grootte.
# Zo gegroeid: d0be20d2 (eerste ronde) -> 44403a75 (een ontwerp, gesneden totempalen) -> 8b799097 (breder, kom en
# kalebas van het altaar af naar een laag stenen plateautje ernaast) -> 178fdd62 (de bovenkant van de muur weer rond)
# -> 7a24b336 (het afdak een beloopbaar dek van palen met een zichtbaar bovenvlak, de kijkhoek van de galerij).
# Grok zette de totempalen een stuk buiten de palen van het afdak; hier schuiven ze tot net naast de muur.
T_SCHAAL = 0.651           # bron-px naar 259 px per Amir: het altaar en de nis even groot als in de vorige versie
TOTEM_L = (316, 406)       # x-bereik van de linker totempaal in de bron
TOTEM_R = (1767, 1860)
TOTEM_NAAR = (392, 1787)   # nieuw midden in de bron: een paar px naast de muur
BODEM = 786                # onderrand in de bron

t = np.asarray(Image.open('bron/tempel_grok_7a24b336.png').convert('RGB')).astype(float)

def ontwit(rgb):
    # alfa uit de afstand tot wit, en het wit uit de randkleur halen
    dist = 255 - rgb.min(2)
    a = np.clip((dist - 10) / 28, 0, 1)
    c = (rgb - (1 - a[..., None]) * 255) / np.maximum(a[..., None], 1e-3)
    # de rand een pixel naar binnen (anders een lichte halo), randkleur van de dichtstbijzijnde volle pixel
    a = np.minimum(a, ndimage.minimum_filter(a, size=3))
    vol = a > 0.95
    _, (iy, ix) = ndimage.distance_transform_edt(~vol, return_indices=True)
    rand = (a > 0) & ~vol
    c[rand] = c[iy[rand], ix[rand]]
    return np.dstack([c.clip(0, 255), a * 255])

lagen = ontwit(t)
romp = lagen.copy()
totems = []
TOTEM_Y = 180              # de palen beginnen onder het afdak; daarboven blijft alles staan
for (l, r) in (TOTEM_L, TOTEM_R):
    tot = lagen[:, l:r].copy(); tot[:TOTEM_Y, :, 3] = 0
    totems.append(tot)
    romp[TOTEM_Y:, l:r, 3] = 0
# alleen wat aan de romp vastzit houden (losse spikkels weg)
lab, n = ndimage.label(romp[..., 3] > 40)
groot = np.argmax(np.bincount(lab.ravel())[1:]) + 1
houd = ndimage.binary_dilation(lab == groot, iterations=3)
romp[..., 3] *= houd

def over(onder, boven, x0):
    h, w = boven.shape[:2]
    o = onder[:, x0:x0 + w]
    a = boven[..., 3:4] / 255; ao = o[..., 3:4] / 255
    uit_a = a + ao * (1 - a)
    o[..., :3] = (boven[..., :3] * a + o[..., :3] * ao * (1 - a)) / np.maximum(uit_a, 1e-3)
    o[..., 3:4] = uit_a * 255

for tot, m in zip(totems, TOTEM_NAAR):
    over(romp, tot, int(m - tot.shape[1] / 2))

ys, xs = np.where(romp[..., 3] > 8)
x0, x1, y0 = xs.min(), xs.max() + 1, ys.min()
romp = romp[y0:BODEM, x0:x1]
im = Image.fromarray(romp.clip(0, 255).astype(np.uint8), 'RGBA')
im = im.resize((round(im.width * T_SCHAAL), round(im.height * T_SCHAAL)), Image.LANCZOS)
pad = Image.new('RGBA', (im.width + 2 * M, im.height + M), (0, 0, 0, 0)); pad.paste(im, (M, M))
# Het bovenvlak van het dak (de rij paalkoppen van y DAK[0] tot DAK[1]) was in Grok maar 28 px diep; de galerij is 52
# (een vijfde Amir), en daar zijn de animaties op gemaakt. Dus rekken we die strook in de hoogte op tot DAK_DIEP: de
# voorrand blijft waar hij is, de achterrand komt hoger te liggen, en de rest van de plaat schuift mee naar beneden.
DAK, DAK_DIEP = (6, 34), 52
P = np.asarray(pad)
strook = Image.fromarray(P[DAK[0]:DAK[1]]).resize((pad.width, DAK_DIEP), Image.LANCZOS)
uit = Image.new('RGBA', (pad.width, pad.height + DAK_DIEP - (DAK[1] - DAK[0])), (0, 0, 0, 0))
uit.paste(Image.fromarray(P[:DAK[0]]), (0, 0)); uit.paste(strook, (0, DAK[0]))
uit.paste(Image.fromarray(P[DAK[1]:]), (0, DAK[0] + DAK_DIEP))
pad = uit
pad.save('tempel.png')
print('dak: bovenvlak y', DAK[0], 'tot', DAK[0] + DAK_DIEP, ', looplijn y', DAK[0] + DAK_DIEP // 2)
print('tempel.png', pad.size, 'grondlijn (onderrand)', pad.height - 1)


# ================= voor de proef: plateau en heiligdom in een plaat =================
# Het heiligdom staat achteraan op het plateau: zijn grondlijn 8 px in de achterrand van het bovenvlak
# (y = TEMPEL_Y in tempel_plateau.png), in het midden.
TEMPEL_Y = (F(4) - D) + 8
pl = Image.open('tempel_plateau.png'); tp = Image.open('tempel.png')
tx = (pl.width - tp.width) // 2; ty = TEMPEL_Y - (tp.height - 1)
samen = Image.new('RGBA', (pl.width, pl.height - ty), (0, 0, 0, 0))
samen.alpha_composite(pl, (0, -ty)); samen.alpha_composite(tp, (tx, 0))
samen.save('bron/proef_plateau_tempel.png')
print('tempel op het plateau: links x', tx, 'grondlijn y', TEMPEL_Y, '| proefplaat', samen.size, 'looplijn', L - ty)
