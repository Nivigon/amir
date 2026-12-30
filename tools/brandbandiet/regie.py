#!/usr/bin/env python3
"""De timing van de brandende bandiet (Tom, 30-12-2026: "kijk er eens filmisch naar"). Zet de rijen van regie.json, zoals bak.py ze uit de film haalt, op een
nieuwe tijdlijn: elk moment krijgt zijn eigen tempo, en Amir en de bandiet lopen los van elkaar. Vuur, stoom en
rook tekent het spel op echte snelheid, dus alleen de houdingen worden trager of sneller.

  python3 tools/brandbandiet/regie.py        de rijen uit de film staan in regie_film.json (rij, tijd en boogT zoals bak.py ze schrijft)
"""
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../karakters/amir/vuur/brandbandiet/')
# [nieuwe seconde, seconde in de film, verloop naar dit punt: 1 gelijkmatig, <1 snel en dan uitlopend, >1 traag en dan versnellend]
SAMEN = [(.56, .56, 1), (.72, .62, 1),             # de treffer blijft even staan
         (1.28, 1.13, 1), (1.55, 1.38, 1),         # hij duwt door en zet zijn zware stap
         (2.60, 1.82, .75)]                        # hij komt overeind, steeds langzamer, tot oog in oog
AMIR = SAMEN + [(6.93, 2.30, 1), (6.95, 2.42, 1),  # de uitademing, de stilte en "Moto husema" (ZIN); op 2,42 komt hij in beweging, precies op de vlam (Tom, 30-12-2026)
         (7.29, 2.82, 1.15), (7.41, 3.22, 1),      # tweede hand erbij en meteen door in de ruk: een vloeiende beweging, zonder stil te staan (Tom)
         (7.79, 3.60, 1), (8.01, 3.76, .8), (9.81, 6.12, 1)]     # los, op volle snelheid
BANDIET = SAMEN + [(6.95, 2.30, 1), (7.20, 2.62, .7), (7.41, 3.22, 1),   # hij schokt op de vlam en staat dan te branden
         (7.86, 3.72, .8), (8.06, 4.17, 1),
         (8.71, 4.97, 1.45), (9.81, 6.12, 1)]      # hij kantelt eerst traag en slaat dan neer
# TB: oog in oog, de stoom begint 0,44 s later. TH: de stilte begint, met alleen nog de hartslag (HART). TX: de vlam
TIJD = dict(TR=.56, HS=.12, TW=.80, TA=1.23, TD=1.57, TB=2.41, TH=3.80, TX=6.95, TR2=7.15, TU=7.41, TS=8.06, TV=8.71, EIND=9.81)
HART = [3.95, 4.65, 5.35, 6.05, 6.65]
ZIN = 6.20      # hier is zijn zin uit; driekwart seconde later komt de vlam (TX). Hij begint direct na de uitademing: "Moto... huse-MA!", het vuur spreekt, de spreuk van de Mwenge: fluisterend, en dan in een keer hard op MA. Het vuur antwoordt met de vlam (Tom, 30-12-2026)

def om(K, t):
    for (a, x, _), (b, y, m) in zip(K, K[1:]):
        if t <= b: return x + (y - x) * max(0, (t - a) / (b - a)) ** m
    return K[-1][1]

if __name__ == '__main__':
    for p in ('regie.json', 'licht/regie.json'):
        J = json.load(open(D + p)); O = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'regie_film.json'))); R = O['rij']; f = J['fps']; t0 = J['t0']
        rij = lambda K, t: R[max(0, min(len(R) - 1, int((om(K, t) - t0) * f + .5)))]
        uit = []
        for i in range(int((TIJD['EIND'] - t0) * f) + 1):
            t = t0 + i / f; a = rij(AMIR, t); b = list(rij(BANDIET, t))
            for k in (0, 1, 4, 5, 6): b[k] = a[k]      # Amir en zijn fakkel
            uit.append(b)
        J['rij'] = uit; J['tijd'] = TIJD; J['hart'] = HART; J['zin'] = ZIN; J['boogT'] = [round(O['boogT'][0] + TIJD['TU'] - O['tijd']['TU'], 4), O['boogT'][1]]
        json.dump(J, open(D + p, 'w'), separators=(',', ':')); print(p, len(uit), 'rijen', os.path.getsize(D + p) // 1024, 'kB')
