#!/usr/bin/env python3
"""De konvooien van The Heist voor vier spelers (HEIST.vier, 27-12-2026), ook voor de karavaanrondes op Ishmul.

Per niveau een kern van drie (a, b, c) en drie of meer variaties, elk met een eigen thema (schilden, bogen, zwepen, een
kooiman, Reinier...). Een deel rijdt met twee karren: de grote met een kleine ervoor of erachter (kar2), elk met eigen
trekkers en escorte. Het script bouwt een konvooi, meet het met vier man in tools/karavaan_puzzel_sim.py, zet er een lid
bij of haalt er een af tot het cijfer in de band van zijn niveau valt (dezelfde band als voor twee spelers, BAND in
tools/heist_nieuw.py), en meet het dan nog eens met veel potjes. Alleen wat dan binnen de band ligt blijft.

De plaatsing is die van het spel: ieder lid heeft zijn eigen stuk straat, om en om aan de nabije en de verre kant (het
derde getal 1), nooit op een kar of een trekker, en het hele konvooi past tussen de rotswand en het plein (LINKS, RECHTS).

    PYTHONHASHSEED=0 pypy3 tools/heist_vier.py --uit regels.txt       alles maken (twee processen, een kwartier; python3 kan ook, dan uren)
    PYTHONHASHSEED=0 pypy3 tools/heist_vier.py --niveau 4,5           alleen deze niveaus
    python3 tools/heist_vier.py --zet regels.txt                      de regels in index.html zetten (HEIST.vier)
    python3 tools/heist_vier.py --kijk                                de set in index.html nakijken (plaatsing, aantallen)
"""
import argparse, os, random, re, sys
from multiprocessing import Pool

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import karavaan_puzzel_sim as S
from heist_nieuw import BAND, band_van

HTML = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
A = S.AMIR
LINKS, RECHTS = -3950, -300        # hier tussen staat iedereen bij de stop (de rotswand op -4590 met de infade, het plein)
RUIMTE10 = (200, 100)              # niveau 10: zoveel extra ruimte achter en voor, voor de leden na niveau 10
TREDE = -950                       # hier beginnen de treden naar het plein: geen kar en geen trekker eroverheen
STOPS = [-1750, -2070, -2500, -2950]
MAX_LEVEND = 22                    # zoveel tegelijk (met slangen en schorpioenen); het plafond van het spel is 30
STAP = 0.42                        # tussen twee leden, om en om nabij en ver
# de halve breedte van een lid op zijn eigen rij (Amir): de kooiman met zijn kooi en Reinier zijn breder, een hyena is lang
HALF = {'hyena': 0.62, 'kooi': 0.75, 'kooi_d': 0.75, 'reinier': 0.5, 'schb_m': 0.42, 'schb_g': 0.42}
NEUS, KONT = {'groot': 2.97, 'klein': 1.67}, {'groot': -2.63, 'klein': -1.62}
NAAST = {'groot': (-2.1, -0.75), 'klein': (-1.2, -0.75)}

