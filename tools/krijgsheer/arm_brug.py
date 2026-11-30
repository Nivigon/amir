"""Een losgeraakte onderarm (los eiland in de bovenste helft) met een bovenarm aan het lijf vastmaken: een gevulde capsule
in huidkleur met zwarte omtrek van het dichtstbijzijnde punt van de onderarm naar het dichtstbijzijnde punt van het lijf.
python3 arm_brug.py in.png uit.png [dikte]"""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kleur
from PIL import Image, ImageDraw
from scipy import ndimage as nd
a = np.array(Image.open(sys.argv[1]).convert('RGBA')); H, W = a.shape[:2]
d = int(sys.argv[3]) if len(sys.argv) > 3 else 13
m = a[..., 3] > 128; lab, n = nd.label(m); sz = nd.sum(m, lab, range(1, n + 1)); hoofd = np.argmax(sz) + 1
for i in range(1, n + 1):
    if i == hoofd or sz[i - 1] < 80: continue
    ys, xs = np.nonzero(lab == i)
    if ys.mean() > .45 * H: continue
    z, _ = kleur.zones(a); vt = np.nonzero(z == 5)[0].min() if (z == 5).any() else 0
    lb = lab == hoofd; lb[:vt - 4] = False                    # niet naar het hoofd: alleen schouder en lager
    lijf = np.array(np.nonzero(lb)).T; los = np.array([ys, xs]).T
    # dichtstbijzijnde paar (grof)
    best = None
    for p in los[::3]:
        q = lijf[np.argmin(((lijf - p) ** 2).sum(1))]; dd = ((q - p) ** 2).sum()
        if best is None or dd < best[0]: best = (dd, p, q)
    _, p, q = best
    q = q + (q - p) / max(np.hypot(*(q - p)), 1) * d * .6       # iets het lijf in
    huid = np.median(a[m & (a[..., 0].astype(int) - a[..., 2] > 20) & (a[..., :3].sum(-1) < 300)][:, :3], axis=0).astype(int)
    im = Image.fromarray(a); dr = ImageDraw.Draw(im)
    for w, c in ((d + 4, (20, 14, 12, 255)), (d, tuple(huid) + (255,))):
        dr.line([(p[1], p[0]), (q[1], q[0])], fill=c, width=w)
        for (yy, xx) in (p, q): dr.ellipse([xx - w / 2, yy - w / 2, xx + w / 2, yy + w / 2], fill=c)
    # het lijf en de onderarm weer boven de brug
    b = np.array(im); b[m] = a[m]; a = b; print('brug', p.tolist(), q.round().tolist())
Image.fromarray(a).save(sys.argv[2])
