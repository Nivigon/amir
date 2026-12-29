#!/usr/bin/env python3
"""De herstel- en inzetclip van Jasusi, de spion, uit de Grok-clips in enemies/jasusi/bron/ naar de sets herstel en inzet.

De aanval kwam terug door de steek en de tell achterstevoren af te spelen, en vanuit de ren sprong hij rechtop in frame 0.
Twee clips (opdracht en begin- en eindbeelden in enemies/jasusi/bron/grok_nieuw/):
- herstel: van aanval frame 124 (gestrekte arm) naar idle frame 0, de dolk gaat voor zijn borst over naar de andere hand.
  Het gefriemel met beide handen bij de buik (clipframe 47 tot 67) slaan we over: 46 en 68 zijn bijna gelijk, en vanaf 68
  gaat de dolk echt naar de heup. We eindigen op 94, waar hij stilstaat.
- inzet: van ren frame 22 naar aanval frame 27 (de hurk van de tell), een renpas naar links en doorzakken. De clip reist:
  dat wordt root motion (sets.inzet.reis in canvas-px), zodat de aanval daarna op zijn plek aansluit. Grok liet de
  geplante voet van frame 7 tot 13 zo'n 60 px terugglijden: per frame schuiven we het beeld zo dat die voet stilstaat.

Kleur: de inzet is donkerder dan de spelframes en kreeg in de renpas een groene zweem op handen, sloffen en zoom (Grok);
een vaste versterking per clip (naar de gemiddelde kleur van de aansluitframes) en groen naar warm bruin op tint.

Keyen op de gemeten achtergrond (de herstelclip is donkerder magenta dan #FF00FF), losse eilandjes weg. Een schaal per
clip, gelijk aan de aanvalsset: we zoeken de schaal en verschuiving die het aansluitframe (aanval 124 of aanval 27) het
best bedekken. Het canvas is dat van de aanval (480, ax 270, voet 407). De omlijning van Grok wordt
1,6 px dunner (dunner). Daarna jasusi_dolk.py en jasusi_kaftan.py met --sets herstel (de inzet niet: eenkleur), en
gen-offline-manifest.py

Gebruik:  python3 tools/jasusi_herstel_inzet.py              schrijft de sets, groot en klein, en print de maten
          python3 tools/jasusi_herstel_inzet.py --blad map   ook een contactsheet met de aansluitframes in map
"""
import argparse, glob, os, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(__file__), '..')
J = os.path.join(ROOT, 'enemies/jasusi')
C, AX, VOET = 480, 270, 407                    # het canvas van de aanval
SETS = {   # clip, de clipframes die we houden (begin, eind incl., stukken eruit), het aansluitframe dat de maat geeft
    'herstel': dict(clip='aanval_herstel_clip_grok_*.mp4', houd=[(0, 46), (68, 94)], ref=('aanval', 124), refEind=('idle', 0)),
    'inzet':   dict(clip='aanval_inzet_clip_grok_*.mp4', houd=[(0, 21)], ref=('ren', 22), refEind=('aanval', 27)),
}
INZ_EXTRA = 80                                 # de inzet op een groter canvas: zoveel erbij aan elke kant
ANKER = {'aanval': (270, 407, 480), 'idle': (241, 400, 464), 'ren': (219, 421, 464)}


def frames(patroon):
    pad = glob.glob(os.path.join(J, 'bron', patroon))[0]
    d = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pad, d + '/%03d.png'], check=True)
    return [np.asarray(Image.open(f).convert('RGB')) for f in sorted(glob.glob(d + '/*.png'))]


