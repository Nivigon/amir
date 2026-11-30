"""Schouderstuk (met beide hoorns) in code naar de andere schouder: knippen, spiegelen, draaien en neerzetten.
Grok kan een onderdeel slecht 'verplaatsen', maar tekent een bijna goed beeld wel netjes na. Dus eerst dit, dan
Grok alleen laten gladtrekken (kh_schouder_glad).
python3 schouder_wissel.py in.png uit.png cx cy [hoek] [schaal]
  cx, cy: midden van het schouderstuk op de nieuwe schouder (frame-pixels), hoek in graden (tegen de klok in)."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kleur

src, uit = sys.argv[1], sys.argv[2]
cx, cy = float(sys.argv[3]), float(sys.argv[4])
hoek = float(sys.argv[5]) if len(sys.argv) > 5 else 0
sch = float(sys.argv[6]) if len(sys.argv) > 6 else 1
a = np.array(Image.open(src).convert('RGBA')); z, _ = kleur.zones(a); H, W = z.shape

# het schouderstuk: grootste ijzerstuk boven de riem, plus de hoorns die het raken
lab, n = nd.label(z == 3); best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() < .45 * H and (best is None or len(yy) > best[0]): best = (len(yy), i)
P = lab == best[1]
lab6, n6 = nd.label(z == 6); grow = nd.binary_dilation(P, iterations=5)
for i in range(1, n6 + 1):
    c = lab6 == i
    if c.sum() > 60 and (c & grow).any() and np.nonzero(c)[0].mean() < np.nonzero(P)[0].mean(): P |= c   # hoorns, geen halskettingtanden
# leer eronder (bandje onder het stuk) gaat ook weg
L = (z == 4) & nd.binary_dilation(P, iterations=6)
M = nd.binary_dilation(nd.binary_fill_holes(P), iterations=3) & (a[..., 3] > 0) & (z != 5)   # geen vachtrand mee
weg = nd.binary_dilation(M | L, iterations=1) & (a[..., 3] > 0)

# huidkleur: mediaan van de donkere, niet-zone pixels in de bovenste helft
zon = (z == 0) & (a[..., 3] > 200); zon[int(.5 * H):] = False
rgb = a[..., :3].astype(int); hel = rgb.sum(-1)
huid = np.median(a[zon & (hel > 90) & (hel < 260)][:, :3], axis=0).astype('uint8')

stuk = a.copy(); stuk[~M] = 0
ys, xs = np.nonzero(M); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
st = Image.fromarray(stuk[y0:y1, x0:x1]).transpose(Image.FLIP_LEFT_RIGHT)
if os.environ.get('STUK'): st.save(os.environ['STUK'])   # het losse stuk (gespiegeld, niet gedraaid) voor de Animeer tool
if sch != 1: st = st.resize((round(st.width * sch), round(st.height * sch)), Image.LANCZOS)
st = st.rotate(hoek, resample=Image.BICUBIC, expand=True)

out = a.copy()
# oude plek: kale schouder in huidkleur, met de zwarte omtrek van het lijf eromheen
binnen = weg & ~nd.binary_erosion(a[..., 3] > 0, iterations=2)
out[weg, :3] = huid; out[binnen, :3] = (20, 14, 12)
hoorn = nd.binary_dilation(P & (z == 6), iterations=2) & ~nd.binary_dilation(P & (z == 3), iterations=1)
out[hoorn] = 0                                   # de oude hoorns weg, niet als huid laten staan
# losse resten (half doorzichtige randpixels, eilandjes) buiten het lijf weg
lijf = out[..., 3] > 128; lab_l, n_l = nd.label(lijf); gr = np.argmax(nd.sum(lijf, lab_l, range(1, n_l + 1))) + 1
rest = (out[..., 3] > 0) & ~nd.binary_dilation(lab_l == gr, iterations=1)
rest &= nd.binary_dilation(weg, iterations=4); out[rest] = 0
# kale schouder gladtrekken: de omtrek in de oude plek openen (bulten weg) en een nieuwe zwarte rand
R = nd.binary_dilation(weg, iterations=9)
vorm = out[..., 3] > 128
RS = int(os.environ.get("RONDING", 6)); schijf = np.hypot(*np.mgrid[-RS:RS + 1, -RS:RS + 1]) <= RS
rest = vorm & ~weg                               # het lijf zonder het oude stuk
pad = np.pad(rest, RS + 2)
dicht = nd.binary_closing(pad, structure=schijf)[RS + 2:-RS - 2, RS + 2:-RS - 2]   # alleen dichtgroeien tussen lijfdelen
if os.environ.get('VORM') == 'vul':           # het oude stuk bedekte een bovenarm: huid laten staan, alleen rondmaken
    klein = np.hypot(*np.mgrid[-3:4, -3:4]) <= 3
    glad = nd.binary_closing(nd.binary_opening(vorm, structure=klein), structure=schijf)   # dips dicht, armen heel
else:                                           # alleen dichtgroeien vanuit het lijf (geen bult)
    glad = nd.binary_opening(dicht & vorm, structure=np.hypot(*np.mgrid[-3:4, -3:4]) <= 3)
nieuw = np.where(R, glad, vorm)
out[R & ~nieuw] = 0
# zachte, ronde omtrek: het masker op 4x vergroot gladstrijken (geen trapjes), dan weer terug
from PIL import ImageFilter
big = Image.fromarray((nieuw * 255).astype('uint8')).resize((W * 4, H * 4), Image.BICUBIC).filter(ImageFilter.GaussianBlur(9))
big = big.point(lambda v: 255 if v > 127 else 0)
zacht = np.array(big.filter(ImageFilter.GaussianBlur(2)).resize((W, H), Image.BOX)).astype(float) / 255
hard = zacht > .5
rand = hard & ~nd.binary_erosion(hard, iterations=2) & R
out[R & hard & ~rand] = (*huid, 255)
out[rand, :3] = (20, 14, 12)
out[R, 3] = np.where(R, (zacht * 255).astype('uint8'), out[..., 3])[R]
out[R & (zacht < .05)] = 0
# vacht doorlaten lopen over de oude schouder (VACHT=1): waar het oude stuk zat en hoger dan SPLIT (deel van de hoogte van
# het stuk) wordt het vacht, met textuur van de echte vacht ernaast; daaronder blijft de bovenarm als huid (vorm van het stuk)
if os.environ.get('VACHT'):
    sy0, sy1 = np.nonzero(M)[0].min(), np.nonzero(M)[0].max()
    split = sy0 + float(os.environ.get('SPLIT', .6)) * (sy1 - sy0)
    yy = np.arange(H)[:, None] * np.ones((1, W))
    vul = M & (a[..., 3] > 0)
    zb, _ = kleur.zones(a); vacht = (zb == 5)
    boven = vul & (yy < split)
    # arm: onderste deel van het oude stuk, smaller (opening), als huid met omtrek
    arm = nd.binary_opening(vul & (yy >= split), structure=np.hypot(*np.mgrid[-3:4, -3:4]) <= 3)
    out[vul & (yy >= split) & ~arm] = 0
    out[arm] = (*huid, 255)
    armr = arm & ~nd.binary_erosion(arm, iterations=1); out[armr] = (20, 14, 12, 255)
    # vachttextuur: per pixel de eerste vachtpixel op dezelfde rij naar rechts (gespiegeld afgetast)
    for y, x in zip(*np.nonzero(boven)):
        for dx in range(4, 80):
            if x + dx < W and vacht[y, x + dx]:
                xs = x + dx + (dx // 2); xs = min(xs, W - 1)
                out[y, x] = a[y, xs] if vacht[y, xs] else a[y, x + dx]; break
        else:
            out[y, x] = (*huid, 255)
    # buitenkant van de vacht: gerafeld en met donkere rand zoals de rest van de vacht
    vr = boven & ~nd.binary_erosion(boven | ~(out[..., 3] > 0), iterations=1)
    out[vr & (np.random.RandomState(1).rand(H, W) < .35)] = 0
o = Image.fromarray(out)
if not os.environ.get('KAAL'): o.alpha_composite(st, (round(cx - st.width / 2), round(cy - st.height / 2)))
# rood leer dat onder het nieuwe stuk of naast de vacht uitpiept wordt huid
oa = np.array(o); stm = oa[..., 3] > 0
z2, _ = kleur.zones(oa); bov = np.zeros_like(stm); bov[:int(.45 * H)] = True
lr = (z2 == 4) & bov & ~nd.binary_dilation(z2 == 3, iterations=1)
lr &= ~np.isin(np.arange(W), [])[None, :]
lab_r, n_r = nd.label(lr)
for i in range(1, n_r + 1):
    c = lab_r == i
    if c.sum() < 80: oa[c, :3] = huid      # kleine snippers; de manchetten (groot) blijven
o = Image.fromarray(oa)
o.save(uit); print('stuk', x1 - x0, 'x', y1 - y0, 'huid', huid.tolist())
