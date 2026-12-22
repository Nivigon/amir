#!/usr/bin/env python3
"""Hoe zwaar is een ronde van Co-op Survival op Ishmul, op dezelfde schaal als de puzzels van The Heist.

Gebruikt de gevechtssimulatie van tools/karavaan_puzzel_sim.py (dezelfde vijanden, dezelfde spelers, dezelfde ijking),
maar zonder dak en zonder kar: de spelers staan op hun startplek op straat (MPC_KAARTEN.ishmul.starts) en de vijanden
druppelen binnen zoals mpcHostStap en mpcSpawn ze sturen: om de 1,5 s een, hooguit 10 tegelijk, dieren van links
(dierKant -1), mensen uit een van de drie huizen of 35% van rechts (mensKant 1, mensKans).

Twee getallen per ronde:
- het cijfer (1 tot 10), net als bij de puzzels: half winst, gemiddeld over speer+stok, 2x stok en 2x speer, twee spelers;
- de punten: de som van een vast getal per eenheid (PUNTEN), een snelle schatting zonder simulatie: een punt is een
  tiende cijfer (schat).

    python3 tools/ronde_moeilijkheid.py --ronde "4 bandiet hard"          een samenstelling meten
    python3 tools/ronde_moeilijkheid.py --ronde "3 hyena, 2 schildman, 1 kruisboog hard"
    python3 tools/ronde_moeilijkheid.py --punten                          de puntentabel opnieuw afleiden (traag)
    python3 tools/ronde_moeilijkheid.py --rondes                          de rondes van Easy, Normal en Hard (mpcRonde)
    PYTHONHASHSEED=0 python3 tools/ronde_moeilijkheid.py --heist           de puzzels van The Heist in punten en cijfer

Een samenstelling in Survival-soorten (MP_SOORTEN: slang, scorp, hyena, bandiet, chaser, schildman, kooiman,
zweepman, kruisboog, reinier; met 'hard' de moeilijke versie) of direct in eenheden van de simulatie (S.VIJ: groen, zwart,
knock, fosfor, elite, schb_m, kooi_d, krb_h, ...). Elke eenheid heeft eigen punten.
"""
import argparse, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import karavaan_puzzel_sim as S

STARTS = [-1150, -2950, -3550]          # MPC_KAARTEN.ishmul.starts (host, gast, derde)
DEUREN = [-1040, -2860, -3690]          # de huisdeuren van gevel 0, 1 en 2 (beneden en boven op dezelfde x)
LINKS, RECHTS = -4370, -100             # endWall() + 220 (klif op -4590) en de rechterrand van Ishmul (de Water Court dicht)
MENS_KANS = 0.35
# Een rij is een lijst eenheden: de soorten van de simulatie (S.VIJ), dus elke versie apart (de zwarte slang is een
# andere eenheid dan de knockslang). Dieren komen van links (MPC_DIER), mensen uit een huis of van rechts.
DIER = {'groen', 'zwart', 'knock', 'fosfor', 'scorp', 'hyena'}

# Survival-soort (MP_SOORTEN) -> (makkelijke eenheden, moeilijke eenheden); de knikkerzak kiest uit een lijst
SIM = {
    'slang':     (['groen'], ['zwart', 'knock', 'fosfor']),
    'scorp':     (['scorp'], ['scorp']),
    'hyena':     (['hyena'], ['hyena']),
    'bandiet':   (['bandiet'], ['elite']),
    'chaser':    (['chaser'], ['chaser']),
    'schildman': (['schb_g'], ['schb_m']),
    'kooiman':   (['kooi'], ['kooi']),     # een versie in Survival (de standaard-kooiman); kooi_d blijft voor The Heist
    'zweepman':  (['zweep'], ['zweep']),
    'kruisboog': (['krb'], ['krb_h']),
    'reinier':   (['reinier'], ['reinier']),
}
MET_VAR = {'slang', 'bandiet', 'schildman', 'kruisboog'}

