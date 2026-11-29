"""De kopse kant van een terras van kleigrond (SG_KOP): twee eindstukken uit Grok-edits van een spelbeeld.

Bron (design/savanne/grond/kop/bron/): grok_B.png (klei, zonder graspol) en grok_C.png (zandsteenplaten), edits van een
schermafdruk van Test 100 (de rechterkant van een terras van 330 hoog, uitsnede x 520..960, y 360..640 op 1280x720,
door Grok geschaald naar 1269x808), zonder Amir; achtergrond.png: dezelfde uitsnede zonder terras. De _oud-bestanden
zijn eerdere versies (met Amir, met gras) en worden niet gebruikt.

Uit: design/savanne/grond/kop/kop_B.png en kop_C.png (de rechterkant; links spiegelt het spel), in bronpixels van
grond.png, met het eind van de oorspronkelijke snede op kolom KOP.rand, de kruin van het terras op rij KOP.kruin en
de kruin van de grond eronder op rij KOP.grond (het script print de regel voor SG_KOP).

Daarna: python3 tools/gen-offline-manifest.py
"""
import cv2, numpy as np, os, json
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
D = os.path.join(ROOT, 'design', 'savanne', 'grond', 'kop')
SCHERM = 0.463               # schermpixels per bronpixel in de opname (edgeScale * viewZoom)
VERGR = 1269 / 440           # grok-pixels per schermpixel
SNEDE = (811 - 520) * VERGR  # de oorspronkelijke snede (kolom in grok-pixels)
KRUIN_GROND = 596            # de kruin van de lage grond (rij in grok-pixels), in alle drie gelijk
AMIR = (845, 200, 1110, 676) # het vak met Amir (alleen in masker, voor een bron met Amir erin)
LOOP = 66                     # de looplijn van de lage grond ligt zoveel grok-pixels onder zijn kruin
PUIN = 150                   # zoveel grok-pixels onder de kruin van de grond loopt het puin door
VOET = {'B': (850, 150, 120, 1269), 'C': (800, 220, 150, 1269)}   # de voet met puin: midden, stralen en tot waar
LINKS, RAMP = 300, 170       # zoveel grok-pixels terras links van de snede meenemen, waarvan RAMP zacht invloeit

bg = cv2.resize(cv2.cvtColor(np.array(Image.open(os.path.join(D, 'bron', 'achtergrond.png')).convert('RGB')), cv2.COLOR_RGB2LAB),
                (1269, 808), interpolation=cv2.INTER_CUBIC).astype(float)
k = 1 / (VERGR * SCHERM)     # bronpixels per grok-pixel


def bouw():
    meta = {}
    for n in 'BC':
        rgb = np.array(Image.open(os.path.join(D, 'bron', 'grok_%s.png' % n)).convert('RGB'))
        # het groene balkje van Amir weg, ook waar het over het terras valt
        groen = ((rgb[..., 1].astype(int) - rgb[..., 0]) > 15).astype(np.uint8)
        rgb = cv2.inpaint(rgb, cv2.dilate(groen, np.ones((9, 9), np.uint8)), 6, cv2.INPAINT_TELEA)
        if n in EIGEN:                                 # een Grok-beeld zonder Amir en met een eigen verte: een eigen masker
            keep = EIGEN[n](rgb)
        else:
            keep = masker(rgb)
        # de voet met het puin: onder de kruin van de grond een zachte ellips om de voet heen, met de grond van Grok erin
        # (kluitjes, brokken), die zacht overloopt in de grond van het spel
        vx, rx, ry, xmax = VOET[n]
        yy, xx = np.mgrid[0:808, 0:1269]
        d = np.sqrt(((xx - vx) / rx) ** 2 + ((yy - KRUIN_GROND - 20) / ry) ** 2)
        voet = np.clip((1 - d) / 0.45, 0, 1)
        voet[:KRUIN_GROND - 4] = 0
        voet *= np.clip((xmax - xx) / 25, 0, 1)
        # de kruin van het terras: eerste rij in kolom SNEDE-200 die terras is
        col = keep[:, int(SNEDE - 200)]
        kruin = int(np.argmax(col > 0))
        cx0 = int(SNEDE - LINKS)
        xs = np.where((keep | (voet > 0.02))[:, cx0:].any(0))[0]
        cx1 = cx0 + int(xs.max()) + 6
        cy0 = max(0, kruin - 30)
        a = cv2.GaussianBlur(keep.astype(float), (0, 0), 1.0)
        a = np.maximum(a, voet)
        a[KRUIN_GROND + PUIN - 12:KRUIN_GROND + PUIN] *= np.linspace(1, 0, 12)[:, None]
        ramp = np.clip((np.arange(1269) - cx0) / RAMP, 0, 1)
        a = a * ramp[None, :]
        out = np.dstack([rgb, (a * 255).clip(0, 255).astype(np.uint8)])[cy0:KRUIN_GROND + PUIN, cx0:cx1]
        im = Image.fromarray(out, 'RGBA')
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        im.save(os.path.join(D, 'kop_%s.png' % n), optimize=True)
        meta[n] = {'rand': round((SNEDE - cx0) * k), 'kruin': round((kruin - cy0) * k), 'grond': round((KRUIN_GROND - cy0) * k),
                   'w': im.width, 'h': im.height}
    print('SG_KOP.maat =', json.dumps(meta))
    return meta


