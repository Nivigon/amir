#!/usr/bin/env python3
"""Moeilijkheidsmodel voor de karavaan-puzzels (The Caravan, Co-op op Ishmul).

Een vereenvoudigde gevechtssimulatie op een lijn (de straat van Ishmul), met de getallen uit het spel
(snelheden, levens, bereik, tempo) en geschatte waarden voor wat een gemiddelde tester per seconde
weet te raken en hoe vaak hij geraakt wordt. Twee spelers liggen op de daken van gevel 0 en gevel 1,
de kar stopt op `stop`, de leden staan op hun plek in Amir naast de kar (zoals `kv` in een spawn).

Per samenstelling en per wapencombinatie (speer+stokken, 2x stokken, 2x speer) speelt het N potjes
met elke opening (beide op hun eigen dak, of samen op een dak) en houdt de beste opening. Uit het
winstpercentage komt een cijfer van 1 (extreem makkelijk) tot 10 (bijna onmogelijk).

Dit is geen speelrobot: het zegt iets over de volgorde en de afstand tussen de puzzels, niet over het
exacte gevoel. Stel de waarden in VIJ en SPELER bij als het spel iets anders laat zien.

    python3 tools/karavaan_puzzel_sim.py            alle puzzels, tabel
    python3 tools/karavaan_puzzel_sim.py --n 600     meer potjes per meting
    python3 tools/karavaan_puzzel_sim.py --md uit.md schrijf de tabel als markdown
    PYTHONHASHSEED=0 python3 tools/karavaan_puzzel_sim.py --vier --n 600
                                                     de set voor vier spelers (HEIST.vier), met vier man op de twee daken en
                                                     met de kleine tweede kar (kar2) erbij
    PYTHONHASHSEED=0 python3 tools/karavaan_puzzel_sim.py --heist --n 600
                                                     de zeventig van The Heist uit het spel (HEIST.puzzels), op de plekken
                                                     waar het spel ze neerzet (de trekkers aan de dissel, kvPlekVan)
"""
import argparse, math, random

AMIR = 251.0
DT = 0.05
TIJD_MAX = 150.0

# daken die met de opstapjes te halen zijn (beloopbaar deel, x links en rechts)
DAK = {0: (-1360, -727), 1: (-3175, -2542)}

