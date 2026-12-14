#!/usr/bin/env python3
"""De kelder van voren en de aanbouw (KVOOR) uit de Grok-platen op wit, klaar voor het spel. Zie notities/kelder-voor.md.

  python3 tools/kelder_voor_knip.py

Uit:
  design/stad/aanbouw/aanbouw_b.png      ontwerp 2 van het vel (verhoogd midden, band met driehoekjes), het midden
                                         opgerekt tot de maat naast het losse huis van de Water Court, kleur als dat huis
  design/stad/kelder_voor/dicht.png      de dichte kelder met zijn schaduw op de muur, de contactschaduw op de straat en
                                         een stenen drempel (zoals in de proef van tools/kelder_voor_proef.py --licht)
Het print de maten voor KVOOR in de HTML (canvas, grondlijn, hoogte van de kelder). Daarna gen-offline-manifest.py.
De kleuren komen uit een schermbeeld van de Water Court overdag (de leem van het losse huis en de straat), in BGR."""
import os, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VEL = os.path.join(ROOT, 'design/stad/aanbouw/bron/grok-image-dcd3172d-868a-49b1-b5c1-0210a2536910.jpg')
DICHT = os.path.join(ROOT, 'design/stad/kelder_voor/bron/grok-image-f828dea6-2b61-49a1-81c3-8f3aaafdf867.jpg')
MUUR = np.array([186., 200., 220.])      # de leem van het losse huis onderaan
VLOER = np.array([157., 177., 201.])     # de straat van het hof
AANBOUW_BH = 0.81                        # breedte / hoogte van de aanbouw (205 + 16 px breed op 1,5 Amir hoog in de proef)
KELDER_AMIR = 0.65                       # de kelder (de leemrand) is zo hoog als deel van Amir

def knip(im):
    wit = (255 - im.astype(np.int16)).max(2) < 40
    lab = cv2.connectedComponents(wit.astype(np.uint8), connectivity=4)[1]
    rl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    al = (~(np.isin(lab, list(rl)) & wit)).astype(np.uint8) * 255
    al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), np.uint8)), (3, 3), 0)
    ys, xs = np.where(al > 10)
    return im[ys.min():ys.max()+1, xs.min():xs.max()+1].astype(np.float32), al[ys.min():ys.max()+1, xs.min():xs.max()+1]

def stem(im, al, doel):
    px = im[al > 200].reshape(-1, 3); licht = px[px.sum(1) > np.percentile(px.sum(1), 60)]
    return np.clip(im * (doel / np.median(licht, 0)), 0, 255)

def vel_stuk(i):
    im = cv2.imread(VEL); vol = ~((255 - im.astype(np.int16)).max(2) < 25).all(0); xs = np.where(vol)[0]
    gr, s0, p = [], xs[0], xs[0]
    for x in xs[1:]:
        if x - p > 8: gr.append((s0, p)); s0 = x
        p = x
    gr.append((s0, p)); a0, a1 = gr[i - 1]; return im[:, a0:a1 + 1]

def schrijf(pad, im, al):
    out = np.dstack([np.clip(im, 0, 255).astype(np.uint8), al.astype(np.uint8)])
    cv2.imwrite(pad, out); print(pad, out.shape[1], 'x', out.shape[0])

# ---- de aanbouw: ontwerp 2, de afgesneden kant links (tegen het huis), het midden opgerekt ----
im, al = knip(vel_stuk(2)); im, al = im[:, 3:], al[:, 3:]          # een strookje van de afgesneden kant eraf: een strakke rand
al[:, :2] = np.maximum(al[:, :2], (al[:, 2:3] > 128) * 255)        # de linkerrand helemaal dicht waar de muur is
im = stem(im, al, MUUR)
H, w = im.shape[:2]; W = int(round(AANBOUW_BH * H)); k = int(w * 0.3); mid = max(W - 2 * k, 4)
im = np.hstack([im[:, :k], cv2.resize(im[:, k:w-k], (mid, H)), im[:, w-k:]])
al = np.hstack([al[:, :k], cv2.resize(al[:, k:w-k], (mid, H)), al[:, w-k:]])
schrijf(os.path.join(ROOT, 'design/stad/aanbouw/aanbouw_b.png'), im, al)

