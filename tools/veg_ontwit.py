#!/usr/bin/env python3
"""Haalt de witte franje weg uit de savanne vegetatie (windsheets en stille platen).

De planten zijn van een witte achtergrond geknipt. Aan de rand (half doorzichtig, en ook in dunne takjes
die nergens helemaal dicht zijn) blijft wit in de kleur hangen: op de kleigrond een lichte franje. Dit
script geeft elke randpixel de kleur van de donkerste dichte buur binnen STRAAL px, maar alleen als die
donkerder is (nooit lichter). Witte spikkels (licht en grijs, ook midden in een plant) krijgen ook de
donkerste buurkleur. Bijna doorzichtige stofjes gaan weg. De alfa blijft verder zoals hij is.

Werkt per pixel, dus ook op sheets met veel frames (de buren reiken niet over de framegrens heen,
want daar is alles doorzichtig).

    python3 tools/veg_ontwit.py                    alle struiken, gras en bomen in design/savanne/vegetatie
    python3 tools/veg_ontwit.py pad.png ...        alleen deze
    python3 tools/veg_ontwit.py --meet ...         alleen tellen, niets schrijven
"""
import sys, glob
import numpy as np
from PIL import Image

STRAAL = 3      # zo ver kijkt een randpixel naar binnen
DICHT = 200     # buren met minstens deze alfa tellen als kleurbron
KERN = 250      # dicht en zo ver van de rand: binnen, blijft zoals hij is
STOF = 20       # minder alfa dan dit: stofje, weg

VEG = 'design/savanne/vegetatie/'
STANDAARD = sorted(glob.glob(VEG + 'struik12_*.png') + glob.glob(VEG + 'gras12w_*.png') +
                   glob.glob(VEG + 'dood_*.png') + glob.glob(VEG + 'acacia*.png') + glob.glob(VEG + 'baobab_*.png'))


def schuif(a, dy, dx):
    b = np.zeros_like(a)
    h, w = a.shape[:2]
    b[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = a[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return b


def lichte_rand(rgb, al, spikkels=True):
    """Welke pixels zijn rand of spikkel en lichter dan hun donkerste dichte buur, en wat wordt hun kleur."""
    lum = rgb.sum(-1)
    kern = al >= KERN
    k = kern.copy()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        k &= schuif(kern, dy, dx)
    kern = k
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        k &= schuif(kern, dy, dx)
    kern = k                                    # twee keer ingekrompen
    grijs = rgb.max(-1) - rgb.min(-1)
    spikkel = (al > 0) & (lum > 3 * 165) & (grijs < 75) & spikkels   # lichte bast is geen spikkel
    rand = (al > 0) & (~kern | spikkel)
    # donkerste dichte buur binnen STRAAL
    bron = al >= DICHT
    best = np.full(lum.shape, 10 ** 6, np.int64)
    kleur = rgb.copy()
    for dy in range(-STRAAL, STRAAL + 1):
        for dx in range(-STRAAL, STRAAL + 1):
            if dy * dy + dx * dx > STRAAL * STRAAL:
                continue
            l = np.where(schuif(bron, dy, dx) & ~schuif(spikkel, dy, dx), schuif(lum, dy, dx), 10 ** 6)
            beter = l < best
            best = np.where(beter, l, best)
            kleur = np.where(beter[..., None], schuif(rgb, dy, dx), kleur)
    fout = rand & (best < lum - 6)
    return fout, kleur


def dicht_maken(rgb, al, r=6):
    """De dode bomen: hun bast is zo licht dat het knippen van de witte achtergrond er gaten in sloeg (half
    of helemaal doorzichtige strepen, op de kleigrond rood). Binnen de gesloten vorm van de boom wordt alles
    weer dicht. De kleur komt terug zoals Grok hem schilderde: de pixel op wit gelegd (rgb * a + wit * (1 - a));
    waar niets meer over was (alfa 0) vullen de buren het op. Sluiten met een schijf van straal r vult alleen
    gaten smaller dan zo'n 2r px; de lucht tussen de takken blijft open."""
    import cv2
    from scipy import ndimage as nd
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    schijf = x * x + y * y <= r * r
    zicht = al > 40
    vorm = nd.binary_fill_holes(nd.binary_closing(zicht, structure=schijf))
    vorm &= nd.binary_erosion(vorm, iterations=2)          # de buitenrand blijft zacht
    gat = vorm & (al < KERN)
    # de gaten vullen met de bast eromheen (geen wit: dat zou als lichte vlekken in de stam staan)
    nieuw = cv2.inpaint(rgb.clip(0, 255).astype(np.uint8), gat.astype(np.uint8), 4, cv2.INPAINT_TELEA).astype(np.int64)
    return nieuw, np.where(vorm, 255, al)


def ontwit(pad, meet=False):
    im = np.array(Image.open(pad).convert('RGBA')).astype(np.int64)
    rgb, al = im[..., :3], im[..., 3]
    al = np.where(al < STOF, 0, al)
    dood = pad.split('/')[-1].startswith('dood_')
    if dood:
        rgb, al = dicht_maken(rgb, al)
    fout, kleur = lichte_rand(rgb, al, spikkels=not dood)
    print(f'{pad}: {int(fout.sum())} lichte randpixels')
    if meet:
        return
    rgb = np.where(fout[..., None], kleur, rgb)
    Image.fromarray(np.dstack([rgb, al]).clip(0, 255).astype(np.uint8), 'RGBA').save(pad, optimize=True)


if __name__ == '__main__':
    arg = [a for a in sys.argv[1:] if not a.startswith('--')]
    for p in (arg or STANDAARD):
        ontwit(p, meet='--meet' in sys.argv)
