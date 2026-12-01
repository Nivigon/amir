#!/usr/bin/env python3
"""De plaat van Kovu (kort2) uit de lange Grok-tekening: wit eruit, gespiegeld, de schacht korter en dikker.

Bron:  design/kovu/bron/kovu_lang_grok.png  de lange Kovu van Grok op wit (ongeveer 900x375): links de splinter en het
                                            witte bindsel, een lange kale schacht met een ijzeren band, rechts de knots
Uit:   design/kovu/bron/kovu_kort2_plaat.png  op magenta en verticaal gespiegeld zoals de oude plaat (blad en slagtand aan
                                              de andere kant), klaar voor tools/kovu_frames.py
       design/kovu/bron/kovu_kort2_wit.png    dezelfde stok ongespiegeld op wit, voor het ontwerp

Wat er gebeurt (op verzoek, Grok wilde de tekening niet aanpassen):
  1. Het wit weg: alles wat licht is en aan de rand vastzit, met de lichte rand ervan; 1 px van de zwarte lijn eraf.
  2. Korter: 185 px kaal hout eruit, in twee stukken (tussen bindsel en band, en tussen band en de zwelling van de knots).
     De naden liggen op kaal hout van dezelfde dikte. De band blijft en zit daarna vlak achter het bindsel.
  3. Dikker: alles links van de zwelling (kont, bindsel, band, schacht) verticaal DIK keer zo dik rond de as van de
     schacht; in de zwelling loopt het over in de oorspronkelijke dikte (max(37 * DIK, de dikte daar)).
  4. Het vaantje (links van de kraag) los, 0,7 keer zo groot vanaf de knoop, met een eigen omlijning, achter de schacht.

Gebruik:  python3 tools/kovu_plaat.py            (DIK 1,22: de schacht 15 px in het spel bij SCHAAL 0,2876 in kovu_frames.py)
          python3 tools/kovu_plaat.py --dik 1.28
"""
import argparse, os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRON = os.path.join(ROOT, 'design', 'kovu', 'bron')

AS_Y = 207                      # de as van de schacht op de gespiegelde plaat
KRAAG = 565                     # waar de kraag (de ijzeren ring met het groene koord) begint
SNIJ = ((250, 355), (390, 470))  # kaal hout eruit (x op de bronplaat): voor en na de band
SCHACHT = 37                    # de dikte van de kale schacht op de bron


def wit_weg(a):
    """Het wit dat aan de rand vastzit (en de lichte rand ervan) weg; geeft het masker van de stok."""
    wit = (a.min(-1) > 200) & ((a.max(-1) - a.min(-1)) < 30)
    lab, _ = ndimage.label(wit)
    rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(rand))
    licht = (a.min(-1) > 150) & ((a.max(-1) - a.min(-1)) < 45)
    for _ in range(2): bg |= licht & ndimage.binary_dilation(bg)
    fg = ndimage.binary_fill_holes(~bg)
    return ndimage.binary_erosion(fg, iterations=1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dik', type=float, default=1.22, help='hoeveel dikker de schacht (links van de zwelling)')
    o = ap.parse_args()
    F = o.dik
    a = np.array(Image.open(os.path.join(BRON, 'kovu_lang_grok.png')).convert('RGB')).astype(float)
    fg = wit_weg(a.astype(int))
    a, fg = a[::-1], fg[::-1]                                          # verticaal gespiegeld, zoals de oude plaat
    H, W = fg.shape
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    X, Y = np.meshgrid(np.arange(W), np.arange(H))
    # het vaantje: het groen boven de schacht links van de kraag, en boven de knoop tot net voorbij de kraag
    groen = fg & (g > r + 25) & (g > b - 10) & (X > 260) & (((X < KRAAG) & (Y < 185)) | ((X < 605) & (Y < 160)))
    P = ndimage.binary_dilation(groen, iterations=4) & fg & (X > 255) & (((X < KRAAG) & (Y < 188)) | ((X < 605) & (Y < 161)))
    rgba = np.dstack([a * fg[..., None], fg * 255.0])                  # voorvermenigvuldigd
    weg = sum(e - s for s, e in SNIJ)
    W2 = W - weg; NK = KRAAG - weg
    band0, band1 = SNIJ[0][1], SNIJ[1][0]                              # de band blijft staan
    out = np.zeros((H, W2, 4))

    def dikte(ox):
        col = fg[:, ox] & ~P[:, ox]; t = AS_Y
        while t > 0 and col[t - 1]: t -= 1
        bb = AS_Y
        while bb < H - 1 and col[bb + 1]: bb += 1
        return bb - t + 1

    ys = np.arange(H)
    n0 = SNIJ[0][0]; n1 = n0 + (band1 - band0)
    for nx in range(W2):
        ox = nx if nx < n0 else (nx + (band0 - n0) if nx < n1 else nx + weg)
        if nx >= NK:                                                    # de kop: zoals hij is, zonder het vaantje
            c = rgba[:, ox].copy(); c[P[:, ox]] = 0; out[:, nx] = c; continue
        k = F if nx < n1 else max(SCHACHT * F, dikte(ox)) / dikte(ox)
        src = AS_Y + (ys - AS_Y) / k
        lay = rgba[:, ox].copy(); lay[P[:, ox]] = 0
        for c in range(4): out[:, nx, c] = np.interp(src, ys, lay[:, c], left=0, right=0)
    # het vaantje: 0,7 keer zo groot rond de knoop, met een donkere rand, achter de schacht
    pen = np.dstack([a * P[..., None], P * 255.0]).astype(np.uint8)
    yy, xx = np.where(P); x0, x1, y0, y1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1
    S = 0.7
    pc = Image.fromarray(pen, 'RGBA').crop((x0, y0, x1, y1))
    pc = pc.resize((round(pc.width * S), round(pc.height * S)), Image.LANCZOS)
    AX, AY = 578, 162
    px = round(AX - weg - (AX - x0) * S); py = round(AY - (AY - y0) * S)
    pl = np.zeros_like(out); pa = np.array(pc).astype(float)
    pl[py:py + pa.shape[0], px:px + pa.shape[1]] = pa
    pl[..., :3] *= pl[..., 3:4] / 255
    pm = pl[..., 3] > 128
    rand = pm & ~ndimage.binary_erosion(pm)
    pl[rand, :3] = [20, 40, 25]; pl[rand, 3] = 255
    comp = out + pl * (1 - out[..., 3:4] / 255)
    A = comp[..., 3]; hard = A > 128
    rgb = np.where(A[..., None] > 0, comp[..., :3] / np.maximum(A[..., None], 1) * 255, 0)
    mag = np.zeros((H, W2, 3)); mag[:] = [255, 0, 255]
    Image.fromarray(np.where(hard[..., None], rgb, mag).clip(0, 255).astype(np.uint8)).save(
        os.path.join(BRON, 'kovu_kort2_plaat.png'), optimize=True)
    wit = np.where(hard[..., None], rgb, 255).clip(0, 255).astype(np.uint8)[::-1]
    Image.fromarray(wit).save(os.path.join(BRON, 'kovu_kort2_wit.png'), optimize=True)
    print('kovu_kort2_plaat.png en kovu_kort2_wit.png', W2, 'x', H)


if __name__ == '__main__':
    main()
