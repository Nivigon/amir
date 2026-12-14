#!/usr/bin/env python3
"""Hoe zwaar is een ronde van Co-op Survival op Ishmul, op dezelfde schaal als de puzzels van The Heist.

Gebruikt de gevechtssimulatie van tools/karavaan_puzzel_sim.py (dezelfde vijanden, dezelfde spelers, dezelfde ijking),
maar zonder dak en zonder kar: de spelers staan op hun startplek op straat (MPC_KAARTEN.ishmul.starts) en de vijanden
druppelen binnen zoals mpcHostStap en mpcSpawn ze sturen: om de 1,5 s een, hooguit 10 tegelijk, dieren van links
(dierKant -1), mensen uit een van de drie huizen of 35% van rechts (mensKant 1, mensKans).

Twee getallen per ronde:
- het cijfer (1 tot 10), net als bij de puzzels: half winst, gemiddeld over speer+stok, 2x stok en 2x speer, twee spelers;
- de punten: de som van een vast getal per vijand (PUNTEN), een snelle schatting zonder simulatie. 100 punten is ongeveer
  een ronde die een team in de helft van de potjes haalt.

    python3 tools/ronde_moeilijkheid.py --ronde "4 bandiet hard"          een samenstelling meten
    python3 tools/ronde_moeilijkheid.py --ronde "3 hyena, 2 schildman, 1 kruisboog hard"
    python3 tools/ronde_moeilijkheid.py --punten                          de puntentabel opnieuw afleiden (traag)
    python3 tools/ronde_moeilijkheid.py --rondes                          de rondes van Easy, Normal en Hard (mpcRonde)
    PYTHONHASHSEED=0 python3 tools/ronde_moeilijkheid.py --heist           de puzzels van The Heist in punten en cijfer

Soorten zoals MP_SOORTEN: slang, scorp, hyena, goudaap, bandiet, chaser, schildman, kooiman, zweepman, kruisboog,
reinier; met 'hard' de moeilijke versie (zwarte, knock of fosforslang, elite-garde, het harde schild, de duel, de hoorn).
"""
import argparse, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import karavaan_puzzel_sim as S

STARTS = [-1150, -2950, -3550]          # MPC_KAARTEN.ishmul.starts (host, gast, derde)
DEUREN = [-1040, -2860, -3690]          # de huisdeuren van gevel 0, 1 en 2 (beneden en boven op dezelfde x)
LINKS, RECHTS = -4370, -100             # endWall() + 220 (klif op -4590) en de rechterrand van Ishmul (de Water Court dicht)
MENS_KANS = 0.35
DIER = {'slang', 'scorp', 'hyena', 'goudaap'}   # MPC_DIER

# Survival-soort -> soort in de simulatie: (makkelijk, moeilijk); een lijst is een keuze uit de knikkerzak
SIM = {
    'slang':     ('groen', ['zwart', 'knock', 'fosfor']),
    'scorp':     ('scorp', 'scorp'),
    'hyena':     ('hyena', 'hyena'),
    'goudaap':   ('goudaap', 'goudaap'),
    'bandiet':   ('bandiet', 'elite'),
    'chaser':    ('chaser', 'chaser'),
    'schildman': ('schb_g', 'schb_m'),
    'kooiman':   ('kooi', 'kooi_d'),
    'zweepman':  ('zweep', 'zweep'),
    'kruisboog': ('krb', 'krb_h'),
    'reinier':   ('reinier', 'reinier'),
}
MET_VAR = {'slang', 'bandiet', 'schildman', 'kooiman', 'kruisboog'}

# Punten per vijand (makkelijk, moeilijk), afgeleid met --punten: een punt is een tiende cijfer erbij als hij aan een
# middelzware ronde (BASIS) toegevoegd wordt. Bijwerken als VIJ of SPELER in de simulatie verandert.
PUNTEN = {'slang': (1, 1), 'scorp': (1, 1), 'hyena': (2, 2), 'goudaap': (3, 3), 'bandiet': (7, 11), 'chaser': (8, 8),
          'schildman': (6, 9), 'kooiman': (4, 5), 'zweepman': (6, 6), 'kruisboog': (5, 10), 'reinier': (15, 15)}

# De presets van de lobby (MP_PRESETS): start, erbij, en welke versie (Easy alleen makkelijk, Normal beide, Hard moeilijk)
PRESETS = {'Easy': (1, 1, 'makkelijk'), 'Normal': (1, 1, 'beide'), 'Hard': (2, 2, 'moeilijk')}


