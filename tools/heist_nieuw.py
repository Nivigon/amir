#!/usr/bin/env python3
"""Nieuwe konvooien voor The Heist met de kooiman, Reinier en schorpioenkooitjes (13-12-2026). De kooiman is gemeten zoals
Tom hem nerft: dood na een treffer, alleen kwetsbaar na zijn slag, en niet door hem heen (muur in de simulatie).

Maakt per soort veel willekeurige konvooien zoals de bestaande (een mens, twee hyena's aan de dissel, de rest voor of
achter de kar, nul tot twee zakken), meet ze snel met tools/karavaan_puzzel_sim.py, kiest per niveau de konvooien die
het dichtst bij het midden van de band van dat niveau liggen (de band komt uit de cijfers van de bestaande zeventig),
meet die opnieuw met veel potjes en houdt alleen wat binnen de band blijft. Uit: regels voor HEIST.puzzels.

    PYTHONHASHSEED=0 python3 tools/heist_nieuw.py                 alles, met de standaardaantallen
    PYTHONHASHSEED=0 python3 tools/heist_nieuw.py --kand 300 --n 600

Per niveau: 1 tot 5 twee met een kooiman (een gewone, vanaf niveau 3 een duel) en een met kooitjes; 6 tot 10 een met een
kooiman, een met kooitjes en twee met Reinier (op verzoek: Reinier pas vanaf niveau 6, als een van de opties).
"""
import argparse, json, os, random, re, sys
from multiprocessing import Pool

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import karavaan_puzzel_sim as S

STOPS = [-1750, -2070, -2500, -2950]
ZAKKEN = ['groen', 'zwart', 'knock']
POOL = ['bandiet', 'bandiet', 'krb', 'schb_g', 'schb_m', 'zweep', 'chaser', 'elite', 'hyena', 'hyena']
# band per niveau: van het laagste cijfer van dat niveau tot het laagste van het volgende (de bestaande zeventig)
BAND = {1: (0.0, 1.15), 2: (1.15, 2.05), 3: (2.05, 2.95), 4: (2.95, 4.15), 5: (4.15, 4.9),
        6: (4.9, 5.8), 7: (5.8, 7.0), 8: (7.0, 8.25), 9: (8.25, 9.15), 10: (9.15, 10.01)}
NAMEN = {
    'kooi': ['Iron Bars', 'Locked Road', 'Rattling Wheels', 'The Jailer', 'Bolted Door', 'Cage Bearer', 'Heavy Chains',
             'Turnkey', 'Prison Wagon', 'Barred Gate', 'Shackle Run', 'Iron Box', 'Warden March', 'The Lockstep', 'Cage Parade'],
    'scorp': ['Stinger Crate', 'Black Tails', 'Venom Freight', 'Sting in the Tail', 'Scorpion Box', 'Sand Crawlers',
              'Hot Cargo', 'Desert Sting', 'Claw and Tail', 'Poison Load'],
    'rei': ['The Axe Comes', 'Veteran Guard', 'Old Soldier', 'Axe and Escort', 'Iron Veteran', 'Battle Scar',
            'The Old Axe', 'Last Veteran', 'Axe Bearer', 'Grey Warrior'],
}


def band_van(c):
    for n, (a, b) in BAND.items():
        if a <= c < b:
            return n
    return 10


def maak(soort, rnd, niveauDoel):
    """een willekeurig konvooi met minstens een van de nieuwe soort; de grootte schaalt ruw met het doelniveau"""
    leden = [['hyena', 1.6], ['hyena', 1.0]]
    k = max(0, int(rnd.gauss(niveauDoel * 0.6, 1.2)))
    if soort == 'kooi':
        leden.append([('kooi_d' if niveauDoel >= 3 and rnd.random() < 0.5 else 'kooi'), 0])
    if soort == 'rei':
        leden.append(['reinier', 0])
        k = max(0, k - 4)
    for _ in range(k):
        leden.append([rnd.choice(POOL + (['kooi'] if niveauDoel >= 4 and soort != 'kooi' else [])), 0])
    for l in leden[2:]:                               # plekken: voor de kar of erachter, zoals de bestaande puzzels
        l[1] = round(rnd.uniform(3.4, 5.5), 1) if rnd.random() < 0.5 else round(rnd.uniform(-5.2, -0.6), 1)
    if not any(l[0] != 'hyena' for l in leden):
        leden.append(['bandiet', round(rnd.uniform(-4, -1), 1)])
    leden.sort(key=lambda l: -l[1])
    zakken = rnd.sample(ZAKKEN, rnd.choice([0, 1, 1, 2]))
    kooitjes = []
    if soort == 'scorp':
        kooitjes = [rnd.choice([1, 1, 2, 2, 3])] + ([rnd.choice([1, 2])] if rnd.random() < 0.35 else [])
    return dict(soort=soort, stop=rnd.choice(STOPS), leden=leden, zakken=zakken, kooitjes=kooitjes)


