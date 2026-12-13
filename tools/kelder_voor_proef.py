#!/usr/bin/env python3
"""Proefbeeld (geen code in het spel): de Water Court van Ishmul (Stad 18) bij het huis van Duka, met een aanbouw tegen de
linkerkant van zijn huis en de kelder ervoor. De luifel van Duka blijft ervoor. Zie notities/kelder-voor.md.

  python3 tools/kelder_voor_proef.py --aanbouw 2 --kelder dicht --licht
  python3 tools/kelder_voor_proef.py --aanbouw 2 --kelder open --licht

  --aanbouw  1, 2 of 3 (het ontwerp uit het Grok-vel) of een pad naar een eigen plaat op wit
  --kelder   dicht, open of een pad naar een eigen plaat op wit
  --ah       hoogte aanbouw in Amir (1.5), --kh hoogte kelder in Amir (0.65), --kx midden kelder op het scherm (832)
  --links    linkerkant aanbouw (745); de rechterkant ligt tegen het huis van Duka
  --licht    schaduw op muur en straat, leemrand op de kleur van de aanbouw, losse stenen drempel
  --hout     hout ook nog omkleuren naar de deur van Duka (niet nodig voor de goedgekeurde platen)
Uit: /tmp/kelder_proef/<naam>.png. Het basisbeeld is 1536x864 met HUD weg; Amir is er 163 px hoog."""
import argparse, os, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = os.path.join(ROOT, 'design/stad/kelder_voor')
VEL = os.path.join(ROOT, 'design/stad/aanbouw/bron/grok-image-dcd3172d-868a-49b1-b5c1-0210a2536910.jpg')
KELDERS = {'dicht': os.path.join(K, 'bron/grok-image-f828dea6-2b61-49a1-81c3-8f3aaafdf867.jpg'),
           'open': os.path.join(K, 'bron/grok-image-f1464eae-9d38-46da-bcbe-297a5a583f32.jpg')}
AMIR_H, DUKA_X, BODEM = 163, 956, 706
ap = argparse.ArgumentParser(); ap.add_argument('--aanbouw'); ap.add_argument('--kelder')
ap.add_argument('--ah', type=float, default=1.5); ap.add_argument('--kh', type=float, default=0.65)
ap.add_argument('--kx', type=float, default=832); ap.add_argument('--links', type=int, default=745)
ap.add_argument('--uit'); ap.add_argument('--schaalref', help='dichte versie: zelfde schaal en onderkant als die'); ap.add_argument('--hout', action='store_true', help='hout omkleuren naar de deur van Duka'); ap.add_argument('--licht', action='store_true', help='schaduw, warmer hout, gedempte rand, drempel'); ap.add_argument('--basis', default=os.path.join(K, 'proef/basis_zonder_potten.jpg')); a = ap.parse_args()
if a.kelder in KELDERS:
    if a.kelder == 'open' and not a.schaalref: a.schaalref = KELDERS['dicht']   # open op dezelfde schaal als dicht
    a.kelder = KELDERS[a.kelder]
basis = cv2.imread(a.basis); b = basis.copy().astype(np.float32)

def knip(pad):
    im = cv2.imread(pad) if isinstance(pad, str) else pad; wit = (255 - im.astype(np.int16)).max(2) < 40
    lab = cv2.connectedComponents(wit.astype(np.uint8), connectivity=4)[1]
    rl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    al = (~(np.isin(lab, list(rl)) & wit)).astype(np.uint8) * 255
    al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), np.uint8)), (3, 3), 0)
    ys, xs = np.where(al > 10); return im[ys.min():ys.max()+1, xs.min():xs.max()+1], al[ys.min():ys.max()+1, xs.min():xs.max()+1]

MUUR = np.median(basis[290:380, 1110:1180].reshape(-1, 3), 0)          # leem van Duka, rechts van het speerrek
def stem(im, al):
    px = im[al > 200].reshape(-1, 3).astype(np.float32); licht = px[px.sum(1) > np.percentile(px.sum(1), 60)]
    f = MUUR / np.median(licht, 0); return np.clip(im * f, 0, 255)

def plak(im, al, x0, y0):
    h, w = im.shape[:2]; f = (al.astype(np.float32) / 255)[..., None]
    b[y0:y0+h, x0:x0+w] = im * f + b[y0:y0+h, x0:x0+w] * (1 - f)

def vel_stuk(i):
    # het Grok-vel met drie aanbouwen: knip op de witte kolommen ertussen
    im = cv2.imread(VEL); vol = ~((255 - im.astype(np.int16)).max(2) < 25).all(0); xs = np.where(vol)[0]
    gr, s0, p = [], xs[0], xs[0]
    for x in xs[1:]:
        if x - p > 8: gr.append((s0, p)); s0 = x
        p = x
    gr.append((s0, p)); a0, a1 = gr[i - 1]; return im[:, a0:a1 + 1]

