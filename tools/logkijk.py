#!/usr/bin/env python3
"""Leest de tester-log en laat zien welke kit het verst komt en wat de speler wel en niet gebruikt.

    python3 tools/logkijk.py log.csv [--tester designer] [--vanaf 2026-12-25] [--kaart ishmul]

log.csv: de Sheet "Amir testers log" via Bestand, Downloaden, Csv. Ook goed: json met een rij per regel, of het antwoord van de Sheets API (range en values). Alleen Survival en
Co-op. Drie tabellen:
  1. per kit (wapen): potjes, mediaan en beste ronde, kills en treffers op de speler per minuut
  2. per kit wat hij per minuut doet (moves), waarmee hij doodt, en wat hij kocht maar niet gebruikte
  3. per ronde: seconden, geraakt en de moves (veld perRonde, sinds 25-12-2026): hier zie je waar een kit vastloopt
Dubbele regels (een regel kan twee keer aankomen) tellen een keer. Weinig potjes zegt weinig: het aantal staat er steeds bij.
Met --lag: per regel (alle spelers en levels, --tester en --vanaf werken) de fps, de ping en de route, elke vastloper met wat er toen
gebeurde, en per ronde de fps, de rekentijd en het geheugen (LAGM, zie notities/testerlog.md).
Een kit vergelijken kan alleen eerlijk met hetzelfde startgoud, dezelfde drukte en op dezelfde kaart; de tabel zet ze daarom apart.
Met --dolkbreker: de speer met en zonder Dagger Breaker (DOLKB), per groep rondes: kills, worpen, treffers en wat hij brak."""
import argparse, csv, datetime, json, re, statistics as st
from collections import Counter, defaultdict

# wat je koopt, en de move of het effect waaraan je ziet dat je het gebruikt
GEBRUIK = {'stootsterk': ['stoot'], 'stootbeide': ['stoot'], 'iluvatar': ['iluvatarKomt'], 'kalgroot': ['slok'], 'dauw': ['kalDauw', 'kalWater'], 'dolkbreker': ['dolkbreker']}
# alles wat een kit kan, om te zien wat iemand nooit gebruikt
KAN = {'fakkel': ['tik', 'klap', 'spuwKlein', 'spuwGroot', 'vuursprong', 'rolVuur', 'slagVuur', 'stoot', 'stootVuur', 'slok', 'rol', 'drink'],
       'speer': ['steek', 'worp', 'zwaai', 'draaislag', 'stof', 'rol', 'drink'], 'stokken': ['stokslag', 'blok', 'grondklap', 'rol', 'drink']}
KOLOMMEN = 'tijd tester nieuw apparaat soort level modus wapen tribe outfit duur_s uitgespeeld doden doodsoorzaak plek_x kills goud extra'.split()   # de Sheet via de Sheets API: {"range", "values"}
GOUD = ('startgoud', 'winkelNa', 'drukte')   # drukte: start/erbij/groei/tempo van de lobby


def getal(v):
    try: return float(str(v).replace(',', '.'))
    except ValueError: return 0.0


def datum(v):
    m = re.match(r'(\d{1,2})-(\d{1,2})-(\d{4})', str(v)) or None
    if m: return datetime.date(int(m[3]), int(m[2]), int(m[1]))
    m = re.match(r'(\d{4})-(\d{1,2})-(\d{1,2})', str(v))
    return datetime.date(int(m[1]), int(m[2]), int(m[3])) if m else None


def lees(pad):
    with open(pad, encoding='utf-8-sig', newline='') as f:
        tekst = f.read() if pad.endswith(('.json', '.jsonl', '.txt')) else ''
        if tekst.startswith('{"range"'): rijen = [dict(zip(KOLOMMEN, r)) for r in json.loads(tekst)['values'] if r and r[0] != 'tijd']
        elif tekst: rijen = [json.loads(l) for l in tekst.splitlines() if l.strip()]
        else: rijen = list(csv.DictReader(f))
    for r in rijen:
        ex = r.pop('extra', None)                      # de velden zonder eigen kolom
        if ex:
            try: ex = json.loads(ex) if isinstance(ex, str) else ex
            except ValueError: ex = {}
            for k, v in ex.items(): r.setdefault(k, v)
    return rijen


def ontdubbel(rijen):
    gezien, uit = set(), []
    for r in rijen:
        k = r.get('rid') or (r.get('sessie'), r.get('soort'), r.get('poging'), str(r.get('duur_s')), str(r.get('kills')), str(r.get('score')))
        if k in gezien: continue
        gezien.add(k); uit.append(r)
    return uit