# Per vijand: lv (levens tegen de speer, in treffers), lvK (tegen de stokken, in slagen), v (px/s naar zijn
# doel), bereik (px waarop hij raakt), ritme (verwachte treffers per seconde op een gemiddelde tester als hij
# mag slaan, zonder blok), afst (True: schiet of spuwt van ver), blok (deel dat het stokblok van voren vangt),
# kS en kK (seconden per treffer die een speler kwijt is aan zijn timing: wachten op een open moment).
VIJ = {
    # hyena: een klap, maar alleen raak in zijn storm; overspringen of de lage zwaai
    'hyena':     dict(lv=1, lvK=1, v=320, bereik=90,  ritme=0.11, afst=False, blok=0.55, kS=1.1, kK=0.8, naam='hyena'),
    # slangen uit de zakken (slangEenKlap); de zwarte spuwt, de knock duwt (geen schade, wel verstoring)
    'groen':     dict(lv=1, lvK=1, v=170, bereik=110, ritme=0.08, afst=False, blok=0.6,  kS=0.7, kK=0.6, naam='zandslang'),
    'zwart':     dict(lv=1, lvK=1, v=120, bereik=900, ritme=0.06, afst=True,  blok=0.5,  kS=0.9, kK=0.9, naam='zwarte slang'),
    'knock':     dict(lv=1, lvK=1, v=120, bereik=900, ritme=0.0,  afst=True,  blok=0.0,  kS=0.9, kK=0.9, naam='knockslang', stoor=0.25),
    # bandiet in de karavaan: 3 levens, slag ~1 s, dekking 1,15 s na een treffer (de 2e steek wordt gepareerd)
    'bandiet':   dict(lv=3, lvK=6, v=480, bereik=185, ritme=0.17, afst=False, blok=0.75, kS=1.05, kK=0.38, naam='bandiet'),
    # elite uit Co-op: 5 levens en een dolk vooraf
    'elite':     dict(lv=5, lvK=10, v=480, bereik=185, ritme=0.19, afst=False, blok=0.75, kS=1.05, kK=0.38, naam='elite-bandiet', dolk=True),
    # chaser (Asloper): springt van galerij en dak, komt de daken op je af
    'chaser':    dict(lv=3, lvK=6, v=509, bereik=185, ritme=0.18, afst=False, blok=0.7,  kS=1.05, kK=0.38, naam='chaser', klimt=True),
    # schildbandiet: schild 3 en 1 leven, elke treffer is een stand (speer en stok gelijk), raak alleen in zijn herstel
    'schb_m':    dict(lv=4, lvK=4, v=300, bereik=520, ritme=0.12, afst=False, blok=0.7,  kS=1.25, kK=1.15, naam='schildbandiet (moeilijk)'),
    'schb_g':    dict(lv=4, lvK=4, v=300, bereik=480, ritme=0.07, afst=False, blok=0.75, kS=0.95, kK=0.85, naam='schildbandiet (makkelijk)'),
    # kruisboog: een klap, wijkt terug, een bout per ~2,7 s tot 1300 px; gebukt of het stokblok ontwijkt hem
    'krb':       dict(lv=1, lvK=1, v=95,  bereik=1300, ritme=0.13, afst=True, blok=0.8,  kS=0.5, kK=0.5, naam='kruisboog', wijkt=True),
    # zweepman: 3 levens, hoog of laag, reikt ver
    'zweep':     dict(lv=3, lvK=6, v=100, bereik=320, ritme=0.15, afst=False, blok=0.65, kS=1.0, kK=0.45, naam='zweepman'),
    # kooiman, zoals Tom hem gaat nerfen (13-12-2026): dood na een treffer, maar alleen kwetsbaar vlak nadat hij geslagen
    # heeft; daarvoor weert de kooi alles (dus wachten op zijn slag: kS en kK). Je kunt niet door hem heen (muur: wie langs
    # hem moet, moet hem eerst hebben; over hem heen via een galerij kent het model niet). Een trage zware slag tot 293 px.
    # De duel loopt sneller (220), slaat sneller en kaatst een geworpen speer terug (geenWorp). KOOI_*, KOOI_DUEL
    'kooi':      dict(lv=1, lvK=1, v=120, bereik=293, ritme=0.10, afst=False, blok=0.6,  kS=2.0, kK=1.9, naam='kooiman', muur=True),
    'kooi_d':    dict(lv=1, lvK=1, v=220, bereik=322, ritme=0.15, afst=False, blok=0.55, kS=1.7, kK=1.6, naam='kooiman (duel)', geenWorp=True, muur=True),
    # Reinier (REI, Co-op): 14 levens, maar de eerste treffer in zijn open moment (de bijl vast, het hijgen) telt dubbel en
    # in de rug ook: gemiddeld een treffer of negen. De kap kost 2 levens, de draai 1 (schade 1,5 gemiddeld); hij loopt 134,
    # rent 621 als je ver weg bent, valt aan tot 388 px. Elke treffer laat hem wankelen en terugslaan (geen dekking)
    'reinier':   dict(lv=9, lvK=9, v=380, bereik=390, ritme=0.13, afst=False, blok=0.5,  kS=0.95, kK=0.75, naam='Reinier', schade=1.5, geenWorp=True),
    # alleen in Survival (tools/ronde_moeilijkheid.py): de fosforslang (bijt in een groepje, aankijken helpt) en de
    # kruisboog met hoorn (blaast na een paar seconden twee hyena's erbij, KRB_HOORN)
    'fosfor':    dict(lv=1, lvK=1, v=150, bereik=110, ritme=0.10, afst=False, blok=0.4,  kS=0.8, kK=0.7, naam='fosforslang'),
    'krb_h':     dict(lv=1, lvK=1, v=95,  bereik=1300, ritme=0.13, afst=True, blok=0.8,  kS=0.5, kK=0.5, naam='kruisboog met hoorn', wijkt=True, hoorn=4.0),
    # schorpioen uit een kooitje op de kar: valt meteen op de grond en is actief. Een treffer; de charge (760 px/s tot
    # 339 px) na 1,4 s waarschuwen, dan 3,4 s rust en afkoeling; een keer raak per charge
    'scorp':     dict(lv=1, lvK=1, v=200, bereik=339, ritme=0.09, afst=False, blok=0.3,  kS=0.8, kK=0.7, naam='schorpioen'),
}

SPELER = dict(
    levens=3,
    v=430,               # gemiddeld tempo naar een doel (lopen en sprinten door elkaar)
    reik={'speer': 250, 'stok': 200},
    worpen={'speer': 1, 'stok': 0},  # pas na de landing (omlaag gooien kan niet in Co-op): een worp, de tweede speer blijft om te steken
    worpRaak=0.5,        # kans dat die worp raak is: het alarm is al gegeven, het doel beweegt
    worpTijd=0.8,        # spannen en gooien: zo lang doet de speler verder niets
    sprongKlap=1,        # stokken: de grondklap bij de landing raakt alles binnen 260 px voor 1 slag
    omsingel=0.3,        # elke extra aanvaller op dezelfde speler maakt alles 30% gevaarlijker (van achteren)
    blokMax=2,           # met meer dan zoveel aanvallers vangt het blok nog maar de helft
    revive=20.0,
    ritmeF=2.0,          # ijking: alle aanvalsritmes maal dit
    tijdF=1.4,           # ijking: alle kill-tijden maal dit
    blokF=0.55,           # ijking: hoeveel van het blok een gemiddelde tester haalt (0,6 met blokMax 4 s, nu 3 s)
    vorm=0.35,           # spreiding van de vorm van een speler per potje (lognormaal): een goede of slechte ronde
)

