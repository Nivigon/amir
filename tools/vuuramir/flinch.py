#!/usr/bin/env python3
"""De flinch van de vuurspuwer (set `flinch`, 26-12-2026): van de Grok-clip naar de bron voor bak.py, op dezelfde manier als de stoot.

    python3 tools/vuuramir/flinch.py <werkmap>      schrijft part_flinch.json en f/flinch_*.png
    python3 tools/vuuramir/bak.py <werkmap> flinch  bakt het vel en vuur.json; daarna zones.py flinch en amulet.py

Bron: karakters/amir/vuur/bron/flinch/1_<beeld>.webp, uitsneden van 768 x 702 (x vanaf 200, y vanaf 18) uit de clip
87688901-209f-4722-bbe4-45209674b48e op 1280 x 720. De hand is daar al op huidkleur gezet: Grok kleurde hem in beeld 22 rood.
Het zijn dezelfde beelden en hetzelfde tempo als de flinch van Mkuki en Bhubesi (FLINCH.ms), die hiervan zijn overgetrokken.
"""
import json, os, sys
import cv2, numpy as np
import stoot as S

S.BRON = S.REPO + '/karakters/amir/vuur/bron/flinch'
# per beeld: de vuist (x, y) en de hoek van de fakkel (0 is rechts, 180 links, tegen de klok in), en hoe lang hij te zien is
S.P = {(1, 20): (208, 315, 129.6, 1),
       (1, 22): (203, 348, 139.1, 1),
       (1, 24): (201, 407, 156.9, 1),
       (1, 26): (231, 489, 186.3, 1),
       (1, 27): (252, 514, 201.9, 1),
       (1, 71): (255, 500, 205.2, 1),
       (1, 74): (241, 480, 199.9, 1),
       (1, 77): (229, 459, 194.5, 1),
       (1, 82): (210, 414, 180.5, 1),
       (1, 87): (201, 370, 162.2, 1),
       (1, 92): (200, 333, 146.1, 1)}
Q = 0.807                                         # bronpixel naar toolpixel: even hoog als de set vecht
VOET, GR = 382, 639                               # het midden tussen de voeten en de grondlijn in de uitsnede
KAL = 12                                          # de kalebas hangt zoveel onder de sjerp
CW, CH = S.CW, S.CH

if __name__ == '__main__':
    uit = sys.argv[1]; os.makedirs(uit + '/f', exist_ok=True); D = []
    dx, dy = S.MIDDEN - VOET * Q, S.GROND - GR * Q; M = np.float32([[Q, 0, dx], [0, Q, dy]])
    for k in S.P:
        o, (x, y, h, l), hp = S.lijf(k)
        # naast de vuist vulde lijf de opening tussen hand en knie op: wat in de clip achtergrond of stok was, wordt weer leeg
        b, g, r = [c.astype(int) for c in cv2.split(cv2.imread(f'{S.BRON}/1_{k[1]:03d}.webp'))]; w = np.radians(h)
        langs, naast = (S.X - x) * np.cos(w) - (S.Y - y) * np.sin(w), np.abs((S.X - x) * np.sin(w) + (S.Y - y) * np.cos(w))
        bij = np.hypot(S.X - x, S.Y - y) < 85
        leeg = bij & (np.minimum(r, b) - g > 90)
        if k[1] in (26, 74, 77): leeg |= (langs < -17) & (langs > -60) & (naast < 13) & ~((b > r * 1.3) & (b > g * 1.1)) & ~((r > g * 1.4) & (r > b * 1.4))
        o[leeg, 3] = 0; n, lb, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 70).astype(np.uint8)); o[cv2.dilate((lb == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((3, 3))) == 0] = 0
        p = o.copy(); p[..., :3] *= p[..., 3:] / 255
        im = cv2.warpAffine(p, M, (CW, CH), flags=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:] / 255, 1e-3)
        huid = ((p[..., 2] > p[..., 1] * 1.15) & (p[..., 2] < 125) & (np.hypot(S.X - x, S.Y - y) < 24)).astype(np.uint8) * 255
        vim = im.copy(); vim[..., 3] = np.minimum(im[..., 3], cv2.warpAffine(cv2.dilate(huid, np.ones((3, 3))), M, (CW, CH)))
        i = f'flinch_{k[1]:03d}'
        cv2.imwrite(f'{uit}/f/{i}.png', im.clip(0, 255).astype(np.uint8)); cv2.imwrite(f'{uit}/f/{i}_v.png', vim.clip(0, 255).astype(np.uint8))
        T = lambda a, b: [a * Q + dx, b * Q + dy]; fx, fy = T(x, y); kx, ky = T(*hp)
        D.append(dict(orig=k[1], id=i, vim=1, voor=[dict(p=[[fx / CW, fy / CH]] * 2, s=40 / CW)], rootX=0, fist=[fx, fy], a=h, k=2, achter=False,
                      kal=dict(p=[kx, ky + KAL], r=0, a='dicht', achter=False, g=[71, 70])))
        print(k[1], 'vuist', round(fx), round(fy), 'hoek', round(h, 1), 'kalebas', round(kx), round(ky + KAL))
    json.dump(dict(flinch=D), open(uit + '/part_flinch.json', 'w'))