# per thema: wat er vooral in zit, en wat er vast in zit
THEMA = {
    'gemengd':  dict(pool=['bandiet', 'krb', 'schb_g', 'schb_m', 'zweep', 'chaser', 'elite', 'hyena']),
    'schilden': dict(pool=['schb_g', 'schb_g', 'schb_m', 'schb_m', 'krb', 'bandiet', 'elite']),
    'bogen':    dict(pool=['krb', 'krb', 'krb', 'bandiet', 'schb_g', 'schb_m', 'elite']),
    'jagers':   dict(pool=['chaser', 'chaser', 'chaser', 'hyena', 'bandiet', 'krb', 'elite']),
    'zwepen':   dict(pool=['zweep', 'zweep', 'hyena', 'schb_g', 'bandiet', 'chaser', 'schb_m']),
    'bende':    dict(pool=['bandiet', 'bandiet', 'elite', 'elite', 'chaser', 'krb', 'schb_g']),
    'dieren':   dict(pool=['hyena', 'hyena', 'hyena', 'zweep', 'bandiet', 'elite', 'schb_m'], kooitjes=True),
    'kooi':     dict(pool=['bandiet', 'schb_g', 'krb', 'elite', 'zweep', 'schb_m'], vast=['kooi']),
    'kooi_d':   dict(pool=['bandiet', 'schb_g', 'krb', 'elite', 'chaser', 'schb_m'], vast=['kooi_d']),
    'reinier':  dict(pool=['bandiet', 'schb_g', 'krb', 'hyena', 'schb_m', 'zweep'], vast=['reinier']),
}
MAX_SOORT = {'krb': 5, 'zweep': 5, 'hyena': 5, 'schb_m': 5, 'schb_g': 5, 'elite': 6, 'bandiet': 6, 'chaser': 6}
ZAKKEN = ['groen', 'zwart', 'knock']
# per niveau: (naam, thema, tweede kar). De eerste drie zijn de kern (30 samen), de rest zijn variaties
PLAN = {
    1: [('Four Shadows', 'gemengd', None), ('Morning Watch', 'schilden', None), ('Loose Leash', 'dieren', None),
        ('Quiet Bows', 'bogen', None), ('Rusty Lock', 'kooi', None), ('Dusty Boots', 'bende', None)],
    2: [('Road Wardens', 'schilden', None), ('Dawn Riders', 'bende', None), ('Whips at Noon', 'zwepen', None),
        ('Bow and Bone', 'bogen', None), ('Chain Walker', 'kooi', None), ('Fast Feet', 'jagers', None)],
    3: [('Full Yoke', 'gemengd', None), ('Little Sister', 'bende', 'voor'), ('Copper Shields', 'schilden', None),
        ('Running Dust', 'jagers', None), ('Sting and Whip', 'dieren', None), ('The Turnkeys', 'kooi_d', None)],
    4: [('Lead Cart', 'schilden', 'voor'), ('Tail Cart', 'bogen', 'achter'), ('Broad Shoulders', 'bende', None),
        ('Hunters of the Road', 'jagers', None), ('Crack of Dawn', 'zwepen', None), ('Key and Cage', 'kooi', None)],
    5: [('Mother and Calf', 'gemengd', 'achter'), ('Vanguard', 'jagers', 'voor'), ('Bronze Gate', 'schilden', None),
        ('Volley', 'bogen', None), ('Snakes and Stingers', 'dieren', None), ('Bad Company', 'bende', None)],
    6: [('Twin Carts', 'bende', 'voor'), ('Long Tail', 'zwepen', 'achter'), ('Moving Fort', 'schilden', None),
        ('The Veteran Rides', 'reinier', None), ('Double Load', 'bogen', 'achter'), ('Wild Freight', 'dieren', None)],
    7: [('Salt and Silver', 'schilden', 'achter'), ('Scout Wagon', 'bogen', 'voor'), ('Sand Wolves', 'jagers', None),
        ('Rolling Prison', 'kooi_d', 'voor'), ('Axe at the Rear', 'reinier', None), ('Lash Line', 'zwepen', None)],
    8: [('Two Fortunes', 'gemengd', 'voor'), ('Rear Wagon', 'bende', 'achter'), ('Iron Hedge', 'schilden', None),
        ('Beast Wagons', 'dieren', 'achter'), ('Grey Axe', 'reinier', None), ('Arrow Road', 'bogen', None)],
    9: [('Hammer Column', 'bende', 'voor'), ('Merchant Prince', 'schilden', 'achter'), ('No Way Through', 'gemengd', None),
        ('Relentless', 'jagers', 'achter'), ('Warlord', 'reinier', None), ('Jail Break', 'kooi_d', None)],
    10: [('Royal Treasure', 'gemengd', 'voor'), ('The Last Convoy', 'bende', 'achter'), ('Black Banner', 'schilden', None),
         ('Storm of Whips', 'zwepen', 'voor'), ('Old King Axe', 'reinier', None), ('Hell Hounds', 'dieren', 'achter'),
         ('Death March', 'jagers', None), ('Sky of Arrows', 'bogen', 'achter')],
}


def half(s):
    return HALF.get(s, 0.36)