GELADEN = {'speer+stok': ('speer', 'stok'), '2x stok': ('stok', 'stok'), '2x speer': ('speer', 'speer')}
# Vier spelers (27-12-2026): dezelfde drie combinaties, dubbel zo groot. Het model van een speler is precies dat van twee;
# erbij komt alleen wat met twee niet speelt: wie op hetzelfde dak ligt staat uit elkaar (potje), vier man verdelen de
# vijanden een beetje (VERDEEL: zoveel px verder weg lijkt een vijand waar al een maat mee bezig is), en elke maat zonder
# aanvallers kan een dode terughalen
GELADEN4 = {'speer+stok': ('speer', 'stok', 'speer', 'stok'), '2x stok': ('stok',) * 4, '2x speer': ('speer',) * 4}
VERDEEL = 200


class Vijand:
    def __init__(s, soort, x):
        s.s = soort; s.d = VIJ[soort]; s.x = x; s.lv = None; s.dood = False; s.cool = 0.0; s.zak = False


def bouw(puzzel):
    stop = puzzel['stop']
    uit = []
    for soort, plek in puzzel['leden']:
        uit.append(Vijand(soort, stop + plek * AMIR))
    k2 = puzzel.get('kar2')
    if k2:                                          # de zakken en kooitjes op de kleine tweede kar (de leden staan al bij `leden`)
        for soort in k2.get('zakken', []):
            z = Vijand(soort, stop + (k2['plek'] - 1.4) * AMIR); z.zak = True; uit.append(z)
        for i, n in enumerate(k2.get('kooitjes', [])):
            for j in range(n):
                z = Vijand('scorp', stop + (k2['plek'] + 0.2 - 0.9 * i - 0.4 * j) * AMIR); z.zak = True; uit.append(z)
    for soort in puzzel.get('zakken', []):          # Sack o' Fangs: vlak achter de kar, na het alarm
        z = Vijand(soort, stop - 2.4 * AMIR); z.zak = True; uit.append(z)
    for i, n in enumerate(puzzel.get('kooitjes', [])):   # schorpioenen uit een kooitje op de kar, een beetje uit elkaar
        for j in range(n):
            z = Vijand('scorp', stop + (0.6 - 1.1 * i - 0.5 * j) * AMIR); z.zak = True; uit.append(z)
    return uit


def potje(puzzel, wapens, opening, rnd):
    vij = bouw(puzzel)
    sp = []
    for i, w in enumerate(wapens):
        dak = opening[i]
        a, b = DAK[dak]
        x = (a + b) / 2
        if len(wapens) > 2:                         # met vier: verdeeld over het dak, niet op elkaar
            zelfde = [j for j in range(len(wapens)) if opening[j] == dak]
            x = a + (b - a) * (zelfde.index(i) + 1) / (len(zelfde) + 1)
        sp.append(dict(w=w, x=x, lv=SPELER['levens'], dood=False, doodT=0.0, inv=0.0,
                       doel=None, voortgang=0.0, worpen=SPELER['worpen'][w], dak=True,
                       vorm=math.exp(rnd.gauss(0, SPELER['vorm']))))
    # Opening. Omlaag gooien kan niet in Co-op (worpOmlaag zit alleen in Test 71), dus niemand raakt iets vanaf het dak.
    # Na de landing: de stokspeler doet de grondklap op wat onder hem staat, de speerspeler gooit een keer op een
    # schutter of iets dat in een klap valt binnen een vlakke worp (6,5 Amir) en is zo lang bezig.
    def prio(v):
        return 0 if v.s == 'krb' else 1 if v.s == 'zwart' else 2
    for p in sp:
        p['dak'] = False
        p['bezig'] = 0.0
        if p['w'] == 'stok':
            for v in vij:
                if not v.dood and abs(v.x - p['x']) < 260:
                    v.lv = (v.lv if v.lv is not None else v.d['lvK']) - 2 * SPELER['sprongKlap']
                    if v.lv <= 0:
                        v.dood = True
        while p['worpen'] > 0:
            doelen = [v for v in vij if not v.dood and v.d['lv'] == 1 and not v.zak and not v.d.get('geenWorp') and abs(v.x - p['x']) < 6.5 * AMIR]
            if not doelen:
                break
            doelen.sort(key=lambda v: (prio(v), abs(v.x - p['x'])))
            p['worpen'] -= 1
            p['bezig'] += SPELER['worpTijd']
            if rnd.random() < SPELER['worpRaak']:
                doelen[0].dood = True
    return gevecht(vij, sp, rnd)