def key(a, HI=0.92, LO=0.62):
    """de schone key (zoals tools/gids_bouw.py): de achtergrond gemeten aan de rand, smalle ramp, despill, eilandjes weg"""
    a = a.astype(np.float32)
    rand = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(rand, axis=0)
    kbg = min(bg[0], bg[2]) - bg[1]
    k = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    al = np.clip((HI * kbg - k) / ((HI - LO) * kbg), 0, 1)
    am = np.maximum(al, 0.05)[..., None]
    c = np.clip(np.where(al[..., None] < 0.999, (a - (1 - am) * bg) / am, a), 0, 255)
    spill = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - c[..., 1])
    c[..., 0] -= spill; c[..., 2] -= spill
    vast = al > 0.5
    lab, n = ndi.label(vast)
    if n:                                      # alleen de figuur: de losse streepjes rechtsonder (inzet 4 tot 7) weg
        maat = ndi.sum(vast, lab, range(1, n + 1))
        houd = np.zeros(n + 1, bool); houd[1:] = maat >= max(400, maat.max() * 0.03)
        al[~ndi.binary_dilation(houd[lab], iterations=3)] = 0
    return np.dstack([c, al * 255]).astype(np.uint8), bg


def ref_masker(set_, nr):
    """het spelframe op het canvas van de aanval, op ankerpunt en grondlijn"""
    ax, voet, c = ANKER[set_]
    im = Image.open(os.path.join(J, set_, f'{set_}_{nr:03d}.png')).convert('RGBA')
    doek = Image.new('RGBA', (C, C))
    doek.paste(im, (AX - ax, VOET - voet), im)
    return np.asarray(doek)[..., 3] > 128


def plaats(rgba, k, tx, ty):
    """het clipbeeld geschaald met k en verschoven naar (tx, ty) op het canvas"""
    im = Image.fromarray(rgba)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    doek = Image.new('RGBA', (C, C))
    doek.paste(im, (tx, ty))
    return doek


def schuif(m, tx, ty):
    """een masker (geschaald clipbeeld) op het canvas op (tx, ty)"""
    uit = np.zeros((C, C), bool)
    h, w = m.shape
    x0, y0, x1, y1 = max(0, tx), max(0, ty), min(C, tx + w), min(C, ty + h)
    if x1 > x0 and y1 > y0: uit[y0:y1, x0:x1] = m[y0 - ty:y1 - ty, x0 - tx:x1 - tx]
    return uit


def iou(a, b):
    return (a & b).sum() / max(1, (a | b).sum())


def pas(rgba, ref):
    """de schaal en verschuiving waarmee dit clipbeeld het spelframe het best bedekt"""
    rys, rxs = np.where(ref)
    best = (0, None)
    for k in np.arange(0.48, 0.66, 0.004):
        im = Image.fromarray(rgba).resize((round(rgba.shape[1] * k), round(rgba.shape[0] * k)), Image.LANCZOS)
        m = np.asarray(im)[..., 3] > 128
        ys, xs = np.where(m)
        tx0 = round(np.median(rxs) - np.median(xs)); ty0 = round(rys.max() - ys.max())
        for dx in range(-30, 31, 2):
            for dy in range(-12, 13, 2):
                s = iou(schuif(m, tx0 + dx, ty0 + dy), ref)
                if s > best[0]: best = (s, (k, tx0 + dx, ty0 + dy, m))
    s, (k, tx, ty, m) = best
    for dx in (-1, 0, 1):                      # pixelfijn
        for dy in (-1, 0, 1):
            s2 = iou(schuif(m, tx + dx, ty + dy), ref)
            if s2 > best[0]: best = (s2, (k, tx + dx, ty + dy, m))
    s, (k, tx, ty, _) = best
    return s, (k, tx, ty)


def bodem_x(masker, onder=40):
    """het midden van wat er onderin staat (de voeten), voor de root motion"""
    ys, xs = np.where(masker)
    sel = ys >= ys.max() - onder
    return xs[sel].min(), xs[sel].max()