def rij(soorten, van, kant):
    """leden op een rij vanaf `van` naar voren (kant 1) of naar achteren (-1), om en om nabij (0) en ver (1). Geeft
    [(soort, plek, ver)] en het eind"""
    uit, eind, laatst = [], {0: van, 1: van}, van - kant * STAP
    for s in soorten:
        beste = None
        for ver in (0, 1):
            q = max(eind[ver] * kant + half(s), laatst * kant + STAP)
            if beste is None or q < beste[0] - 0.01:
                beste = (q, ver)
        q, ver = beste
        uit.append((s, round(q * kant, 1), ver)); laatst = q * kant; eind[ver] = (q + half(s)) * kant
    # afgerond op een tiende; het echte eind is de buitenste rand
    return uit, max([van * kant] + [q * kant + half(s) for s, q, _ in uit]) * kant


def bouw(k, rnd):
    """van een recept (escortes per zone, trekkers, tweede kar) naar een konvooi zoals in HEIST.vier, of None als het niet past"""
    twee, z = k['twee'], k['zones']
    kar = 'groot' if twee or k['trek'] > 2 else 'klein'
    leden, k2 = [], None
    LUCHT = 0.12
    trek = [('hyena', p, 0) for p in ([1.0, 1.6] if k['trek'] == 2 else [1.0, 1.3, 1.6] if k['trek'] == 3 else [0.8, 1.0, 1.3, 1.6])]

    def naast(soorten, soort_kar):
        a, b = NAAST[soort_kar]
        uit, x = [], b
        for s in soorten:
            x -= half(s) if uit else 0
            if x < a - 0.01 or s == 'hyena' or half(s) > 0.5:
                return None
            uit.append((s, round(x, 1), 0)); x -= half(s) + 0.05
        return uit
    n1 = naast(z['naast'], kar)
    if n1 is None:
        return None
    voor0, achter0 = NEUS[kar] + LUCHT, KONT[kar] - LUCHT
    if twee == 'voor':
        # [voor de kleine][kleine kar][midden][grote kar][achter]
        mid, eind = rij(z['midden'], voor0, 1)
        plek = round(max(eind + LUCHT, NEUS[kar] + 0.35) - KONT['klein'], 2)
        fr, rechts = rij(z['voor'], plek + NEUS['klein'] + LUCHT, 1)
        ac, links = rij(z['achter'], achter0, -1)
        k2leden = mid + fr
    elif twee == 'achter':
        mid, eind = rij(z['midden'], achter0, -1)
        plek = round(min(eind - LUCHT, KONT[kar] - 0.35) - NEUS['klein'], 2)
        ac, links = rij(z['achter'], plek + KONT['klein'] - LUCHT, -1)
        fr, rechts = rij(z['voor'], voor0, 1)
        k2leden = mid + ac
    else:
        fr, rechts = rij(z['voor'], voor0, 1)
        ac, links = rij(z['achter'], achter0, -1)
    links = min(links, KONT[kar], plek + KONT['klein'] if twee else 0)
    neus = max(NEUS[kar], plek + NEUS['klein'] if twee else 0)
    rechts = max(rechts, neus)
    if twee:
        n2 = naast(z['naast2'], 'klein')
        if n2 is None or any(s == 'hyena' for s, _, _ in k2leden):
            return None
        k2 = dict(plek=plek, leden=sorted([(s, round(q - plek, 2), v) for s, q, v in k2leden] + n2
                                          + [('hyena', 1.0, 0), ('hyena', 1.6, 0)], key=lambda l: -l[1]),
                  zakken=k['zak2'], kooitjes=k['kooi2'])
        hoofd = fr + n1 if twee == 'achter' else ac + n1
    else:
        hoofd = fr + ac + n1
    for s, q, v in hoofd:                          # terug naar de plekken waar kvPlekVan van uitgaat (KV.oud)
        if q > 2:
            p = q - NEUS[kar] + S.OUD['voor']
        else:
            p = q - KONT[kar] + S.OUD['achter']
        leden.append((s, round(p, 2), v))
    leden = sorted(leden + trek, key=lambda l: -l[1])
    marge = RUIMTE10 if k['n'] == 10 else (0, 0)
    kan = [s for s in STOPS if s + links * A >= LINKS + marge[0] and s + rechts * A <= RECHTS - marge[1] and s + neus * A <= TREDE]
    if not kan:                                    # past het op geen van de vier stops, dan er precies tussenin
        lo, hi = LINKS + marge[0] - links * A, min(RECHTS - marge[1] - rechts * A, TREDE - neus * A)
        if lo > hi:
            return None
        kan = [int(round((lo + hi) / 20) * 10)]
    pz = dict(id=k['id'], niveau=k['n'], naam=k['naam'], stop=kan[k['stopI'] % len(kan)], ruw=leden, zakken=k['zak'], kooitjes=k['kooi'], kar2=k2)
    pz['leden'] = leden
    pz['leden'] = S.spel_leden(pz)
    if tel(pz) > MAX_LEVEND or not any(l[0] != 'hyena' for l in pz['leden']):
        return None
    return pz


