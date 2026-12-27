#!/usr/bin/env python3
"""Het bidden van de vuurspuwer (set `bid`, 27-12-2026): van de Grok-clip naar de bron voor bak.py, op dezelfde manier als de stoot.

    python3 tools/vuuramir/bid.py <werkmap>      schrijft part_bid.json en f/bid_*.png
    python3 tools/vuuramir/bak.py <werkmap> bid  bakt het vel en vuur.json; daarna zones.py bid en amulet.py

Hij houdt de fakkel met twee handen recht voor zijn gezicht en ademt, om een teamgenoot met de Impundulu Seed te wekken (ZHR in index.html).
Bron: karakters/amir/vuur/bron/bid/1_<beeld>.webp, uitsneden van 320 x 640 (x vanaf 455, y vanaf 64) uit de clip
ff5b59f9-30bf-4f76-82ef-67accd5eb8b6 op 1280 x 704, op een vlak van 768 x 702 gezet (224, 30). Dit zijn schermopnames zonder verlies.
In de clip laat hij de fakkel zakken; de weg omhoog is dat achterstevoren (RECEPT in bak.py).
"""
import json, os, sys
import cv2, numpy as np
import stoot as S

S.BRON = S.REPO + '/karakters/amir/vuur/bron/bid'
OX, OY = 224, 30
# per beeld: de vuist (x, y in de uitsnede), de hoek van de fakkel (0 is rechts, 90 omhoog), en de tweede vuist
P = {0: (137, 215, 90, 139, 196), 6: (137, 213, 90, 139, 194), 12: (138, 211, 89, 140, 192), 18: (139, 206, 87, 141, 188), 24: (139, 204, 86.5, 141, 186), 30: (139, 202, 86, 141, 184),
     36: (141, 201, 86, 143, 183), 42: (140, 202, 86.5, 142, 184), 48: (139, 205, 87.5, 141, 187), 54: (138, 209, 89, 140, 190), 60: (137, 213, 90, 139, 194),
     93: (110, 227, 105, 140, 278), 96: (93, 249, 124, None, None), 99: (107, 303, 149, None, None), 102: (139, 350, 187, None, None), 106: (160, 362, 209, None, None)}
Q = 0.8964                                        # bronpixel naar toolpixel: even hoog als de set rust
VOET, GR = 215 + OX, 564.6 + OY
CW, CH = S.CW, S.CH

if __name__ == '__main__':
    uit = sys.argv[1]; os.makedirs(uit + '/f', exist_ok=True); D = []
    dx, dy = S.MIDDEN - VOET * Q, S.GROND - GR * Q; M = np.float32([[Q, 0, dx], [0, Q, dy]])
    S.P = {(1, n): (x + OX, y + OY, h, 1) for n, (x, y, h, *_) in P.items()}
    for n, (vx, vy, h0, tx, ty) in P.items():
        o, (x, y, h, l), hp = S.lijf((1, n))
        x, y = vx + OX, vy + OY                   # de vuist zoals gemeten; alleen de hoek komt uit de stok
        # wat in de clip achtergrond was maar bij de vuist is opgevuld, wordt weer leeg
        b, g, r = [c.astype(int) for c in cv2.split(cv2.imread(f'{S.BRON}/1_{n:03d}.webp'))]
        leeg = (np.minimum(r, b) - g > 120); o[leeg, 3] = 0
        nn, lb, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 70).astype(np.uint8)); o[cv2.dilate((lb == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((3, 3))) == 0] = 0
        p = o.copy(); p[..., :3] *= p[..., 3:] / 255
        im = cv2.warpAffine(p, M, (CW, CH), flags=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:] / 255, 1e-3)
        bij = np.hypot(S.X - x, S.Y - y) < 27
        if tx and n < 90: bij |= np.hypot(S.X - tx - OX, S.Y - ty - OY) < 27   # twee vuisten om de fakkel
        huid = (bij & (p[..., 3] > 60) & (p[..., 2] < 135)).astype(np.uint8) * 255
        vim = im.copy(); vim[..., 3] = np.minimum(im[..., 3], cv2.warpAffine(huid, M, (CW, CH)))
        i = f'bid_{n:03d}'
        cv2.imwrite(f'{uit}/f/{i}.png', im.clip(0, 255).astype(np.uint8)); cv2.imwrite(f'{uit}/f/{i}_v.png', vim.clip(0, 255).astype(np.uint8))
        T = lambda a, b: [a * Q + dx, b * Q + dy]; fx, fy = T(x, y); kx, ky = T(*hp); v = [dict(p=[[fx / CW, fy / CH]] * 2, s=56 / CW)]
        if tx and n < 90: t2 = T(tx + OX, ty + OY); v.append(dict(p=[[t2[0] / CW, t2[1] / CH]] * 2, s=56 / CW))
        D.append(dict(orig=n, id=i, vim=1, voor=v, rootX=0, fist=[fx, fy], a=h, k=0 if n < 90 else 1 if n < 97 else 2, achter=False,
                      kal=dict(p=[kx, ky + 12], r=0, a='dicht', achter=False, g=[71, 70])))
        print(n, 'vuist', round(fx), round(fy), 'hoek', round(h, 1), 'kalebas', round(kx), round(ky + 12))
    # de weg omhoog is dezelfde weg terug: bak.py zoekt elk nummer na het vorige, dus alles staat er in de volgorde van RECEPT
    N = {d['orig']: d for d in D}; json.dump(dict(bid=[N[n] for n in (106, 102, 99, 96, 93, 0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 93, 96, 99, 102, 106)]), open(uit + '/part_bid.json', 'w'))