def gevecht(vij, sp, rnd, rij=None, tussen=1.5, tegelijk=10, tijd_max=TIJD_MAX):
    """De gevechtslus. vij: wie er al staat; sp: de spelers. rij (een Survival-ronde): lijst (soort, x) die een voor een
    binnendruppelt, `tussen` s uit elkaar en hooguit `tegelijk` levend, zoals mpcHostStap. Geeft (gewonnen, t, levens)."""
    rij = list(rij or [])
    t = 0.0
    volgende = 0.0
    while t < tijd_max:
        t += DT
        if rij and t >= volgende and sum(1 for v in vij if not v.dood) < tegelijk:
            soort, x = rij.pop(0)
            nieuw = Vijand(soort, x); nieuw.t0 = t; vij.append(nieuw)
            volgende = t + tussen
        for v in vij:                                   # de kruisboog met hoorn blaast na een tijdje twee hyena's erbij
            if v.d.get('hoorn') and not v.dood and not getattr(v, 'geblazen', False) and t - getattr(v, 't0', 0.0) > v.d['hoorn']:
                v.geblazen = True
                for _ in range(2):
                    h = Vijand('hyena', v.x); h.t0 = t; vij.append(h)
        levend = [p for p in sp if not p['dood']]
        if not levend:
            return False, t, 0
        actief = [v for v in vij if not v.dood]
        if not actief and not rij:
            return True, t, sum(p['lv'] for p in sp if not p['dood'])
        if not actief:
            continue
        # vijanden: naar de dichtstbijzijnde levende speler, slaan als ze bij zijn
        aanvallers = {id(p): [] for p in levend}
        stoor = {id(p): 0.0 for p in levend}
        for v in actief:
            d = v.d
            p = min(levend, key=lambda q: abs(q['x'] - v.x))
            afst = abs(p['x'] - v.x)
            if d.get('wijkt') and afst < 420:
                v.x += math.copysign(d['v'] * DT, v.x - p['x'])
                afst = abs(p['x'] - v.x)
            elif afst > d['bereik'] * (0.6 if d['afst'] else 0.9):
                v.x += math.copysign(min(d['v'] * DT, afst), p['x'] - v.x)
                afst = abs(p['x'] - v.x)
            if afst <= d['bereik']:
                aanvallers[id(p)].append(v)
                stoor[id(p)] += d.get('stoor', 0.0)
        for p in levend:
            lijst = aanvallers[id(p)]
            if p['inv'] > 0:
                p['inv'] -= DT
                continue
            n = len(lijst)
            if n == 0:
                continue
            mult = 1 + SPELER['omsingel'] * (n - 1) + stoor[id(p)]
            for v in lijst:
                r = v.d['ritme'] * SPELER['ritmeF']
                if p['w'] == 'stok':
                    blok = v.d['blok'] * SPELER['blokF'] * (1.0 if n <= SPELER['blokMax'] else 0.5)
                    r *= (1 - blok)
                r *= p['vorm']
                if v.d.get('dolk') and t < 3:
                    r *= 1.6
                if rnd.random() < r * mult * DT:
                    s_ = v.d.get('schade', 1)
                    p['lv'] -= int(s_) + (1 if rnd.random() < s_ - int(s_) else 0); p['inv'] = 1.3
                    if p['lv'] <= 0:
                        p['dood'] = True; p['doodT'] = t
                    break
        # spelers: doel kiezen (schutters dichtbij eerst, anders wat het dichtst bij is), erheen, raken
        for p in levend:
            if p['dood']:
                continue
            if p['bezig'] > 0:
                p['bezig'] -= DT
                continue
            actief = [v for v in vij if not v.dood]
            if not actief:
                break
            if p['doel'] is None or p['doel'].dood:
                def kost(v):
                    a = abs(v.x - p['x'])
                    if v.d['afst'] and v.d['ritme'] > 0:
                        a *= 0.55
                    if len(sp) > 2 and any(q['doel'] is v and q is not p and not q['dood'] for q in sp):
                        a += VERDEEL
                    return a + (0 if v.d['lv'] == 1 else 120)
                p['doel'] = min(actief, key=kost)
                p['voortgang'] = 0.0
            v = p['doel']
            if not v.d.get('muur'):                     # een kooiman ertussen: niet door hem heen, eerst hem
                lo, hi = sorted((p['x'], v.x))
                muur = [m for m in actief if m.d.get('muur') and lo < m.x < hi]
                if muur:
                    v = p['doel'] = min(muur, key=lambda m: abs(m.x - p['x'])); p['voortgang'] = 0.0
            reik = SPELER['reik'][p['w']]
            afst = abs(v.x - p['x'])
            if afst > reik:
                p['x'] += math.copysign(min(SPELER['v'] * DT, afst - reik * 0.8), v.x - p['x'])
                continue
            k = v.d['kS'] if p['w'] == 'speer' else v.d['kK']
            n = len(aanvallers.get(id(p), []))
            k *= (1 + 0.15 * max(0, n - 1)) * SPELER['tijdF'] * p['vorm']
            p['voortgang'] += DT / k
            if p['voortgang'] >= 1:
                p['voortgang'] = 0.0
                if v.lv is None:
                    v.lv = v.d['lv'] if p['w'] == 'speer' else v.d['lvK']
                v.lv -= 1
                if v.lv <= 0:
                    v.dood = True
        # revive: een levende speler zonder aanvallers haalt de ander terug na de wachttijd
        for p in sp:
            if p['dood'] and t - p['doodT'] > SPELER['revive']:
                maat = [q for q in sp if not q['dood']]
                maat = [q for q in maat[:1 if len(sp) <= 2 else None] if not aanvallers.get(id(q))]
                if maat:
                    p['dood'] = False; p['lv'] = 1; p['inv'] = 2.0; p['x'] = maat[0]['x'] + 70
    return False, t, 0


