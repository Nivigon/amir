#!/usr/bin/env python3
"""De haven in de kleur van Ishmul (Stad 27, notities/haven.md): bakt design/stad/haven/ishmul/ uit de okeren platen.

  python3 tools/haven_ishmul_bak.py

De namen zijn die van het origineel (hof/pilaar_a1 wordt pilaar_a1). index.html (HV_ISHMUL, vhIm) pakt deze platen in de
haven; The Dye Yard houdt de okeren. Erbij: het paleis in de nevel, de bomen op de overkant (in oever), de huizen rechts
opnieuw samengesteld uit de witte stad, de brug over het kanaal in de overkant (vaarweg), de pijler op de naad van de muur, en twee bomen zonder lichte rand.
"""
import os
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tint_bak as T
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = 'design/stad/'
UIT = S + 'haven/ishmul/'


def mat(sepia, verzadig, helder): return T.matrix({'sepia': sepia, 'verzadig': verzadig, 'helder': helder})
def glad(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def open_(pad): return Image.open(S + pad + '.webp').convert('RGBA')
def beeld(a): return Image.fromarray(np.clip(np.rint(a), 0, 255).astype('uint8'))


def kleur(im, M, hout=False, groen=False):
    """hout: donker hout blijft bruin. groen: palmen en struiken houden hun kleur."""
    p = np.asarray(im).astype(float); r, g, b = p[..., 0], p[..., 1], p[..., 2]
    L = .3 * r + .59 * g + .11 * b; k = np.ones(L.shape)
    if hout: k = np.where(L < 75, .15, glad(L, 75, 125) * .85 + .15)
    if groen: k = np.minimum(k, 1 - glad(g - r, -14, 2) * glad(g - b, 6, 24))
    u = p.copy(); u[..., :3] = p[..., :3] * (1 - k[..., None]) + (p[..., :3] @ M.T) * k[..., None]; u[p[..., 3] == 0] = 0
    return beeld(u)


def uit(im, naam): im.save(UIT + naam + '.webp', quality=93, method=6); print(naam, im.size)


def huizen_rechts():
    """twee huizen en een palm uit de witte stad, in plaats van het huis met de was"""
    oud = open_('haven/huizen_r'); W, H = oud.size; g = np.asarray(oud).copy(); g[:H - 80] = 0; g[:, 320:] = 0
    o = Image.new('RGBA', (W, H)); o.alpha_composite(Image.fromarray(g))
    def leg(pad, x, h, licht):
        im = open_(pad); im = im.crop(im.getbbox()); im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        a = np.asarray(im).astype(float); a[..., :3] = a[..., :3] * (1 - licht) + np.array([205, 212, 214]) * licht
        im = beeld(a).crop((0, 0, min(im.width, W - x), h)); o.alpha_composite(im, (x, H - h)); return x + im.width
    x = leg('tint_wit/gevel_relief', 300, 500, .2); leg('tint_wit/gevel', x - 14, 330, .2); leg('waterhof/palm_b', 120, 400, .34)
    q = np.asarray(o).astype(float); q[..., :3] *= [.95, .92, .88]; return beeld(q)


# de bomen op de overkant: plaat, midden en hoogte in Amir. Ze staan achter de huizen en half in de nevel
BOMEN = [('boom_a', 12.4, 1.4), ('boom_c', 18.4, 1.25), ('palm_a', 21.5, 1.25), ('boom_b', 23.6, 1.35), ('palm_b', 25.4, 1.5), ('boom_a', 30, 1.4)]


def oever(im):
    W, H = im.size; px = W / 33; o = Image.new('RGBA', (W, H))
    for n, x, h in BOMEN:
        t = open_('waterhof/' + n); hp = round(h * px); t = t.resize((round(t.width * hp / t.height), hp), Image.LANCZOS)
        a = np.asarray(t).astype(float); a[..., :3] = a[..., :3] * .55 + np.array([150, 176, 200]) * .45; o.alpha_composite(beeld(a), (round(x * px - t.width / 2), H - hp))
    o.alpha_composite(im); return o


VAARWEG = (14.0, 17.0)    # hier breekt de overkant open (Amir): het water loopt onder een brug door het kanaal op


def vaarweg(im):
    """de brug van de Water Court in de overkant, met het kanaal en de huizen erlangs in de boog"""
    from PIL import ImageFilter
    from scipy import ndimage as N
    px = 216; L, R = VAARWEG; a = np.asarray(im).copy(); a[:, int(L * px):int(R * px)] = 0; o = oever(Image.fromarray(a))
    b = open_('waterhof/brug_boog'); b = b.crop(b.getbbox()); w = int((R - L + .75) * px); h = round(b.height * w / b.width * 1.12); b = b.resize((w, h), Image.LANCZOS)
    n = np.asarray(b).astype(float); n[..., :3] = n[..., :3] * .66 + np.array([172, 182, 192]) * .34; vol = n[..., 3] > 128; gat = np.zeros(vol.shape, bool)
    for x in range(int(w * .2) + 1, int(w * .8)):                     # het gat: onder de steen van de boog
        y = np.flatnonzero(vol[:, x]); d = np.flatnonzero(~vol[y[0]:, x]) if len(y) else []
        if len(d): gat[y[0] + d[0]:, x] = True
    n[:, :int(w * .083), 3] = 0; n[:, int(w * .918):, 3] = 0           # zonder de losse brokken: de brug sluit recht aan op de huizen
    hor = int(h * .76); z = Image.new('RGBA', (w, h)); t = np.arange(hor)[:, None] / hor
    lucht = np.concatenate([116 + 40 * t, 160 + 22 * t, 208 - 4 * t, 255 + 0 * t], 1); z.paste(beeld(np.repeat(lucht[:, None], w, 1)), (0, 0))
    wt = open_('haven/water'); z.paste(wt.crop((600, 0, 600 + w, int(wt.height * .16))).resize((w, h - hor), Image.LANCZOS), (0, hor))
    v = kleur(open_('haven/ver'), mat(.05, .6, 1.0), groen=True); f = .34; br = w // 2 - 44
    for x0, l in ((3000, 0), (4300, w // 2 + 44)):                    # huizen aan beide kanten, het midden open
        q = np.asarray(v.crop((x0, 150, x0 + int(br / f), 562)).resize((br, int(412 * f)), Image.LANCZOS)).astype(float)
        q[..., :3] = q[..., :3] * .7 + np.array([150, 178, 204]) * .3; z.alpha_composite(beeld(q), (l, hor + 2 - q.shape[0]))
    q = np.asarray(z.filter(ImageFilter.GaussianBlur(1))).copy(); q[..., 3] = np.where(N.binary_dilation(gat, iterations=2), 255, 0)
    for deel in (Image.fromarray(q), beeld(n)):
        d = Image.new('RGBA', o.size); d.paste(deel, (int((L - .375) * px), o.height - h + 10)); o.alpha_composite(d)
    return o


def opritten(o):
    """de brug lager, met aan beide kanten een oprit tot op de oever (Tom, 1-1-2027: hij "spookt", hij was recht afgesneden)"""
    from scipy import ndimage as N
    W, H = o.size; A, B, lang = 3012, 3686, 560; a = np.asarray(o).copy(); a[:, A - 4:B + 2] = 0; n = Image.fromarray(a)
    p = o.crop((A, 0, B, H)); p = p.resize((round(p.width * .8), round(H * .8)), Image.LANCZOS); x0, y0 = (A + B) // 2 - p.width // 2, H - p.height
    q = np.asarray(p).copy(); top = [np.argmax(q[:, x, 3] > 200) for x in range(p.width)]
    def oprit(links):                                                 # de muur van de brug zelf, kolom voor kolom, steeds lager
        u = np.zeros((H, lang, 4), 'uint8'); rand = 14 if links else p.width - 15
        y1 = y0 + np.median(top[rand:rand + 6] if links else top[rand - 6:rand]); s = H - 12 - y1; h1 = .23 * lang / s
        for i in range(lang):
            t = i / lang; yy = int(round(y1 + s * (h1 * t + (1 - h1) * t * t * (3 - 2 * t)))); j = int(i * .9 % 200); j = j if j < 100 else 199 - j
            x = rand + j if links else rand - j; kol = q[top[x]:, x]; h = min(len(kol), H - yy); u[yy:yy + h, i] = kol[:h]
        im = Image.fromarray(u); return im.transpose(Image.FLIP_LEFT_RIGHT) if links else im
    n.alpha_composite(oprit(True), (x0 + 14 - lang, 0)); n.alpha_composite(oprit(False), (x0 + p.width - 15, 0))
    v = q[..., 3] > 128; gat = N.binary_dilation(v, iterations=14) & ~v; gat[:-45] = False; gat[:, 140:-140] = False; q[gat] = [150, 136, 122, 255]
    q[:, :13] = 0; q[:, p.width - 14:] = 0; n.alpha_composite(Image.fromarray(q), (x0, y0))
    z = np.asarray(o.crop((1700, 0, 1700 + lang + 150, H))).copy(); z[:H - 16] = 0
    def strook(links):                                                # het zand langs de voet, naar het water toe lager
        b = z.shape[1]; u = np.zeros_like(z)
        for x in range(b):
            d, e = (b - 1 - x, x) if links else (x, b - 1 - x); zak = int(round(15 * (1 - glad(d, 0, 150) * min(1, e / 80)))); u[zak:, x] = z[:H - zak, x]
        return Image.fromarray(u)
    n.alpha_composite(strook(True), (x0 - lang - 60, 0)); n.alpha_composite(strook(False), (x0 + p.width - 90, 0)); return n


# het hout van de Water Court (Tom, 1-1-2027: "trek de stijl recht", "denk ook aan het andere hout"): twee soorten, als verhouding
# van r, g en b tot de lichtheid. GRIJS: wat buiten hangt en waar je op loopt (galerij, kraan, steiger). BRUIN: deuren, rad, bakken, kisten, boot
GRIJS, BRUIN = (1.05, .99, .93), (1.24, .925, .715)
HOUT = {'deur': (BRUIN, .85, 1.1), 'kist': (BRUIN, .6, 1), 'kist_rood': (BRUIN, .6, 1), 'rad': (BRUIN, .6, 1.02), 'waterbak': (BRUIN, .6, 1.06),
        'tandrad': (BRUIN, .6, 1), 'boot': (BRUIN, .5, 1.02), 'boot_voor': (BRUIN, .5, 1.02), 'nettenrek': (BRUIN, .35, 1), 'vuurpaal': (BRUIN, .6, 1), 'loopkat': (BRUIN, .5, 1),
        'laadplatform': (GRIJS, .7, 1.05), 'kraan2_balk': (GRIJS, .8, 1.1), 'kraan2_mast': (GRIJS, .8, 1.06), 'kraan_mast': (GRIJS, .8, 1.06), 'kraan_giek': (GRIJS, .8, 1.06),
        'meerpaal': (GRIJS, .6, 1.05), 'steiger': (GRIJS, .68, .93), 'steiger_onder': (GRIJS, .6, 1.12)}


def hout(im, doel, sterk, helder, vak=None):
    """alleen hout: blauw (verf, ijzer), rode verf en mos houden hun kleur, en op het laadplatform (.7) ook de gele. vak: alleen binnen deze rechthoeken"""
    p = np.asarray(im).astype(float); c = p[..., :3]; r, g, b = c[..., 0], c[..., 1], c[..., 2]; L = .3 * r + .59 * g + .11 * b
    rood = glad(r - g, 26, 38) * (1 - glad(g - b, 10, 20)); mos = glad(g - r, -3, 3); geel = glad((r - b) / L.clip(1), .62, .8) * (sterk == .7)
    k = glad(r - b, 2, 14) * (1 - np.maximum(np.maximum(rood, mos), geel)) * sterk
    if vak is not None:
        m = np.zeros(L.shape)
        for x0, y0, x1, y1 in vak: m[y0:y1, x0:x1] = 1
        k = k * m; licht = 1 + (helder - 1) * m
    else: licht = helder
    n = c * (1 - k[..., None]) + L[..., None] * np.array(doel) * k[..., None]
    p[..., :3] = n * np.broadcast_to(np.asarray(licht, float), L.shape)[..., None]; return beeld(p)


# de deuren en luiken van het pakhuis en de molen (pixels van de plaat), zonder het kozijn
DEUREN = {'pakhuis': [(400, 696, 740, 1047), (334, 194, 444, 510), (692, 194, 806, 510)], 'molen': [(112, 1004, 308, 1514)]}


def waterrand(o):
    """de overkant spiegelt in het water en het water likt aan de oever (Tom, 1-1-2027: de bovenrand van het water was een rechte snede).
    De plaat schuift in het spel met de oever mee (hvRand); 0,10 Amir boven de waterlijn, 0,50 eronder"""
    from scipy import ndimage as N
    W = o.width; px = 216; b, h = int(.10 * px), int(.50 * px); q = np.asarray(o).astype(float)[::-1]; r = np.random.default_rng(7)
    def ruis(n, glad_): v = N.gaussian_filter1d(r.standard_normal(n), glad_, mode='wrap'); return v / np.abs(v).max()
    u = np.zeros((b + h, W, 4)); golf = ruis(h, 2.2)
    for y in range(h):                                                # de spiegeling: platgedrukt, per rij opzij geschoven, naar onderen weg
        rij = q[min(len(q) - 1, int(4 + y * 2.3))]; rij = np.roll(rij, int(golf[y] * (1 + y * .11)), 0); t = y / h
        u[b + y, :, :3] = rij[:, :3] * .62 + np.array([62, 104, 112]) * .38; u[b + y, :, 3] = rij[:, 3] * .78 * (1 - t) ** 1.2
    u[b:, :, 3] = N.gaussian_filter(u[b:, :, 3], (1.2, 2.5)); u[b:, :, :3] = np.where(u[b:, :, 3:] > 0, u[b:, :, :3], [62, 104, 112])
    def over(y0, dik, kleur_, al):                                    # een streep met een zachte rand, per kolom op zijn eigen hoogte
        Y = np.arange(b + h)[:, None]; a = np.clip(1 - np.abs(Y - y0[None]) / dik[None].clip(.01), 0, 1) ** .7 * al[None]; c = u[..., 3] / 255; n = a + c * (1 - a)
        u[..., :3] = (np.array(kleur_) * a[..., None] + u[..., :3] * (c * (1 - a))[..., None]) / n.clip(1e-4)[..., None]; u[..., 3] = n * 255
    lijn = b - 3 + 5 * ruis(W, 70) + 2.5 * ruis(W, 18)
    over(lijn - 4, 6 + 2 * ruis(W, 30), (104, 88, 72), np.full(W, .62))          # natte oever
    over(lijn + 3, 5 + 2 * ruis(W, 25), (44, 78, 84), np.full(W, .6))            # de schaduw op het water
    over(lijn + 1, 2 + 1.2 * ruis(W, 20), (214, 226, 220), glad(ruis(W, 40), -.25, .35) * .7)   # schuim, met gaten erin
    return beeld(u)


def galerij():
    """de galerij van het pakhuis: geen hekje voor het open hijsluik (Tom, 1-1-2027), de balken eindigen op een paal"""
    im = hout(open_('galerij'), GRIJS, 1, 1.24); p = np.asarray(im).copy(); l, r = 589, 1348
    p[:100, l:r] = 0
    for x0, x1 in ((705, 735), (853, 883), (1055, 1085), (1204, 1234)):           # de voeten van de palen: dek van ernaast
        p[98:110, x0:x1] = p[98:110, x0 - (x1 - x0) - 2:x0 - 2]
    return Image.fromarray(p)


def poort():
    """de diepe stadspoort naast het pakhuis: lichter en warmer leem (Tom, 1-1-2027), donker hout blijft"""
    p = np.asarray(open_('poort_diep/voor')).astype(float); c = p[..., :3]; L = c @ [.3, .59, .11]
    n = 255 * (c / 255) ** .72 * np.array([1.042, 1.024, .965]); k = glad(L, 62, 128)[..., None]
    p[..., :3] = c * (1 - k) + n * k; return beeld(p)


def paleis():
    """dekkend, met de kleur van de lucht erin: door een doorzichtig paleis scheen de zon heen"""
    im = open_('tint_wit/paleis'); im = im.resize((round(im.width * 768 / im.height), 768), Image.LANCZOS); a = np.asarray(im).astype(float)
    y = np.linspace(0, 1, im.height)[:, None, None]; lucht = np.array([72, 126, 194]) * (1 - y) + np.array([112, 160, 212]) * y
    a[..., :3] = a[..., :3] * .38 + lucht * .62; return beeld(a)


def pijler():
    """de pilaar van The Dye Yard met langer pleister en zijn voet in het donker"""
    a = kleur(open_('verfhof/hof/pilaar_a3'), MUUR); w, h = a.size; o = Image.new('RGBA', (w, h + 210))
    o.paste(a.crop((0, 0, w, 66)), (0, 0)); o.paste(a.crop((0, 66, w, 286)).resize((w, 430), Image.LANCZOS), (0, 66)); o.paste(a.crop((0, 286, w, h)), (0, 496))
    n = np.asarray(o).astype(float); k = (1 - glad(np.arange(h + 210) / (h + 210), .60, .97) * .97)[:, None, None]
    n[..., :3] = n[..., :3] * .86 * k + np.array([14, 9, 8]) * (1 - k); return beeld(n)


def zonder_rand(im):
    """de lichte rand krijgt de kleur van de dichtstbijzijnde pixel verder naar binnen"""
    from scipy import ndimage as N
    p = np.asarray(im).astype(float); kern = N.binary_erosion(p[..., 3] > 200, iterations=4); L = p[..., :3].mean(-1)
    j = N.distance_transform_edt(~kern, return_distances=False, return_indices=True); b = p[j[0], j[1], :3]
    m = ~kern & (p[..., 3] > 0) & (L > b.mean(-1) + 12); p[m, :3] = b[m]; return beeld(p)


MUUR, VER = mat(.12, .46, 1.27), mat(.1, .5, 1.02)
if __name__ == '__main__':
    os.makedirs(UIT, exist_ok=True)
    for n in ('wal', 'molen', 'aanbouw', 'pakhuis', 'goot'):
        o = kleur(open_('haven/' + n), MUUR, hout=True); uit(hout(o, BRUIN, .95, 1.12, DEUREN[n]) if n in DEUREN else o, n if n != 'goot' else 'molengoot')
    for n, h in HOUT.items():
        uit(hout(open_('haven/' + n), *h), n)
    for n in ('hof/hof_muur_rechts', 'hof/hof_deurblok', 'hof/pilaar_a1', 'hof/trapwand_links', 'brug/brug_straat', 'brug/brug_band_a', 'brug/brug_band_b', 'brug/goot'):
        uit(kleur(open_('verfhof/' + n), MUUR), n.split('/')[1])
    for n in ('aarde_links', 'aarde_rechts'): uit(kleur(open_('verfhof/hof/' + n), VER), n)
    uit(kleur(open_('haven/huizen_l'), VER, groen=True), 'huizen_l'); uit(huizen_rechts(), 'huizen_r')
    o = opritten(vaarweg(kleur(open_('haven/oever'), VER, groen=True))); uit(o, 'oever'); uit(waterrand(o), 'oever_water')
    uit(galerij(), 'galerij'); uit(poort(), 'poort_voor'); uit(kleur(open_('haven/ver'), mat(.05, .6, 1.0), groen=True), 'ver')
    uit(paleis(), 'paleis'); uit(pijler(), 'pijler')
    for n in ('perk_a', 'perk_c'): uit(zonder_rand(open_('waterhof/' + n)), n)