def tel(pz):
    n = len(pz['leden']) + len(pz['zakken']) + sum(pz['kooitjes'])
    if pz['kar2']:
        n += len(pz['kar2'].get('zakken', [])) + sum(pz['kar2'].get('kooitjes', []))
    return n


def zones(k):
    return ['voor', 'achter', 'naast'] + (['midden', 'naast2'] if k['twee'] else [])


def erbij(k, rnd, soort=None):
    """een lid erbij, in een zone waar het nog past"""
    T = THEMA[k['thema']]
    for _ in range(30):
        s = soort or rnd.choice(T['pool'])
        alle = [x for z in k['zones'].values() for x in z]
        if alle.count(s) >= MAX_SOORT.get(s, 1):
            continue
        z = rnd.choice(['voor', 'voor', 'achter', 'achter'] + (['midden', 'midden'] if k['twee'] else []) + (['naast'] if len(alle) > 5 else [])
                       + (['naast2'] if k['twee'] and len(alle) > 7 else []))
        k['zones'][z].insert(rnd.randint(0, len(k['zones'][z])), s)
        if bouw(k, rnd):
            return True
        k['zones'][z].remove(s)
    return False


def eraf(k, rnd):
    vast = THEMA[k['thema']].get('vast', [])
    kan = [(z, i) for z, l in k['zones'].items() for i, s in enumerate(l) if s not in vast]
    if len(kan) < 2:
        return False
    z, i = rnd.choice(kan); k['zones'][z].pop(i)
    return True


ZWAAR = {'schb_g': 'schb_m', 'bandiet': 'elite', 'krb': 'bandiet', 'zweep': 'chaser', 'hyena': 'bandiet'}
LICHT = {'schb_m': 'schb_g', 'elite': 'bandiet', 'bandiet': 'krb', 'chaser': 'zweep'}


def ruil(k, rnd, tabel):
    kan = [(z, i) for z, l in k['zones'].items() for i, s in enumerate(l) if s in tabel]
    alle = [x for l in k['zones'].values() for x in l]
    kan = [(z, i) for z, i in kan if alle.count(tabel[k['zones'][z][i]]) < MAX_SOORT[tabel[k['zones'][z][i]]]]
    if not kan:
        return False
    z, i = rnd.choice(kan); oud = k['zones'][z][i]; k['zones'][z][i] = tabel[oud]
    if bouw(k, rnd):
        return True
    k['zones'][z][i] = oud
    return False


def meet(pz, n, seed=1):
    m = S.meet(pz, n, seed, team=4)
    c = {k: S.cijfer(m[k][0]) for k in m}
    return round(sum(c.values()) / 3, 1), c, {k: m[k][0] for k in m}