# ---- de kelder, dicht: leemrand iets donkerder dan de aanbouw, met schaduw en drempel ----
im, al = knip(cv2.imread(DICHT)); h, w = im.shape[:2]
hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2HSV)
leem = ((hsv[..., 1] < 75) & (hsv[..., 2] > 150)).astype(np.float32)
leem = cv2.GaussianBlur(cv2.morphologyEx(leem, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), (0, 0), 1.5)[..., None]
rand = im[(leem[..., 0] > 0.8) & (al > 200)]; fr = MUUR * 0.95 / np.median(rand, 0)
im = leem * np.clip(im * fr, 0, 255) + (1 - leem) * im
A = h / KELDER_AMIR                                                 # een Amir in bronpixels
mL, mR, mT, mB = int(0.12 * A), int(0.06 * A), int(0.03 * A), int(0.06 * A)   # rand voor schaduw en drempel
CW, CH = w + mL + mR, h + mT + mB; x0, y0 = mL, mT; grond = y0 + h  # grond: de onderkant van de kelder, op de muurvoet
# de schaduw op de muur (zon rechts, dus iets naar links en omhoog) en de contactschaduw op de straat
sch = np.zeros((CH, CW), np.float32)
ox, oy = int(10 / 182 * A), int(2 / 182 * A)
sch[y0 - oy:y0 - oy + h, x0 - ox:x0 - ox + w] = al / 255.0
sch = cv2.GaussianBlur(sch, (0, 0), 4 / 182 * A)
cv2.ellipse(sch, (int(x0 + w / 2 - 6 / 182 * A), int(grond + 2 / 182 * A)), (int(w * 0.56), int(7 / 182 * A)), 0, 0, 360, 1.0, -1)
sch = cv2.GaussianBlur(sch, (0, 0), 3 / 182 * A)
sa = 0.5 * np.clip(sch, 0, 1)                                       # zwart met deze dekking
# de kelder erover
kim = np.zeros((CH, CW, 3), np.float32); kal = np.zeros((CH, CW), np.float32)
kim[y0:y0+h, x0:x0+w] = im; kal[y0:y0+h, x0:x0+w] = al / 255.0
# de drempel: een strook donkerdere steen over de overgang naar de straat, met voegen en een lichte bovenrand
dw, dh = int(w * 1.08), max(3, int(7 / 182 * A)); dx = int(x0 + w / 2 - dw / 2); dy = grond - int(4 / 182 * A)
steen = np.tile(VLOER * np.array([0.72, 0.74, 0.78]), (dh, dw, 1)).astype(np.float32)
steen += np.random.default_rng(3).normal(0, 6, steen.shape)
steen[:max(1, dh // 6)] *= 1.25; steen[-max(1, dh // 6):] *= 0.7
voeg = int(26 / 182 * A)
for x in range(int(22 / 182 * A), dw - 5, voeg): steen[:, x:x + max(1, voeg // 20)] *= 0.75
kim[dy:dy+dh, dx:dx+dw] = steen; kal[dy:dy+dh, dx:dx+dw] = 1.0
# samen: schaduw onder, kelder en drempel erover
uitA = kal + sa * (1 - kal)
uitC = (kim * kal[..., None]) / np.maximum(uitA, 1e-4)[..., None]
# op de helft: de bron is veel groter dan de kelder ooit op het scherm staat (0,65 Amir)
KS = 0.5; KW, KH = int(round(CW * KS)), int(round(CH * KS))
uitC = cv2.resize(uitC, (KW, KH), interpolation=cv2.INTER_AREA); uitA = cv2.resize(uitA, (KW, KH), interpolation=cv2.INTER_AREA)
schrijf(os.path.join(ROOT, 'design/stad/kelder_voor/dicht.png'), uitC, uitA * 255)
print('KVOOR: kelder canvas [%d, %d], grond %d, hoog %d (de leemrand), midden %d' % (KW, KH, round(grond * KS), round(h * KS), round((x0 + w // 2) * KS)))
