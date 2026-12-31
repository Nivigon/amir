#!/usr/bin/env python3
"""De eigen timing van de gids (The First Hunt, The Spear, The Blind Strike): aanzet en nasleep. Draai dit na tools/gids_bouw.py, tools/gids_glad.py en tools/gids_draai.py
(en dus ook na een nieuwe opname van het spoor).

Het spoor is een opname van Amir, en die reageert meteen op de toetsen: de gids stond in een beeld op volle vaart en stopte ook
in een beeld. Hier krijgt een stuk een eigen verloop (Tom, 29-12-2026). Begin, eind en de hoogtes van de sprong komen uit het
spoor zelf, dus nog een keer draaien geeft hetzelfde.

Stuk 0, de sprong over de steen: omdraaien en kort inzakken, optrekken, diep inzakken voor de steen (0,27 s), de sprong
(even hoog en even lang), de landing vasthouden (0,4 s), uitlopen, afremmen en rechtop komen voor hij zich omdraait.
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = os.path.join(ROOT, 'design/tutorial')
DRAAI = {a: v['n'] for a, v in json.load(open(os.path.join(MAP, 'gids/gids.json')))['anims'].items() if a.startswith('draai')}   # hoeveel beelden

# de rol: snel erin, dan uitlopen. Frame 31 tot 41 (hij rolt daar weer een stuk terug) valt weg
ROL_BEELD = (0, 2, 5, 8, 12, 15, 19, 24, 28, 30, 42, 44, 46, 48, 50, 52, 54, 55)
ROL_WEG = (14, 24, 28, 30, 30, 29, 28, 27, 25, 22, 19, 16, 14, 12, 9, 6, 4, 3)


class Stuk:
    """bouwt een stuk beeld voor beeld (30 per seconde): zet(vooruit, hoogte, animatie, frame, naar rechts, op de grond)"""
    def __init__(self, oud, beelden):
        self.beelden = beelden
        self.oud, self.x, self.f, self.an = oud, float(oud['f'][0][0]), [], []
        self.mal = next(f for f in oud['f'] if not f[7])          # een beeld van Amir naar links, voor wie de gids niet kan laden

    def zet(self, dx, h, anim, k=-1, rechts=0, grond=1):
        self.x -= dx
        r = list(self.mal)
        r[0], r[1], r[7], r[8] = round(self.x, 1), h, rechts, grond
        self.f.append(r)
        self.an.append([anim, k])

    def rol(self, frames, stappen):
        """rollen: het beeld van Amir loopt mee (gidsFx haalt er het stof van ROL_STOF uit, en wie de gids niet laadt ziet hem rollen)"""
        rij = {}
        for f in self.oud['f']:
            m = re.search(r'/rol_(\d+)\.png$', self.beelden[f[2]])
            if m:
                rij[int(m[1])] = f[2:7]
        nrs = sorted(rij)
        for i, (k, v) in enumerate(zip(frames, stappen)):
            self.zet(v, 0, 'rol', k)
            self.f[-1][2:7] = rij[nrs[round(i * (len(nrs) - 1) / (len(frames) - 1))]]

    def ren(self, tot, op=(), af=(), vaart=11, h=0):
        """rennen tot die x op hoogte h, met optrekken (op) en afremmen (af) in eenheden per beeld"""
        rest = self.x - tot - sum(op) - sum(af)
        n = max(1, round(rest / vaart))
        for v in [*op, *[rest / n] * n, *af]:
            self.zet(v, h, 'ren', 0)

    def klaar(self, eind, h=0, **extra):
        """omgedraaid staan: vanaf lus wacht hij hier"""
        lus = len(self.f)
        self.x = float(eind)
        for _ in self.oud['f'][self.oud['lus']:]:
            self.zet(0, h, 'idle', -1, 1)
        return {'lus': lus, **extra, 'f': self.f}, self.an


def rol(oud, beelden):
    eind = oud['f'][-1][0]
    s = Stuk(oud, beelden)
    vertrekken(s, 0, stil=9)
    rem, weg = (9, 5, 3, 2, 1, 1, 0, 0), ROL_WEG
    s.ren(eind + sum(weg) + sum(rem), op=(4, 7, 9, 11, 12), vaart=12)
    for v, k in zip(rem, (85, 87, 88, 89, 90, 91, 92, 92)):       # inzakken, met zijn hand al aan de grond
        s.zet(v, 0, 'sprong', k)
    s.rol(ROL_BEELD, weg)
    for k in (55,) * 7:                                           # even laag blijven
        s.zet(0, 0, 'rol', k)
        s.f[-1][2:7] = s.f[-2][2:7]
    for k in (3, 3):                                              # rechtop komen
        s.zet(0, 0, 'sprong', k)
    aankomen(s)
    return s.klaar(eind)


def steen(oud, beelden):
    hoog = [f[1] for f in oud['f'] if f[1] > 0]                   # de sprong van het spoor zelf
    eind = oud['f'][-1][0]
    s = Stuk(oud, beelden)
    vertrekken(s, stil=1)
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
    aankomen(s)
    # lucht: de eerste beelden na de afzet zonder de rechtop zwevende houding (16 tot 19)
    return s.klaar(eind, lucht={'sprong': [[0, 20], [0.2, 22], [0.42, 26], [0.58, 40], [0.72, 66], [1, 76]]})


def boom(oud, beelden):
    val = [f for f in oud['f'] if f[1] > 0 and not f[8]]          # de val van het terras uit het spoor zelf
    top, eind = oud['f'][0][1], oud['f'][-1][0]
    s = Stuk(oud, beelden)
    vertrekken(s, top, stil=6)
    s.ren(val[0][0] + 11, op=(4, 7, 9, 11), h=top)                # over het terras, de rand af
    for f in val:
        s.zet(s.x - f[0], f[1], 'sprong', 66, 0, 0)
    for v, k in zip((9, 6, 4, 2, 1, 1, 0, 0, 0, 0, 0), (78, 80, 82, 84, 85, 86, 88, 89, 90, 91, 92)):
        s.zet(v, 0, 'sprong', k)                                  # de landing: diep, dan rust
    for k in (0, 0, 1, 2, 3, 4):                                  # laag blijven, onder de stam kijken
        s.zet(0, 0, 'buk', k)
    # sluipen: langzaam weg, gelijke pas (0,15 frame per eenheid, dan glijden zijn voeten niet), aan het eind weer stil.
    # Alleen frame 13 tot 55: in 56 tot 12 komt hij hoger en stak zijn knot midden in de stam boven de rand uit
    tot, weg, op, af = -3475, 15 / 0.15, (1, 2.5, 4, 5), (5, 4, 2.5, 1)
    n = round((s.x - tot - sum(op) - sum(af)) / 6.2)
    v0 = (s.x - tot - sum(op) - sum(af)) / n
    for v in (*op, *[v0] * n, *af):
        weg += v
        s.zet(v, 0, 'sluip', 13 + int(weg * 0.15) % 43)
    # onder de stam uit: even laag blijven, dan uit de hurk weg. De speer blijft laag: de hurk van sprong 1 tot 3 heeft hem
    # rechtop, en dan klapte hij hier heen en weer
    for _ in range(4):
        s.zet(0, 0, 'sluip', 13 + int(weg * 0.15) % 43)
    for v, k in ((2, 39), (4, 38), (6, 36), (8, 33), (10, 30), (11, 27)):
        s.zet(v, 0, 'groot', k)
    s.ren(eind, op=(11,), af=(9, 7, 5, 3))
    aankomen(s)
    return s.klaar(eind)


def terras(oud, beelden):
    # de drie sprongen van het spoor zelf (hoe hoog en waarheen), elk een rij (x, h) in de lucht
    sprong, vorig = [], True
    for f in oud['f'][:oud['lus']]:
        if not f[8]:
            if vorig:
                sprong.append([])
            sprong[-1].append((f[0], f[1]))
        vorig = f[8]
    eind = oud['f'][-1][0]
    s = Stuk(oud, beelden)

    def lucht(rij):
        for x, h in rij:                                          # het frame kiest het spel (gidsLuchtFrame)
            s.zet(s.x - x, h, 'sprong', 30, 0, 0)

    def zak(h, stappen):
        for v, k in stappen:
            s.zet(v, h, 'sprong', k)

    vertrekken(s)
    s.ren(sprong[0][0][0] + 21, op=(4, 7, 9, 11, 12), vaart=12)
    zak(0, zip((9, 5, 3, 2, 1, 1, 0, 0), (85, 87, 88, 89, 90, 91, 92, 92)))   # diep inzakken voor de wand
    s.zet(0, 0, 'sprong', 18)
    lucht(sprong[0])
    zak(110, zip((9, 7, 5, 4, 2, 1, 1, 0, 0, 0), (78, 80, 82, 84, 85, 86, 88, 90, 91, 92)))   # de landing: snel erin, dan rust
    s.ren(sprong[1][0][0] + 21, op=(5, 8, 10), h=110)
    zak(110, zip((9, 5, 3, 2, 1, 1, 0, 0, 0), (85, 87, 88, 89, 90, 91, 92, 92, 92)))
    s.zet(0, 110, 'sprong', 18)
    lucht(sprong[1])
    zak(265, [(0, k) for k in (80, 83, 85, 87, 89, 91, 92, 92, 92, 92, 92)])   # op de richel: opvangen en meteen laden voor de volgende
    s.zet(0, 265, 'sprong', 18)
    lucht(sprong[2])
    zak(420, zip((9, 7, 5, 4, 2, 1, 1, 0, 0, 0, 0, 0), (78, 80, 82, 84, 85, 86, 88, 89, 90, 91, 92, 93)))
    s.ren(eind, op=(5, 8, 10, 11), af=(9, 7, 5, 3), h=420)
    aankomen(s, 420)
    return s.klaar(eind, h=420, lucht={'sprong': [[0, 20], [0.2, 22], [0.42, 26], [0.58, 40], [0.72, 66], [1, 76]]})


def gat(oud, beelden):
    vlucht = [(f[0], f[1]) for f in oud['f'][:oud['lus']] if not f[8] and f[1] > 0]   # de sprong van het spoor zelf
    eind, rand = oud['f'][-1][0], vlucht[0][0] + 11                      # rand: zijn laatste plek op de grond
    s = Stuk(oud, beelden)
    vertrekken(s)
    aanloop, rem = (6, 10, 13, 15, 16, 16), (9, 5, 3, 2, 1, 1, 0, 0, 0)
    s.ren(rand + sum(aanloop) + sum(rem), op=(4, 7, 9, 11))
    for v, k in zip(rem, (85, 87, 88, 89, 90, 91, 92, 92, 92)):   # diep inzakken, een stap voor de rand
        s.zet(v, 0, 'sprong', k)
    for v, k in zip(aanloop, (38, 34, 30, 26, 22, 19)):           # uit de hurk in twee passen naar de rand
        s.zet(v, 0, 'groot', k)
    for x, h in vlucht:                                           # het frame kiest het spel (gidsLuchtFrame)
        s.zet(s.x - x, h, 'sprong', 30, 0, 0)
    for v, k in zip((9, 7, 5, 4, 2, 1, 1, 0, 0, 0, 0, 0), (78, 80, 82, 84, 85, 86, 88, 89, 90, 91, 92, 93)):
        s.zet(v, 0, 'sprong', k)                                  # de landing: snel erin, dan rust
    s.ren(eind, op=(5, 8, 10), af=(9, 7, 5, 3))
    aankomen(s)
    return s.klaar(eind, lucht={'sprong': [[0, 20], [0.2, 22], [0.42, 26], [0.58, 40], [0.72, 66], [1, 76]]})


def sprint(oud, beelden):
    eind = oud['f'][-1][0]
    s = Stuk(oud, beelden)
    startblok(s)
    s.ren(eind + 37, op=(12, 14, 16, 17), af=(16, 14), vaart=18)
    for v, k in zip((11, 8, 6, 4, 3, 2, 1, 1, 1, 0, 0, 0, 0, 0), (78, 80, 82, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94)):
        s.zet(v, 0, 'sprong', k)                                  # hij remt laag, met zijn hand aan de grond
    for k in (3, 3):                                              # rechtop komen
        s.zet(0, 0, 'sprong', k)
    aankomen(s)
    return s.klaar(eind)


def startblok(s):
    """voor een sprint: diep inzakken als een loper in zijn startblok, even wachten, dan in een ruk weg"""
    vertrekken(s)
    for k in (90, 91, 92, 93, 94, 95, 96, 97, 97, 97, 97, 97):
        s.zet(0, 0, 'sprong', k)
    for v, k in zip((5, 8, 11, 13), (38, 34, 30, 26)):
        s.zet(v, 0, 'groot', k)


def ravijn(oud, beelden):
    vlucht = [(f[0], f[1]) for f in oud['f'][:oud['lus']] if not f[8] and f[1] > 0]
    eind, vaart = oud['f'][-1][0], vlucht[0][0] - vlucht[1][0]
    s = Stuk(oud, beelden)
    startblok(s)
    laag = (17, 17, 17)
    s.ren(vlucht[0][0] + vaart + sum(laag), op=(14, 16, 17), vaart=17)
    for v, k in zip(laag, (30, 24, 19)):                          # de laatste pas: even laag, dan de grote afzet
        s.zet(v, 0, 'groot', k)
    for x, h in vlucht:                                           # de gewone sprong, niet `groot` (Tom, 27-11-2026)
        s.zet(s.x - x, h, 'sprong', 30, 0, 0)
    for v, k in zip((14, 11, 9, 7, 5, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0), (78, 80, 81, 82, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94)):
        s.zet(v, 0, 'sprong', k)                                  # de landing: hij glijdt door, dan rust
    s.ren(eind, op=(5, 8, 10, 11), af=(9, 7, 5, 3))
    aankomen(s)
    return s.klaar(eind, lucht={'sprong': [[0, 20], [0.2, 22], [0.42, 26], [0.58, 40], [0.72, 66], [1, 76]]})


def race(oud, beelden):
    """de race: dezelfde bewegingen, maar hij rent door. Kort inzakken en kort opvangen kost tijd, het kruipen (tempo van
    stuk 2) wint die terug: net zo snel over de streep als de opname. Tot `aanloop` speelt het spel af tijdens het
    aftellen (mentorPos), zodat hij bij Go! uit zijn startblok schiet"""
    vlucht, vorig = [], True
    for f in oud['f'][:oud['lus']]:
        if not f[8]:
            if vorig:
                vlucht.append([])
            vlucht[-1].append((f[0], f[1]))
        vorig = f[8]
    eind, top = oud['f'][-1][:2]
    s, vaart = Stuk(oud, beelden), 16.5
    zak = ((12, 86), (8, 89), (5, 91), (3, 92))
    land = ((13, 78), (9, 82), (6, 85), (5, 87), (7, 84), (10, 80))
    s.x = -7058.0                                                 # waar hij na het ravijn stond: de opname begon 8 verder
    vertrekken(s, stil=0)
    for k in (90, 91, 92, 93, 94, 95, 96, 97, 97, 97, 97, 97):
        s.zet(0, 0, 'sprong', k)
    aanloop = len(s.f)
    for v, k in ((5, 38), (8, 34), (11, 30), (13, 26)):
        s.zet(v, 0, 'groot', k)

    def sprong(n, h, neer, op, opvang=land):
        s.ren(vlucht[n][0][0] + vaart + sum(v for v, _ in zak), op=op, vaart=vaart, h=h)
        for v, k in zak:
            s.zet(v, h, 'sprong', k)
        for x, y in vlucht[n]:                                    # het frame kiest het spel (gidsLuchtFrame)
            s.zet(s.x - x, y, 'sprong', 30, 0, 0)
        for v, k in opvang:
            s.zet(v, neer, 'sprong', k)

    sprong(0, 0, 0, (15,))
    sprong(1, 0, 0, (13, 15))
    for k in (0, 2, 4):                                           # de boomstam in, zonder stil te vallen
        s.zet(4, 0, 'buk', k)
    tot, weg = -8862, 13 / 0.15
    n = round((s.x - tot) / 6.25)
    v0 = (s.x - tot) / n
    for _ in range(n):
        weg += v0
        s.zet(v0, 0, 'sluip', 13 + int(weg * 0.15) % 43)
    for v, k in ((6, 38), (9, 33), (13, 27)):
        s.zet(v, 0, 'groot', k)
    sprong(2, 0, 110, (17,))
    sprong(3, 110, 220, (15, 17))
    sprong(4, 220, top, (13, 15), LAND)                           # over de streep: nu mag hij uitrusten
    s.ren(eind, op=(5, 8, 10), af=(9, 7, 5, 3), h=top)
    aankomen(s, top)
    return s.klaar(eind, h=top, aanloop=aanloop, lucht=LUCHT)


def vertrekken(s, h=0, stil=5):
    """hij kijkt je nog even aan, stapt om (de draai van gids_draai.py, gespiegeld) en zakt kort in"""
    for _ in range(stil):
        s.zet(0, h, 'idle', -1, 1)
    for k in range(DRAAI['draai_b']):
        s.zet(0, h, 'draai_b', k, 1)
    for k in (14, 13, 12, 1, 3, 3):
        s.zet(0, h, 'sprong', k)


def aankomen(s, h=0):
    """rechtop komen uit het rennen en naar je omdraaien, met echte stappen"""
    for k in (12, 12, 13):
        s.zet(0, h, 'sprong', k)
    for k in range(DRAAI['draai']):
        s.zet(0, h, 'draai', k)


def rechtop(s, h=0):
    """rechtop komen zonder om te draaien (hij wacht op de speer)"""
    for k in (12, 12, 13, 14, 14, 14):
        s.zet(0, h, 'sprong', k)


LAND = tuple(zip((9, 7, 5, 4, 2, 1, 1, 0, 0, 0, 0, 0), (78, 80, 82, 84, 85, 86, 88, 89, 90, 91, 92, 93)))   # snel erin, dan rust
ZAK = tuple(zip((9, 5, 3, 2, 1, 1, 0, 0), (85, 87, 88, 89, 90, 91, 92, 92)))                               # diep inzakken voor een sprong
LUCHT = {'sprong': [[0, 20], [0.2, 22], [0.42, 26], [0.58, 40], [0.72, 66], [1, 76]]}


def loop(oud, beelden):
    """gewoon rennen naar de volgende plek"""
    eind = oud['f'][-1][0]
    s = Stuk(oud, beelden)
    vertrekken(s)
    s.ren(eind, op=(4, 7, 9, 11), af=(9, 7, 5, 3))
    aankomen(s)
    return s.klaar(eind)


def kei_op(oud, beelden):
    """The Spear: naar de kei en erop springen, daar blijft hij staan"""
    vlucht = [(f[0], f[1]) for f in oud['f'][:oud['lus']] if not f[8]]
    eind, h = oud['f'][-1][:2]
    s = Stuk(oud, beelden)
    vertrekken(s)
    s.ren(vlucht[0][0] + 11 + sum(v for v, _ in ZAK), op=(4, 7, 9, 11))
    for v, k in ZAK:
        s.zet(v, 0, 'sprong', k)
    s.zet(0, 0, 'sprong', 18)
    for x, y in vlucht:
        s.zet(s.x - x, y, 'sprong', 30, 0, 0)
    s.x = float(eind)
    for _, k in LAND:
        s.zet(0, h, 'sprong', k)
    aankomen(s, h)
    return s.klaar(eind, h=h, lucht=LUCHT)


def kei_af(oud, beelden):
    """The Spear: van de kei af en door naar de doelen"""
    vlucht = [(f[0], f[1]) for f in oud['f'][:oud['lus']] if not f[8] and f[1] > 0]
    eind, h = oud['f'][-1][0], oud['f'][0][1]
    s = Stuk(oud, beelden)
    vertrekken(s, h)
    s.ren(vlucht[0][0] + 11, op=(4, 7, 9, 11), h=h)
    for x, y in vlucht:
        s.zet(s.x - x, y, 'sprong', 66, 0, 0)
    for v, k in LAND:
        s.zet(v, 0, 'sprong', k)
    s.ren(eind, op=(5, 8, 10), af=(9, 7, 5, 3))
    aankomen(s)
    return s.klaar(eind, lucht=LUCHT)


def speerval(oud, beelden):
    """The Spear: hij wacht op de speer en rolt eronderdoor. Het spel laat de speer zelf los, 0,2 s na het eerste beeld
    van `rol` is hij bij hem (mentorValStap); de plek waar hij begint te rollen blijft die van het spoor"""
    eind = oud['f'][-1][0]
    plek = next(f[0] for f in oud['f'] if re.search(r'/rol_\d+\.png$', beelden[f[2]])) + ROL_WEG[0]
    s = Stuk(oud, beelden)
    vertrekken(s)
    s.ren(plek, op=(4, 7, 9), af=(9, 7, 5, 3))
    rechtop(s)
    for _ in range(8):                                            # hij wacht tot de speer komt
        s.zet(0, 0, 'idle', -1)
    for k in (12, 3, 3, 90, 91, 92, 92):
        s.zet(0, 0, 'sprong', k)
    s.rol(ROL_BEELD, ROL_WEG)
    for _ in range(7):                                            # even laag blijven
        s.zet(0, 0, 'rol', 55)
        s.f[-1][2:7] = s.f[-2][2:7]
    for v, k in zip((4, 7, 9, 11), (38, 34, 30, 26)):             # uit de hurk weer weg
        s.zet(v, 0, 'groot', k)
    s.ren(eind, af=(9, 7, 5, 3))
    aankomen(s)
    return s.klaar(eind)


# per spoor welke stukken een eigen timing hebben; de rest blijft de opname van Amir
SPOREN = [
    ('mentor_spoor.json', 'gids/gids.json', {0: steen, 1: terras, 2: boom, 3: rol, 4: gat, 5: sprint, 6: ravijn, 7: race}),
    ('mentor_spoor_2.json', 'gids/spoor_2.json', {0: loop, 1: kei_op, 2: kei_af, 3: loop, 4: speerval, 5: loop}),
    ('mentor_spoor_3.json', 'gids/spoor_3.json', {0: loop, 1: loop}),
]


def main():
    for spoor, gids, stukken in SPOREN:
        spoor, gids = os.path.join(MAP, spoor), os.path.join(MAP, gids)
        sp, g = json.load(open(spoor)), json.load(open(gids))
        kop = g.get('spoor', g)                                   # in gids.json zit het spoor naast de vellen
        for n, maak in stukken.items():
            sp['segs'][n], kop['segs'][n + 1] = maak(sp['segs'][n], sp['beelden'])
            print(f"{os.path.basename(spoor)} stuk {n}: {sp['segs'][n]['lus'] / 30:.2f} s tot hij stilstaat")
        rij = lambda r: '[' + ','.join(json.dumps(v) for v in r) + ']'
        segs = [json.dumps({k: v for k, v in s.items() if k != 'f'})[:-1] + ', "f": [\n' + ',\n'.join(map(rij, s['f'])) + ']}' for s in sp['segs']]
        open(spoor, 'w').write('{\n"fps": %d,\n"beelden": %s,\n"start": {"f": [\n%s]},\n"segs": [\n%s\n]}\n' % (
            sp['fps'], json.dumps(sp['beelden'], separators=(',', ':')), ',\n'.join(map(rij, sp['start']['f'])), ',\n'.join(segs)))
        json.dump(g, open(gids, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main()