def meet_een(arg):
    i, pz, n = arg
    sim = dict(id='k%d' % i, niveau=0, naam='', stop=pz['stop'], leden=S.spel_plekken([tuple(l) for l in pz['leden']]),
               zakken=pz['zakken'], kooitjes=pz['kooitjes'])
    m = S.meet(sim, n)
    return i, round(sum(S.cijfer(m[k][0]) for k in S.GELADEN) / 3, 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kand', type=int, default=260, help='kandidaten per soort')
    ap.add_argument('--snel', type=int, default=40, help='potjes per meting bij het zoeken')
    ap.add_argument('--n', type=int, default=600, help='potjes per meting voor de gekozen konvooien')
    ap.add_argument('--seed', type=int, default=7)
    a = ap.parse_args()
    rnd = random.Random(a.seed)
    wil = {}                                          # (niveau, soort) -> aantal
    for n in range(1, 11):
        if n <= 2:
            wil[(n, 'kooi')] = 2; wil[(n, 'scorp')] = 1
        elif n <= 5:
            wil[(n, 'kooi')] = 1; wil[(n, 'kooi_d')] = 1; wil[(n, 'scorp')] = 1
        else:
            wil[(n, 'kooi')] = 1; wil[(n, 'scorp')] = 1; wil[(n, 'rei')] = 2
    kand = []
    for soort in ['kooi', 'scorp', 'rei']:
        for j in range(a.kand):
            doel = rnd.randint(6, 10) if soort == 'rei' else rnd.randint(1, 10)
            kand.append(maak(soort, rnd, doel)); kand[-1]['i'] = len(kand) - 1
    with Pool() as pool:
        for i, c in pool.imap_unordered(meet_een, [(i, k, a.snel) for i, k in enumerate(kand)]):
            kand[i]['c'] = c
        gekozen = []
        for (n, soort), aantal in sorted(wil.items()):
            lo, hi = BAND[n]; mid = (lo + min(hi, 10)) / 2
            duel = lambda k: any(l[0] == 'kooi_d' for l in k['leden'])
            lijst = [k for k in kand if k['soort'] == ('kooi' if soort == 'kooi_d' else soort) and not k.get('weg')
                     and lo - 0.3 <= k['c'] < hi + 0.3 and (soort != 'kooi_d' or duel(k)) and (soort != 'kooi' or n <= 2 or not duel(k))]
            lijst.sort(key=lambda k: abs(k['c'] - mid))
            for k in lijst:
                if aantal <= 0:
                    break
                _, c = meet_een((100000 + k['i'], k, a.n))
                if band_van(c) != n:
                    k['c'] = c
                    continue
                k['weg'] = True; k['c'] = c; k['n'] = n; gekozen.append(k); aantal -= 1
            if aantal:
                print('tekort: niveau', n, soort, aantal, file=sys.stderr)
    letters = {}
    namen = {s: list(v) for s, v in NAMEN.items()}
    for k in sorted(gekozen, key=lambda k: (k['n'], k['c'])):
        n = k['n']; letters[n] = letters.get(n, 0) + 1
        k['id'] = '%d%s' % (n, 'hijklmnop'[letters[n] - 1])
        k['naam'] = namen[k['soort']].pop(0)
        leden = ', '.join("['%s', %s]" % (s, p) for s, p in k['leden'])
        zak = ', '.join("'%s'" % z for z in k['zakken'])
        kt = (', kooitjes: [%s]' % ', '.join(map(str, k['kooitjes']))) if k['kooitjes'] else ''
        print("  { id: '%s', n: %d, naam: '%s', stop: %d, leden: [%s], zakken: [%s]%s },   // %.1f"
              % (k['id'], n, k['naam'], k['stop'], leden, zak, kt, k['c']))


if __name__ == '__main__':
    main()
