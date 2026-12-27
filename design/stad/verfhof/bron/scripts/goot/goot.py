#!/usr/bin/env python3
"""Knipt de goot, de spuwer en de spoelvaas van Kofara uit de Grok-originelen in design/stad/verfhof/bron/ (1792x1008).

Uit:  brug/goot.webp, aankleding/spuwer.webp en aankleding/spoelvaas.webp, met hun zachte schaduw erin; de png's in bron/platen/.
Het print de maten in Amir voor VERFHOF.stukken (de plaat is groter dan het stuk zelf: er zit ruimte voor de schaduw omheen).

    python3 design/stad/verfhof/bron/scripts/goot/goot.py

Daarna: python3 tools/gen-offline-manifest.py. Vereist opencv en numpy."""
import os, cv2, numpy as np
BRON = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); HOF = os.path.dirname(BRON)
A = 486                                              # px per Amir in de platen (het spel tekent 200 tot 330)
lees = lambda n: cv2.imread(os.path.join(BRON, n)).astype('float32')
lab = lambda q: cv2.cvtColor(q / 255, cv2.COLOR_BGR2Lab)
bgr = lambda q: (cv2.cvtColor(q.astype('float32'), cv2.COLOR_Lab2BGR) * 255).clip(0, 255)
def kies(m, k):                                      # het masker schaalt mee, zonder rand van de oude achtergrond
    return cv2.resize(m, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
def zet(pad, kleur, a, scha, k, uit_a):              # kleur en masker op maat, de schaduw eronder, en bewaren
    c, a2 = kies(kleur * a[..., None], k), kies(a, k); s = kies(scha, k) * (1 - a2)
    al = a2 + s; rgb = c / np.maximum(al, 1e-4)[..., None]                       # de schaduw is zwartbruin, dus die telt bijna nul mee
    im = np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8')
    os.makedirs(os.path.join(BRON, 'platen', os.path.dirname(pad)), exist_ok=True)
    cv2.imwrite(os.path.join(BRON, 'platen', pad + '.png'), im)
    from PIL import Image
    Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).save(os.path.join(HOF, pad + '.webp'), quality=92, alpha_quality=100, method=6)
    print(pad, im.shape[1], im.shape[0], 'b', round(im.shape[1] / uit_a, 4), 'h', round(im.shape[0] / uit_a, 4))

# ---- de goot: omtrek vanaf de voet van het muurtje; 205 px recht stuk eruit, zodat het eind vanaf de straat in beeld blijft
s = lees('goot_droog_grok_7d758f28-2f0c-42ca-a4db-3e1bc32e9e6c.jpg')
P = [(900,162),(885,240),(870,305),(856,355),(845,390),(841,410),(842,450),(850,462),(866,465),(882,467),(893,477),(904,492),(912,508),(918,528),(920,548),(920,730),(921,811),(935,822),(957,832),(968,844),(980,855),(996,865),(1015,872),
     (1050,877),(1090,870),(1106,863),(1120,855),(1131,845),(1140,837),(1170,825),(1181,812),(1182,775),(1178,690),(1177,555),(1179,533),(1183,515),(1189,499),(1196,486),(1203,475),(1212,467),(1240,462),(1248,450),(1249,405),(1245,380),(1235,350),(1217,290),(1202,230),(1190,162)]
m = np.zeros(s.shape[:2], 'uint8'); cv2.fillPoly(m, [np.array(P) * 16], 255, cv2.LINE_AA, 4); m = cv2.GaussianBlur(m, (5, 5), 0).astype('float32') / 255
C, F, a0 = 205, 32, 595
def kort(q):
    o = np.concatenate([q[:a0], q[a0 + C:]], 0)
    for i in range(F): t = (i + .5) / F; o[a0 - F + i] = q[a0 - F + i] * (1 - t) + q[a0 - F + i + C] * t
    return o
s, m = kort(s), kort(m)
# omkleuren naar de brugrand van Kofara; de verf wordt iets voller
L = lab(s); w = np.clip((cv2.GaussianBlur(L[..., 2], (3, 3), 0) - 3) / 12, 0, 1); st = (m > .95) & (w > .9); g = L[st].mean(0)
N = np.dstack([(L[..., 0] - g[0]) * .95 + 51, (L[..., 1] - g[1]) * .8 + 9.8, (L[..., 2] - g[2]) * .8 + 27.6])
V = np.dstack([L[..., 0] * .88, L[..., 1] * .9 + 1.5, L[..., 2] * 1.15 - 3]); s = bgr(N * w[..., None] + V * (1 - w[..., None]))
y, x = np.where(m > .03); p = 44; t, l, r, o = y.min(), x.min() - p, x.max() + p, y.max() + p
sh = cv2.GaussianBlur(np.roll(m, (14, 12), (0, 1)), (45, 45), 0) * .42; sh[:t + 8] = 0
k = .61 * A / (x.max() - x.min() + 1); print('goot: schaal', round(k, 3), 'steen', g.round(1), 'rand om de goot (Amir)', round(p * k / A, 4))
zet('brug/goot', s[t:o, l:r], m[t:o, l:r], sh[t:o, l:r], k, A)

