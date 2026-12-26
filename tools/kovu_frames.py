#!/usr/bin/env python3
"""Kovu (kort2) in de voorste vuist van alle stokframes van Amir, en de gemengde paren met een winkelstok.

Kovu is een korte knots: de grip ligt dicht bij de kop. stok_variant.py rekt een plaat naar de maten van de gewone stok
(grip, kop en een schacht van 12 px), en dat past niet bij zo'n stok. Dit script legt de plaat daarom gelijkmatig
geschaald in de vuist (SCHAAL, zonder uitrekken): de schacht komt zo dik uit als hij op de plaat staat
(tools/kovu_plaat.py zet hem dik genoeg voor 15 px, zo dik als de witte stok). Wat het van stok_variant.py gebruikt:
de plek van de gewone stok per frame (stokhoeken.json), het wisselen (wissel), het volgen van de voorste vuist
(voor_hand) en het plaatsen (plaats).

Bron:  design/kovu/bron/kovu_kort2_plaat.png  Kovu op magenta, verticaal gespiegeld, grip links (tools/kovu_plaat.py)
Uit:   karakters/amir/stokken_kovu1/            Kovu in de voorste vuist, de gewone stok (Hardwood) in de andere
       karakters/amir/stokken_kovu_<skin>/      Kovu in de voorste vuist, de winkelstok in de andere (klauw, goud, ardhi,
                                                zoals tools/stok_kovu_mix.py; de slip van de winkelstok gaat mee)
       en dezelfde mappen in klein/karakters/amir/ (een gewone kopie: de frames zijn lager dan de drempel van gen-klein.py)
De slip.png van stokken_kovu1 blijft staan zoals hij is.

Na het plaatsen, per frame:
  - de vingers terug: wat van de hand in de vuist wegviel omdat het op de oude stok leek
  - resten van de oude stok (en van de winkelstok in de Kovu-vuist) die Kovu niet bedekt, weg; ook de lichte ringen
    van de gewone stok op de schacht van Kovu
  - losse puntjes (minder dan 25 px) weg
  - past Kovu niet op het canvas of hangt zijn kop onder de grond (staan), dan wordt hij in die hele set zoveel kleiner
    tot hij past (PAS: per set een factor, zodat hij niet per frame van maat verspringt)

Gebruik:  python3 tools/kovu_frames.py                 alles (kovu1 en de drie paren), en naar klein/
          python3 tools/kovu_frames.py --sets staan     alleen die sets opnieuw
          python3 tools/kovu_frames.py --alleen kovu1   alleen deze uitvoer (kovu1, klauw, goud, ardhi)
          python3 tools/kovu_frames.py --blad map       daarna per uitvoer en set een contactblad in map
Daarna:   python3 tools/gen-offline-manifest.py
"""
import argparse, json, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stok_variant as sv
from stok_kovu_mix import SKINS

PLAAT = os.path.join(sv.ROOT, 'design', 'kovu', 'bron', 'kovu_kort2_plaat.png')
SCHAAL = 0.2876            # plaatpx naar framepx (bij maat 1): de schacht 15 px met omlijning, reikwijdte zo'n 164 px
GRIP = (180, 207)          # het midden van het bindsel op de (ongespiegelde) plaat: x, en y de as van de schacht
VUIST = 11                 # straal waarin de hand terugkomt (framepx)
GROND = {'staan': 381, 'springen': 381, 'flinch': 381}   # in deze sets mag de kop niet onder zijn voeten hangen (staan: voeten op 379,
                                          # springen: de staande en gehurkte poses, voeten tot 383)
RAND = 0                   # vrije px tot de rand van het canvas
GEWOON = os.path.join(sv.AMIR, 'stokken')


def maskd(m, n):
    return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(n))) > 0