def maak(arg):
    n, i, naam, thema, twee, n_vol, poging0 = arg
    lo, hi = BAND[n]; hi = min(hi, 9.9)
    beste = None
    for poging in range(poging0, poging0 + 12):
        rnd = random.Random(n * 1000 + i * 37 + poging * 7919)
        T = THEMA[thema]
        doel = 1.05 if n == 1 else rnd.uniform(lo + (hi - lo) * 0.3, lo + (hi - lo) * 0.75)
        k = dict(id='v%d%s' % (n, 'abcdefghij'[i]), naam=naam, n=n, thema=thema, twee=twee, stopI=i + poging,
                 trek=2 if n == 1 or (n == 2 and i % 2) else (4 if not twee or n >= 6 else 3),
                 zones=dict(voor=[], achter=[], naast=[], midden=[], naast2=[]),
                 zak=rnd.sample(ZAKKEN, rnd.choice([0, 1, 1, 2] if n > 2 else [0, 1])), kooi=[], zak2=[], kooi2=[])
        if twee:
            k['zak2'] = rnd.sample(ZAKKEN, rnd.choice([0, 1, 1, 2]))
        if T.get('kooitjes'):
            k['kooi'] = [1] if n < 3 else [rnd.choice([1, 2])] + ([rnd.choice([1, 2])] if n > 4 else [])
            if twee:
                k['kooi2'] = [rnd.choice([1, 2])]
        for s in T.get('vast', []):
            if not erbij(k, rnd, s):
                break
        for _ in range(max(1, round(n * 1.15 + 0.5))):
            erbij(k, rnd)
        gezien = 0
        for stap in range(26):
            pz = bouw(k, rnd)
            if not pz:
                break
            c, per, _ = meet(pz, 24, seed=stap)
            if n == 1 and tel(pz) < 5:
                c = 0.0                            # niveau 1 is vol zodra iedereen iets te doen heeft: minstens vijf vijanden
            if abs(c - doel) < (0.35 if n > 1 else 0.12):
                c, per, win = meet(pz, 200, seed=99)
                if lo <= c < hi and max(per.values()) - min(per.values()) <= 5.5:
                    c, per, win = meet(pz, n_vol)
                    if band_van(c) == n and c < 9.95:
                        pz.update(c=c, per=per, win=win, thema=thema)
                        return arg, pz
                gezien += 1
                if gezien > 3:
                    break
            if c < doel:
                if doel - c > 2:
                    erbij(k, rnd)                  # nog ver weg: twee tegelijk
                ok = (rnd.random() < 0.35 and ruil(k, rnd, ZWAAR)) or erbij(k, rnd) or ruil(k, rnd, ZWAAR)
            else:
                ok = (rnd.random() < 0.35 and ruil(k, rnd, LICHT)) or eraf(k, rnd) or ruil(k, rnd, LICHT)
            if not ok:
                break
    return arg, None


def js(leden):
    return '[' + ', '.join("['%s', %s%s]" % (s, ('%.2f' % p).rstrip('0').rstrip('.'), ', 1' if v else '') for s, p, v in leden) + ']'


def regel(pz):
    zak = lambda l: '[' + ', '.join("'%s'" % z for z in l) + ']'
    kt = lambda l: ', kooitjes: [%s]' % ', '.join(map(str, l)) if l else ''
    k2 = pz['kar2']
    return ("  { id: '%s', n: %d, naam: '%s', stop: %d, leden: %s, zakken: %s%s%s, c: %.1f },"
            % (pz['id'], pz['niveau'], pz['naam'], pz['stop'], js(pz['ruw']), zak(pz['zakken']), kt(pz['kooitjes']),
               ", kar2: { plek: %s, leden: %s, zakken: %s%s }" % (k2['plek'], js(k2['leden']), zak(k2['zakken']), kt(k2['kooitjes'])) if k2 else '',
               pz['c']))


def zet(pad):
    nieuw = open(pad, encoding='utf-8').read().rstrip('\n')
    html = open(HTML, encoding='utf-8').read()
    a = html.index('\n  vier: [') + len('\n  vier: ['); b = html.index('\n  ],', a)
    open(HTML, 'w', encoding='utf-8').write(html[:a] + '\n' + nieuw + html[b:])