def lag(rijen):
    for r in rijen:
        if not (r.get('fps') or r.get('soort') == 'vast'): continue
        f, p, s = r.get('fps') or {}, r.get('ping') or {}, r.get('stil') or {}
        print(f"\n{r.get('gespeeld') or r.get('tijd')}  {r.get('tester')}  {r.get('level')}  {r.get('soort')}  {r.get('duur_s') or 0} s  "
              f"fps {f.get('gem', '-')} (laagst {f.get('min', '-')})  ping {p.get('gem', '-')} (max {p.get('max', '-')})  {r.get('route') or ''}")
        for q in s.get('l') or []:
            br = q.get('br'); wat = f"browser {br[0]} ms, onze code {br[1]} ms {q.get('wie', '')}" if br else 'browser meldt geen lang beeld' if 'js' in q else ''
            print(f"  hing {q['ms']} ms op {q['t']} s in {q['f']}, {q['v']} vijanden  {wat}" + ''.join(f'  {n} {q[k]}' for k, n in (('js', 'js ervoor'), ('mb', 'heap'), ('pl', 'plaatjes'), ('dk', 'doeken')) if k in q))
        for q in p.get('l') or []: print(f"  pingpiek {q['ms']} ms op {q['t']} s in {q['f']}, wachtrij {q.get('bb')} KB")
        for q in r.get('perRonde') or []:
            if q.get('fps'): print(f"  r{q['r']:<3} {q['t']:4} s  fps {q['fps'][0]:3} (laagst {q['fps'][1]:3})  js {q.get('js', 0):3} ms  {q.get('v', 0):3} vijanden  MB heap/doeken/plaatjes {'/'.join(map(str, q.get('mb') or []))}")


def per_min(teller, minuten, n=9):
    return '  '.join(f'{k} {v / minuten:.1f}' for k, v in teller.most_common(n)) if minuten else '-'