class Kovu:
    def __init__(self):
        a = np.array(Image.open(PLAAT).convert('RGB')).astype(float)
        self.plaat = Image.fromarray(sv.sleutel(a).clip(0, 255).astype(np.uint8)).transpose(Image.FLIP_LEFT_RIGHT)
        self.gx = self.plaat.width - 1 - GRIP[0]
        self.cache = {}

    def stok(self, k):
        """Kovu op maat k (de maat van de gewone stok in dat frame), met de knoop zoals oude_stok hem heeft, en een
        rondje op de grip (de vuist)."""
        k = round(k, 4)
        if k in self.cache: return self.cache[k]
        s = SCHAAL * k
        im = self.plaat.resize((round(self.plaat.width * s), round(self.plaat.height * s)), Image.LANCZOS)
        p = 40
        can = Image.new('RGBA', (im.width + 2 * p, im.height + 2 * p)); can.alpha_composite(im, (p, p))
        al = can.getchannel('A').point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(3))
        rnd = Image.new('RGBA', can.size, (34, 22, 18, 0)); rnd.putalpha(al); rnd.alpha_composite(can); can = rnd
        gx, gy = p + self.gx * s, p + GRIP[1] * s
        # de knoop van de gewone stok ligt 16,15 px achter het midden van zijn grip en 8,7 px onder de as (bij maat 1)
        kn = (gx + 16.15 * k - can.width / 2, gy + 8.72 * k - can.height / 2)
        vu = Image.new('RGBA', can.size)
        ImageDraw.Draw(vu).ellipse((gx - VUIST * k, gy - VUIST * k, gx + VUIST * k, gy + VUIST * k), fill=(255,) * 4)
        self.cache[k] = (can, kn, vu)
        return self.cache[k]


_skin = {}
def skin_stok(naam, k, kont):
    """De winkelstok van een skin zoals stok_kovu_mix.py hem plaatst (om hem uit de Kovu-vuist te halen)."""
    key = (naam, round(k, 4), kont)
    if key not in _skin:
        map_, plaat, rij = SKINS[naam]
        sv.PLAAT = os.path.join(sv.ROOT, plaat) if plaat else os.path.join(sv.BRON, 'stokken_vet_grok.jpg')
        sv.KOP_X = sv.GRIP_X = None
        _skin[key] = sv.nieuwe_stok(rij, k, kont)[:2]
    return _skin[key]


def buiten(kovu, zet, st, j, pas, P=160, W=831, Hh=384):
    """Hoeveel px Kovu buiten het canvas steekt (in staan en springen: onder zijn voeten) bij maat pas; alleen de stok zelf."""
    deg, flip, k, kx, ky, *rest = st[j]
    ni, nkn, _ = kovu.stok(k * pas)
    a = np.array(sv.plaats(ni, nkn, (kx + P, ky), deg, flip, W, Hh))[..., 3] > 60
    ys, xs = np.where(a)
    if not len(xs): return 0
    onder = ys.max() - GROND.get(zet, Hh - 1 - RAND)
    return max(0, P + RAND - xs.min(), xs.max() - (P + 510 - RAND), onder, RAND - ys.min())