OPENINGEN = [(0, 1), (1, 0), (0, 0), (1, 1)]
# met vier: twee om twee (elk dak een paar, of de speren op het ene en de stokken op het andere dak), of allemaal samen
OPENINGEN4 = [(0, 0, 1, 1), (0, 1, 0, 1), (1, 0, 1, 0), (0, 0, 0, 0), (1, 1, 1, 1)]


def meet(puzzel, n, seed=1, team=2):
    uit = {}
    for naam, wapens in (GELADEN if team == 2 else GELADEN4).items():
        beste = None
        for op in OPENINGEN if team == 2 else OPENINGEN4:
            if team > 2 and len(set(wapens)) == 1 and op in OPENINGEN4[1:3]:
                continue                            # allemaal hetzelfde wapen: dat is de eerste opening nog eens
            rnd = random.Random(hash((puzzel['id'], naam, op, seed)) & 0xffffffff)
            win = 0; lv = 0
            for _ in range(n):
                w, _t, l = potje(puzzel, wapens, op, rnd)
                win += w; lv += l
            r = (win / n, lv / n, op)
            if beste is None or r[0] > beste[0]:
                beste = r
        uit[naam] = beste
    return uit


def cijfer(win):
    # 99% winst is een 1, 2% winst een 10; lineair in de log-odds daartussen
    w = min(0.995, max(0.005, win))
    lo = math.log(w / (1 - w))
    hoog, laag = math.log(0.99 / 0.01), math.log(0.02 / 0.98)
    c = 1 + 9 * (hoog - lo) / (hoog - laag)
    return round(min(10, max(1, c)), 1)


# ---- de puzzels ----
# stop: waar het midden van de kar staat. Brug -2070. Oost -1750: de kop staat op de opstapjes van het plein,
# het dak van gevel 0 ligt boven het voorste deel. West -2500: de kop op de brug, de staart in de steeg tussen
# gevel 1 en 2, onder het dak van gevel 1. Ver west -2950: de hele kar onder gevel 1, de kop net op de brug.
# leden: (soort, plek in Amir voor (+) of achter (-) het midden van de kar), zoals `kv` in een spawn.
P = []
def puzzel(id, niveau, naam, stop, leden, zakken=(), kooitjes=()):
    P.append(dict(id=id, niveau=niveau, naam=naam, stop=stop, leden=leden, zakken=list(zakken), kooitjes=list(kooitjes)))

