#!/usr/bin/env python3
"""De haven in de kleur van Ishmul (Stad 27, notities/haven.md): bakt design/stad/haven/ishmul/ uit de okeren platen.

  python3 tools/haven_ishmul_bak.py

De namen zijn die van het origineel (hof/pilaar_a1 wordt pilaar_a1). index.html (HV_ISHMUL, vhIm) pakt deze platen in de
haven; The Dye Yard houdt de okeren. Erbij: het paleis in de nevel, de bomen op de overkant (in oever), de huizen rechts
opnieuw samengesteld uit de witte stad, de pijler op de naad van de muur, en twee bomen zonder lichte rand.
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
BOMEN = [('boom_a', 9.5, 1.5), ('boom_c', 14.2, 1.25), ('palm_a', 21.5, 1.25), ('boom_b', 23.6, 1.35), ('palm_b', 25.4, 1.5), ('boom_a', 30, 1.4)]


def oever(im):
    W, H = im.size; px = W / 33; o = Image.new('RGBA', (W, H))
    for n, x, h in BOMEN:
        t = open_('waterhof/' + n); hp = round(h * px); t = t.resize((round(t.width * hp / t.height), hp), Image.LANCZOS)
        a = np.asarray(t).astype(float); a[..., :3] = a[..., :3] * .55 + np.array([150, 176, 200]) * .45; o.alpha_composite(beeld(a), (round(x * px - t.width / 2), H - hp))
    o.alpha_composite(im); return o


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
    for n in ('wal', 'molen', 'aanbouw', 'pakhuis', 'goot'): uit(kleur(open_('haven/' + n), MUUR, hout=True), n if n != 'goot' else 'molengoot')
    for n in ('hof/hof_muur_rechts', 'hof/hof_deurblok', 'hof/pilaar_a1', 'hof/trapwand_links', 'brug/brug_straat', 'brug/brug_band_a', 'brug/brug_band_b', 'brug/goot'):
        uit(kleur(open_('verfhof/' + n), MUUR), n.split('/')[1])
    for n in ('aarde_links', 'aarde_rechts'): uit(kleur(open_('verfhof/hof/' + n), VER), n)
    uit(kleur(open_('haven/huizen_l'), VER, groen=True), 'huizen_l'); uit(huizen_rechts(), 'huizen_r')
    uit(oever(kleur(open_('haven/oever'), VER, groen=True)), 'oever'); uit(kleur(open_('haven/ver'), mat(.05, .6, 1.0), groen=True), 'ver')
    uit(paleis(), 'paleis'); uit(pijler(), 'pijler')
    for n in ('perk_a', 'perk_c'): uit(zonder_rand(open_('waterhof/' + n)), n)