def frame(kovu, zet, i, st, j, pas, skin=None, P=160):
    """Een frame: Kovu in stok j (de voorste vuist), op een canvas met P px marge links en rechts. Geeft het frame op
    het echte canvas (en 0, voor de vorm)."""
    f = f'{zet}/{zet}_{i:02d}.png'
    pad = lambda im: (lambda c: (c.alpha_composite(im, (P, 0)), c)[1])(Image.new('RGBA', (im.width + 2 * P, im.height)))
    Nim = pad(Image.open(os.path.join(GEWOON, f)).convert('RGBA'))
    W, Hh = Nim.size
    st = [[d, fl, k, x + P, y, *r] for d, fl, k, x, y, *r in st]
    deg, flip, k, kx, ky, *rest = st[j]
    k = k * pas
    ni, nkn, vu = kovu.stok(k)
    # de gewone stok in die vuist eruit, Kovu erin (de andere stok blijft); wissel kent de maat van de oude stok, dus
    # die blijft k zonder pas, en Kovu krijgt k * pas
    sv.ALLEEN = j
    K = np.array(sv.wissel(Nim, st, lambda kk, kont=0: kovu.stok(kk * pas)[:2])).astype(int)
    N = np.array(Nim).astype(int)
    lay = np.array(sv.plaats(ni, nkn, (kx, ky), deg, flip, W, Hh)).astype(int)
    oud, okn = sv.oude_stok(st[j][2])
    om_r = np.array(sv.plaats(oud, okn, (kx, ky), deg, flip, W, Hh))[..., 3]
    if skin:
        S = np.array(pad(Image.open(os.path.join(sv.AMIR, SKINS[skin][0], f)).convert('RGBA'))).astype(int)
        m = maskd((lay[..., 3] > 20) | (om_r > 20), 7)
        kl, kkn = skin_stok(skin, st[j][2], rest[0] if rest else 0)
        m |= maskd(np.array(sv.plaats(kl, kkn, (kx, ky), deg, flip, W, Hh))[..., 3] > 5, 13)
        anders = np.abs(K - N).sum(-1) > 12
        R = S.copy(); R[m] = K[m]; R[anders] = K[anders]
        # de stok in de andere vuist blijft de winkelstok, ook waar de vuisten dicht bij elkaar zitten (boven het hoofd):
        # waar K daar de gewone stok of het lijf toont (gelijk aan N), komt S terug; waar Kovu ervoor ligt blijft K
        d2, f2, k2, x2, y2, *r2 = st[1 - j]
        kl2, kn2 = skin_stok(skin, k2, r2[0] if r2 else 0)
        o2 = np.array(sv.plaats(kl2, kn2, (x2, y2), d2, f2, W, Hh))[..., 3] > 20
        oud2, okn2 = sv.oude_stok(k2)
        o2 |= np.array(sv.plaats(oud2, okn2, (x2, y2), d2, f2, W, Hh))[..., 3] > 20
        o2 = maskd(o2, 3) & (np.abs(K - N).sum(-1) < 12)
        R[o2] = S[o2]
    else:
        R = K.copy()
    # de vingers terug
    zone = np.array(sv.plaats(vu, nkn, (kx, ky), deg, flip, W, Hh))[..., 3] > 128
    r, g, b, al = [N[..., c] for c in range(4)]
    oker = (r > 95) & (g > 55) & (g < 120) & (b < 60) & (r - b > 60)
    huid = (al > 150) & (r - b >= 22) & (r > 35) & (r < 170) & ~oker
    terug = zone & (al > 150) & ~oker & maskd(huid, 5)
    R[terug] = N[terug]
    # resten van de oude stok die Kovu niet bedekt (ook het langere eind van de ren: kont)
    om = om_r > 5
    if rest and rest[0]:
        om |= np.array(sv.plaats(oud, okn, (kx + np.cos(np.radians(deg)) * rest[0] * (-1 if flip else 1),
                                             ky + np.sin(np.radians(deg)) * rest[0] * (-1 if flip else 1)),
                                 deg, flip, W, Hh))[..., 3] > 5
    om = maskd(om, 7)
    nl = maskd(lay[..., 3] > 10, 3)
    kill = om & ~nl & (sv.stokkleur(N) | (N[..., 3] < 200)) & ~terug & (np.abs(R - K).sum(-1) < 4)
    R[kill] = 0
    ring = (r > 45) & (r - g < 22) & (np.abs(g - b) < 30) & (b <= r + 5) & (al > 40)
    c = om & maskd(ring, 3) & (lay[..., 3] > 200) & ~zone & (np.abs(R - N).sum(-1) < 12)
    R[c] = lay[c]
    lab, nn = ndimage.label(R[..., 3] > 0, structure=np.ones((3, 3)))
    if nn:
        sz = ndimage.sum(np.ones_like(lab), lab, range(1, nn + 1))
        R[np.isin(lab, [q + 1 for q, v in enumerate(sz) if v < 25])] = 0
    return Image.fromarray(R[:, P:P + 511].astype(np.uint8)), 0