# Punten per eenheid, afgeleid met --punten: een punt is een tiende cijfer erbij als hij aan een middelzware ronde (BASIS)
# toegevoegd wordt. Elke eenheid in S.VIJ hoort hier te staan; na een nieuwe of gewijzigde eenheid --punten opnieuw.
PUNTEN = {'hyena': 1.8, 'groen': 0.3, 'zwart': 3.1, 'knock': 0.2, 'bandiet': 6.7, 'elite': 10.7, 'chaser': 7.1, 'schb_m': 9.0, 'schb_g': 5.8, 'krb': 4.7, 'zweep': 4.7, 'kooi': 3.4, 'kooi_d': 4.7, 'reinier': 15.2, 'fosfor': 0.5, 'krb_h': 10.3, 'scorp': 1.6}

# De presets van de lobby (MP_PRESETS): start, erbij, en welke versie (Easy alleen makkelijk, Normal beide, Hard moeilijk)
PRESETS = {'Easy': (1, 1, 'makkelijk'), 'Normal': (1, 1, 'beide'), 'Hard': (2, 2, 'moeilijk')}


def lees(tekst):
    """'4 bandiet hard, 2 hyena, 1 fosfor' -> lijst eenheden. Een Survival-soort met 'hard' neemt de moeilijke versie;
    met meer moeilijke versies (de slangen) om de beurt. Een eenheid uit S.VIJ mag ook direct."""
    uit = []
    for deel in tekst.split(','):
        w = deel.split()
        if not w:
            continue
        n = int(w.pop(0)) if w[0].isdigit() else 1
        k = w[0]
        if k in SIM:
            l = SIM[k][1 if len(w) > 1 and w[1] in ('hard', 'moeilijk') else 0]
            uit += [l[i % len(l)] for i in range(n)]
        elif k in S.VIJ:
            uit += [k] * n
        else:
            sys.exit(f'onbekend: {k}; een Survival-soort ({", ".join(SIM)}) of een eenheid ({", ".join(S.VIJ)})')
    return uit


def punten(rij):
    mis = [e for e in rij if e not in PUNTEN]
    if mis:
        sys.exit(f'geen punten voor {", ".join(sorted(set(mis)))}: draai --punten')
    return round(sum(PUNTEN[e] for e in rij), 1)


def schat(p):
    """Het cijfer dat bij zoveel punten hoort: de basisronde plus een tiende per punt erboven (zie afleiden)."""
    return min(10.0, max(1.0, C_BASIS + (p - punten(BASIS)) / 10))


def sim_rij(rij, rnd):
    uit = []
    for e in rij:
        x = LINKS if e in DIER else RECHTS if rnd.random() < MENS_KANS else rnd.choice(DEUREN)
        uit.append((e, x))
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
    return f'punten {punten(rij):5.1f}  schatting {schat(punten(rij)):4.1f}  gemeten {gem:4.1f}   {cel}'


BASIS = ['bandiet'] * 3 + ['hyena'] * 3 + ['schb_g']   # een middelzware ronde, cijfer rond 5
ERBIJ = 4
C_BASIS = 4.87                                      # het gemeten cijfer van BASIS (afleiden drukt het af)


def afleiden(n):
    """Per eenheid in S.VIJ: hoeveel het cijfer stijgt als er een bij de basisronde komt (gemeten met ERBIJ erbij,
    gedeeld), maal tien. Het cijfer is lineair in de log-odds van de winst, dus de punten tellen ongeveer op."""
    _, c0 = meet(BASIS, n)
    print(f'  basis {c0:.2f}  (C_BASIS)')
    uit = {}
    for e in S.VIJ:
        for erbij in (ERBIJ, 2, 1):                 # loopt het cijfer tegen de 10 aan, dan telt het niet meer op: minder erbij
            _, c = meet(BASIS + [e] * erbij, n)
            if c <= 8.0:
                break
        uit[e] = max(0.1, round(10 * (c - c0) / erbij, 1))
        print(f"  {e:<8} {S.VIJ[e]['naam']:<26} {erbij} erbij {c:5.2f}  -> {uit[e]} punten", flush=True)
    print('PUNTEN = {' + ', '.join(f"'{e}': {p}" for e, p in uit.items()) + '}')