def ontgroen(rgba):
    """de groene zweem van Grok (handen, sloffen, zoom) terug naar warm bruin: tint 55 tot 160 graden schuift naar 30"""
    a = rgba.astype(np.float32); c = a[..., :3] / 255
    mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-6
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = d / (mx + 1e-6)
    w = np.clip((h - 50) / 15, 0, 1) * np.clip((165 - h) / 10, 0, 1) * np.clip((s - 0.02) / 0.04, 0, 1)
    # dezelfde helderheid en verzadiging, tint 30: r hoog, g midden, b laag
    v = mx; lo = v * (1 - s)
    doel = np.stack([v, lo + (v - lo) * 0.5, lo], -1)
    c = c * (1 - w[..., None]) + doel * w[..., None]
    a[..., :3] = c * 255
    return a.clip(0, 255).astype(np.uint8)


def ontblauw(rgba):
    """de donkere omlijning kreeg aan de rand een blauwe zweem (de key trekt het magenta er net te ver uit): terug naar neutraal"""
    a = rgba.astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mg = np.maximum(r, g); m = (np.maximum(mg, b) < 120) & (b > mg)
    a[..., 2] = np.where(m, mg * 1.04, b)
    return a.clip(0, 255).astype(np.uint8)


def ontrood(rgba):
    """Grok schilderde hier en daar fel rood (de dolk en een hiel in de inzet): naar het bruin van huid en leer"""
    a = rgba.astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    w = np.clip((r - g - 80) / 30, 0, 1) * np.clip((r - b - 40) / 20, 0, 1)
    doel = np.stack([r * 0.8, r * 0.55, r * 0.38], -1)
    a[..., :3] = a[..., :3] * (1 - w[..., None]) + doel * w[..., None]
    return a.clip(0, 255).astype(np.uint8)


def dunner(im, px=1.6):
    """De omlijning uit Grok is dikker en harder dan in de andere sets (en dan bij de bandiet): de donkere buitenste
    pixels (tot px van de rand) gaan doorzichtig, zodat de lijn zo dun wordt als in de oude aanval. Alleen donker:
    de lichte kaftan en de dolk aan de rand blijven staan (07-12-2026)"""
    a = np.asarray(im.convert('RGBA')).astype(float); al = a[..., 3] / 255
    L = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    d = ndi.distance_transform_edt(al > 0.5)
    donker = np.clip((110 - L) / 50, 0, 1)
    k = np.clip(d - px + 0.5, 0, 1)
    a[..., 3] = al * (1 - donker * (1 - k)) * 255
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def eenkleur(rgba):
    """inzet, na alles (29-12-2026): jasusi_kaftan.py zag de olijfgroene zweem voor kaftan aan en maakte muts, handen en sloffen per
    beeld grijs, dus de inzet slaat jasusi_dolk.py en jasusi_kaftan.py over. Hier krijgen huid, muts en leer een tint, de kaftan een creme,
    het lemmet staal, en het grondstreepje bij zijn achterste slof gaat weg"""
    a = rgba.astype(np.float32); c = a[..., :3] / 255
    vast = a[..., 3] > 128
    dun = vast & ~ndi.binary_opening(vast, np.ones((7, 1))); ys = np.where(vast)[0]
    dun[:ys.max() - 14] = False
    a[..., 3] = np.where(ndi.binary_dilation(dun, iterations=2) & ~ndi.binary_opening(vast, np.ones((7, 1))) & (np.arange(a.shape[0])[:, None] > ys.max() - 16), 0, a[..., 3])
    mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-6; s = d / (mx + 1e-6)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    rood = vast & (s > .25) & ((h < 13) | (h > 300)) & (mx > .12)
    lab, n = ndi.label(ndi.binary_closing(rood, iterations=2)); vest = np.zeros(vast.shape, bool)
    if n:
        maat = ndi.sum(rood, lab, range(1, n + 1)); vest = np.isin(lab, np.where(maat >= maat.max() * .25)[0] + 1)
    laag = np.arange(a.shape[0])[:, None] > ys.min() + .72 * (ys.max() - ys.min())
    vest = ndi.binary_dilation(vest & ~laag, iterations=2)
    def zet(m, tint, sat=None):
        w = ndi.gaussian_filter(m.astype(np.float32), .7)[..., None] * vast[..., None]
        S = s if sat is None else np.minimum(s, sat); lo = mx * (1 - S); q = tint / 60
        doel = np.stack([mx, lo + (mx - lo) * q, lo], -1)
        c[:] = c * (1 - w) + doel * w
    warm = s >= .36
    zet(warm & (h > 31) & (h < 170), 27)
    zet(rood & ~vest, 24)
    zet(~warm & (s > .06) & (h > 44) & (h < 175), 40)
    zet((mx > .5) & (s > .05) & (h >= 175) & (h < 330), 40, .06)
    a[..., :3] = c * 255 * np.array([.935, .935, .935])       # even licht als de ren en de aanval
    return a.clip(0, 255).astype(np.uint8)