def masker(rgb):
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(float)
    dE = np.sqrt(((lab - bg) ** 2).sum(-1))
    rb = rgb[..., 0].astype(float) - rgb[..., 2]
    xs_ = np.arange(1269)[None, :]
    # klei, steen en gras zijn warmer dan de mauve verte en dan Amir; binnen het terras telt alles
    fg = ((dE > 20) & ((rb > 62) | (xs_ < SNEDE - 40)) & ((xs_ < SNEDE + 25) | (dE > 35))).astype(np.uint8)
    x0, y0, x1, y1 = AMIR
    fg[y0:y1, max(x0, int(SNEDE) + 40):x1] = 0
    # onder de kruin van de grond lijkt het terras op de grond erachter: daar het terras dichtvullen tot zijn rand
    rand = max(np.where(fg[r, :int(SNEDE) + 60])[0].max() for r in range(KRUIN_GROND - 30, KRUIN_GROND - 10))
    fg[KRUIN_GROND - 12:KRUIN_GROND + LOOP, :rand] = 1
    fg[KRUIN_GROND + LOOP:, :] = 0                # onder de looplijn blijft de grond van het spel staan
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    # gaatjes langs de rand dicht (een donkere schaduwrand telt anders niet als klei)
    dicht = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 21), np.uint8))
    fg[:, :int(SNEDE) + 40] = dicht[:, :int(SNEDE) + 40]
    # losse stukjes rechts van de snede die niet bij de voet liggen (resten van de oude Amir)
    rechts = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    fg[:KRUIN_GROND - 40, int(SNEDE) + 8:] = rechts[:KRUIN_GROND - 40, int(SNEDE) + 8:]
    # alleen wat aan het terras vastzit of vlak bij de voet ligt
    nlab, lbl, stats, _ = cv2.connectedComponentsWithStats(fg)
    keep = np.zeros_like(fg)
    for i in range(1, nlab):
        x, y, w, h, area = stats[i]
        if x < SNEDE - 100 or (area > 25 and y + h > KRUIN_GROND - 40 and x < SNEDE + 220):
            keep[lbl == i] = 1
    return keep




def masker_a(rgb):
    """De nieuwe A (uitgesleten klei, Grok zonder Amir): de klei is warmer dan de verte (R-B boven 60), per rij het stuk
    vanaf links; onder de kruin van de grond alleen de voet, die schuin uitloopt (geen grond ernaast)."""
    rb = rgb[..., 0].astype(int) - rgb[..., 2]
    lab = cv2.cvtColor(cv2.GaussianBlur(rgb, (0, 0), 2), cv2.COLOR_RGB2LAB).astype(float)
    verte = np.median(lab[:, 960:1260], axis=1)[:, None, :]          # per rij de kleur van de verte rechts
    anders = np.sqrt(((lab - verte) ** 2).sum(-1)) > 22
    warm = ((cv2.GaussianBlur(rb.astype(float), (0, 0), 2) > 60) | anders).astype(np.uint8)
    warm = cv2.morphologyEx(warm, cv2.MORPH_CLOSE, np.ones((5, 15), np.uint8))
    keep = np.zeros_like(warm)
    for r in range(KRUIN_GROND + LOOP):
        rij = warm[r]
        x, gat = 680, 0                            # de rand ligt rechts van 680: zoek vanaf daar het eind van de klei
        while x < rij.shape[0] and gat < 8:
            gat = 0 if rij[x] else gat + 1
            x += 1
        x -= gat
        if not rij[600:690].mean() > 0.6:            # boven het terras: lucht
            x = 0
        if r >= KRUIN_GROND - 6:
            x = min(x, int(805 + (r - KRUIN_GROND + 6) * 1.0))
        keep[r, :x] = 1
    return keep


EIGEN = {'B': masker_a, 'C': masker_a}   # B en C zonder Amir (opnieuw in Grok)


def schoon(pad, tot):
    """Per rij alleen het stuk dat aan de massa vastzit; losse resten rechts (de oude Amir, zijn speer) weg."""
    im = np.array(Image.open(pad))
    a = im[..., 3]
    for r in range(tot):                            # alleen boven de grond: daaronder ligt het puin los
        rij = a[r] > 40
        if not rij.any():
            continue
        x, gat = 0, 0
        while x < len(rij):
            gat = 0 if rij[x] else gat + 1
            if gat >= 5 and x > 30:
                break
            x += 1
        a[r, x:] = 0
    # de rechterrand glad volgen: wat er meer dan een paar pixels voorbij uitsteekt is een rest
    rechts = np.array([np.where(a[r] > 40)[0].max() if (a[r] > 40).any() else 0 for r in range(a.shape[0])])
    glad = np.array([np.percentile(rechts[max(0, r - 20):r + 21], 35) for r in range(len(rechts))])
    for r in range(tot):
        a[r, int(glad[r]) + 4:] = 0
    koud = (im[..., 0].astype(int) - im[..., 2]) < 30   # stukjes lucht uit de verte (klei heeft R-B rond 60)
    koud = cv2.dilate(koud.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    a[koud] = 0
    im[..., 3] = a
    Image.fromarray(im).save(pad)


if __name__ == '__main__':
    meta = bouw()
    for n in 'BC':
        schoon(os.path.join(D, 'kop_%s.png' % n), meta[n]['grond'] - 4)