def lees(tekst):
    """'4 bandiet hard, 2 hyena' -> [('bandiet', True), ... ]"""
    uit = []
    for deel in tekst.split(','):
        w = deel.split()
        if not w:
            continue
        n = int(w[0]) if w[0].isdigit() else 1
        if w[0].isdigit():
            w = w[1:]
        k = w[0]
        if k not in SIM:
            sys.exit(f'onbekende soort {k}; kies uit {", ".join(SIM)}')
        uit += [(k, len(w) > 1 and w[1] in ('hard', 'moeilijk'))] * n
    return uit


def punten(rij):
    return sum(PUNTEN[k][1 if h else 0] for k, h in rij)


def schat(p):
    """Het cijfer dat bij zoveel punten hoort: de basisronde plus een tiende per punt erboven (zie afleiden)."""
    return min(10.0, max(1.0, C_BASIS + (p - punten(BASIS)) / 10))


def sim_rij(rij, rnd):
    uit = []
    for k, hard in rij:
        s = SIM[k][1 if hard else 0]
        if isinstance(s, list):
            s = rnd.choice(s)
        if k in DIER:
            x = LINKS
        elif rnd.random() < MENS_KANS:
            x = RECHTS
        else:
            x = rnd.choice(DEUREN)
        uit.append((s, x))
    return uit


def potje(rij, wapens, rnd):
    sp = []
    for i, w in enumerate(wapens):
        sp.append(dict(w=w, x=STARTS[i], lv=S.SPELER['levens'], dood=False, doodT=0.0, inv=0.0, doel=None, voortgang=0.0,
                       worpen=0, dak=False, bezig=0.0, vorm=math.exp(rnd.gauss(0, S.SPELER['vorm']))))
    return S.gevecht([], sp, rnd, rij=sim_rij(rij, rnd), tussen=1.5, tegelijk=10, tijd_max=400.0)


def meet(rij, n=200, seed=1):
    """Winst per wapencombinatie en het gemiddelde cijfer (zoals 'gem' bij de puzzels)."""
    uit = {}
    for naam, wapens in S.GELADEN.items():
        rnd = random.Random(hash((tuple(rij), naam, seed)) & 0xffffffff)
        uit[naam] = sum(potje(rij, wapens, rnd)[0] for _ in range(n)) / n
    return uit, sum(S.cijfer(w) for w in uit.values()) / len(uit)


def toon(rij, m, gem):
    cel = '  '.join(f'{k}: {int(w*100):3d}% c{S.cijfer(w):4}' for k, w in m.items())
    return f'punten {punten(rij):4d}  cijfer {gem:4.1f}   {cel}'


BASIS = [('bandiet', False)] * 3 + [('hyena', False)] * 3 + [('schildman', False)]   # een middelzware ronde, cijfer rond 5
ERBIJ = 2
C_BASIS = 4.9                                       # het gemeten cijfer van BASIS (afleiden drukt het af)


def afleiden(n):
    """Per soort en versie: hoeveel het cijfer stijgt als er een bij de basisronde komt (gemeten met ERBIJ erbij, gedeeld),
    maal tien. Het cijfer is lineair in de log-odds van de winst, dus de punten tellen ongeveer op."""
    _, c0 = meet(BASIS, n)
    print(f'  basis {c0:.2f}')
    uit = {}
    for k in SIM:
        for hard in ((False, True) if k in MET_VAR else (False,)):
            _, c = meet(BASIS + [(k, hard)] * ERBIJ, n)
            p = max(1, round(10 * (c - c0) / ERBIJ))
            uit.setdefault(k, [None, None])[1 if hard else 0] = p
            print(f"  {k:<10} {'moeilijk' if hard else 'makkelijk':<9} {c:5.2f}  -> {p} punten", flush=True)
    print('PUNTEN = {' + ', '.join(f"'{k}': ({a}, {b if b is not None else a})" for k, (a, b) in uit.items()) + '}')


def ronde_rij(n, start, erbij, versie, rnd):
    """Zoals mpcRonde: start + (n-1) * erbij vijanden, elke soort even vaak (alles aan, Reinier uit)."""
    soorten = [k for k in SIM if k != 'reinier']
    rij = []
    for _ in range(start + (n - 1) * erbij):
        k = rnd.choice(soorten)
        hard = k in MET_VAR and (versie == 'moeilijk' or (versie == 'beide' and rnd.random() < 0.5))
        rij.append((k, hard))
    return rij