if a.aanbouw:
    im, al = knip(vel_stuk(int(a.aanbouw)) if a.aanbouw in ('1', '2', '3') else a.aanbouw); im, al = im[:, ::-1], al[:, ::-1]; im = stem(im, al)       # gespiegeld, kleur als de muur: de afgesneden kant tegen Duka
    H = int(a.ah * AMIR_H); s = H / im.shape[0]
    im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); al = cv2.resize(al, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    W = DUKA_X - a.links; w = im.shape[1]; k = int(w * 0.3)            # midden oprekken of krimpen, randen blijven gelijk
    mid = max(W - 2 * k, 4)
    im = np.hstack([im[:, :k], cv2.resize(im[:, k:w-k], (mid, H)), im[:, w-k:]]); al = np.hstack([al[:, :k], cv2.resize(al[:, k:w-k], (mid, H)), al[:, w-k:]])
    plak(im, al, DUKA_X - im.shape[1], BODEM - 6 - H)
    # luifel en hekje van Duka weer ervoor
    r = basis[395:530, 800:DUKA_X].astype(np.int16); B, G, R = r[..., 0], r[..., 1], r[..., 2]
    m = (B >= R - 12).astype(np.uint8) * 255   # alleen de luifel en het hekje
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    m[452-395:512-395, 836-800:] = 255                                 # de luifel zelf is dicht
    m = cv2.GaussianBlur(m, (3, 3), 0)
    plak(basis[395:530, 800:DUKA_X].astype(np.float32), m, 800, 395)
if a.kelder:
    im, al = knip(a.kelder); im = im if a.licht else stem(im, al); s = a.kh * AMIR_H / (knip(a.schaalref)[0].shape[0] if a.schaalref else im.shape[0])
    im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); al = cv2.resize(al, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    x0, y0 = int(a.kx - im.shape[1] / 2), BODEM - im.shape[0]; h, w = im.shape[:2]
    if a.licht:
        # kleur: leemrand iets donkerder, hout warmer (richting de deuren van Duka)
        hsv = cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV)
        leem = ((hsv[..., 1] < 75) & (hsv[..., 2] > 150)).astype(np.float32)          # leem: bleek en licht, de rest is hout en ijzer
        leem = cv2.GaussianBlur(cv2.morphologyEx(leem, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), (0, 0), 1.5)[..., None]
        rand = im[(leem[..., 0] > 0.8) & (al > 200)]; fr = MUUR * 0.95 / np.median(rand, 0)   # rand net iets donkerder dan de aanbouw
        if a.hout:
            # hout: kleur en contrast van de deur van Duka (bovendeur, Lab: gemiddelde en spreiding per kanaal)
            deur = cv2.cvtColor(basis[285:440, 995:1075], cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
            lab = cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
            hp = (leem[..., 0] < 0.2) & (al > 200); src = lab[hp]
            lab2 = (lab - src.mean(0)) / (src.std(0) + 1e-3) * deur.std(0) + deur.mean(0)
            hout = cv2.cvtColor(np.clip(lab2, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
        else:
            hout = im
        im = leem * np.clip(im * fr, 0, 255) + (1 - leem) * hout
        # schaduw op de muur: de vorm iets naar links (zon rechts), zacht
        sch = np.zeros(b.shape[:2], np.float32); sch[y0-2:y0-2+h, x0-10:x0-10+w] = al / 255.0
        sch = cv2.GaussianBlur(sch, (0, 0), 4)
        # contactschaduw op de straat, onder en links van de kelder
        cv2.ellipse(sch, (int(a.kx) - 6, BODEM + 2), (int(w * 0.56), 7), 0, 0, 360, 1.0, -1)
        sch = cv2.GaussianBlur(sch, (0, 0), 3)
        b[:] = b * (1 - 0.5 * np.clip(sch, 0, 1))[..., None]
    plak(im, al, x0, y0)
    if a.licht:
        # losse drempel: een strook donkerdere steen over de overgang naar de straat
        dw, dh = int(w * 1.08), 7; dx = int(a.kx - dw / 2); dy = BODEM - 4
        steen = b[dy+12:dy+12+dh, dx:dx+dw] * np.array([0.72, 0.74, 0.78])
        steen += np.random.default_rng(3).normal(0, 6, steen.shape)
        steen[0] = steen[0] * 1.25                    # lichte bovenrand: het licht valt op de kant
        steen[-1] = steen[-1] * 0.7
        for x in range(dx + 22, dx + dw - 5, 26): steen[:, x - dx] *= 0.75   # voegen tussen de stenen
        b[dy:dy+dh, dx:dx+dw] = np.clip(steen, 0, 255)
out = b.astype(np.uint8)
naam = a.uit or 'aanbouw%s_%s' % (a.aanbouw, os.path.splitext(os.path.basename(a.kelder or 'geen'))[0][11:19])
cv2.putText(out, naam, (20, 840), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2, cv2.LINE_AA)
naam = os.path.basename(naam)
os.makedirs('/tmp/kelder_proef', exist_ok=True); cv2.imwrite(f'/tmp/kelder_proef/{naam}.png', out); print(f'/tmp/kelder_proef/{naam}.png')
