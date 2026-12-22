# Bibi Shani met een amulet (Tom, 20-12-2026): vier Grok-clips (karakters/shani/bron/amulet*.mp4) naar losse frames,
# op hetzelfde doek als haar andere clips (tools/shani_knip.py: 299x420, grond rij 401, voeten rond x 168).
# python3 tools/shani_amulet_knip.py
#
# Houding "amulet": met beide handen een amulet voor de borst, de kalebas aan haar riem (Grok c9b70fdd-1b1c-4c55-b4ad-6dff233c2996).
# Alle amuletclips beginnen of eindigen daar, dus ze sluiten op elkaar aan. Het amulet is vlak groen (#00FF00): het spel
# tekent het echte item eroverheen; waar het zit staat per beeld in karakters/shani/amulet.json.
# - amulet_praten:     88d7ba6c-ae87-442b-99cd-1dbbe66a9e96, begint en eindigt in de houding amulet (praten, knikjes)
# - amulet_ritueel:    944e56ef-7b31-48c8-b6e8-7fea6cc6a02f, van de houding amulet naar haar rusthouding (idle_00): ogen
#                      dicht, amulet naar de lippen, handen open naar voren (het loslaten), kalebas terug in de hand
# - amulet_bestuderen: 58639905-c97d-4d20-bb94-dfab2aec9cc8 (heen, naar het piekbeeld ceb8307b-3958-45ef-ab8c-a7fcddd1fdf2:
#                      in een hand omhoog, bestuderend) en fa2e06f6-691c-4421-8b46-894858483f3e (terug naar de houding amulet)
# Uitlijnen: het ritueel met zijn laatste beeld op de rusthouding (idle-clipbeeld 26 van f1763208); het eerste beeld van
# het ritueel is dan de houding amulet, en praten en bestuderen worden met hun eerste beeld daarop gelegd (grootste overlap
# van het silhouet). Bestuderen terug sluit op het laatste beeld van bestuderen heen. Het eind van het ritueel vloeit over
# in de rusthouding.
import os, glob, json
import numpy as np
import shani_knip as K

CLIPS = {'praten': '88d7ba6c', 'ritueel': '944e56ef', 'heen': '58639905', 'terug': 'fa2e06f6'}
# welke clipbeelden (24 fps): heen houdt lang stil op het piekbeeld, terug ook aan het begin; samen een kort bestuderen
DEEL = {'praten': (0, 145), 'ritueel': (0, 145), 'heen': (0, 80), 'terug': (28, 145)}

def mp4(gid): return next(m for m in glob.glob(os.path.join(K.BRON, '*.mp4')) if gid in os.path.basename(m))

def leg_clip(F, idx, doel):
    import cv2
    s, tx, ty = K.leg(K.masker(F[idx]), doel)
    A = np.float32([[s, 0, tx], [0, s, ty]])
    print('   schaal %.4f verschuiving %.1f %.1f' % (s, tx, ty))
    return [K.key(cv2.warpAffine(f, A, (928, 928), borderValue=(255, 0, 255))) for f in F]

def silhouet(rgba): return (rgba[..., 3] > 128).astype(np.uint8)

def groen(rgba):
    # het amulet in doekpixels: midden en breedte, of None (verborgen achter haar hand)
    f = rgba[..., :3].astype(int)
    g = (f[..., 1] - np.maximum(f[..., 0], f[..., 2]) > 60) & (rgba[..., 3] > 128)
    if g.sum() < 4: return None
    ys, xs = np.nonzero(g)
    return [round(float(xs.mean()), 1), round(float(ys.mean()), 1), int(xs.max() - xs.min() + 1)]

def main():
    rust = K.frames(mp4(K.REF[0]))[K.REF[1]]
    ref = K.masker(rust)
    print('ritueel'); R = K.frames(mp4(CLIPS['ritueel']))
    import cv2
    s, tx, ty = K.leg(K.masker(R[-1]), ref)
    A = np.float32([[s, 0, tx], [0, s, ty]]); print('   schaal %.4f verschuiving %.1f %.1f' % (s, tx, ty))
    R = [K.key(cv2.warpAffine(f, A, (928, 928), borderValue=(255, 0, 255))) for f in R]
    houding = silhouet(R[0])
    print('praten'); P = leg_clip(K.frames(mp4(CLIPS['praten'])), 0, houding)
    print('bestuderen heen'); H = leg_clip(K.frames(mp4(CLIPS['heen'])), 0, houding)
    print('bestuderen terug'); T = K.frames(mp4(CLIPS['terug']))
    T = leg_clip(T, DEEL['terug'][0], silhouet(H[DEEL['heen'][1] - 1]))
    rk = K.key(rust)
    R = R[slice(*DEEL['ritueel'])]
    for j in range(8): k = len(R) - 8 + j; R[k] = K.mix(R[k], rk, (j + 1) / 8)      # eind: haar rusthouding
    seqs = {'amulet_praten': P[slice(*DEEL['praten'])], 'amulet_ritueel': R,
            'amulet_bestuderen': H[slice(*DEEL['heen'])] + T[slice(*DEEL['terug'])]}
    info = {}
    for naam, seq in seqs.items():
        K.schrijf(naam, seq)
        sc = K.DOEL_H / K.CH
        pos = []
        for f in seq[::2]:
            g = groen(f)
            pos.append(None if g is None else [round((g[0] - K.CX0) * sc, 1), round((g[1] - K.CY0) * sc, 1), round(g[2] * sc, 1)])
        info[naam] = pos
    uit = os.path.join(K.MAP, 'amulet.json')
    with open(uit, 'w') as fh:
        json.dump({'uitleg': 'per clip per beeld het groene amulet in doekpixels (299x420, grond 401): [x, y, breedte] van het midden, '
                             'null als het niet te zien is; het spel tekent het item daar (gespiegeld: x wordt 299 - x)', **info}, fh)
    print('geschreven', uit)

if __name__ == '__main__':
    main()
