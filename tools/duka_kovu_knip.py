# Duka levert Veteran's Axe in en geeft Kovu terug (karakters/duka/kovu1 tot kovu5, uit de Grok-clips van 1-12-2026 in
# karakters/duka/kovu_bron/, zie de LEESMIJ daar).
# python3 tools/duka_kovu_knip.py [map met de mp4's]   (standaard karakters/duka/kovu_bron)
# python3 tools/duka_kovu_knip.py --blad map           ook een contactblad per clip met het anker en de as erop
#
# Zoals duka_knip.py: 12 fps (elk tweede beeld van de clip van 24 fps), het magenta eraf met key2, verkleind en naar 256
# kleuren. Anders dan de oude sets kijkt deze naar RECHTS (de bron is idle_00 gespiegeld): het spel spiegelt hem niet.
# Het doek ligt over het gespiegelde idle-doek (299x361, grondlijn 349, figuur 340 hoog) en loopt rechts verder door
# (402 breed), want daar steekt hij de balk uit. Het lijf staat dan op x 168 (299 - 1 - 130).
#
# De groene balk (#00FF00) is een plaatshouder: hij gaat eruit en het spel tekent er de bijl of Kovu op. Per frame:
#  - het gat van de balk dicht met de kleur van de dichtstbijzijnde pixel ernaast (tegen de achtergrond: doorzichtig);
#  - de vingers die over de balk liggen (alles wat tussen twee stukken groen zit) als losse laag <map>_voor_NN.png, die
#    het spel na het wapen tekent, zodat zijn hand om de steel zit;
#  - in kovu.json het anker (midden van het groen, in doek-pixels), de hoek (de lange as, in radialen, naar de kop van
#    het wapen), de lengte en dikte van de balk en de dekking (deel van de volle balk dat te zien is, om in en uit te faden).
# De kop: in clip 1 tot 3 wijst hij naar rechts (de klant) bij het eerste frame met groen, in clip 4 omhoog; daarna volgt
# hij de vorige richting, zodat hij niet omklapt als de balk rechtop staat.
import numpy as np, os, sys, json, glob, subprocess, tempfile
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duka_knip import key2, schijf

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, '..', 'karakters', 'duka')
K = 340 / 720                       # figuur 720 hoog in de clip (y 148 tot 867), 340 in het spel
X0, Y0 = 338 - 108 / K, 868 - 349 / K   # linksboven van het doek in clip-pixels (clip 1 frame 1 op het gespiegelde idle_00)
DW, DH = 402, 361
# per clip: bronbestand, de beelden (1-based, op 24 fps) die erin gaan, en waar de kop van het wapen naar wijst
CLIPS = [
    ('kovu1', 'clip1_aannemen.mp4', None, (1, 0)),     # tot het eind, de stilstand aan het eind valt eraf (stil())
    ('kovu2', 'clip2_bekijken.mp4', (1, 125), (1, 0)),  # 1 tot 126; 133 tot 145 is afgekeurd (ogen naar boven)
    ('kovu3', 'clip3_werken.mp4', (1, 193), (1, 0)),    # oneven beelden: de lus 111 tot 193 sluit aan op clip 4 frame 26
    ('kovu4', 'clip4_overhandigen.mp4', (26, 240), (0, -1)),
    ('kovu5', 'clip5_vertellen.mp4', (1, 241), (1, 0)),   # het vertellen (2-12-2026): het spel kiest zijn eigen route erdoor
]
GROEN_MIN = 150                      # zo veel groene pixels (in de clip) en er is een balk