# soort in de simulatie (en in HEIST.puzzels) -> Survival-soort en of het de moeilijke versie is
TERUG = {'hyena': ('hyena', False), 'bandiet': ('bandiet', False), 'elite': ('bandiet', True), 'chaser': ('chaser', False),
         'schb_g': ('schildman', False), 'schb_m': ('schildman', True), 'kooi': ('kooiman', False), 'kooi_d': ('kooiman', True),
         'krb': ('kruisboog', False), 'zweep': ('zweepman', False), 'zwm': ('zweepman', False), 'reinier': ('reinier', False),
         'groen': ('slang', False), 'zwart': ('slang', True), 'knock': ('slang', True), 'fosfor': ('slang', True), 'scorp': ('scorp', False)}


def heist_lijst():
    """De puzzels van The Heist met hun leden als Survival-rij en het gemeten cijfer (het commentaar achter elke regel)."""
    import re
    html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'amir-king-of-africa.html'), encoding='utf-8').read()
    blok = html[html.find('const HEIST = {'):]
    blok = blok[blok.find('puzzels: ['):blok.find('\n  ],')]
    uit = []
    for pz in S.heist_puzzels():
        m = re.search(r"id: '%s',[^\n]*//\s*([\d.]+)" % pz['id'], blok)
        rij = [TERUG[s] for s, _ in pz['leden']] + [TERUG[z] for z in pz['zakken']]
        rij += [('scorp', False)] * sum(pz.get('kooitjes', []))
        uit.append((pz, rij, float(m[1]) if m else None))
    return uit


def heist():
    per = {}
    for pz, rij, c in heist_lijst():
        print(f"  {pz['id']:>4} niveau {pz['niveau']:2d}  {pz['naam']:<22} punten {punten(rij):4d}  cijfer {c}")
        per.setdefault(pz['niveau'], []).append((punten(rij), c))
    print('per niveau: punten (laagste-hoogste), cijfer gemiddeld')
    for n in sorted(per):
        ps = [p for p, _ in per[n]]; cs = [c for _, c in per[n] if c is not None]
        print(f'  niveau {n:2d}: punten {sum(ps)/len(ps):5.0f} ({min(ps)}-{max(ps)}), cijfer {sum(cs)/max(1,len(cs)):4.1f}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ronde')
    ap.add_argument('--punten', action='store_true')
    ap.add_argument('--rondes', action='store_true')
    ap.add_argument('--heist', action='store_true')
    ap.add_argument('--toets', action='store_true', help='willekeurige rondes: gemeten cijfer naast de schatting uit de punten')
    ap.add_argument('--n', type=int, default=200)
    a = ap.parse_args()
    if a.ronde:
        rij = lees(a.ronde)
        m, gem = meet(rij, a.n)
        print(f'{a.ronde}:  ' + toon(rij, m, gem))
    if a.punten:
        afleiden(a.n)
    if a.rondes:
        for naam, (start, erbij, versie) in PRESETS.items():
            print(naam)
            for r in (1, 2, 3, 4, 5, 6, 8, 10, 12, 15):
                ps, cs = [], []
                for i in range(6):                   # zes trekkingen per ronde: de samenstelling is elke keer anders
                    rij = ronde_rij(r, start, erbij, versie, random.Random(1000 * r + i))
                    m, gem = meet(rij, max(20, a.n // 6), seed=i)
                    ps.append(punten(rij)); cs.append(gem)
                print(f'  ronde {r:2d}: {start + (r-1)*erbij:2d} vijanden, punten {sum(ps)/6:5.0f} ({min(ps)}-{max(ps)}), '
                      f'cijfer {sum(cs)/6:4.1f} ({min(cs):.1f}-{max(cs):.1f})', flush=True)
    if a.heist:
        heist()
    if a.toets:
        fout = []
        for i in range(40):
            rnd = random.Random(7000 + i)
            rij = ronde_rij(1, rnd.randint(2, 16), 0, rnd.choice(['makkelijk', 'beide', 'moeilijk']), rnd)
            _, gem = meet(rij, a.n, seed=i)
            fout.append(gem - schat(punten(rij)))
            print(f'  {len(rij):2d} vijanden  punten {punten(rij):4d}  schatting {schat(punten(rij)):4.1f}  gemeten {gem:4.1f}', flush=True)
        print(f'gemiddeld verschil {sum(fout)/len(fout):+.2f}, gemiddeld absoluut {sum(map(abs, fout))/len(fout):.2f}')


if __name__ == '__main__':
    main()