def gemiddeld(rgba):
    m = rgba[..., 3] > 250
    return rgba[..., :3][m].astype(np.float64).mean(0)


def spel_gem(set_, nr):
    return gemiddeld(np.asarray(Image.open(os.path.join(J, set_, f'{set_}_{nr:03d}.png')).convert('RGBA')))


def voet_l(rgba, grond=392, tot=260):
    """de linkerrand van de voorste voet (onderin, links van tot)"""
    m = rgba[..., 3] > 128; ys, xs = np.where(m); s = (ys >= grond) & (xs < tot)
    return xs[s].min() if s.any() else None


def romp_x(rgba):
    m = rgba[..., 3] > 128; ys, xs = np.where(m)
    h0, h1 = ys.min(), ys.max(); r = (ys > h0 + 0.25 * (h1 - h0)) & (ys < h0 + 0.5 * (h1 - h0))
    return xs[r].mean()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--blad', default='')
    ap.add_argument('--set', default='', help='alleen deze set')
    arg = ap.parse_args()
    for naam, S in SETS.items():
        if arg.set and naam != arg.set: continue
        clip = frames(S['clip'])
        houd = [i for a, b in S['houd'] for i in range(a, b + 1)]
        refnr = houd[0]                        # de maat komt van het beginbeeld (aanval 124, ren 22), daar is de pose gelijk
        rgba, bg = key(clip[refnr])
        s, (k, tx, ty) = pas(rgba, ref_masker(*S['ref']))
        print(f'{naam}: achtergrond {bg.round()}, schaal {k:.3f}, verschuiving {tx},{ty}, IoU {s:.3f} met {S["ref"]}')
        anderRef = S['refEind']
        ander = houd[-1]
        # een vaste versterking per clip: de gemiddelde kleur van beide einden naar die van de aansluitframes
        g0 = spel_gem(*S['ref']) / gemiddeld(key(clip[refnr])[0])
        g1 = spel_gem(*anderRef) / gemiddeld(key(clip[ander])[0])
        winst = (g0 + g1) / 2
        print(f'  kleurversterking {winst.round(3)}')
        beelden = []
        for nr in houd:
            a, _ = key(clip[nr])
            a = a.astype(np.float32); a[..., :3] = np.clip(a[..., :3] * winst, 0, 255); a = ontrood(ontblauw(ontgroen(a.astype(np.uint8))))
            beelden.append(np.asarray(plaats(a, k, tx, ty)))
        extra = 0
        if naam == 'inzet':
            # een groter canvas (de pas reikt verder): EXTRA erbij aan elke kant
            extra = INZ_EXTRA; CC = C + 2 * extra
            def groter(b, d=0):
                im = Image.new('RGBA', (CC, CC)); im.paste(Image.fromarray(b), (extra + d, extra)); return np.asarray(im)
            # de geplante voet (vanaf frame 7) staat stil op waar hij aan het eind staat; daarvoor de schuif van frame 7
            schuif_f = [0] * len(beelden)
            # de voet uit frame 7 (net geplant) als uitsnede, en in elk later frame zoeken waar hij staat (kleur en vorm)
            def voetvak(b):
                ys, xs = np.where(b[..., 3] > 128); g = ys.max(); x0 = xs[ys >= g - 10].min()
                return g, x0
            g7, x7 = voetvak(beelden[7])
            vak = beelden[7][g7 - 40:g7 + 1, x7 - 6:x7 + 64].astype(np.float32)
            plek = [0] * len(beelden)
            for i in range(8, len(beelden)):
                b = beelden[i].astype(np.float32); best = (1e18, 0)
                for dx in range(-30, 130):
                    for dy in range(-6, 14, 2):
                        y0, x0 = g7 - 40 + dy, x7 - 6 + dx
                        stuk = b[y0:y0 + vak.shape[0], x0:x0 + vak.shape[1]]
                        if stuk.shape != vak.shape: continue
                        w = np.maximum(vak[..., 3:], stuk[..., 3:]) / 255
                        d = ((stuk[..., :3] * stuk[..., 3:] / 255 - vak[..., :3] * vak[..., 3:] / 255) ** 2 * 1).sum() / max(1, w.sum())
                        if d < best[0]: best = (d, dx)
                plek[i] = best[1]
            print(f'  de voet van frame 7 in latere frames: {plek[8:]}')
            schuif_f = [0] * len(beelden)
            # tot frame 13 staat de voet stil; in 14 en 15 kruisen zijn voeten in de clip en springt de voet terug (Grok), daarna
            # staat hij weer stil. De romp loopt in de clip wel door: van 13 naar het eind schuift de correctie gelijkmatig
            # naar die van het eind, zodat de romp niet springt (de voet schuift in de hurk een stukje mee onder de zoom)
            for i in range(8, 14): schuif_f[i] = -plek[i]
            n = len(beelden) - 1
            for i in range(14, n + 1): schuif_f[i] = round(schuif_f[13] + (-plek[n] - schuif_f[13]) * (i - 13) / (n - 13))
            # frame 0 hoort op ren 22 te staan: alles schuift met -schuif_f[0], zodat frame 0 niet verschuift
            beelden = [groter(b, d - schuif_f[0]) for b, d in zip(beelden, schuif_f)]
            print(f'  voet vast: schuif per frame {[d - schuif_f[0] for d in schuif_f]}')
            # het eind: welk beeld van de tell zit even diep, en hoe ver is hij gereisd (root motion)
            eind = beelden[-1][..., 3] > 128
            best = (0, 0, 0)
            for nr in range(0, 28):
                ref = Image.new('RGBA', (CC, CC)); im = Image.open(os.path.join(J, 'aanval', f'aanval_{nr:03d}.png')).convert('RGBA')
                ref.paste(im, (extra, extra), im); r = np.asarray(ref)[..., 3] > 128
                for dx in range(-200, 41, 2):
                    sc = iou(eind, np.roll(r, dx, axis=1))
                    if sc > best[0]: best = (sc, nr, dx)
            print(f'  eind (frame {len(beelden) - 1}) past op aanval {best[1]}, IoU {best[0]:.3f}, {best[2]} px verschoven: '
                  f'reis {-best[2]} px, ax aan het eind {AX + extra + best[2]}, voet {VOET + extra}, canvas {CC}')
        uit = os.path.join(J, naam); kuit = os.path.join(ROOT, 'klein/enemies/jasusi', naam)
        for d in (uit, kuit):
            os.makedirs(d, exist_ok=True)
            for f in glob.glob(d + '/*.png'): os.remove(f)
        for i, b in enumerate(beelden):
            im = dunner(Image.fromarray(b)); n = im.width
            if naam == 'inzet': im = Image.fromarray(eenkleur(np.asarray(im)))
            im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(uit, f'{naam}_{i:03d}.png'), optimize=True)
            im.resize((n // 2, n // 2), Image.LANCZOS).save(os.path.join(kuit, f'{naam}_{i:03d}.png'))
        print(f'  {len(beelden)} frames naar enemies/jasusi/{naam}/ (clipframes {S["houd"]})')


if __name__ == '__main__':
    main()