def maak(uitvoer, sets, kovu, H, vh, log):
    skin = None if uitvoer == 'kovu1' else uitvoer
    naam = 'stokken_kovu1' if skin is None else 'stokken_kovu_' + skin
    uit = os.path.join(sv.AMIR, naam)
    for zet, frames in H.items():
        if sets and zet not in sets: continue
        # de maat voor de hele set: kleiner tot geen enkel frame meer buiten het canvas (of onder de grond) steekt
        pas = 1.0
        while True:
            erger = max(buiten(kovu, zet, st, vh[zet][i], pas) for i, st in enumerate(frames))
            if erger <= 0 or pas < 0.6: break
            pas = round(pas - max(0.01, erger / 200), 3)
        res = [frame(kovu, zet, i, st, vh[zet][i], pas, skin) for i, st in enumerate(frames)]
        os.makedirs(os.path.join(uit, zet), exist_ok=True)
        for i, (im, _) in enumerate(res):
            im.save(os.path.join(uit, zet, f'{zet}_{i:02d}.png'), optimize=True)
        log.append((naam, zet, len(frames), pas, erger))
        print(naam, zet, len(frames), 'maat', pas, '' if erger <= 0 else f'steekt nog {erger} px uit')
    if skin:
        shutil.copy(os.path.join(sv.AMIR, SKINS[skin][0], 'slip.png'), os.path.join(uit, 'slip.png'))
    klein = os.path.join(sv.ROOT, 'klein', 'karakters', 'amir', naam)
    for zet in H:
        if sets and zet not in sets: continue
        shutil.copytree(os.path.join(uit, zet), os.path.join(klein, zet), dirs_exist_ok=True)
    shutil.copy(os.path.join(uit, 'slip.png'), os.path.join(klein, 'slip.png'))


def blad(map_, naam, sets, H):
    os.makedirs(map_, exist_ok=True)
    for zet, frames in H.items():
        if sets and zet not in sets: continue
        n = len(frames); kol = min(n, 6); rij = (n + kol - 1) // kol
        b = Image.new('RGBA', (kol * 511, rij * 384), (222, 190, 140, 255))
        d = ImageDraw.Draw(b)
        for i in range(n):
            im = Image.open(os.path.join(sv.AMIR, naam, zet, f'{zet}_{i:02d}.png')).convert('RGBA')
            x, y = (i % kol) * 511, (i // kol) * 384
            b.alpha_composite(im, (x, y)); d.rectangle((x, y, x + 510, y + 383), outline=(150, 120, 90, 255))
            d.text((x + 6, y + 4), f'{zet} {i}', fill=(60, 30, 10, 255))
        b.convert('RGB').save(os.path.join(map_, f'{naam}_{zet}.png'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sets', default='', help='alleen deze sets (met komma\'s)')
    ap.add_argument('--alleen', default='', help='alleen deze uitvoer: kovu1, klauw, goud, ardhi (met komma\'s)')
    ap.add_argument('--blad', default='', help='contactbladen naar deze map')
    o = ap.parse_args()
    sets = [z for z in o.sets.split(',') if z]
    alleen = [z for z in o.alleen.split(',') if z] or ['kovu1'] + list(SKINS)
    H = json.load(open(os.path.join(sv.BRON, 'stokhoeken.json')))
    vh = sv.voor_hand(H)
    kovu = Kovu(); log = []
    for u in alleen:
        maak(u, sets, kovu, H, vh, log)
        if o.blad: blad(o.blad, 'stokken_kovu1' if u == 'kovu1' else 'stokken_kovu_' + u, sets, H)


if __name__ == '__main__':
    main()
