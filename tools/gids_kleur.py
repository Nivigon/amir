"""Kleuren van de gids van The First Hunt (28-11-2026): Tom koos 'Indigo Sage' uit vijf voorstellen.
Teal jas -> indigo, roestrode sjaal en sjerp -> saffraan, broek -> donker indigo; zandrand, huid, koper en
speer blijven.
gids_bouw.py en gids_draai.py roepen kleur() per frame aan, voor de Mkuki-speer erop komt. Sinds 31-12-2026 is indigo met geel alleen een
tussenstap: tools/gids_zonenbot.py maakt er als laatste zijn echte kleuren van. De broek krijgt daarvoor een eigen tint (broek_los).

Hoe: per pixel in HSV. Jas en broek = tint 110-265 graden (niet de groene speer), verzadiging > 0,2. Roestrood = tint < 14 of > 345 met verzadiging > 0,72, of tint < 17 met verzadiging > 0,8
(lichte rafels); huidschaduw (tot 0,65) en koper (0,67) blijven eronder.
De rode streep op het gezicht en de kraaltjes hebben dezelfde kleur als de sjaal; die blijven rood doordat kleine losse
vlekjes (kleiner dan KLEIN_VLEK pixels, geschaald met het vel) niet meedoen, behalve snippers die tegen de sjaal
aan liggen (franjes). Helderheid volgt het origineel, zodat
schaduw en licht blijven staan."""
import colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from matplotlib.colors import rgb_to_hsv, hsv_to_rgb

KLEUREN = {   # (doel, referentie in het origineel: tint, verzadiging, helderheid)
    'jas':   ('#1f2a5c', (198, 0.74, 0.30)),
    'sjaal': ('#d99a1e', (9, 0.80, 0.58)),
}
KLEIN_VLEK = 120   # pixels op het grote vel; gezichtsstreep en kralen zijn kleiner


