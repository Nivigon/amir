# Martine (karakters/martine/): de loopsnelheid gemeten aan de voet die op de grond staat, per beeld.
# python3 tools/martine_voet.py
# De walks en de draaien staan op de plek: de engine schuift haar door de wereld. Per beeld zoeken we de verschuiving van
# de onderste strook (de grondlijn uit mt.json, 16 px erboven): daar staat alleen de voet die de grond raakt, en die hoort
# in de wereld stil te staan. Wat de voet op het doek naar rechts schuift, schuift zij naar links. Een uitschieter (de
# andere voet die de strook pakt, tegen de looprichting in) gaat eruit met een mediaan over drie beelden, en in een lus
# met de mediaan van de lus. Uit: per set de stap per beeld in doek-px, met teken in de kijkrichting van het doek (min is
# naar links); de regel gaat in MT.stap in amir-king-of-africa.html.
import numpy as np, json, os
from PIL import Image
HIER = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(HIER, '..', 'karakters', 'martine')
SETS = ['walk_voor', 'walk_rug', 'draai_a', 'draai_b', 'leunen_in', 'leunen_uit']
d = json.load(open(os.path.join(M, 'mt.json'))); G = d['ground']
def strook(s, i):
    a = np.asarray(Image.open(os.path.join(M, s, '%s_%02d.png' % (s, i))))[..., 3] > 40
    return a[G - 16:G + 3].astype(float)
uit = {}
for s in SETS:
    S = d['sets'][s]; n = S['n']; lus = bool(S.get('lus'))
    rauw = []
    for i in range(n if lus else n - 1):
        a, b = strook(s, i), strook(s, (i + 1) % n)
        e = [(np.abs(a - np.roll(b, sh, axis=1)).sum(), sh) for sh in range(-25, 26)]
        rauw.append(min(e)[1])        # b zo ver geschoven past op a: de voet ging -sh, zij ging sh
    r = np.array(rauw, float)
    if lus:                            # tegen de looprichting in: de andere voet, vervang door de mediaan
        med = np.median(r); med = np.median(r[np.sign(r) == np.sign(med)]); r = np.where(np.sign(r) != np.sign(med), med, r)
    m = r.copy()
    for i in range(len(r)):
        lo, hi = max(0, i - 1), min(len(r), i + 2)
        m[i] = np.median(r[lo:hi]) if not lus else np.median([r[(i - 1) % len(r)], r[i], r[(i + 1) % len(r)]])
    if not lus: m = np.append(m, m[-1])  # het laatste beeld houdt de stap van het voorlaatste
    uit[s] = [round(float(x), 1) for x in m]
print('  stap: {')
for s in SETS: print('    %s: [%s],' % (s, ', '.join(('%g' % x) for x in uit[s])))
print('  },')
