#!/usr/bin/env python3
"""De timing van de brandende bandiet (Tom, 30-12-2026: "kijk er eens filmisch naar"). Zet de rijen van regie.json, zoals bak.py ze uit de film haalt, op een
nieuwe tijdlijn: elk moment krijgt zijn eigen tempo, en Amir en de bandiet lopen los van elkaar. Vuur, stoom en
rook tekent het spel op echte snelheid, dus alleen de houdingen worden trager of sneller.

  python3 tools/brandbandiet/regie.py        de rijen uit de film staan in regie_film.json (rij, tijd en boogT zoals bak.py ze schrijft)
"""
import json, math, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../karakters/amir/vuur/brandbandiet/')
# [nieuwe seconde, seconde in de film, verloop naar dit punt: 1 gelijkmatig, <1 snel en dan uitlopend, >1 traag en dan versnellend]
SAMEN = [(.56, .56, 1), (.72, .62, 1),             # de treffer blijft even staan
         (1.28, 1.13, 1), (1.55, 1.38, 1),         # hij duwt door en zet zijn zware stap
         (2.60, 1.82, .75)]                        # hij komt overeind, steeds langzamer, tot oog in oog
AMIR = SAMEN + [(2.90, 2.08, 1), (6.09, 2.10, 1), (6.10, 2.47, 1),  # de uitademing, de stilte en "Moto husema" (ZIN): dan de beelden van STIL_AMIR; op 2,47 komt hij in beweging, precies op de vlam (Tom, 30-12-2026)
         (6.44, 2.82, 1.15), (6.56, 3.22, 1),      # tweede hand erbij en meteen door in de ruk: een vloeiende beweging, zonder stil te staan (Tom)
         (6.94, 3.60, 1), (7.16, 3.76, .8), (8.96, 6.12, 1)]     # los, op volle snelheid
BANDIET = SAMEN + [(6.09, 1.83, 1), (6.10, 2.42, 1), (6.35, 2.62, .7), (6.56, 3.22, 1),   # hij schokt op de vlam en staat dan te branden
         (7.01, 3.72, .8), (7.21, 4.17, 1),
         (7.86, 4.97, 1.45), (8.96, 6.12, 1)]      # hij kantelt eerst traag en slaat dan neer
# De stilte leeft (Tom, 30-12-2026: "ja" op het voorstel): [nieuwe seconde, beeld van de clip], uit stil.py. Amir ademt uit, buigt naar hem toe en zijn mond zegt
# "Mo-to hu-se-ma" op de maat van het geluid. De bandiet zakt in, trilt en hijgt, en tilt op die woorden met moeite zijn hoofd op
STIL_AMIR = [(2.90, 6), (3.70, 24), (3.88, 34), (4.06, 38), (4.18, 50), (4.30, 38), (4.40, 40), (4.56, 52), (4.70, 36), (4.96, 40), (5.10, 50), (5.22, 38), (5.30, 40), (5.44, 52), (5.52, 84), (6.10, 113)]      # 34 tot 40 is zijn mond open, 50 dicht: per lettergreep heen en terug, dan knikt zijn hele bovenlijf mee
STIL_BAN = [(2.60, 200), (4.35, 262), (4.85, 281), (6.10, 311)]
# TB: oog in oog, de stoom begint 0,44 s later. TH: de stilte begint, met alleen nog de hartslag (HART). TX: de vlam
TIJD = dict(TR=.56, HS=.12, TW=.80, TA=1.23, TD=1.57, TB=2.41, TH=3.80, TX=6.10, TR2=6.30, TU=6.56, TS=7.21, TV=7.86, EIND=8.96)
HART = [3.95, 4.68, 5.41]
ZIN = 3.78      # direct na de uitademing: hier zegt hij "Moto... husema", het vuur spreekt, de spreuk van de Mwenge, gefluisterd. Driekwart seconde na zijn laatste klank (5,35) antwoordt het vuur met de vlam (Tom, 30-12-2026)

def beeld(K, t):             # welk beeld van de nieuwe clip, of None buiten de stilte
    if not K[0][0] <= t < K[-1][0]: return None
    for (a, x), (b, y) in zip(K, K[1:]):
        if t < b: return 2 * int(round((x + (y - x) * (t - a) / (b - a)) / 2))      # om en om: 12 beelden per seconde clip, dat scheelt de helft aan bladen

def om(K, t):
    for (a, x, _), (b, y, m) in zip(K, K[1:]):
        if t <= b: return x + (y - x) * max(0, (t - a) / (b - a)) ** m
    return K[-1][1]

if __name__ == '__main__':
    for p in ('regie.json', 'licht/regie.json'):
        J = json.load(open(D + p)); O = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'regie_film.json'))); R = O['rij']; f = J['fps']; t0 = J['t0']
        rij = lambda K, t: R[max(0, min(len(R) - 1, int((om(K, t) - t0) * f + .5)))]
        uit = []; S = J['stil']
        for i in range(int((TIJD['EIND'] - t0) * f) + 1):
            t = t0 + i / f; a = rij(AMIR, t); b = list(rij(BANDIET, t))
            for k in (0, 1, 4, 5, 6): b[k] = a[k]      # Amir en zijn fakkel
            f8, fb = beeld(STIL_AMIR, t), beeld(STIL_BAN, t)
            if fb: q = S['bandiet'][str(fb)]; b[2] = q[0]; b[7] = round(q[1] + b[3], 1); b[8] = q[2]
            if f8: b[0], b[1], b[4], b[5] = S['amir'][str(f8)][:4]
            if f8 or fb:             # de fakkel blijft van zijn vuist naar de wond wijzen, en schuift mee zodat de kop erin blijft zitten
                if not f8: b[4] += math.sin(math.radians(b[6])) * 8; b[5] -= math.cos(math.radians(b[6])) * 8
                h = -90 - max(-30, min(44, math.degrees(math.atan2(b[8] + 1 - b[5], max(40, b[4] - b[7] + 50))))); g = 8 - max(0, min(16, b[4] - b[7] - 61)); b[4] = round(b[4] - math.sin(math.radians(h)) * g, 1); b[5] = round(b[5] + math.cos(math.radians(h)) * g, 1); b[6] = round(h % 360, 1)
            uit.append(b)
        J['neus'] = [S['amir'][str(beeld(STIL_AMIR, max(2.9, TIJD['TB'] + .42 + n * .018)))][4:6] + [(n * 7 % 16) / 3.2] for n in range(44)]      # waar zijn neus is als elke wolk stoom vertrekt
        J['rij'] = uit; J['tijd'] = TIJD; J['hart'] = HART; J['zin'] = ZIN; J['boogT'] = [round(O['boogT'][0] + TIJD['TU'] - O['tijd']['TU'], 4), O['boogT'][1]]
        json.dump(J, open(D + p, 'w'), separators=(',', ':')); print(p, len(uit), 'rijen', os.path.getsize(D + p) // 1024, 'kB')