def _hsv(hexkl):
    r, g, b = (int(hexkl[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    return h * 360, s, v


TINT_JAS, TINT_BROEK = 215, 248      # zo herkent gids_zonenbot.py ze straks in het vel


def broek_los(a, jas, schaal, drempel):
    """De broek is in de clips paarser dan de teal jas. Per punt: hoeveel blauw boven groen, uitgesmeerd over de buren; wat boven
    `drempel` ligt is broek, en losse eilandjes gaan mee met wat eromheen ligt."""
    c = a[..., :3]; g = lambda x: ndi.gaussian_filter(x, 1.6 * schaal)
    t = g((c[..., 2] - c[..., 1]) * jas) / np.maximum(g((c[..., 2] - np.minimum(c[..., 0], c[..., 1])) * jas), 2e-3)
    b = jas & (t > drempel)
    for deel, naar in ((b, False), (jas & ~b, True)):
        lab, n = ndi.label(ndi.binary_opening(deel)); maat = np.bincount(lab.ravel())
        for i in np.where(maat < 260 * schaal * schaal)[0]:
            if not i: continue
            m = lab == i; ring = ndi.binary_dilation(m, iterations=4) & ~m; rond = ring & jas
            # alleen een eiland dat voor meer dan de helft in de andere stof ligt; een knie die de jas maar even raakt blijft broek
            if rond.sum() > .55 * ring.sum() and (b[rond].mean() > .5) == naar: b[m] = naar
    k = 3 if schaal > 1.2 else 1
    b2 = ndi.uniform_filter((b & jas).astype(float), 2 * k + 1); j2 = ndi.uniform_filter(jas.astype(float), 2 * k + 1)
    return jas & (b2 > .5 * j2)


def kleur(im, schaal=1.0, drempel=0.6):
    """im: PIL-beeld (RGBA); schaal: 1 voor het grote vel, 0,5 voor klein/; drempel: zie broek_los. Geeft een nieuw RGBA-beeld."""
    a = np.asarray(im.convert('RGBA')).astype(np.float64) / 255
    hsv = rgb_to_hsv(a[..., :3]); H = hsv[..., 0] * 360; S = hsv[..., 1]; V = hsv[..., 2]
    zicht = a[..., 3] > 0
    # jas en broek samen: in een paar clips (groot, ren) is de broek net zo teal als de jas, dus kleur kan ze niet scheiden.
    # Ze schuiven als één familie naar indigo; de tint-afstand wordt kleiner (x0,3), de broek blijft donkerder.
    groenSpeer = (a[..., 1] - np.maximum(a[..., 0], a[..., 2])) > 30 / 255   # de groene speer uit de bron (als die er nog in zit)
    jas = zicht & (H > 110) & (H < 265) & (S > 0.2) & (V > 0.06) & ~groenSpeer   # vanaf 110: in de sprong is de jas soms groenig
    # de blauwe glans in zijn haar is geen stof: een vlek zonder echte kleur valt af
    lab, n = ndi.label(jas, structure=np.ones((3, 3)))
    if n:
        kracht = np.asarray(ndi.mean(S * V, lab, range(1, n + 1)))
        jas = jas & np.concatenate([[False], kracht > 0.05])[lab]
    broek = broek_los(a, jas, schaal, drempel)
    kern = zicht & (((H < 14) | (H > 345)) & (S > 0.72) | (H < 17) & (S > 0.8)) & (V > 0.15)   # huidschaduw tot ca. 0,65, koper 0,67
    lab, n = ndi.label(kern, structure=np.ones((3, 3)))
    roest = np.zeros_like(kern)
    if n:
        idx = range(1, n + 1)
        maat = np.asarray(ndi.sum(kern, lab, idx))
        groot = np.zeros(n + 1, bool); groot[1:] = maat >= KLEIN_VLEK * schaal * schaal
        sjaal = groot[lab]
        # losse snippers van de sjaal (franjes, rafels, door een lijntje afgesneden) liggen er vlak tegenaan en gaan mee;
        # de gezichtsstreep (ca. 60 px) en verdwaalde pixels op huid en koper liggen verder weg of zijn groter
        afst = ndi.distance_transform_edt(~sjaal)
        dichtst = np.asarray(ndi.minimum(afst, lab, idx))
        licht = np.asarray(ndi.mean(V, lab, idx))                   # schaduw op de huid is donkerder dan de stof
        mee = groot.copy(); mee[1:] |= (maat < 40 * schaal * schaal) & (dichtst <= 6 * schaal + 0.5) & (licht > 0.35)
        roest = mee[lab]
        # in sommige clips (sprong) is de sjaal in de schaduw oranjebruin (tint tot 24); die pixels gaan mee als ze aan de
        # sjaal vastzitten, maar hooguit zo'n 8 pixels (op het vel) ver: anders kruipt het via de huid naar de gezichtsstreep
        extra = zicht & ~kern & ((H < 25) | (H > 345)) & (S > 0.68) & (V > 0.12)
        groei = ndi.binary_dilation(roest, structure=np.ones((3, 3)), iterations=max(1, round(8 * schaal)), mask=extra | roest)
        roest = roest | (groei & extra)
    uit = hsv.copy()
    for m, (doel, (rh, rs, rv)) in [(jas, KLEUREN['jas']), (roest, KLEUREN['sjaal'])]:
        th, ts, tv = _hsv(doel)
        rel = np.clip(V[m] / rv, 0, 3)
        dh = (H[m] - rh + 180) % 360 - 180
        uit[..., 0][m] = ((th + dh * 0.3) % 360) / 360 if m is not jas else np.where(broek[m], TINT_BROEK, TINT_JAS) / 360
        uit[..., 1][m] = np.clip(S[m] * ts / rs, 0, 1)
        uit[..., 2][m] = np.clip(np.where(rel <= 1, tv * rel, tv + (1 - tv) * (1 - np.exp(-(rel - 1) * 1.2))), 0, 1)
    rgb = hsv_to_rgb(uit)
    return Image.fromarray((np.dstack([rgb, a[..., 3:]]) * 255 + 0.5).astype(np.uint8))