# ---- de spuwer: open stenen goot op een houten balk, zonder water en zonder de blauwe vlekken op de muur
s = lees('spuwer_grok_1f9a5a8e-dd87-49b8-ad34-d2357f01ca26.jpg').astype('uint8'); f = 1792 / 1248
D = lambda pts: (np.array(pts) * f * 8).round().astype(int)
m = np.zeros(s.shape[:2], 'uint8'); steen = [(938,279),(941,276),(1005,256.5),(1075,234),(1149,210.5),(1173,212),(1211,215),(1215,222),(1215,248),(1213,253),(1201,258),(1175,264),(1133,280),(1075,302),(1005,330),(999,332),(985,331.5),(949,325.5),(941.5,320),(939,300)]
hout = [(1077,301),(1101,293),(1133,281),(1172,287),(1173.5,294),(1173,309),(1165,316.5),(1151,314.5),(1105,306)]; steen, hout = np.array(steen) / f, np.array(hout) / f
for q in (steen, hout): cv2.fillPoly(m, [D(q)], 255, cv2.LINE_AA, 3)
m = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), 'uint8')), (3, 3), 0)
# het water eruit: de voorkant krijgt de steen van ernaast (gespiegeld), de bodem van de geul wordt droge steen
o = s.copy(); w = np.zeros(s.shape[:2], 'uint8'); boog = [(956,308),(962,311),(970,312.5),(977,311),(983,306)]
cv2.fillPoly(w, [(np.array(boog + [(983,342),(956,342)]) * 16).astype(int)], 255, cv2.LINE_AA, 4); w = (cv2.GaussianBlur(w, (3, 3), 0).astype('float32') / 255)[..., None]
sp = o.copy(); sp[300:345, 954:985] = o[302:347, 983:1014]; s = (sp * w + o * (1 - w)).astype('uint8')
rand = np.zeros(s.shape[:2], 'uint8'); cv2.polylines(rand, [(np.array(boog) * 16).astype(int)], False, 255, 1, cv2.LINE_AA, 4); rand = rand[..., None] / 255 * .55; s = (s * (1 - rand) + np.array([130, 172, 205]) * rand).astype('uint8')
L = lab(s.astype('float32')); bw = np.zeros(s.shape[:2], 'float32'); bw[286:313, 949:993] = 1; bw = cv2.GaussianBlur(bw, (5, 5), 0) * (1 - w[..., 0]) * np.clip((14 - L[..., 2]) / 8, 0, 1)
L[..., 0] = L[..., 0] * (1 - bw) + np.minimum(L[..., 0] * .8, 38) * bw; L[..., 1] = L[..., 1] * (1 - bw) + 6 * bw; L[..., 2] = L[..., 2] * (1 - bw) + 18 * bw; s = bgr(L).astype('uint8')
L = lab(s.astype('float32')); g = L[m > 200].mean(0); L[..., 0] += 1; L[..., 1] += 8.8 - g[1]; L[..., 2] += 24.5 - g[2]; s = bgr(L); m = m.astype('float32') / 255
# zijn schaduw op de torenmuur: alleen rechts van de rand van de toren
sh = np.zeros(m.shape, 'uint8'); cv2.fillPoly(sh, [D([(810,180),(847,158),(858,169),(861,206),(833,250),(805,266)])], 255, cv2.LINE_AA, 3); sh = cv2.GaussianBlur(sh, (33, 33), 0).astype('float32') / 255 * .42
yy, xx = np.mgrid[:m.shape[0], :m.shape[1]] / f; sh *= np.clip((xx - (821 - (yy - 172) * .075)) * 1.5, 0, 1)
b = [int(v * f) for v in (140, 280, 640, 880)]; k = .6412 / f * (A / 202.8)
zet('aankleding/spuwer', s[b[0]:b[1], b[2]:b[3]], m[b[0]:b[1], b[2]:b[3]], sh[b[0]:b[1], b[2]:b[3]], k, A)

# ---- de spoelvaas met de zigzagband: de middelste van de drie op wit
s = lees('spoelvaas_grok_bd804b10-6b60-4140-bf48-10a08102ffc2.jpg'); w = (s.min(2) > 228).astype('uint8') * 255
g = cv2.copyMakeBorder(w, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=255); mk = np.zeros((g.shape[0] + 2, g.shape[1] + 2), 'uint8'); cv2.floodFill(g, mk, (0, 0), 128)
n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx((g[1:-1, 1:-1] != 128).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')))
b3 = sorted([i for i in range(1, n) if st[i, 4] > 20000], key=lambda i: st[i, 0]); assert len(b3) == 3, len(b3)
m = cv2.GaussianBlur(cv2.erode((l == b3[1]).astype('uint8') * 255, np.ones((3, 3), 'uint8'), iterations=4), (5, 5), 0).astype('float32') / 255
L = lab(s); L[..., 0] *= 1.1; L[..., 1] -= 2; L[..., 2] += 2; s = bgr(L)
y, x = np.where(m > .03); p = 60; t, o, q, r = y.min(), y.max() + 34, x.min() - p, x.max() + p; k = .6 * A / (y.max() - y.min() + 1)
sh = np.zeros(m.shape, 'float32'); cv2.ellipse(sh, (int(x.min() * .43 + x.max() * .57) + 14, int(y.max()) - 8), (int((x.max() - x.min()) * .40), 22), 0, 0, 360, 1, -1); sh = cv2.GaussianBlur(sh, (45, 45), 0) * .5
print('vaas: rand links en onder (Amir)', round(p * k / A, 4), round(33 * k / A, 4))
zet('aankleding/spoelvaas', s[t:o, q:r], m[t:o, q:r], sh[t:o, q:r], k, A)