# Gekozen uit een pool van 420 gegenereerde samenstellingen, drie per niveau: een die de speer beter ligt, een die
# de stokken beter ligt en een die voor iedereen gelijk is, met verschillende stops (zie notities/karavaan-puzzels.md).
puzzel('1a', 1, 'Stray Dog', -2950, [('hyena', 0.8)], zakken=['knock'])
puzzel('1b', 1, 'Lone Rider', -2070, [('bandiet', -3.7)], zakken=['knock'])
puzzel('1c', 1, 'Tail Watch', -2500, [('krb', -4.1), ('schb_g', -4.2), ('krb', -5.2)], zakken=['zwart'])
puzzel('2a', 2, 'Pack Leader', -2500, [('hyena', 2.1), ('hyena', 1.2), ('bandiet', 0.9), ('hyena', 0.6)], zakken=[])
puzzel('2b', 2, 'Shield Line', -2070, [('schb_g', 4.8), ('schb_g', 4.4), ('schb_g', 2.6), ('hyena', -0.4)], zakken=[])
puzzel('2c', 2, 'Two Chasers', -2070, [('schb_g', 3.1), ('chaser', -0.6), ('chaser', -5.1)], zakken=['knock'])
puzzel('3a', 3, 'West Bank', -2950, [('hyena', 0.1), ('krb', -3.0), ('hyena', -3.8), ('schb_m', -3.9)], zakken=['groen'])
puzzel('3b', 3, 'Whip Point', -2500, [('schb_m', 4.5), ('hyena', 3.7), ('zweep', 3.3), ('krb', -0.8)], zakken=['zwart', 'knock'])
puzzel('3c', 3, 'Iron Escort', -2070, [('schb_m', 4.3), ('elite', 2.8), ('chaser', -3.7)], zakken=['knock', 'groen'])
puzzel('4a', 4, 'Plaza Gate', -1750, [('schb_m', 1.6), ('hyena', 0.3), ('hyena', 0.1), ('hyena', 0.1), ('chaser', -2.7)], zakken=[])
puzzel('4b', 4, 'Shield Parade', -1750, [('schb_g', 5.4), ('schb_g', 5.3), ('schb_g', 2.7), ('hyena', 1.7), ('hyena', -0.7)], zakken=['knock', 'groen'])
puzzel('4c', 4, 'Elite Scout', -2950, [('elite', 2.0), ('hyena', 1.8), ('hyena', -3.5)], zakken=['zwart', 'groen'])
puzzel('5a', 5, 'Hammer and Anvil', -2070, [('schb_m', 5.3), ('elite', 3.9), ('schb_m', 3.1)], zakken=['knock'])
puzzel('5b', 5, 'Long Whips', -2950, [('elite', 4.2), ('zweep', 2.8), ('hyena', -0.6), ('zweep', -5.0), ('krb', -5.1)], zakken=[])
puzzel('5c', 5, 'Shield Sandwich', -2070, [('schb_g', 5.2), ('schb_m', 3.5), ('schb_m', -2.9), ('bandiet', -3.0), ('bandiet', -3.1)], zakken=['zwart'])
puzzel('6a', 6, 'Market Run', -1750, [('zweep', 4.7), ('bandiet', 3.2), ('hyena', 0.6), ('hyena', -0.0), ('hyena', -0.1), ('krb', -2.7), ('krb', -4.0)], zakken=['zwart'])
puzzel('6b', 6, 'Steeg Ambush', -2500, [('schb_g', 3.0), ('hyena', 0.7), ('hyena', 0.4), ('hyena', 0.3), ('krb', -3.7), ('elite', -4.2)], zakken=['knock', 'groen'])
puzzel('6c', 6, 'Whip Alley', -2950, [('bandiet', 4.0), ('zweep', 3.8), ('zweep', 3.2), ('hyena', 1.3), ('hyena', -3.4), ('krb', -5.0), ('krb', -5.0), ('hyena', -5.1)], zakken=['knock'])
puzzel('7a', 7, 'Steel Front', -2070, [('zweep', 5.0), ('schb_m', 4.4), ('elite', 4.0), ('schb_m', 3.6), ('schb_g', 2.6)], zakken=['knock'])
puzzel('7b', 7, 'Bandit Ring', -1750, [('bandiet', 5.1), ('hyena', 0.8), ('hyena', -0.5), ('bandiet', -0.6), ('elite', -3.2)], zakken=['groen', 'zwart'])
puzzel('7c', 7, 'Archer Nest', -2950, [('schb_g', 5.3), ('hyena', 1.2), ('bandiet', 1.0), ('krb', -3.2), ('bandiet', -4.1), ('krb', -4.5), ('krb', -5.1)], zakken=['groen', 'zwart'])
puzzel('8a', 8, 'The Wall', -2070, [('schb_m', 4.7), ('schb_m', 4.6), ('zweep', 3.0), ('zweep', -0.1), ('bandiet', -0.5), ('elite', -3.8)], zakken=['groen'])
puzzel('8b', 8, 'Full House', -1750, [('schb_m', 4.5), ('zweep', 2.5), ('hyena', 0.5), ('hyena', 0.3), ('hyena', -0.2), ('krb', -2.7), ('bandiet', -3.0), ('krb', -3.0)], zakken=[])
puzzel('8c', 8, 'Swarm', -1750, [('zweep', 3.4), ('zweep', 3.0), ('chaser', 2.9), ('hyena', 2.1), ('hyena', 0.6), ('bandiet', 0.5), ('hyena', -0.2), ('krb', -2.5), ('hyena', -2.6), ('krb', -3.2)], zakken=[])
puzzel('9a', 9, 'Iron Column', -2950, [('hyena', 5.2), ('krb', 4.6), ('schb_m', 4.5), ('schb_g', 4.0), ('schb_g', 2.9), ('krb', -2.9), ('krb', -4.2), ('chaser', -4.7)], zakken=['knock'])
puzzel('9b', 9, 'Gauntlet', -2070, [('schb_g', 4.7), ('zweep', 4.0), ('zweep', 3.1), ('schb_g', 2.5), ('bandiet', 1.1), ('hyena', -0.9), ('bandiet', -3.2), ('bandiet', -4.0), ('chaser', -4.1), ('krb', -4.3)], zakken=['zwart'])
puzzel('9c', 9, 'War Caravan', -2070, [('schb_m', 5.0), ('chaser', 4.0), ('schb_g', 3.6), ('schb_m', 3.3), ('bandiet', 2.7), ('elite', 1.6), ('hyena', 0.3), ('hyena', 0.2), ('hyena', -0.1), ('krb', -3.7), ('krb', -4.7)], zakken=['zwart', 'groen'])
puzzel('10a', 10, 'Long Escort', -2500, [('zweep', 4.7), ('schb_g', 4.4), ('bandiet', 4.4), ('hyena', 1.3), ('hyena', 1.0), ('hyena', 0.9), ('elite', 0.6), ('hyena', 0.4), ('zweep', -3.2), ('krb', -3.3)], zakken=[])
puzzel('10b', 10, 'Arrow Storm', -2500, [('elite', 5.3), ('schb_g', 4.1), ('schb_g', 3.8), ('zweep', 3.0), ('hyena', 0.3), ('krb', -0.1), ('hyena', -0.3), ('bandiet', -3.3), ('krb', -3.4), ('krb', -4.5), ('krb', -4.6)], zakken=[])
puzzel('10c', 10, 'No Mercy', -2950, [('schb_m', 5.2), ('bandiet', 4.9), ('chaser', 4.0), ('bandiet', 3.9), ('zweep', 3.7), ('schb_g', 3.7), ('chaser', 2.0), ('hyena', 0.0), ('elite', -0.4), ('bandiet', -3.2)], zakken=[])
# ter vergelijking: het konvooi zoals het nu in het spel staat (STAD_20, MP_KARAVAAN_LEVEL)
puzzel('nu', 0, 'Huidige karavaan', -2070, [('schb_m', 5.3), ('schb_m', 4.4), ('hyena', 3.05), ('hyena', 1.45), ('hyena', 2.7), ('hyena', 1.1),
        ('bandiet', -0.4), ('bandiet', -2.75), ('krb', -3.7), ('krb', -4.5)], zakken=['groen', 'zwart'])