def nakijk():
    """nakijken wat er in index.html staat: de plaatsing, het aantal tegelijk, de trekkers en de band van het cijfer"""
    fout, per = [], {}
    for pz in S.heist_vier():
        n, k2 = pz['niveau'], pz['kar2']
        per.setdefault(n, []).append(pz)
        xs = [pz['stop'] + l[1] * A for l in pz['leden']]
        trek = sum(1 for l in pz['ruw'] if l[0] == 'hyena' and S.TREK_ZONE[0] <= l[1] <= S.TREK_ZONE[1])
        kar = 'groot' if k2 or trek > 2 else 'klein'
        karren = [(KONT[kar], NEUS[kar])] + ([(k2['plek'] + KONT['klein'], k2['plek'] + NEUS['klein'])] if k2 else [])
        zeg = lambda t: fout.append('%s %s: %s' % (pz['id'], pz['naam'], t))
        if trek < 2 or trek > 4: zeg('%d trekkers' % trek)
        if k2 and sum(1 for l in k2['leden'] if l[0] == 'hyena') != 2: zeg('de kleine kar heeft geen twee trekkers')
        if k2 and not (karren[1][0] > karren[0][1] + 0.2 or karren[1][1] < karren[0][0] - 0.2): zeg('de karren overlappen')
        if min(xs) < LINKS - 1 or max(xs) > RECHTS + 1: zeg('buiten de straat: %d tot %d' % (min(xs), max(xs)))
        if pz['stop'] + max(k[1] for k in karren) * A > TREDE + 1: zeg('een kar op de treden')
        if tel(pz) > MAX_LEVEND: zeg('%d tegelijk' % tel(pz))
        if band_van(pz['c']) != n: zeg('cijfer %s hoort niet bij niveau %d' % (pz['c'], n))
        for s, q, *_ in pz['leden']:                 # een los lid op een trekker (naast de bak mag, daar loopt hij voor de kar)
            if s != 'hyena' and any(a + (2.93 if b - a > 5 else 1.93) - 0.05 < q < b for a, b in karren): zeg('%s op %s loopt op een trekker' % (s, q))
    if len(per) != 10 or any(len(l) < 5 for l in per.values()): fout.append('niet elk niveau heeft vijf konvooien of meer')
    return fout, per


def kijk():
    fout, per = nakijk()
    print('\n'.join('FOUT ' + f for f in fout) or 'in orde')
    print('niveau  konvooien  twee karren (voor/achter)  tegelijk  cijfer')
    for n in sorted(per):
        l = per[n]; v = sum(1 for p in l if p['kar2'] and p['kar2']['plek'] > 0); a = sum(1 for p in l if p['kar2'] and p['kar2']['plek'] < 0)
        c = [p['c'] for p in l]
        print('%6d  %9d  %d (%d/%d)  %d-%d  %.1f-%.1f, gemiddeld %.1f' % (n, len(l), v + a, v, a, min(map(tel, l)), max(map(tel, l)), min(c), max(c), sum(c) / len(c)))
    return 1 if fout else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--n', type=int, default=600)
    ap.add_argument('--niveau')
    ap.add_argument('--uit')
    ap.add_argument('--zet')
    ap.add_argument('--kijk', action='store_true')
    a = ap.parse_args()
    if a.zet: return zet(a.zet)
    if a.kijk: return sys.exit(kijk())
    nivs = [int(x) for x in a.niveau.split(',')] if a.niveau else list(PLAN)
    werk = [(n, i, naam, th, tw, a.n, 0) for n in nivs for i, (naam, th, tw) in enumerate(PLAN[n])]
    klaar = {}
    with Pool(2) as pool:
        for arg, pz in pool.imap_unordered(maak, werk):
            if not pz:
                print('tekort: niveau %d %s (%s)' % (arg[0], arg[2], arg[3]), file=sys.stderr, flush=True); continue
            klaar[arg[:2]] = pz
            print('%-5s %-20s %-8s %-6s %2d tegelijk  c %.1f  %s' % (pz['id'], pz['naam'], pz['thema'], arg[4] or '', tel(pz), pz['c'],
                  '  '.join('%s %d%% c%.1f' % (k, pz['win'][k] * 100, pz['per'][k]) for k in pz['per'])), flush=True)
    tekst = '\n'.join(regel(klaar[k]) for k in sorted(klaar)) + '\n'
    if a.uit: open(a.uit, 'w', encoding='utf-8').write(tekst)
    else: print(tekst)


if __name__ == '__main__':
    main()