# de trekking van mpcRonde (MPC_TREK, notities/survival-trekking.md) voor Ishmul: het aandeel per rol, het gewicht per
# soort, ontgrendeling en maxima. Met alles aan is het aantal het oude (start + erbij per ronde), dus geen budget nodig
TREK_ROL = {'slang': 'dier', 'scorp': 'dier', 'hyena': 'dier', 'bandiet': 'voet', 'chaser': 'voet', 'zweepman': 'voet',
            'kruisboog': 'spec', 'schildman': 'spec', 'kooiman': 'spec'}
TREK_AANDEEL = {'dier': 35, 'voet': 40, 'spec': 25}
TREK_GEWICHT = {'slang': 1, 'scorp': 1, 'hyena': 1, 'bandiet': 2, 'chaser': 1, 'zweepman': 1, 'kruisboog': 2, 'schildman': 2, 'kooiman': 1}
TREK_VANAF = {'kruisboog': 3, 'schildman': 3}


def ronde_rij(n, start, erbij, versie, rnd):
    """Zoals mpcRonde: start + (n-1) * erbij vijanden, alles aan (Reinier uit), gewogen per rol, met de maxima."""
    rolsom = {}
    for k, r in TREK_ROL.items():
        rolsom[r] = rolsom.get(r, 0) + TREK_GEWICHT[k]
    kans = {k: TREK_AANDEEL[r] / 100 * TREK_GEWICHT[k] / rolsom[r] for k, r in TREK_ROL.items()}
    tal, tel, rij = start + (n - 1) * erbij, {}, []
    for _ in range(tal):
        while True:
            k = rnd.choices(list(kans), weights=list(kans.values()))[0]
            if n < TREK_VANAF.get(k, 1):
                continue
            if k == 'kooiman' and tel.get(k, 0) >= (1 if n < 8 else 2):
                continue
            if k in ('kruisboog', 'schildman') and tel.get('kruisboog', 0) + tel.get('schildman', 0) >= max(1, tal // 4):
                continue
            break
        tel[k] = tel.get(k, 0) + 1
        hard = k in MET_VAR and (versie == 'moeilijk' or (versie == 'beide' and rnd.random() < 0.5))
        rij.append(rnd.choice(SIM[k][1 if hard else 0]))
    return rij


def heist_lijst():
    """De puzzels van The Heist met hun leden als rij eenheden en hun cijfer (het veld c in HEIST.puzzels)."""
    uit = []
    for pz in S.heist_puzzels():
        rij = [('zweep' if s == 'zwm' else s) for s, _ in pz['leden']] + list(pz['zakken'])
        rij += ['scorp'] * sum(pz.get('kooitjes', []))
        uit.append((pz, rij, pz.get('c')))
    return uit


def heist():
    per = {}
    for pz, rij, c in heist_lijst():
        print(f"  {pz['id']:>4} niveau {pz['niveau']:2d}  {pz['naam']:<22} punten {punten(rij):5.1f}  cijfer {c}")
        per.setdefault(pz['niveau'], []).append((punten(rij), c))
    print('per niveau: punten (laagste-hoogste), cijfer gemiddeld')
    for n in sorted(per):
        ps = [p for p, _ in per[n]]; cs = [c for _, c in per[n] if c is not None]
        print(f'  niveau {n:2d}: punten {sum(ps)/len(ps):5.0f} ({min(ps):.0f}-{max(ps):.0f}), cijfer {sum(cs)/max(1,len(cs)):4.1f}')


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
                print(f'  ronde {r:2d}: {start + (r-1)*erbij:2d} vijanden, punten {sum(ps)/6:5.0f} ({min(ps):.0f}-{max(ps):.0f}), '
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
            print(f'  {len(rij):2d} vijanden  punten {punten(rij):5.1f}  schatting {schat(punten(rij)):4.1f}  gemeten {gem:4.1f}', flush=True)
        print(f'gemiddeld verschil {sum(fout)/len(fout):+.2f}, gemiddeld absoluut {sum(map(abs, fout))/len(fout):.2f}')


if __name__ == '__main__':
    main()