def dolkbreker(R):
    """Dezelfde kit (speer) met en zonder Dagger Breaker. Een ronde telt als 'met' vanaf de ronde na de aankoop (koop: dolkbreker:25@r4)."""
    L = [r for r in R if r.get('wapen') == 'speer' and r.get('soort') != 'eind' and r.get('perRonde')]
    PROJ = ('bandietdolk', 'kruisboogpijl', 'updateVenom', 'nandoWorp')
    G = defaultdict(lambda: [0, 0, 0, 0, 0, 0, 0]); ef = Counter(); koop = Counter(); levens = 0
    for r in L:
        heeft = 'dolkbreker' in {b.split(':')[0] for b in str(r.get('bezit') or '').split()}; levens += heeft
        kocht = [int(m) for m in re.findall(r'(?:^| )dolkbreker:\d+@r(\d+)', str(r.get('koop') or ''))]
        if heeft and kocht: koop[kocht[-1]] += 1
        ef.update({k: v for k, v in (r.get('effect') or {}).items() if k.startswith('dolkb') or k == 'zweepNeer'})
        for q in r['perRonde']:
            ro = q['r']; met = heeft and (not kocht or ro > kocht[-1]); g = q.get('g') or {}
            d = G[('1-5' if ro <= 5 else '6-10' if ro <= 10 else '11-20' if ro <= 20 else '21+', met)]
            for i, v in enumerate((1, q.get('t', 0) / 60, sum((q.get('k') or {}).values()), (q.get('m') or {}).get('worp', 0), sum(g.values()), sum(g.get(k, 0) for k in PROJ), sum(v for k, v in (q.get('k') or {}).items() if k.endswith('.worp')))): d[i] += v
    print(f'DAGGER BREAKER: in {levens} van de {len(L)} speerlevens gekozen; gekocht in ronde ' + (', '.join(f'{k} ({v}x)' for k, v in sorted(koop.items())) or '-'))
    print(f'  {"rondes":7} {"":7} {"aantal":>6} {"kills/min":>10} {"worpen/min":>11} {"worpkills":>10} {"geraakt/100 kills":>18} {"door projectiel":>16}')
    for gr in ('1-5', '6-10', '11-20', '21+'):
        for met in (False, True):
            if (gr, met) not in G: continue
            n, t, k, w, g, p, wk = G[(gr, met)]; t = t or 1e-9; h = 100 / k if k else 0
            print(f'  {gr:7} {"met" if met else "zonder":7} {n:6} {k / t:10.1f} {w / t:11.1f} {wk * h:9.0f}% {g * h:18.1f} {p * h:16.1f}')
    w = ef['dolkbWorp']
    if w: print(f'  {w} worpen: {ef["dolkbreker"]} gebroken (dolk {ef["dolkbreker.dolk"]}, bout {ef["dolkbreker.bout"]}, gif {ef["dolkbreker.gif"]}, N\'dondo {ef["dolkbreker.ndo"]}), {ef["dolkbRaak"]}x daarna nog raak, {ef["dolkbElite"]}x op een elite-garde')
    print(f'  speren neergeslagen door de zweepman: {ef["zweepNeer"]}')


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('log'); a.add_argument('--tester'); a.add_argument('--vanaf'); a.add_argument('--kaart')
    a.add_argument('--lag', action='store_true'); a.add_argument('--dolkbreker', action='store_true')
    o = a.parse_args(); vanaf = datum(o.vanaf) if o.vanaf else None
    if o.lag:
        return lag([r for r in ontdubbel(lees(o.log)) if (not o.tester or r.get('tester') == o.tester) and (not vanaf or (datum(r.get('tijd')) or datetime.date.min) >= vanaf)])
    R = [r for r in ontdubbel(lees(o.log)) if getal(r.get('ronde')) >= 1 and 'coop' in str(r.get('modus') or 'coop') and not r.get('epLevel')
         and (not o.tester or r.get('tester') == o.tester) and (not o.kaart or r.get('map') == o.kaart)
         and (not vanaf or (datum(r.get('tijd')) or datetime.date.min) >= vanaf)]
    E = [r for r in R if r.get('soort') == 'eind']; P = [r for r in R if r.get('soort') != 'eind']
    if not R: raise SystemExit('geen regels van Survival of Co-op gevonden')
    if o.dolkbreker: return dolkbreker(R)

    print('1. HOE VER KOMT ELKE KIT')
    G = defaultdict(list)
    for r in E: G[(r.get('map') or '?', '/'.join(str(r.get(g, '?')) for g in GOUD), r.get('wapen') or '?')].append(getal(r['ronde']))
    print(f'  {"kaart":8} {"goud/winkel/drukte":20} {"kit":8} {"potjes":>6} {"mediaan":>8} {"beste":>6}')
    for (kaart, goud, w), L in sorted(G.items()): print(f'  {kaart:8} {goud:20} {w:8} {len(L):6} {st.median(L):8.1f} {max(L):6.0f}')

    for w in sorted({r.get('wapen') or '?' for r in P}):
        L = [r for r in P if (r.get('wapen') or '?') == w]; mn = sum(getal(r.get('duur_s')) for r in L) / 60
        T = {k: Counter() for k in ('moves', 'geraakt', 'raakMet', 'killsMet', 'effect')}; kocht = Counter(); ongebruikt = Counter()
        for r in L:
            for k in T: T[k].update(r.get(k) or {})
            heeft = {b.split(':')[0] for b in str(r.get('bezit') or '').split()}; doet = set(r.get('moves') or {}) | set(r.get('effect') or {})
            for u, sporen in GEBRUIK.items():
                if u in heeft and r.get('perRonde'):   # voor 25-12-2026 telde de log de fakkel niet per aanval
                    kocht[u] += 1; ongebruikt[u] += not doet & set(sporen)
        print(f'\n2. {w.upper()}: {len(L)} levens, {mn:.0f} minuten')
        print('  gebruikt per minuut  ', per_min(T['moves'], mn, 14))
        if w != 'fakkel' or any(r.get('perRonde') for r in L): print('  nooit gebruikt        ' + (', '.join(k for k in KAN.get(w, []) if not T['moves'][k]) or '-'))
        print('  geraakt per minuut   ', f'{sum(T["geraakt"].values()) / mn:.1f}:' if mn else '', per_min(T['geraakt'], mn))
        kills = sum(T['killsMet'].values()); print('  kills met             ' + ('  '.join(f'{k} {v * 100 / kills:.0f}%' for k, v in T['killsMet'].most_common(9)) if kills else '-'))
        for u in kocht: print(f'  {u}: in {ongebruikt[u]} van de {kocht[u]} levens gekocht en niet gebruikt')
        ef = T['effect']
        if ef['iluvatarKomt']: print('  Iluvatar              ' + '  '.join(f'{t} {ef["iluvatar" + k]}' for t, k in (('kwam', 'Komt'), ('verdiend', 'Verdiend'), ('echt leven', 'Leven'), ('opgegeten', 'Op'), ('opgegeten na verdienen', 'OpVast'), ('tijd om', 'Uit'), ('kwijt', 'Kwijt'))))
        D = defaultdict(lambda: [0, 0, 0, Counter(), Counter()])
        for r in L:
            for q in r.get('perRonde') or []:
                d = D[q['r']]; d[0] += 1; d[1] += q.get('t', 0); d[2] += sum((q.get('k') or {}).values()); d[3].update(q.get('g') or {}); d[4].update(q.get('m') or {})
        if D: print('  3. per ronde: keer, seconden, eigen kills, geraakt, en de moves per minuut')
        for ro in sorted(D):
            n, t, k, g, m = D[ro]; print(f'     r{ro:<3} {n:3}x {t / n:5.0f} s {k / n:5.1f} kills {sum(g.values()) / n:4.1f} geraakt   {per_min(m, t / 60, 8)}')


if __name__ == '__main__': main()