def groen(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return np.clip((g - np.maximum(r, b) - 50) / 70, 0, 1)

def stil(beelden):
    # de stilstand aan het eind: de laatste beelden die nauwelijks van het laatste verschillen
    laatst = beelden[-1].astype(float); n = len(beelden)
    while n > 1 and np.abs(beelden[n - 2].astype(float) - laatst).mean() < 1.2: n -= 1
    return n

def doek(im):
    return im.crop((round(X0), round(Y0), round(X0 + DW / K), round(Y0 + DH / K))).resize((DW, DH), Image.LANCZOS)

def frame(rgb):
    a = rgb.astype(float); gw = groen(a)
    gm = gw > 0.25
    gd = ndimage.binary_dilation(gm, schijf(2))       # met de rand erbij, die is half groen
    # de zwarte omlijning van de balk (in clip 4 een klos met platte uiteinden): bijna zwart en vlak bij het groen.
    # Zijn huid is donker maar roodbruin (rood boven 55), dus die blijft staan
    zwart = (a.max(-1) < 55) & ndimage.binary_dilation(gm, schijf(6))
    gd |= ndimage.binary_dilation(zwart, schijf(1)) & ndimage.binary_dilation(gm, schijf(7))
    n = int(gm.sum())
    rgba = key2(Image.fromarray(rgb)).copy()
    # het gat dicht: elke pixel van de balk krijgt de kleur en dekking van de dichtstbijzijnde pixel buiten de balk
    if n:
        _, (iy, ix) = ndimage.distance_transform_edt(gd, return_indices=True)
        rgba[gd] = rgba[iy[gd], ix[gd]]
        # de vingers voor de balk: wat tussen de stukken groen in zit
        romp = ndimage.binary_fill_holes(ndimage.binary_closing(gm, schijf(11)))
        voor = romp & ~gd & (rgba[..., 3] > 200)
        voor = ndimage.binary_opening(voor, schijf(1))
    else:
        voor = np.zeros(gm.shape, bool)
    info = None
    if n >= GROEN_MIN:
        romp = ndimage.binary_fill_holes(ndimage.binary_closing(gm, schijf(11)))
        ys, xs = np.nonzero(romp); c = np.array([xs.mean(), ys.mean()])
        p = np.stack([xs - c[0], ys - c[1]], 1)
        w, v = np.linalg.eigh(np.cov(p.T)); d = v[:, 1]
        lang = np.percentile(p @ d, 99) - np.percentile(p @ d, 1)
        dik = np.percentile(p @ v[:, 0], 99) - np.percentile(p @ v[:, 0], 1)
        info = dict(c=((c[0] - X0) * K, (c[1] - Y0) * K), d=d, lang=lang * K, dik=dik * K, n=n)
    # wat los van hem staat (resten van de balk die wegvliegt) gaat eruit: alleen het grootste stuk blijft
    lab, nn = ndimage.label(rgba[..., 3] > 4)
    if nn > 1:
        groot = np.argmax(ndimage.sum(np.ones(lab.shape), lab, range(1, nn + 1))) + 1
        rgba[..., 3] = np.where(lab == groot, rgba[..., 3], 0); voor &= lab == groot
    kl = Image.fromarray(rgba, 'RGBA')
    vl = Image.fromarray(np.dstack([rgba[..., :3], np.where(voor, rgba[..., 3], 0)]).astype('uint8'), 'RGBA') if voor.sum() > 30 else None
    return doek(kl), (doek(vl) if vl else None), info

def q(im): return im.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    blad = sys.argv[sys.argv.index('--blad') + 1] if '--blad' in sys.argv else None
    if blad: args = [a for a in args if a != blad]
    bron = args[0] if args else os.path.join(UIT, 'kovu_bron')
    data = {'fps': 12, 'w': DW, 'h': DH, 'ground': 349, 'fig': 340, 'ax': 168, 'maps': {}}
    for naam, mp4, bereik, kop in CLIPS:
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(bron, mp4), '-vsync', '0', '-start_number', '1', tmp + '/%03d.png'], check=True)
            alle = [np.asarray(Image.open(f).convert('RGB')) for f in sorted(glob.glob(tmp + '/*.png'))]
        van, tot = bereik if bereik else (1, stil(alle))
        nrs = list(range(van, tot + 1, 2))
        d = os.path.join(UIT, naam); os.makedirs(d, exist_ok=True)
        for f in glob.glob(os.path.join(d, '*.png')): os.remove(f)
        lijst, vorig, maxn = [], None, 0
        res = []
        for i, nr in enumerate(nrs):
            kl, vl, info = frame(alle[nr - 1]); res.append((nr, kl, vl, info))
            if info: maxn = max(maxn, info['n'])
        for i, (nr, kl, vl, info) in enumerate(res):
            q(kl).save(os.path.join(d, f'{naam}_{i:02d}.png'), optimize=True)
            if vl: q(vl).save(os.path.join(d, f'{naam}_voor_{i:02d}.png'), optimize=True)
            e = {'bron': nr}
            if vl: e['voor'] = 1
            if info:
                r = info['d']
                ref = vorig if vorig is not None else np.array(kop, float)
                if r @ ref < 0: r = -r
                vorig = r
                e.update(x=round(info['c'][0], 1), y=round(info['c'][1], 1), hoek=round(float(np.arctan2(r[1], r[0])), 3),
                         lang=round(info['lang'], 1), dik=round(info['dik'], 1), dek=round(min(1, info['n'] / (0.8 * maxn)), 2))
            else:
                vorig = None if naam != 'kovu4' else vorig
            lijst.append(e)
        data['maps'][naam] = lijst
        print(naam, len(lijst), 'beelden, met balk:', sum('x' in e for e in lijst), 'met vingers:', sum('voor' in e for e in lijst))
        if blad: contactblad(naam, d, lijst, blad)
    with open(os.path.join(UIT, 'kovu.json'), 'w') as f: json.dump(data, f, separators=(',', ':'))

def contactblad(naam, d, lijst, map_):
    os.makedirs(map_, exist_ok=True)
    kies = list(range(0, len(lijst), max(1, len(lijst) // 16)))[:16]
    b = Image.new('RGB', (DW * 8, DH * 2), (120, 110, 100)); g = ImageDraw.Draw(b)
    for k, i in enumerate(kies):
        im = Image.open(os.path.join(d, f'{naam}_{i:02d}.png')).convert('RGBA'); ox, oy = (k % 8) * DW, (k // 8) * DH
        b.paste(im, (ox, oy), im); e = lijst[i]
        if 'x' in e:
            dx, dy = np.cos(e['hoek']) * e['lang'] / 2, np.sin(e['hoek']) * e['lang'] / 2
            g.line([ox + e['x'] - dx, oy + e['y'] - dy, ox + e['x'] + dx, oy + e['y'] + dy], fill=(0, 255, 0), width=2)
            g.ellipse([ox + e['x'] + dx - 4, oy + e['y'] + dy - 4, ox + e['x'] + dx + 4, oy + e['y'] + dy + 4], fill=(255, 0, 0))
        g.text((ox + 4, oy + 4), f"{i} ({e['bron']})", fill=(255, 255, 255))
    b.save(os.path.join(map_, naam + '.png'))

if __name__ == '__main__':
    main()
