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
AMIR = SAMEN + [(4.98, 2.30, 1), (5.00, 2.42, 1),  # de uitademing en de stilte; op 2,42 komt hij in beweging, precies op de vlam (Tom, 30-12-2026)
         (5.34, 2.82, 1.15), (5.46, 3.22, 1),      # tweede hand erbij en meteen door in de ruk: een vloeiende beweging, zonder stil te staan (Tom)
         (5.84, 3.60, 1), (6.06, 3.76, .8), (7.86, 6.12, 1)]     # los, op volle snelheid
BANDIET = SAMEN + [(5.00, 2.30, 1), (5.25, 2.62, .7), (5.46, 3.22, 1),   # hij schokt op de vlam en staat dan te branden
         (5.91, 3.72, .8), (6.11, 4.17, 1),
         (6.76, 4.97, 1.45), (7.86, 6.12, 1)]      # hij kantelt eerst traag en slaat dan neer
# TB: oog in oog, de stoom begint 0,44 s later. TH: de stilte begint, met alleen nog de hartslag (HART). TX: de vlam
TIJD = dict(TR=.56, HS=.12, TW=.80, TA=1.23, TD=1.57, TB=2.41, TH=3.80, TX=5.00, TR2=5.20, TU=5.46, TS=6.11, TV=6.76, EIND=7.86)
HART = [3.95, 4.50]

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
        J['rij'] = uit; J['tijd'] = TIJD; J['hart'] = HART; J['boogT'] = [round(O['boogT'][0] + TIJD['TU'] - O['tijd']['TU'], 4), O['boogT'][1]]
        json.dump(J, open(D + p, 'w'), separators=(',', ':')); print(p, len(uit), 'rijen', os.path.getsize(D + p) // 1024, 'kB')