# ---- The Heist: de puzzels uit het spel, op hun echte plekken ----
# Zoals kvStart en kvPlekVan in het spel: elke hyena met een plek in KV.trekZone trekt aan de dissel (gesorteerd op plek,
# op de vaste plekken van de kar, een paar erbij als het er meer zijn), twee of minder is de kleine kar, en de rest schuift
# mee met de voor- of achterkant. Houd KAR en TREK_ZONE gelijk aan KV.karren en KV.trekZone.
KAR = {'groot': dict(trek=[0.81, 1.16, 2.17, 2.52], voor=2.97, achter=-2.63),
       'klein': dict(trek=[0.83, 1.18], voor=1.67, achter=-1.62)}
OUD = dict(voor=3.5, achter=-2.63)
TREK_ZONE = (-0.5, 3.3)


def spel_plekken(leden, kar=None):
    tr = sorted([i for i, (s, p, *_) in enumerate(leden) if s == 'hyena' and TREK_ZONE[0] <= p <= TREK_ZONE[1]],
                key=lambda i: leden[i][1])
    C = KAR[kar or ('klein' if len(tr) <= 2 else 'groot')]
    paar = C['trek'][2] - C['trek'][0] if len(C['trek']) >= 4 else 1.36
    erbij = max(0, math.ceil((len(tr) - len(C['trek'])) / 2))
    uit = []
    for i, (s, p, *_) in enumerate(leden):
        if i in tr:
            t = tr.index(i)
            if t < len(C['trek']):
                q = C['trek'][t]
            else:
                q = C['trek'][len(C['trek']) - 2 + t % 2] + ((t - len(C['trek'])) // 2 + 1) * paar
        elif p > TREK_ZONE[1]:
            q = p + C['voor'] - OUD['voor'] + erbij * paar
        elif p < -0.5:
            q = p + C['achter'] - OUD['achter']
        else:
            q = p
        uit.append((s, q))
    return uit


def spel_leden(pz):
    """de leden van een konvooi van HEIST.vier op hun echte plek, ook die van de tweede kar: daar staat de plek ten
    opzichte van het midden van die kleine kar (zonder de oude verschuiving), de trekkers aan zijn dissel (kvPlekVan)"""
    k2 = pz.get('kar2')
    if not k2:
        return spel_plekken(pz['leden'])
    uit = spel_plekken(pz['leden'], 'groot')
    tr = sorted([i for i, (s, p, *_) in enumerate(k2['leden']) if s == 'hyena' and TREK_ZONE[0] <= p <= TREK_ZONE[1]],
                key=lambda i: k2['leden'][i][1])
    for i, (s, p, *_) in enumerate(k2['leden']):
        uit.append((s, round(k2['plek'] + (KAR['klein']['trek'][tr.index(i)] if i in tr else p), 2)))
    return uit


def heist_vier(pad=None):
    """HEIST.vier uit het spel: een konvooi per regel, geschreven door tools/heist_vier.py"""
    import json, os, re
    pad = pad or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
    html = open(pad, encoding='utf-8').read()
    blok = html[html.find('const HEIST = {'):]
    blok = blok[blok.find('\n  vier: ['):]
    blok = blok[:blok.find('\n  ],')]
    uit = []
    for l in blok.split('\n'):
        if not l.strip().startswith('{ id:'):
            continue
        l = re.sub(r"'", '"', re.sub(r"([{,] ?)(\w+): ", r'\1"\2": ', l.strip().rstrip(',')))
        d = json.loads(l)
        p = dict(id=d['id'], niveau=d['n'], naam=d['naam'], stop=d['stop'], leden=[tuple(x) for x in d['leden']],
                 zakken=d['zakken'], kooitjes=d.get('kooitjes', []), kar2=d.get('kar2'), c=d.get('c'))
        p['ruw'] = p['leden']
        p['leden'] = spel_leden(p)
        uit.append(p)
    return uit


def heist_puzzels(pad=None):
    import json, os, re
    pad = pad or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
    html = open(pad, encoding='utf-8').read()
    blok = html[html.find('const HEIST = {'):]
    blok = blok[blok.find('puzzels: ['):blok.find('\n  ],')]
    uit = []
    for l in blok.split('\n'):
        m = re.search(r"\{ id: '(\w+)', n: (\d+), naam: '([^']*)', stop: (-?\d+), leden: (\[.*?\]\]), zakken: (\[[^\]]*\])(?:, kooitjes: (\[[^\]]*\]))?(?:, c: ([\d.]+))? \}", l)
        if not m:
            continue
        leden = [tuple(x) for x in json.loads(m[5].replace("'", '"'))]
        uit.append(dict(id=m[1], niveau=int(m[2]), naam=m[3], stop=int(m[4]), leden=spel_plekken(leden),
                        zakken=json.loads(m[6].replace("'", '"')), kooitjes=json.loads(m[7]) if m[7] else [],
                        c=float(m[8]) if m[8] else None))
    return uit


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--n', type=int, default=300)
    ap.add_argument('--md')
    ap.add_argument('--alleen')
    ap.add_argument('--ijk', help='ritmeF,tijdF,blokF')
    ap.add_argument('--heist', action='store_true', help='de puzzels van The Heist uit het spel, op hun echte plekken')
    ap.add_argument('--vier', action='store_true', help='de set voor vier spelers (HEIST.vier), met vier man')
    a = ap.parse_args()
    if a.heist:
        P[:] = heist_puzzels()
    if a.vier:
        P[:] = heist_vier()
    if a.ijk:
        SPELER['ritmeF'], SPELER['tijdF'], SPELER['blokF'] = map(float, a.ijk.split(','))
    rijen = []
    for pz in P:
        if a.alleen and pz['id'] not in a.alleen.split(','):
            continue
        m = meet(pz, a.n, team=4 if a.vier else 2)
        rijen.append((pz, m))
        cel = '  '.join(f"{k:>10}: {int(m[k][0]*100):3d}% c{cijfer(m[k][0]):4}" for k in GELADEN)
        gem = sum(cijfer(m[k][0]) for k in GELADEN) / 3
        print(f"{pz['id']:>4} n{pz['niveau']:<2} {pz['naam']:<20} gem {gem:4.1f}  {cel}", flush=True)
    if a.md:
        with open(a.md, 'w') as f:
            for pz, m in rijen:
                f.write(f"{pz['id']}|" + '|'.join(f"{int(m[k][0]*100)}|{cijfer(m[k][0])}|{m[k][2]}" for k in GELADEN) + '\n')


if __name__ == '__main__':
    main()
