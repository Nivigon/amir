#!/usr/bin/env python3
"""De eigen timing van de gids van The First Hunt: aanzet en nasleep. Draai dit na tools/gids_bouw.py en tools/gids_glad.py
(en dus ook na een nieuwe opname van het spoor).

Het spoor is een opname van Amir, en die reageert meteen op de toetsen: de gids stond in een beeld op volle vaart en stopte ook
in een beeld. Hier krijgt een stuk een eigen verloop (Tom, 29-12-2026). Begin, eind en de hoogtes van de sprong komen uit het
spoor zelf, dus nog een keer draaien geeft hetzelfde.

Stuk 0, de sprong over de steen: omdraaien en kort inzakken, optrekken, diep inzakken voor de steen (0,27 s), de sprong
(even hoog en even lang), de landing vasthouden (0,4 s), uitlopen, afremmen en rechtop komen voor hij zich omdraait.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GIDS = os.path.join(ROOT, 'design/tutorial/gids/gids.json')
SPOOR = os.path.join(ROOT, 'design/tutorial/mentor_spoor.json')


class Stuk:
    """bouwt een stuk beeld voor beeld (30 per seconde): zet(vooruit, hoogte, animatie, frame, naar rechts, op de grond)"""
    def __init__(self, oud):
        self.oud, self.x, self.f, self.an = oud, float(oud['f'][0][0]), [], []
        self.mal = next(f for f in oud['f'] if not f[7])          # een beeld van Amir naar links, voor wie de gids niet kan laden

    def zet(self, dx, h, anim, k=-1, rechts=0, grond=1):
        self.x -= dx
        r = list(self.mal)
        r[0], r[1], r[7], r[8] = round(self.x, 1), h, rechts, grond
        self.f.append(r)
        self.an.append([anim, k])

    def ren(self, tot, op=(), af=(), vaart=11):
        """rennen tot die x, met optrekken (op) en afremmen (af) in eenheden per beeld"""
        rest = self.x - tot - sum(op) - sum(af)
        n = max(1, round(rest / vaart))
        for v in [*op, *[rest / n] * n, *af]:
            self.zet(v, 0, 'ren', 0)

    def klaar(self, eind, **extra):
        """omgedraaid staan: vanaf lus wacht hij hier"""
        lus = len(self.f)
        self.x = float(eind)
        for _ in self.oud['f'][self.oud['lus']:]:
            self.zet(0, 0, 'idle', -1, 1)
        return {'lus': lus, **extra, 'f': self.f}, self.an


def steen(oud):
    hoog = [f[1] for f in oud['f'] if f[1] > 0]                   # de sprong van het spoor zelf
    eind = oud['f'][-1][0]
    s = Stuk(oud)
    s.zet(0, 0, 'idle', -1, 1)
    for k in (14, 14, 12, 12, 1, 3, 3):                           # omdraaien en kort inzakken
        s.zet(0, 0, 'sprong', k)
    rem = (9, 5, 3, 2, 1, 1, 0, 0)
    s.ren(-655 + sum(rem), op=(4, 7, 9, 11, 12, 12), vaart=12)
    for v, k in zip(rem, (85, 87, 88, 89, 90, 91, 92, 92)):       # diep inzakken en even hangen
        s.zet(v, 0, 'sprong', k)
    s.zet(3, 0, 'sprong', 18)                                     # de afzet
    for h in hoog:                                                # het frame in de lucht kiest het spel (gidsLuchtFrame)
        s.zet(12.2, h, 'sprong', 30, 0, 0)
    for v, k in zip((9, 7, 5, 4, 2, 1, 1, 0, 0, 0, 0, 0), (78, 80, 82, 84, 85, 86, 88, 89, 90, 91, 92, 93)):
        s.zet(v, 0, 'sprong', k)                                  # de landing: snel erin, dan rust
    s.ren(eind, op=(5, 8, 10, 11, 11), af=(9, 7, 5))
    for k in (12, 12, 13, 14, 14, 14):                            # rechtop komen
        s.zet(0, 0, 'sprong', k)
    # lucht: de eerste beelden na de afzet zonder de rechtop zwevende houding (16 tot 19)
    return s.klaar(eind, lucht={'sprong': [[0, 20], [0.2, 22], [0.42, 26], [0.58, 40], [0.72, 66], [1, 76]]})


STUKKEN = {0: steen}


def main():
    sp, g = json.load(open(SPOOR)), json.load(open(GIDS))
    for i, maak in STUKKEN.items():
        sp['segs'][i], g['spoor']['segs'][i + 1] = maak(sp['segs'][i])
        print(f"stuk {i}: {sp['segs'][i]['lus'] / sp['fps']:.2f} s tot hij stilstaat")
    rij = lambda r: '[' + ','.join(json.dumps(v) for v in r) + ']'
    segs = [json.dumps({k: v for k, v in s.items() if k != 'f'})[:-1] + ', "f": [\n' + ',\n'.join(map(rij, s['f'])) + ']}' for s in sp['segs']]
    open(SPOOR, 'w').write('{\n"fps": %d,\n"beelden": %s,\n"start": {"f": [\n%s]},\n"segs": [\n%s\n]}\n' % (
        sp['fps'], json.dumps(sp['beelden'], separators=(',', ':')), ',\n'.join(map(rij, sp['start']['f'])), ',\n'.join(segs)))
    json.dump(g, open(GIDS, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main()
