#!/usr/bin/env python3
"""Kijkt alle leveldefinities in index.html na op ontwerpfouten.

Het script leest de levels rechtstreeks uit de HTML, samen met de getallen waar het
spel zelf mee rekent (CHAR_H, JUMP_V, GRAVITY, de loopsnelheid, PLAFOND_WEG, de maten
van de keien en de klif, enzovoort). Staat een getal niet meer waar het script het
zoekt, dan stopt het met een melding in plaats van met een oud getal verder te rekenen.

Het verandert niets: het meldt per level wat er niet klopt.

    python3 tools/levelcheck.py                  alle levels
    python3 tools/levelcheck.py "Test 4"         alleen levels waarvan de naam dit bevat
    python3 tools/levelcheck.py -v               ook de info-regels (sprint nodig, en zo)
    python3 tools/levelcheck.py --hoog 393       op een ander scherm (standaard 720 hoog)
    python3 tools/levelcheck.py level.json       een level dat nog niet in de HTML staat (de Maker
                                                 exporteert hetzelfde formaat, Spel-JSON)

Drie soorten meldingen:

    FOUT     het level is hierdoor stuk, of het schendt een regel uit CLAUDE.md
    LET OP   het werkt, maar krap, of het spel lost het stilletjes voor je op
    info     alleen met -v: goed om te weten, geen fout

De afsluitcode is 1 als er ergens een FOUT staat, anders 0.

Een nieuwe regel erbij: schrijf een functie met @regel('naam') erboven die per
melding een Melding teruggeeft (zie de bestaande regels onderaan). Meldt iemand iets
dat in een level niet samen kan, dan hoort dat hier als regel bij, zodat het de
volgende keer vanzelf opvalt.

Wat het script niet kan zien, en waarom:

- Maten die aan het scherm hangen (de breedte van een kei, een boom, de klif) rekent
  het uit voor één scherm, standaard 1280 bij 720 op Formaat 25. Op een ander scherm
  kan decor dat hier net vrij staat alsnog over een rand hangen; draai het dan met
  --hoog en --formaat.
- Of een trede te beklimmen is, bekijkt het per rand, met de richels en keien die
  daar staan. Het rekent niet na of de sprong van richel naar richel ook in de
  breedte lukt.
- Grotten (het raster) en de muur met de rune worden alleen op hun plek gecontroleerd,
  niet op hun binnenkant: voor de rune staat in CLAUDE.md hoe je dat nakijkt.
- Vijanden die je de weg versperren of levens kosten: het rekent alleen de vallen. Wat een
  level echt doet, zie je met de speelrobot (tools/speelrobot.js), die het in het spel afloopt.
"""
import json
import math
import os
import re
import struct
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HIER)
HTML = os.path.join(ROOT, 'index.html')


# ---- een klein stukje JavaScript lezen ---------------------------------------
# De levels zijn gewone objectliteralen, met commentaar, sleutels zonder aanhalingstekens
# en af en toe een som of een constante. Dat lezen we hier zelf, zonder Node erbij.

class Onbekend:
    """Een waarde die we niet kunnen uitrekenen (een functieaanroep, een pijlfunctie)."""
    def __repr__(self):
        return '?'


ONBEKEND = Onbekend()

_TOKEN = re.compile(r"""
    (?P<ws>\s+|//[^\n]*|/\*.*?\*/)
  | (?P<num>\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+)
  | (?P<str>'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)
  | (?P<id>[A-Za-z_$][\w$]*)
  | (?P<op>=>|\.\.\.|[{}\[\](),:?+\-*/.<>=!&|%])
""", re.S | re.X)


def tokens(src, los=False):
    pos, out = 0, []
    while pos < len(src):
        m = _TOKEN.match(src, pos)
        if not m and los:                 # los: een teken dat we niet kennen (een regex) overslaan
            pos += 1
            continue
        if not m:
            raise ValueError('onleesbaar teken bij: ' + src[pos:pos + 30])
        pos = m.end()
        soort = m.lastgroup
        if soort == 'ws':
            continue
        out.append((soort, m.group()))
    return out


class Lezer:
    def __init__(self, toks, namen):
        self.t, self.i, self.namen = toks, 0, namen

    def kijk(self, k=0):
        j = self.i + k
        return self.t[j] if j < len(self.t) else ('eind', '')

    def neem(self, waarde=None):
        tok = self.kijk()
        if waarde is not None and tok[1] != waarde:
            raise ValueError('verwacht %r, kreeg %r' % (waarde, tok[1]))
        self.i += 1
        return tok

    def sla_over(self):
        """Een haakjesgroep overslaan die we niet uitrekenen."""
        diepte = 0
        while True:
            s, v = self.neem()
            if v in '([{':
                diepte += 1
            elif v in ')]}':
                diepte -= 1
                if diepte == 0:
                    return
            if s == 'eind':
                return

    def waarde(self):
        links = self.term()
        while self.kijk()[1] in ('+', '-', '*', '/'):
            op = self.neem()[1]
            rechts = self.term()
            if isinstance(links, (int, float)) and isinstance(rechts, (int, float)):
                links = {'+': links + rechts, '-': links - rechts,
                         '*': links * rechts, '/': links / rechts if rechts else ONBEKEND}[op]
            else:
                links = ONBEKEND
        if self.kijk()[1] == '?':                    # a ? b : c, niet uitrekenen
            self.neem('?'); self.waarde(); self.neem(':'); self.waarde()
            return ONBEKEND
        return links

    def term(self):
        s, v = self.kijk()
        if v == '-':
            self.neem()
            x = self.term()
            return -x if isinstance(x, (int, float)) else ONBEKEND
        if v == '+':
            self.neem()
            return self.term()
        if v == '(':
            begin = self.i
            self.neem('(')
            try:
                x = self.waarde()
                self.neem(')')
                if self.kijk()[1] == '=>':
                    raise ValueError
                return x
            except ValueError:
                self.i = begin
                self.sla_over()
                if self.kijk()[1] == '=>':
                    self.neem()
                    self.term()
                return ONBEKEND
        if v == '{':
            return self.object()
        if v == '[':
            return self.lijst()
        if s == 'num':
            self.neem()
            return float(v) if ('.' in v or 'e' in v.lower()) else int(v)
        if s == 'str':
            self.neem()
            return re.sub(r'\\(.)', r'\1', v[1:-1])
        if s == 'id':
            self.neem()
            x = {'true': True, 'false': False, 'null': None,
                 'undefined': None}.get(v, self.namen.get(v, ONBEKEND))
            if x is ONBEKEND and v not in self.namen and hasattr(self.namen, 'zoek'):
                x = self.namen.zoek(v)                 # een gedeelde const, zoals OAK_STRATEN
            while self.kijk()[1] in ('.', '(', '['):   # Math.max(...), iets.src, a[0]
                if self.kijk()[1] == '.':
                    self.neem(); self.neem()
                else:
                    self.sla_over()
                x = ONBEKEND
            if self.kijk()[1] == '=>':                 # x => ...
                self.neem(); self.term()
                return ONBEKEND
            return x
        raise ValueError('onverwacht: %r' % v)

    def object(self):
        self.neem('{')
        uit = {}
        while self.kijk()[1] != '}':
            s, k = self.neem()
            if s == 'str':
                k = k[1:-1]
            if self.kijk()[1] == ':':
                self.neem(':')
                uit[k] = self.waarde()
            else:                                      # verkort: { x } of een methode
                uit[k] = self.namen.get(k, ONBEKEND)
                if self.kijk()[1] == '(':
                    self.sla_over(); self.sla_over()
            if self.kijk()[1] == ',':
                self.neem(',')
        self.neem('}')
        return uit

    def lijst(self):
        self.neem('[')
        uit = []
        while self.kijk()[1] != ']':
            uit.append(self.waarde())
            if self.kijk()[1] == ',':
                self.neem(',')
        self.neem(']')
        return uit


def blok_na(src, begin):
    """De tekst van de eerste { of [ vanaf begin tot en met de sluitende haak."""
    i = min(j for j in (src.find('{', begin), src.find('[', begin)) if j >= 0)
    open_, dicht = src[i], '}' if src[i] == '{' else ']'
    diepte, j, in_str = 0, i, None
    while j < len(src):
        c = src[j]
        if in_str:
            if c == '\\':
                j += 1
            elif c == in_str:
                in_str = None
        elif src.startswith('//', j):
            j = src.index('\n', j)
            continue
        elif c in '\'"`':
            in_str = c
        elif c == open_:
            diepte += 1
        elif c == dicht:
            diepte -= 1
            if diepte == 0:
                return src[i:j + 1]
        j += 1
    raise ValueError('geen sluitende haak na positie %d' % begin)


class Namen(dict):
    """De consts die we al kennen; een onbekende in hoofdletters zoeken we op in de HTML."""
    def __init__(self, bron):
        super().__init__()
        self.bron = bron

    def zoek(self, naam):
        if not re.fullmatch(r'[A-Z][A-Z0-9_]+', naam) or not re.search(r'\bconst\s+' + naam + r'\s*=', self.bron.src):
            return ONBEKEND
        self[naam] = ONBEKEND                          # tegen een kringverwijzing
        try:
            return self.bron.const(naam)
        except ValueError:
            return ONBEKEND


class Bron:
    """De HTML, en alles wat we eruit lezen."""
    def __init__(self, pad):
        with open(pad, encoding='utf-8') as f:
            self.src = f.read()
        self.namen = Namen(self)

    def const(self, naam):
        """Een const uitrekenen; ontbreekt hij, dan stoppen we."""
        m = re.search(r'\bconst\s+' + naam + r'\s*=\s*', self.src)
        if not m:
            stop('const %s staat niet meer in de HTML' % naam)
        rest = self.src[m.end():]
        if rest[0] in '{[':
            tekst = blok_na(self.src, m.end())
        else:
            tekst = re.match(r'[^;\n]*', rest).group()
            tekst = re.sub(r',\s*[A-Za-z_]\w*\s*=.*', '', tekst)   # const A = 1, B = 2
        w = Lezer(tokens(tekst), self.namen).waarde()
        self.namen[naam] = w
        return w

    def getal(self, naam):
        w = self.const(naam)
        if not isinstance(w, (int, float)):
            stop('const %s is geen getal meer' % naam)
        return w

    def regex(self, patroon, wat):
        m = re.search(patroon, self.src)
        if not m:
            stop('kan %s niet meer vinden in de HTML (zoek: %s)' % (wat, patroon))
        return m

    def reeks_const(self, naam):
        """const A = 1, B = 2 op één regel: A en B allebei."""
        m = self.regex(r'const\s+([^;]*\b' + naam + r'\s*=[^;]*);', naam)
        for deel in m.group(1).split(','):
            if '=' in deel:
                k, v = deel.split('=', 1)
                try:
                    self.namen[k.strip()] = Lezer(tokens(v), self.namen).waarde()
                except ValueError:
                    pass
        return self.namen[naam]


def sleutels_bovenaan(blok):
    """De sleutels op het buitenste niveau van een objectliteraal."""
    toks = tokens(blok, los=True)
    uit, diepte = [], 0
    for i, (soort, v) in enumerate(toks):
        if v in '([{':
            diepte += 1
        elif v in ')]}':
            diepte -= 1
        elif diepte == 1 and soort == 'id' and i + 1 < len(toks) and toks[i + 1][1] == ':' \
                and toks[i - 1][1] in ('{', ','):
            uit.append(v)
    return uit


def stop(tekst):
    sys.stderr.write('levelcheck: ' + tekst + '\n')
    sys.exit(2)


def png_maat(pad):
    try:
        with open(os.path.join(ROOT, pad), 'rb') as f:
            kop = f.read(24)
        if kop[:8] == b'\x89PNG\r\n\x1a\n':
            return struct.unpack('>II', kop[16:24])
    except OSError:
        pass
    return None


# ---- de getallen van het spel -------------------------------------------------

class Spel:
    def __init__(self, bron, hoog, formaat, breed=None):
        b = bron
        self.CHAR_H = b.reeks_const('CHAR_H')
        self.JUMP_V = b.reeks_const('JUMP_V')
        self.GRAVITY = b.namen['GRAVITY']
        self.COYOTE_T = b.getal('COYOTE_T')
        self.GAP_BASE = b.getal('GAP_BASE')
        self.GAP_DEATH = b.getal('GAP_DEATH')
        self.PLAFOND_WEG = b.getal('PLAFOND_WEG')
        self.HOLTE_DAK = b.getal('HOLTE_DAK')
        self.FAR_GAP_LIFT = b.getal('FAR_GAP_LIFT')
        self.PLAYER_HALF_W = b.getal('PLAYER_HALF_W')
        self.ZUIL_MAX = float(b.regex(r'const ZUIL = \{ max: ([\d.]+)', 'ZUIL.max').group(1))
        self.THICKET_BOX = b.getal('THICKET_BOX')
        self.THICKET_OVERLAP = b.getal('THICKET_OVERLAP')
        self.THICKET_BACK_S = b.getal('THICKET_BACK_S')
        self.VILLAGE_FAR = b.getal('VILLAGE_FAR')
        self.VAL_VRIJ = b.getal('VAL_VRIJ')
        self.VAL_ZWAAR = b.getal('VAL_ZWAAR')
        self.VAL_MAX = b.getal('VAL_MAX')
        self.VAL_DOOD = b.getal('VAL_DOOD')
        self.HPPOTION_HEAL = b.getal('HPPOTION_HEAL')
        self.LEVENS = b.getal('HPPOTION_HP_MAX')
        self.SPEAR_AHEAD = b.getal('SPEAR_AHEAD')
        self.PLAT = b.const('PLAT')
        self.CLIFF = b.const('CLIFF')
        self.FIN = b.const('FIN')
        self.POOL = b.const('POOL')
        self.EDGE = b.const('EDGE')
        self.PROPS = b.const('PROPS')
        self.VILLAGE = b.const('VILLAGE')
        self.SCENES = b.const('SCENES')
        if isinstance(self.SCENES, dict):           # en de uitzichten die er later bij komen (SCENES.kelder = ...)
            for n in re.findall(r'^SCENES\.(\w+)\s*=', b.src, re.M): self.SCENES.setdefault(n, {})
        self.MUZIEK = b.const('MUZIEK')
        self.TEKEN = b.const('TEKEN')                   # het speerteken: voet en hoogte per variant
        self.SKELET = b.const('SKELET')
        self.POORT = b.const('POORT')                   # de stenen poort: maat en opening per boog
        self.HEK_WANDEN = b.const('HEK_WANDEN')         # de rotswanden achter een poort (het veld wand)
        self.RAVIJN_PROEF = b.const('RAVIJN_PROEF')     # de runes die een ravijn openen, per level
        # NPCS en THICKET bevatten functieaanroepen; alleen de maten zijn nodig
        self.NPCS = {}
        for m in re.finditer(r'\n\s*(\w+):\s*\{\s*w:\s*(\d+),\s*h:\s*(\d+),\s*ground:\s*\d+,'
                             r'\s*fig:\s*(\d+),\s*tall:\s*([\d.]+)', blok_na(b.src, b.src.index('const NPCS'))):
            self.NPCS[m.group(1)] = dict(w=int(m.group(2)), h=int(m.group(3)),
                                         fig=int(m.group(4)), tall=float(m.group(5)))
        self.THICKET = {}
        for m in re.finditer(r"\n\s*(\w):\s*\{[^}]*?h:\s*([\d.]+),\s*w:\s*(\d+),\s*ih:\s*(\d+)",
                             blok_na(b.src, b.src.index('const THICKET ='))):
            self.THICKET[m.group(1)] = dict(h=float(m.group(2)), w=int(m.group(3)), ih=int(m.group(4)))
        if not self.NPCS or not self.THICKET:
            stop('NPCS of THICKET heeft een andere vorm gekregen')
        # de loopsnelheid en de sprint staan niet in een const, maar in de spellus
        m = b.regex(r'world \+= dir \* (\d+) \* walkK\(\)', 'de loopsnelheid')
        self.LOOP = int(m.group(1))
        m = b.regex(r"const sprint = keys\['Shift'\] \? ([\d.]+) : 1", 'de sprintfactor')
        self.SPRINT = float(m.group(1))
        # de fakkels: zo dicht moet je erbij staan
        m = b.regex(r'Math\.abs\(world - f\.x\) < (\d+)', 'het bereik van de fakkels')
        self.EIND_BEREIK = int(m.group(1))
        # het zegel in de grond: zijn straal, en de breedte van het ravijn dat hij opent
        m = b.regex(r'const ZEGEL = \{\s*r: ([\d.]+)', 'de maat van het zegel')
        self.ZEGEL_R = float(m.group(1))
        # de opstellingen van een rune (RUNE_OPSTELLINGEN): rots, groot, hoog en kei per naam
        m = b.regex(r'(?s)const RUNE_OPSTELLINGEN = \{(.*?)\n\};', 'de opstellingen van een rune')
        self.OPSTELLINGEN = {}
        for o_naam, o_rots, o_groot, o_hoog, o_kei in re.findall(r"(\w+):\s*\{ naam: '[^']*',\s*rots: '(\w+)',\s*groot: ([\d.]+),\s*hoog: ([\d.]+)(?:,\s*kei: ([\d.]+))?", m.group(1)):
            self.OPSTELLINGEN[o_naam] = {'rots': o_rots, 'groot': float(o_groot), 'hoog': float(o_hoog), 'kei': float(o_kei) if o_kei else None}
        m = b.regex(r'const RAVIJN_MAAT = \{ breed: (\d+)', 'de breedte van het open ravijn')
        self.RAVIJN_BREED = int(m.group(1))
        # de soorten weer (het veld weer): de sleutels van WEER.soorten
        m = b.regex(r'(?s)const WEER = \{\s*soorten: \{(.*?)\n  \}', 'de soorten weer')
        self.WEER_SOORTEN = re.findall(r'^\s*(\w+):', m.group(1), re.M)
        # welke velden readLevel overneemt: de rest van een level wordt genegeerd
        rl = b.src[b.src.index('function readLevel'):]
        rl = blok_na(rl, rl.index('schoonLevel('))
        self.VELDEN = set(sleutels_bovenaan(rl)) | {'locatie'}   # locatie leest City tests zelf uit het level (stadLocatie)
        # velden die readLevel alleen met een spread overneemt (...(o.tint ? { tint: ... } : {})), zoals tint
        self.VELDEN |= set(re.findall(r'\.\.\.\((?:[A-Z_]+ && [A-Z_]+\[)?o\.(\w+)', rl))
        if 'rocks' not in self.VELDEN or 'ends' not in self.VELDEN:
            stop('readLevel heeft een andere vorm gekregen')

        # het scherm waarvoor we de schermafhankelijke maten uitrekenen
        self.H = hoog
        self.W = breed or hoog * 16 / 9                                   # 1280 bij 720
        self.formaat = formaat
        self.scale = hoog * (formaat / 100) / self.CHAR_H
        self.halfW = self.PLAYER_HALF_W * self.CHAR_H * self.scale      # Amir, in wereld-px
        self.zegelR = self.ZEGEL_R * self.CHAR_H * self.scale            # het zegel, in wereld-px
        # De sprong zoals het spel hem rekent: per beeld eerst de zwaartekracht, dan de hoogte.
        # Dat komt lager uit dan JUMP_V^2 / 2G (208): op 60 beelden per seconde 200, en op een
        # traag toestel (het spel neemt hoogstens DT_MAX per beeld) nog lager. Gemeten met de
        # speelrobot: een trede van 199 haalt hij, een van 203 niet.
        m = b.regex(r'Math\.min\(\(now - last\) / 1000, ([\d.]+)\)', 'de langste tijdstap per beeld')
        self.DT_MAX = float(m.group(1))
        self.SPRONG_THEORIE = self.JUMP_V ** 2 / (2 * self.GRAVITY)       # 208, het plafond van de formule
        self.SPRONG_H = self.sprong_top(1 / 60)                           # 200, op 60 beelden per seconde
        self.SPRONG_TRAAG = self.sprong_top(self.DT_MAX)                   # 184, op het traagste toestel

        # plaatjesmaten
        self.img = {}
        for k, d in self.PROPS.items():
            self.img['prop:' + k] = png_maat(d['src'])
        for k, d in self.VILLAGE.items():
            self.img['dorp:' + k] = png_maat(d['src'])
        self.img['plat'] = png_maat(self.PLAT['src']) or (681, 482)
        self.img['cliff'] = png_maat(self.CLIFF['src']) or (1652, 969)
        self.img['fin'] = png_maat(self.FIN['src']) or (1482, 822)

    # -- maten in wereld-px, zoals het spel ze op dit scherm uitrekent --
    def kei(self, r, terrein):
        hPx = self.CHAR_H * self.scale * self.PLAT['h'] * r['s']
        iw, ih = self.img['plat']
        wPx = iw / ih * hPx
        top = terrein(r['x']) + self.CHAR_H * self.PLAT['h'] * r['s'] * (1 - self.PLAT['top'] - self.PLAT['sink'])
        return (r['x'] - wPx / 2 + self.PLAT['l'] * wPx, r['x'] - wPx / 2 + self.PLAT['r'] * wPx, top)

    def teken_voet(self, o):
        """Van waar tot waar een speerteken op de grond staat, in wereld-px (tekenVoet)."""
        V = self.TEKEN['varianten'].get(o.get('v')) or self.TEKEN['varianten']['teken']
        u, zij = self.CHAR_H * self.scale, -1 if o.get('f') else 1
        a, b = o['x'] + zij * V['voet'][0] * u, o['x'] + zij * V['voet'][1] * u
        return min(a, b), max(a, b)

    def teken_hoog(self, o):
        V = self.TEKEN['varianten'].get(o.get('v')) or self.TEKEN['varianten']['teken']
        return V['hoog'] * self.CHAR_H

    def poort_voet(self, o):
        """Van waar tot waar een stenen poort staat, in wereld-px (poortMaat)."""
        S = self.POORT['soorten'].get(o.get('k')) or self.POORT['soorten']['boog_steen']
        op = S['opening']
        k = S['hoog'] * (o.get('s') or 1) * self.CHAR_H * self.scale / (op[3] - op[1])
        mid = (op[0] + op[2]) / 2
        links, rechts = mid * k, (S['maat'][0] - mid) * k
        return (o['x'] - rechts, o['x'] + links) if o.get('f') else (o['x'] - links, o['x'] + rechts)

    def poort_hoog(self, o):
        S = self.POORT['soorten'].get(o.get('k')) or self.POORT['soorten']['boog_steen']
        op = S['opening']
        return S['hoog'] * (o.get('s') or 1) * self.CHAR_H * op[3] / (op[3] - op[1])

    def skelet_halfw(self):
        """De halve breedte van een zittend skelet, in wereld-px (skeletHalfW)."""
        return self.SKELET['breed'] * self.SKELET['schaal'] * self.CHAR_H * self.scale / 2

    def skelet_hoog(self):
        return self.SKELET['heel']['h'] * self.SKELET['schaal'] * self.CHAR_H

    def prop_halfw(self, o):
        d = self.PROPS.get(o.get('k'))
        if not d:
            return 0
        hh = self.CHAR_H * self.scale * d['h'] * (o.get('s') or 1) * (0.60 if o.get('v') else 1)
        m = self.img.get('prop:' + o['k'])
        return (m[0] / m[1] if m else 1) * hh / 2 * (d.get('vol') or 1)   # vol: het deel van het frame dat de plant beslaat

    def dorp_halfw(self, o):
        d = self.VILLAGE.get(o.get('id'))
        if not d:
            return 0
        depth = max(0, min(1, o.get('depth') or 0))
        h = self.CHAR_H * self.scale * d['h'] * (1 - self.VILLAGE_FAR * depth)
        m = self.img.get('dorp:' + o['id'])
        return (m[0] * h / m[1] if m else h * d.get('ar', 1)) / 2

    def npc_halfw(self, o):
        d = self.NPCS.get(o.get('k'))
        if not d:
            return 0
        h = self.CHAR_H * self.scale * d['tall'] * (o.get('s') or 1) * d['h'] / d['fig']
        return d['w'] * h / d['h'] * 0.3              # schoonLevel neemt 30 procent van de breedte

    def doornbos_hoog(self, t):
        """De hoogste klomp van een doornbos, in sprite-eenheden."""
        self.doornbos_halfw(t)
        return self._doornbos_hoog

    def doornbos_halfw(self, t):
        """makeThicket nagedaan: dezelfde hash, dezelfde klompen."""
        n = max(1, min(5, round(t.get('n') or 1)))
        sd = round(t['x']) if t.get('seed') is None else t['seed']
        teller = [0]

        def r():
            teller[0] += 1
            v = math.sin((sd * 1.37 + 11.3) * 127.1 + teller[0] * 311.7) * 43758.5453
            return v - math.floor(v)
        klompen = []
        for _ in range(n):
            v = 'a' if r() < 0.5 else 'b'
            back = n > 1 and r() < 0.5
            s0 = 0.85 + r() * 0.15
            hS = self.THICKET[v]['h'] * self.CHAR_H * s0 * (self.THICKET_BACK_S if back else 1)
            r()                                            # flip
            klompen.append(dict(wS=hS * self.THICKET[v]['w'] / self.THICKET[v]['ih'], dx=0, hS=hS))
        at = 0
        for i in range(n):
            if i > 0:
                at += (klompen[i - 1]['wS'] + klompen[i]['wS']) / 2 * (1 - self.THICKET_OVERLAP) * (0.85 + r() * 0.3)
            klompen[i]['dx'] = at
        self._doornbos_hoog = max(c['hS'] for c in klompen)
        lo = min(c['dx'] - c['wS'] / 2 for c in klompen)
        hi = max(c['dx'] + c['wS'] / 2 for c in klompen)
        return (hi - lo) / 2 * self.scale

    def klif_rechts(self):
        """Hoe ver het klifplaatje voorbij zijn muurlijn naar rechts steekt."""
        hPx = (self.H * 0.82 + 2) / (1 - self.CLIFF['sink'])
        iw, ih = self.img['cliff']
        return self.CLIFF['l'] * iw / ih * hPx

    def fakkels_halfw(self):
        iw, ih = self.img['fin']
        return self.CHAR_H * self.scale * self.FIN['h'] * iw / ih / 2

    def poel_nat(self, o):
        """Het natte stuk van een poel, in wereld-px (poolScale met het scherm van nu)."""
        s = (self.H * 0.18) / (self.EDGE['solid'] - self.EDGE['walk'])
        tw = self.POOL['W'] + (o.get('n') or 0) * self.POOL['MW']
        links = o['x'] - tw * s / 2
        return (links + self.POOL['wetL'] * s, links + (self.POOL['wetR'] + (o.get('n') or 0) * self.POOL['MW']) * s)

    # -- de sprong --
    def bereik(self, snelheid, dh, kop=math.inf):
        """Hoe ver hij komt tot hij op hoogte dh (ten opzichte van waar hij afzette) weer neerkomt, per
        beeld zoals updateJump, met kop als plafond. 0 als hij daar niet eens komt."""
        dt = 1 / 60
        x, ph, pvh = 0.0, 0.0, self.JUMP_V
        while True:
            pvh -= self.GRAVITY * dt
            ph += pvh * dt
            x += snelheid * dt
            if ph > kop:
                ph, pvh = kop, min(pvh, 0)
            if pvh <= 0 and ph <= dh:
                return x if ph > dh - 40 or dh <= 0 else 0.0
            if ph < -self.GAP_DEATH - 400:
                return 0.0

    def sprong_top(self, dt):
        """Hoe hoog de sprong komt als het spel per beeld dt verder rekent (updateJump)."""
        v, h, top = self.JUMP_V, 0.0, 0.0
        while v > 0:
            v -= self.GRAVITY * dt
            h += v * dt
            top = max(top, h)
        return top

    def boven_tijd(self, stap, dt=1 / 60):
        """Hoe lang zijn voeten boven een trede van deze hoogte zijn, per beeld geteld."""
        v, h, n = self.JUMP_V, 0.0, 0
        while v > 0 or h > 0:
            v -= self.GRAVITY * dt
            h += v * dt
            if h >= stap:
                n += 1
        return n * dt

    def sprong(self, snelheid, plafond_kop, x0, richting=-1, kracht=1.0):
        """Een sprong vanaf x0 naar links, met het plafond erbij. Geeft twee afstanden:
        tot hij weer op zijn eigen hoogte is, en tot hij zo diep zakt dat het spel hem
        opgeeft (GAP_DEATH). In het spel mag je tot die tweede afstand nog boven komen:
        wie onder de rand zakt en toch voorbij het gat komt, wordt op de grond gezet."""
        dt = 1 / 60                                  # zoals het spel: per beeld
        x, ph, pvh = x0, 0.0, self.JUMP_V * kracht
        schoon = None
        while True:
            pvh -= self.GRAVITY * dt
            ph += pvh * dt
            x += richting * snelheid * dt
            kop = plafond_kop(x)
            if ph > kop:
                ph = kop
                pvh = min(pvh, 0)
            if schoon is None and pvh <= 0 and ph <= 0:
                schoon = abs(x - x0)
            if ph < -self.GAP_DEATH:
                return schoon, abs(x - x0)


# ---- een level als wereld ----------------------------------------------------

class Level:
    def __init__(self, naam, d, spel):
        self.naam, self.d, self.spel = naam, d, spel
        g = lambda k: d.get(k) or []
        self.gaps = [q for q in g('gaps') if isinstance(q, dict)]
        self.putten = [q for q in g('putten') if isinstance(q, dict)]   # ravijnen in de vloer van een gang (PUT)
        self.zuilen = [q for q in g('zuilen') if isinstance(q, dict)]   # zuilen met een hoogte (ZUIL_HOOG)
        for q in self.gaps:
            q['w'] = max(40, q.get('w') or spel.GAP_BASE)
        self.terraces = g('terraces')
        self.ledges = g('ledges')
        self.rocks = g('rocks')
        self.plaf = sorted((p for p in g('plafond') if isinstance(p, dict)), key=lambda p: p['x'])
        self.ends = g('ends')
        self.cliffs = g('cliffs')
        self.muur = d.get('muur')
        # readLevel zet een gang minstens HOLTE_DAK + CHAR_H diep (anders past Amir er niet in)
        # en zonder diep op 600: rekenen met wat het spel ervan maakt, niet met wat er staat
        self.holtes = []
        for o in g('holtes'):
            if isinstance(o, dict):
                q = dict(o)
                q['diep'] = max(spel.HOLTE_DAK + spel.CHAR_H, o.get('diep') or 600)
                self.holtes.append(q)
        self.keien = None
        self._route, self.pad = None, []

    def holte(self, x):
        """De gang onder de grond op deze plek (holteAt)."""
        for o in self.holtes:
            if o['l'] <= x <= o['r']:
                return o
        return None

    def terrein(self, x, zonder=None):
        """terrainH: boven een gang staat alles op de bodem ervan."""
        o = self.holte(x)
        h = -o['diep'] if o else 0
        for t in self.terraces:
            if t is not zonder and t['l'] <= x <= t['r'] and t['h'] > h:
                h = t['h']
        return h

    def plafond(self, x):
        p = self.plaf
        if len(p) < 2:
            return math.inf
        if x <= p[0]['x']:
            return p[0]['y']
        if x >= p[-1]['x']:
            return p[-1]['y']
        i = 1
        while i < len(p) - 1 and p[i]['x'] < x:
            i += 1
        a, b = p[i - 1], p[i]
        return a['y'] + (b['y'] - a['y']) * (x - a['x']) / ((b['x'] - a['x']) or 1)

    def plafond_min(self, x0, x1):
        if len(self.plaf) < 2:
            return math.inf
        m = min(self.plafond(x0), self.plafond(x1))
        for q in self.plaf:
            if x0 < q['x'] < x1 and q['y'] < m:
                m = q['y']
        return m

    def kop(self, x):
        """Hoe hoog zijn voeten mogen komen voor hij zijn hoofd stoot (plafondKop)."""
        m = self.plafond_min(x - self.spel.halfW, x + self.spel.halfW)
        return m - self.spel.CHAR_H

    def dak_kop(self, x):
        """holteKop: in een gang, buiten een gat, stoot hij zijn hoofd tegen het dak."""
        if self.holte(x) and not self.in_gat(x, x):
            return -self.spel.HOLTE_DAK - self.spel.CHAR_H
        return math.inf

    def in_gat(self, x0, x1):
        for g in self.gaps:
            if x1 > g['x'] - g['w'] / 2 and x0 < g['x'] + g['w'] / 2:
                return g
        return None

    def steun(self, x, y, tot=None):
        """De hoogste vloer onder iemand op hoogte y, zoals grondVloer en supportHeight dat
        samen uitrekenen: de grond, de bodem van een gang, een terras, een trede of een kei.
        -inf als er niets is (een gewoon ravijn). Met tot: alles tot die hoogte, voor de vraag
        wat er naast hem omhoog steekt."""
        sp = self.spel
        tot = y + 1 if tot is None else tot
        if self.keien is None:
            self.keien = [sp.kei(r, self.terrein) for r in self.rocks]
        o, gat = self.holte(x), self.in_gat(x, x)
        if o:
            best = -o['diep'] if (gat or y < -1) else 0
        else:
            best = -math.inf if gat else 0
        if best > tot:
            best = -math.inf                         # de grond naast een gang is voor wie beneden staat een wand
        op_dak = o and y >= -1 and not gat          # op de savanne boven een gang: de treden eronder dragen niet
        for t in self.terraces:
            if t['l'] <= x <= t['r'] and best < t['h'] <= tot and not (op_dak and t['h'] < -1):
                best = t['h']
        for l, r, top in self.keien:
            if l <= x <= r and best < top <= tot:
                best = top
        return best

    def steun_lijf(self, x, y, tot=None):
        """steun over de breedte van Amir."""
        hw = self.spel.halfW
        return max(self.steun(x + d * hw, y, tot) for d in (-1, -0.5, 0, 0.5, 1))

    def val(self, x0, y0, snelheid):
        """Van een rand af lopen en vallen, per beeld zoals updateJump: waar hij neerkomt.
        Geeft (x, hoogte), met hoogte None als hij in een ravijn verdwijnt."""
        sp = self.spel
        dt, x, y, vy = 1 / 60, x0, y0, 0.0
        for _ in range(60 * 8):
            vy -= sp.GRAVITY * dt
            yn = y + vy * dt
            x -= snelheid * dt
            s = self.steun_lijf(x, y)
            if yn <= s:
                return x, s
            y = yn
            if y < -sp.GAP_DEATH and not self.holte(x):
                return x, None
        return x, None

    def kop_hier(self, x, y):
        """Hoe hoog zijn voeten hier mogen komen: het plafond, en voor wie onder de grondlijn
        staat het dak van de gang (holteKop)."""
        return min(self.kop(x), self.dak_kop(x) if y < -1 else math.inf)

    def sprong_van(self, x0, y0, snelheid):
        """Een sprong vanaf x0 op hoogte y0 naar links, per beeld zoals updateJump, met het
        plafond en het dak erbij. Tegen een wand blijft hij hangen (blockByPlatforms) en zakt
        hij langs de wand. Geeft (x, hoogte) waar hij neerkomt, hoogte None in een ravijn."""
        sp = self.spel
        dt, x, y, vy = 1 / 60, x0, y0, sp.JUMP_V
        for _ in range(60 * 8):
            vy -= sp.GRAVITY * dt
            yn = min(y + vy * dt, self.kop_hier(x, y))
            if yn < y + vy * dt:
                vy = min(vy, 0)
            nx = x - snelheid * dt
            if self.steun_lijf(nx, yn, math.inf) <= yn + 2:
                x = nx                                   # anders staat er een wand: hij blijft waar hij is
            s = self.steun_lijf(x, y)
            if vy <= 0 and yn <= s:
                return x, s
            y = yn
            if y < -sp.GAP_DEATH and not self.holte(x):
                return x, None
        return x, None

    def route(self):
        """De weg die Amir aflegt als hij gewoon naar links loopt: over een gewoon ravijn
        springt hij, van een rand valt hij (op looptempo), tegen een wand klimt hij op. Geeft
        de vallen als (x, van, naar); naar is None als hij in een ravijn verdwijnt. Onderweg
        houdt hij in self.pad bij op welke hoogte Amir waar loopt (zie hoogte_op)."""
        if self._route is not None:
            return self._route
        sp = self.spel
        eind = self.einde()
        eind = eind if eind is not None else -30000
        x, y, vallen = 0.0, 0.0, []
        self.pad = []
        self._route = vallen
        while x > eind:
            self.pad.append((x, y))
            nx = x - 10
            g = self.in_gat(nx, nx)
            if g and y >= -1 and not self.holte(g['x']):
                x = g['x'] - g['w'] / 2 - 1                  # een gewoon ravijn: eroverheen
                continue
            bereik = min(y + sp.SPRONG_H, self.kop_hier(x, y))  # het dak of het plafond kapt de sprong af
            if self.steun_lijf(nx, y, math.inf) > bereik:
                break                                        # een wand die hij niet op komt: dat meldt een andere regel
            hoger = self.steun_lijf(nx, y, bereik)
            if hoger > y + 1:                                # een wand of een kei: erop
                x, y = nx, hoger
                continue
            s = self.steun_lijf(nx, y)
            if s >= y - 1:
                x, y = nx, s
                continue
            lx, ly = self.val(nx, y, sp.LOOP)
            # een speler springt liever van een rand dan dat hij valt, als hij dan hoger uitkomt
            jx, jy = self.sprong_van(x, y, sp.LOOP * sp.SPRINT)
            if jy is not None and jx < x - 5 and (ly is None or jy > ly + 1):
                x, y = jx, jy
                continue
            vallen.append((nx, y, ly))
            if ly is None:
                break
            x, y = lx, ly
        self.pad.append((x, y))
        return vallen

    def hoogte_op(self, x):
        """Op welke hoogte Amir langs de route loopt als hij op x is (None: daar komt hij niet)."""
        self.route()
        voor = [(px, py) for px, py in self.pad if px >= x]
        if not voor or self.pad[-1][0] > x + 20:
            return None
        return voor[-1][1]

    def einde(self):
        """Waar het level ophoudt: de fakkels, anders de muur, anders het kelderluik, anders de klif."""
        if self.ends:
            return self.ends[0]['x']
        if self.muur:
            return self.muur['x']
        if self.d.get('kelder'):
            return self.d['kelder']['x']
        if self.cliffs:
            return self.cliffs[0]['x']
        return None

    def muurlijn(self):
        return max((c['x'] for c in self.cliffs), default=-math.inf)


class Melding:
    def __init__(self, ernst, x, tekst):
        self.ernst, self.x, self.tekst = ernst, x, tekst


REGELS = []


def regel(naam):
    def zet(f):
        REGELS.append((naam, f))
        return f
    return zet


def fout(x, t): return Melding('FOUT', x, t)
def letop(x, t): return Melding('LET OP', x, t)
def info(x, t): return Melding('info', x, t)


def n0(v):
    return '%d' % round(v)


# ---- de regels ----------------------------------------------------------------

@regel('velden')
def velden(lv, sp):
    """Wat readLevel niet kent of stilletjes weggooit, doet in het spel niets."""
    # The Back Streets lezen deze zelf uit het level, buiten readLevel om (WIJK in index.html)
    eigen = ('nieuw', 'truc', 'kado', 'bonus', 'stukken', 'beurs', 'voorraad', 'jeradi', 'knoop') if lv.d.get('kado') and lv.d.get('truc') else ()
    for k in lv.d:
        if k not in sp.VELDEN and k not in eigen:
            yield fout(None, "veld '%s' wordt door readLevel niet overgenomen: in het spel doet het niets" % k)
    if lv.d.get('lagen') and lv.d['lagen'] not in sp.SCENES:
        yield fout(None, "lagen '%s' staat niet in SCENES: het level krijgt het standaarduitzicht" % lv.d['lagen'])
    if lv.d.get('muziek') and lv.d['muziek'] not in sp.MUZIEK:
        yield fout(None, "muziek '%s' staat niet in MUZIEK: er loopt bg.mp3 onder" % lv.d['muziek'])
    for o in lv.d.get('props') or []:
        if o.get('k') not in sp.PROPS:
            yield fout(o.get('x'), "prop '%s' staat niet in PROPS en wordt weggelaten" % o.get('k'))
    for o in lv.d.get('village') or []:
        if o.get('id') not in sp.VILLAGE:
            yield fout(o.get('x'), "dorpsplaat '%s' staat niet in VILLAGE en wordt weggelaten" % o.get('id'))
    for o in lv.d.get('npcs') or []:
        if o.get('k') not in sp.NPCS:
            yield fout(o.get('x'), "npc '%s' staat niet in NPCS en wordt weggelaten" % o.get('k'))
    for o in lv.d.get('spawns') or []:
        if o.get('k') not in ('groen', 'zwart', 'knock', 'mfezi', 'scorp', 'panter', 'hyenas', 'fosfor', 'bandiet', 'kooiman', 'schildman', 'kruisboogbandiet', 'zweepman', 'reinier', 'reina', 'nando', 'brinta', 'mfezi_elite', 'jasusi', 'wachtv', 'caracal'):
            yield fout(o.get('x'), "vijand '%s' bestaat niet: het spel maakt er een groene slang van" % o.get('k'))
    gs = lv.d.get('grondSoort')
    if gs is not None:
        if not isinstance(gs, list):
            yield fout(None, 'grondSoort moet een lijst stroken zijn: [{van, tot, soort}]; zo doet het veld niets')
        else:
            for q in gs:
                if q.get('soort') not in ('savanne', 'rots', 'straat', 'plein', 'regenwoud'):
                    yield fout(q.get('van'), "grondSoort-soort '%s' bestaat niet (wel: savanne, rots, straat, plein, regenwoud): deze strook wordt weggelaten" % q.get('soort'))
    s = lv.d.get('sneeuw')
    if s:
        if s.get('soort') not in ('savanne', 'rots'):
            yield fout(None, "sneeuw.soort moet 'savanne' of 'rots' zijn: zo doet het hele veld niets")
        if ('van' in s) != ('tot' in s):
            yield fout(None, 'sneeuw heeft van of tot, maar niet allebei: dan telt geen van beide')
        if 'van' in s and 'tot' in s and s['tot'] > s['van']:
            yield letop(None, 'sneeuw.tot ligt rechts van van: Amir loopt naar links, dus het dek loopt af in plaats van op')
    weer = lv.d.get('weer')
    if weer is not None:
        if not isinstance(weer, list):
            yield fout(None, 'weer moet een lijst punten zijn: [{x, soort, sterkte}]; zo is er geen weer')
        else:
            for q in weer:
                if q.get('soort') not in sp.WEER_SOORTEN:
                    yield fout(q.get('x'), "weer '%s' bestaat niet (wel: %s): dit punt wordt weggelaten"
                               % (q.get('soort'), ', '.join(sp.WEER_SOORTEN)))
                if not isinstance(q.get('x'), (int, float)):
                    yield fout(None, 'een weerpunt zonder x wordt weggelaten')
                st = q.get('sterkte')
                if isinstance(st, (int, float)) and not 0 <= st <= 1.5:
                    yield letop(q.get('x'), 'weer.sterkte %s valt buiten 0 tot 1,5 en wordt geklemd' % st)
            xs = [q.get('x') for q in weer if isinstance(q.get('x'), (int, float))]
            if xs and max(xs) > 0:
                yield letop(max(xs), 'een weerpunt rechts van het begin: Amir loopt naar links, dus dat geldt meteen')
    if (lv.d.get('ends') or []) and len(lv.d['ends']) > 1:
        yield letop(lv.d['ends'][1].get('x'), 'meer dan een einde: alleen het eerste telt, de rest wordt weggelaten')


@regel('einde')
def einde(lv, sp):
    """Het level moet uit te spelen zijn, en de klif staat achter de fakkels."""
    if lv.d.get('bandArena'):
        return                        # de bandiet-arena speelt uit als de hele garde verslagen is (winLevel), geen fakkels
    if lv.d.get('straten'):
        return                        # een stadje van straten speelt uit op het aantal kills (straatKill, winLevel), geen fakkels
    _deur = lv.d.get('deur')
    if _deur and _deur.get('uitgang'):
        return                        # de houten deur als uitgang: na het gevecht speel je met E op de open deur het level uit (winLevel), geen fakkels
    _plein = ((lv.d.get('stad') or {}).get('pleinpoorten') or [])
    if lv.d.get('brutus') and any(p.get('uit') for p in _plein):
        return                        # het plein van Brutus: als hij ligt takelen de hekken op en speel je met E onder een open poort uit (pleinUitgang), geen fakkels
    if lv.d.get('kelder'):
        return                        # het kelderluik: het luik vliegt open en E bij de kelder speelt het level uit (kelderUit, winLevel), geen fakkels
    if lv.d.get('eindDeur') and lv.d.get('stad'):
        return                        # de einddeur: E voor die deur op een verdieping speelt het level uit (eindDeurUit, winLevel), geen fakkels; de regel 'deuren' kijkt of je er kunt staan
    if lv.d.get('toegang'):
        return                        # de toegangspoort (The Blind Strike): onder de boog door speelt het level uit (toegangStap, winLevel), geen fakkels
    if any(x.get('aanvoerder') and x.get('k') == 'bandiet' for x in (lv.d.get('spawns') or [])):
        return                        # de aanvoerder: zijn dood speelt het level uit, of opent de eindpoort en E onder de boog (zie "de aanvoerder"), geen fakkels
    if lv.d.get('geenEinde'):
        return                        # een proefveld zonder einde (Test 72): eruit via het menu, met opzet
    if not lv.ends and not lv.muur:
        yield fout(None, 'geen ends en geen muur: dit level is niet uit te spelen')
        return
    wand = lv.muurlijn()
    for e in lv.ends[:1]:
        for c in lv.cliffs:
            if c['x'] >= e['x']:
                yield fout(c['x'], 'klif op %s staat niet achter de fakkels op %s (hij moet negatiever zijn)'
                           % (n0(c['x']), n0(e['x'])))
        if lv.cliffs and e['x'] + sp.EIND_BEREIK <= wand + sp.halfW:
            yield fout(e['x'], 'de fakkels zijn niet te halen: de klif op %s houdt Amir tegen voor hij er is' % n0(wand))
        elif lv.cliffs:
            vrij = (e['x'] - sp.fakkels_halfw()) - (wand + sp.klif_rechts())
            if vrij < 0:
                yield letop(e['x'], 'de fakkels staan %s px in het klifplaatje (tussen einde en klif hoort minstens %s)'
                            % (n0(-vrij), n0(sp.fakkels_halfw() + sp.klif_rechts())))
        if lv.holte(e['x']):
            o = lv.holte(e['x'])
            yield info(e['x'], 'de fakkels staan beneden in de gang, op %s' % n0(-o['diep']))
            if e['x'] - sp.EIND_BEREIK < o['l'] + sp.halfW:
                yield fout(e['x'], 'de fakkels zijn niet te halen: de wand van de gang op %s houdt Amir tegen' % n0(o['l']))
        elif lv.in_gat(e['x'] - sp.fakkels_halfw(), e['x'] + sp.fakkels_halfw()):
            yield fout(e['x'], 'de fakkels staan boven een ravijn')
        if lv.muur and lv.muur['x'] > e['x']:
            yield letop(lv.muur['x'], 'de muur staat voor de fakkels: je moet hem eerst open hebben')
    if not lv.cliffs and lv.ends and not lv.holte(lv.ends[0]['x']):
        yield info(None, 'geen klif achter het einde: je kunt voorbij de fakkels doorlopen')
    if lv.muur and not lv.ends and not lv.cliffs:
        # De rots met de rune is decor: Amir loopt erdoorheen (sinds de rots doorloopbaar is), en
        # uitspelen gaat met E voor de open deur. Zonder klif erachter loopt hij gewoon door, de
        # lege savanne in, zonder dat er ooit nog iets komt. Gezien met de speelrobot.
        yield letop(lv.muur['x'], 'het level eindigt bij de rots met de rune, maar daar staat geen klif achter: de rots '
                    'is decor, Amir loopt erdoorheen en daarna eindeloos door. Zet een klif een stuk achter de rots')


def binnen_strook(lv, x):
    """Het huis (binnen) waar x in ligt, of None: zo'n strook ligt ver van de straat en je komt er via een deur."""
    for b in lv.d.get('binnen') or []:
        if isinstance(b.get('r'), (int, float)) and isinstance(b.get('l'), (int, float)) and b['l'] <= x <= b['r']:
            return b
    return None


@regel('voorbij het einde')
def voorbij(lv, sp):
    """Wat voorbij de fakkels of achter de klif staat, ziet de speler nooit."""
    eind = lv.einde()
    wand = lv.muurlijn()
    if eind is None:
        return
    # een level kan ook naar rechts eindigen (een lus die boven je eigen pad terugkomt, Test 24):
    # dan ligt het einde rechts van de start en loopt de heenweg naar links, dus staat niets "voorbij"
    # het einde aan de linkerkant. "Voorbij" is dan juist rechts van het einde.
    rechts = isinstance(eind, (int, float)) and eind > 0
    for veld, naam in (('spawns', 'vijand'), ('hppotions', 'kalebas'), ('rocks', 'kei'),
                       ('tips', 'tip'), ('thickets', 'doornbos'), ('gaps', 'ravijn'), ('zegels', 'zegel'),
                       ('skeletten', 'skelet'), ('tekens', 'speerteken'), ('poorten', 'poort')):
        for o in lv.d.get(veld) or []:
            x = o.get('x')
            if not isinstance(x, (int, float)) or x < -50000:
                continue                                  # zie Test 3: een vijand heel ver weg als noodgreep
            if binnen_strook(lv, x):
                continue                                  # in een huis (binnen): daar kom je via de deur, niet over de straat
            if x < wand:
                yield letop(x, '%s op %s staat achter de klif: daar kom je nooit' % (naam, n0(x)))
            elif not rechts and x < eind - 50 and veld != 'tips':
                yield letop(x, '%s op %s staat voorbij het einde (%s)' % (naam, n0(x), n0(eind)))
            elif rechts and x > eind + 50 and veld != 'tips':
                yield letop(x, '%s op %s staat voorbij het einde (%s)' % (naam, n0(x), n0(eind)))
    for o in lv.d.get('spawns') or []:
        if isinstance(o.get('x'), (int, float)) and o['x'] > 0:
            yield letop(o['x'], 'vijand op %s staat rechts van de start' % n0(o['x']))


@regel('vijanden')
def vijanden(lv, sp):
    if not lv.d.get('spawns') and not lv.d.get('bandietGolf') and not lv.d.get('duoArena') and not lv.d.get('vredig'):
        yield letop(None, 'lege spawns: het spel valt dan terug op de vrije modus en stuurt zelf slangen op je af')
    for o in lv.d.get('spawns') or []:
        if not isinstance(o.get('x'), (int, float)):
            continue
        if lv.holte(o['x']):
            yield info(o['x'], 'vijand %s staat beneden in de gang, op %s' % (o.get('k'), n0(lv.terrein(o['x']))))
        elif lv.in_gat(o['x'] - 40, o['x'] + 40):
            yield letop(o['x'], 'vijand %s start boven een ravijn' % o.get('k'))


@regel('schutter buiten beeld')
def schutter_buiten_beeld(lv, sp):
    """Een kruisboogbandiet hoog op een dak of galerij (het veld dak van de stad) kan boven de
    beeldrand staan: hij ziet en beschiet Amir op straat, terwijl Amir hem nooit in beeld krijgt.
    De spawnvlag inBeeld: true laat hem pas zien en schieten als hij zelf helemaal in beeld staat
    (krbInBeeld, dezelfde regel als de duo-arena). Het beeld: de grond
    ligt op 0,82 van de schermhoogte, en in een gevecht zoomt de meekijkende camera naar 0,8 (het
    veld camera; zonder camera geldt view). Daken en galerijen tekenen op schermschaal (sp.scale),
    net als de schutter zelf."""
    zoom = 0.8 if lv.d.get('camera') else (lv.d['view'] if isinstance(lv.d.get('view'), (int, float)) else 1)
    rand = 0.82 * sp.H / zoom                           # tot zo hoog boven de straat reikt het beeld
    lijf = sp.CHAR_H * sp.scale                         # zo hoog is de schutter zelf, op dit scherm
    for o in lv.d.get('spawns') or []:
        if o.get('k') != 'kruisboogbandiet' or not isinstance(o.get('dak'), (int, float)):
            continue
        if o.get('inBeeld') is True:
            continue
        voet = o['dak'] * sp.scale                      # zijn voeten boven de straat, op dit scherm
        if voet >= rand:
            yield fout(o.get('x'), 'schutter op dak %s staat met zijn hele figuur boven de beeldrand (%s): '
                       'hij beschiet je vanaf een plek die je vanaf de straat nooit ziet; '
                       'geef hem inBeeld: true of zet hem lager' % (n0(o['dak']), n0(rand / sp.scale)))
        elif voet + lijf > rand:
            yield letop(o.get('x'), 'schutter op dak %s steekt boven de beeldrand (%s) uit: vanaf de straat '
                        'zie je hoogstens zijn benen; inBeeld: true laat hem pas schieten als je hem ziet'
                        % (n0(o['dak']), n0(rand / sp.scale)))


def liften_in(lv, g):
    """De takel-platforms (lijst takels, uit de Maker nieuwstijl) die in dit ravijn staan: een lift die van
    de bodem van de gang (binnen een sprong) tot bij de grondlijn reist, is een weg naar boven."""
    l, r = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2
    return [t for t in lv.d.get('takels') or [] if isinstance(t.get('px'), (int, float))
            and all(isinstance(t.get(k), (int, float)) for k in ('laag', 'hoog')) and l <= t['px'] <= r]


def rijs_in(lv, g):
    """De blokken rijzende grond die in dit ravijn staan."""
    l, r = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2
    return [b for b in lv.d.get('rijzers') or [] if isinstance(b.get('l'), (int, float)) and isinstance(b.get('r'), (int, float))
            and b['l'] < r and b['r'] > l]


def takel_dek(lv):
    """De linker- en rechterrand van het takel-plateau (wereld-x), of None."""
    t = lv.d.get('takel')
    if not t or not isinstance(t.get('x'), (int, float)):
        return None
    breed = t['breed'] if isinstance(t.get('breed'), (int, float)) and t['breed'] > 0 else 320
    px = t['px'] if isinstance(t.get('px'), (int, float)) else t['x'] - 520
    return (px - breed / 2, px + breed / 2)


def takel_dekt(lv, g):
    """Overbrugt het takel-plateau dit ravijn? (het dek overlapt het gat)"""
    dek = takel_dek(lv)
    if not dek:
        return False
    dl, dr = dek
    gl, gr = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2
    return dr > gl and dl < gr


def rijs_gaten(lv, g):
    """De stukken ravijn tussen de randen en de blokken, als die boven zijn."""
    l, r = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2
    uit, x = [], r
    for b in sorted(rijs_in(lv, g), key=lambda b: -b['r']):
        if b['r'] < x:
            uit.append(x - b['r'])
        x = min(x, b['l'])
    if x > l:
        uit.append(x - l)
    return uit


@regel('rijzende grond')
def rijzende_grond(lv, sp):
    """Elk blok rijzende grond heeft een zegel of een rune met zijn naam, en staat in een ravijn. Een
    platform dat zakt (zak: true) niet: dat zakt als Amir erop staat, waar het ook staat."""
    zegels = lv.d.get('zegels') or []
    bronnen = zegels + [r for r in lv.d.get('runes') or [] if isinstance(r, dict)]
    for b in lv.d.get('rijzers') or []:
        x = b.get('r')
        if b.get('zak'):
            tot = b.get('tot') if isinstance(b.get('tot'), (int, float)) else -1
            if tot > sp.SPRONG_H:
                yield info(x, 'zakkend platform %s staat op %s: van de grond spring je er niet op (%s), dus via een terras of kei'
                           % (b.get('id'), n0(tot), n0(sp.SPRONG_H)))
            continue
        if not any(str(z.get('rijs')) == str(b.get('id')) for z in bronnen):
            yield fout(x, 'rijzende grond %s zonder zegel of rune met rijs: \'%s\': hij komt nooit omhoog' % (b.get('id'), b.get('id')))
        # in een ravijn in de savanne, of in een put in de vloer van een gang (zie "onder de grond" bij RIJS)
        if not any(g['x'] - g['w'] / 2 <= b.get('l', 0) and b.get('r', 0) <= g['x'] + g['w'] / 2 for g in lv.gaps + lv.putten):
            yield letop(x, 'rijzende grond %s staat niet helemaal in een ravijn of een put' % b.get('id'))
        look = b.get('look')
        if look is not None and look not in ('savanne', 'rots', 'sneeuw', 'zwart'):
            yield fout(x, 'rijzende grond %s met look \'%s\': dat is geen look (savanne, rots, sneeuw of zwart)' % (b.get('id'), look))
        kv = b.get('kleurVanaf')
        if kv is not None and not isinstance(kv, (int, float)):
            yield fout(x, 'rijzende grond %s met kleurVanaf \'%s\': dat hoort een hoogte te zijn' % (b.get('id'), kv))
        elif isinstance(kv, (int, float)) and isinstance(b.get('tot'), (int, float)) and kv >= b['tot'] and not b.get('zak'):
            yield letop(x, 'rijzende grond %s: kleurVanaf (%s) ligt op of boven tot (%s), dus hij blijft zwart'
                        % (b.get('id'), n0(kv), n0(b['tot'])))
    for z in zegels:
        if z.get('rijs') is not None and not any(str(b.get('id')) == str(z.get('rijs')) for b in lv.d.get('rijzers') or []):
            yield fout(z.get('x'), 'zegel met rijs: \'%s\', maar er is geen rijzende grond met die naam' % z.get('rijs'))


@regel('poorten')
def poorten(lv, sp):
    """Een stenen poort (poorten) is decor, of de plek waar vijanden uitkomen: de spawns met poort: id komen pas
    als een zegel of rune met poort: id hem opent (poortOpen), of vanzelf met regie: true (zie "het hek van de
    poort"). Een poort met vijanden en zonder schakelaar houdt
    ze voorgoed binnen; een schakelaar of spawn die naar een poort wijst die er niet is, doet niets."""
    ps = lv.d.get('poorten') or []
    ids = [str(o.get('id')) for o in ps]
    for o in ps:
        if o.get('k') not in sp.POORT['soorten']:
            yield fout(o.get('x'), "poort met k: '%s': dat is geen boog (%s)" % (o.get('k'), ', '.join(sp.POORT['soorten'])))
        if o.get('look') is not None and o.get('look') not in sp.POORT['looks']:
            yield fout(o.get('x'), "poort '%s' met look '%s': dat is geen look (%s)" % (o.get('id'), o.get('look'), ', '.join(sp.POORT['looks'])))
        w = o.get('wand')
        if w not in (None, False, True) and w not in sp.HEK_WANDEN:
            yield fout(o.get('x'), "poort '%s' met wand '%s': dat is geen rotswand (%s)" % (o.get('id'), w, ', '.join(sp.HEK_WANDEN)))
        if ids.count(str(o.get('id'))) > 1:
            yield fout(o.get('x'), "twee poorten heten '%s'" % o.get('id'))
    bronnen = (lv.d.get('zegels') or []) + [r for r in lv.d.get('runes') or [] if isinstance(r, dict)]
    for z in bronnen:
        if z.get('poort') is not None and str(z.get('poort')) not in ids:
            yield fout(z.get('x'), "%s met poort: '%s', maar er is geen poort met die naam" % ('rune' if z in (lv.d.get('runes') or []) else 'zegel', z.get('poort')))
    for s in lv.d.get('spawns') or []:
        if s.get('poort') is None:
            continue
        if str(s.get('poort')) not in ids:
            yield fout(s.get('x'), "vijand '%s' wacht in poort '%s', maar die poort is er niet: hij komt nooit" % (s.get('k'), s.get('poort')))
        elif not any(str(z.get('poort')) == str(s.get('poort')) for z in bronnen) \
                and not any(o.get('regie') and str(o.get('id')) == str(s.get('poort')) for o in ps) \
                and not any(str(S.get('poort')) == str(s.get('poort'))      # een shot van een hinderlaag opent hem (Co-op)
                            for H in lv.d.get('hinderlagen') or [] for S in H.get('shots') or []):
            yield fout(s.get('x'), "vijand '%s' wacht in poort '%s', maar geen zegel of rune opent die poort: hij komt nooit"
                       % (s.get('k'), s.get('poort')))
        if s.get('k') in ('panter', 'hyenas'):
            yield letop(s.get('x'), "een %s uit poort '%s' komt van de rand van het beeld, niet uit de poort" % (s.get('k'), s.get('poort')))


@regel('hinderlaag')
def hinderlaag(lv, sp):
    """De hinderlaag van Co-op (hinderlagen in de HTML, zie "de hinderlaag" in notities/multiplayer.md): een lijn op x die
    het team pas voorbij kan als de vijanden van die hinderlaag op zijn. Een spawn met hl en shot komt pas als de regie dat
    shot laat zien. Wijst hij naar een hinderlaag of shot dat er niet is, dan komt hij nooit en gaat de lijn pas open na het
    vangnet. De lijnen staan van rechts naar links, niet in een ravijn, en voor het einde; een shot met een poort of deur
    wijst naar iets dat er is."""
    hl = lv.d.get('hinderlagen') or []
    ids = [str(o.get('id')) for o in lv.d.get('poorten') or []]
    gevels = len(((lv.d.get('stad') or {}).get('gevels')) or [])
    vorige = None
    for i, H in enumerate(hl):
        x = H.get('x')
        shots = H.get('shots') or []
        if not shots:
            yield fout(x, 'hinderlaag %d zonder shots: de regie toont niets' % i)
        if vorige is not None and x >= vorige:
            yield fout(x, 'hinderlaag %d ligt niet voorbij hinderlaag %d: de lijnen gaan van rechts naar links' % (i, i - 1))
        vorige = x
        if any(g['x'] - g['w'] / 2 - 100 <= x <= g['x'] + g['w'] / 2 + 100 for g in lv.gaps):
            yield fout(x, 'hinderlaag %d: de lijn ligt in of tegen een ravijn' % i)
        if lv.d.get('ends') and x <= lv.d['ends'][0].get('x'):
            yield fout(x, 'hinderlaag %d ligt voorbij de fakkels' % i)
        if lv.d.get('kelder') and x <= lv.d['kelder'].get('x'):
            yield fout(x, 'hinderlaag %d ligt voorbij de kelder' % i)
        for k, S in enumerate(shots):
            if S.get('poort') is not None and str(S.get('poort')) not in ids:
                yield fout(x, "hinderlaag %d, shot %d: poort '%s' is er niet" % (i, k, S.get('poort')))
            d = S.get('deur')
            if d is not None and not (0 <= int(d.get('gevel', -1)) < gevels):
                yield fout(x, 'hinderlaag %d, shot %d: gevel %s is er niet' % (i, k, d.get('gevel')))
            if S.get('kelder') and not lv.d.get('kelder'):
                yield fout(x, 'hinderlaag %d, shot %d: kelder, maar het level heeft geen kelder' % (i, k))
            if S.get('x') is None and d is None and S.get('poort') is None and not S.get('kelder'):
                yield fout(x, 'hinderlaag %d, shot %d: geen x, deur, poort of kelder: de camera weet niet waar hij moet kijken' % (i, k))
            if not any(s.get('hl') == i and (s.get('shot') or 0) == k for s in lv.d.get('spawns') or []):
                yield letop(x, 'hinderlaag %d, shot %d: er komt niemand binnen' % (i, k))
        yield info(x, 'hinderlaag %d: %d shots, %d vijanden' % (i, len(shots), sum(1 for s in lv.d.get('spawns') or [] if s.get('hl') == i)))
    for s in lv.d.get('spawns') or []:
        if s.get('hl') is None:
            continue
        i, k = s.get('hl'), s.get('shot') or 0
        if not isinstance(i, int) or not (0 <= i < len(hl)):
            yield fout(s.get('x'), "vijand '%s' hoort bij hinderlaag %s, maar die is er niet: hij komt nooit" % (s.get('k'), i))
        elif not (0 <= k < len(hl[i].get('shots') or [])):
            yield fout(s.get('x'), "vijand '%s' hoort bij shot %s van hinderlaag %d, maar dat shot is er niet: hij komt nooit" % (s.get('k'), k, i))


@regel('lift bij een galerij')
def lift_galerij(lv, sp):
    """Een takel met galerij (de index in stad.galerijen) voegt zich in het spel naar de rand van die galerij
    (takelGalerijStap in de HTML): het plateau schuift op elk scherm tegen het eind, de hoogste stand komt op het dek.
    Wijst hij naar een galerij die er niet is, of heeft het level geen stad, dan doet het veld niets en staat de lift
    waar het level hem zette."""
    stad = lv.d.get('stad') or {}
    gal = stad.get('galerijen') or []
    lijst = list(lv.d.get('takels') or []) + ([lv.d['takel']] if isinstance(lv.d.get('takel'), dict) else [])
    for t in lijst:
        gi = t.get('galerij')
        if gi is None:
            continue
        x = t.get('px', t.get('x'))
        if not stad:
            yield fout(x, 'takel met galerij %s, maar het level heeft geen stad: hij sluit nergens op aan' % gi)
        elif not isinstance(gi, int) or gi < 0 or gi >= len(gal):
            yield fout(x, 'takel met galerij %s, maar die galerij is er niet (%d galerijen): hij sluit nergens op aan' % (gi, len(gal)))
        else:
            yield info(x, 'galerij %d (dek op %s): het plateau voegt zich naar de rand' % (gi, gal[gi].get('h', 401)))


@regel('fakkels aan een huis')
def fakkels_gevel(lv, sp):
    """Een wandfakkel in de stad hangt aan een huis: met gevel en a rekent het spel zijn x uit (fakkelGevelStap). Met alleen een
    vaste x hangt hij in het gat tussen twee huizen zodra het huis daar op een ander scherm smaller is."""
    gevels = (lv.d.get('stad') or {}).get('gevels') or []
    for f in lv.d.get('fakkels') or []:
        if f.get('gevel') is not None:
            if not 0 <= int(f['gevel']) < len(gevels):
                yield fout(f.get('x'), 'fakkel aan gevel %s, maar die gevel is er niet: hij hangt in de lucht' % f['gevel'])
            elif not 0 <= float(f.get('a', 0.5)) <= 1:
                yield fout(f.get('x'), 'fakkel met a %s: hij hangt naast zijn huis (a loopt van 0 tot 1)' % f['a'])
        elif gevels and f.get('y') and not any(g.get('x', 0) + 24 <= f['x'] <= g.get('x', 0) + 509 for g in gevels):
            yield letop(f['x'], 'fakkel naast elk huis: hangt hij aan een muur of rots, of in de lucht? Aan een huis: gevel en a')


@regel('deuren')
def deuren(lv, sp):
    """Een spawn met deur: {gevel, verdieping} stapt uit het deurgat van een gevel van de stad (stadDeurMaat in de
    HTML), zodra die in beeld is. De gevel moet er zijn en de verdieping onder zijn dak liggen, anders komt hij nooit. Op
    een verdieping hoort er een galerij op die hoogte langs dat huis te lopen (zonder vloer komt hij niet), en alleen een
    soort die een galerij als vloer kent mag daar uit (STAD_DEUR.bovenSoorten). Een baas komt nooit uit een deur (regel
    12), een hyena komt van de rand van het beeld."""
    stad = lv.d.get('stad') or {}
    gevels = stad.get('gevels') or []
    boven = ('bandiet', 'schildman', 'kruisboogbandiet', 'groen', 'zwart', 'knock', 'mfezi')
    verd = lambda k: 401 + (k - 1) * 329                      # stadVerdieping: 1 is 401, 2 is 730
    for s in lv.d.get('spawns') or []:
        d = s.get('deur')
        if not isinstance(d, dict):
            continue
        k, gi, v = s.get('k'), int(d.get('gevel') or 0), int(d.get('verdieping') or 0)
        if k == 'panter' or s.get('boss'):
            yield fout(s.get('x'), "een baas (%s) in een deur: een baas komt nooit uit een deur (regel 12)" % k)
            continue
        if k == 'hyenas':
            yield letop(s.get('x'), "hyena's in een deur komen van de rand van het beeld, niet uit de deur")
            continue
        if not stad:
            yield fout(s.get('x'), "vijand '%s' wacht in een deur, maar het level heeft geen stad: hij komt nooit" % k)
            continue
        if gi < 0 or gi >= len(gevels):
            yield fout(s.get('x'), "vijand '%s' wacht in een deur van gevel %d, maar die gevel is er niet: hij komt nooit" % (k, gi))
            continue
        hoog = max(1, min(4, int(gevels[gi].get('hoog') or 1)))
        if v < 0 or v >= hoog:
            yield fout(s.get('x'), "vijand '%s' wacht in een deur op verdieping %d van gevel %d, maar dat huis is %d hoog: hij komt nooit" % (k, v, gi, hoog))
            continue
        if v == 0:
            continue
        if k not in boven:
            yield fout(s.get('x'), "vijand '%s' in een deur op verdieping %d: deze soort kent geen galerij als vloer en komt er niet uit" % (k, v))
        gal = [g for g in stad.get('galerijen') or []
               if abs((g.get('h') if g.get('h') is not None else 730) - verd(v)) < 30
               and min(g.get('van', 0), g.get('tot', g.get('van', 0))) <= gi <= max(g.get('van', 0), g.get('tot', g.get('van', 0)))]
        if not gal:
            yield fout(s.get('x'), "vijand '%s' in een deur op verdieping %d van gevel %d, maar daar loopt geen galerij: hij komt niet" % (k, v, gi))
    # de deur naar binnen op een verdieping (binnen met verdieping): daar sta je op een galerij of balkon, anders kom je er niet
    # en elke extra deur (deuren: beneden erin, hoger eruit), met de gevel van de kamer als hij er zelf geen heeft
    alle = []
    for b in lv.d.get('binnen') or []:
        alle.append(b)
        for q in b.get('deuren') or []:
            alle.append(dict(q, gevel=q.get('gevel', b.get('gevel'))))
    for b in alle:
        v = int(b.get('verdieping') or 0)
        if v <= 0 or b.get('gevel') is None:
            continue
        gi = int(b.get('gevel') or 0)
        if gi < 0 or gi >= len(gevels):
            yield fout(b.get('deur'), "de deur naar binnen hoort bij gevel %d, maar die gevel is er niet" % gi)
            continue
        g = gevels[gi]
        hoog = max(1, min(4, int(g.get('hoog') or 1)))
        if v >= hoog:
            yield fout(b.get('deur'), "de deur naar binnen op verdieping %d van gevel %d, maar dat huis is %d hoog" % (v, gi, hoog))
            continue
        th = lv.terrein(float(g.get('x') or 0))           # een huis op een terras (Stad 18): de galerij ligt zoveel hoger
        gal = [q for q in stad.get('galerijen') or []
               if abs((q.get('h') if q.get('h') is not None else 730) - verd(v) - th) < 30
               and min(q.get('van', 0), q.get('tot', q.get('van', 0))) <= gi <= max(q.get('van', 0), q.get('tot', q.get('van', 0)))]
        balkon = g.get('balkon') and int(g.get('balkonV') or hoog - 1) == v
        if not gal and not balkon:
            yield fout(b.get('deur'), "de deur naar binnen op verdieping %d van gevel %d, maar daar loopt geen galerij of balkon: je komt er niet bij" % (v, gi))


def _einddeur(lv):
    """De einddeur (eindDeur: {gevel, verdieping}): de gevel moet er zijn, de verdieping onder zijn dak, en op een
    verdieping moet er een galerij voor lopen (stadDeurVloer), anders kom je er niet en is het level niet uit te spelen."""
    ed = lv.d.get('eindDeur')
    if not ed:
        return
    stad = lv.d.get('stad') or {}
    gevels = stad.get('gevels') or []
    gi, v = int(ed.get('gevel') or 0), int(ed.get('verdieping') or 0)
    if not stad:
        yield fout(None, 'een einddeur zonder stad: er is geen gevel om hem in te zetten')
        return
    if gi < 0 or gi >= len(gevels):
        yield fout(None, 'de einddeur hoort bij gevel %d, maar die gevel is er niet: het level is niet uit te spelen' % gi)
        return
    hoog = max(1, min(4, int(gevels[gi].get('hoog') or 1)))
    if v < 0 or v >= hoog:
        yield fout(gevels[gi].get('x'), 'de einddeur op verdieping %d van gevel %d, maar dat huis is %d hoog' % (v, gi, hoog))
        return
    if v == 0:
        return
    h = 401 + (v - 1) * 329
    gal = [q for q in stad.get('galerijen') or []
           if abs((q.get('h') if q.get('h') is not None else 730) - h) < 30
           and min(q.get('van', 0), q.get('tot', q.get('van', 0))) <= gi <= max(q.get('van', 0), q.get('tot', q.get('van', 0)))]
    if not gal:
        yield fout(gevels[gi].get('x'), 'de einddeur op verdieping %d van gevel %d, maar daar loopt geen galerij op %d: je komt er niet bij' % (v, gi, h))


@regel('einddeur')
def einddeur(lv, sp):
    """De einddeur moet te bereiken zijn: een galerij voor de deur op zijn verdieping."""
    yield from _einddeur(lv)


@regel('luifel boven een raam')
def luifel_raam(lv, sp):
    """Een luifel aan de muur van een huis hangt boven een raam, op de hoogte van de voorramen (raam: de verdieping,
    zoals in Stad 10; zie "de strakke luifel" in notities/stad.md). Een springdoek met alleen een hoogte (h) hangt
    zomaar aan de muur, vaak boven een balkon of dak. In een echte episode is dat FOUT; in de testreeks Stad (Stad 9,
    het proefstuk van de springdoek) LET OP."""
    for q in ((lv.d.get('stad') or {}).get('luifels') or []):
        if not isinstance(q, dict) or q.get('gevel') is None or isinstance(q.get('raam'), (int, float)):
            continue
        t = 'luifel aan gevel %s (%s) zonder raam: hij hangt niet boven een raam; geef hem raam: de verdieping, zoals Stad 10' % (
            q.get('gevel'), 'rechtermuur' if q.get('wand') == 'r' else 'linkermuur')
        yield (letop if str(lv.d.get('name') or '').startswith('Stad ') else fout)(None, t)


@regel('putten')
def putten(lv, sp):
    """Een put is een ravijn in de vloer van een gang (PUT in de HTML): hij moet helemaal in een gang
    liggen, niet onder een gat in het dak, en met het dak erboven over te springen zijn."""
    for q in lv.putten:
        l, r = q['x'] - q['w'] / 2, q['x'] + q['w'] / 2
        o = lv.holte(q['x'])
        if not o or l < o['l'] or r > o['r']:
            yield fout(q['x'], 'put van %s breed ligt niet helemaal in een gang: buiten een gang telt hij niet' % n0(q['w']))
            continue
        if lv.in_gat(l, r):
            yield fout(q['x'], 'put onder een gat in het dak: wie door dat gat valt, valt meteen de put in')
        if any(l <= z['x'] <= r for z in lv.zuilen):
            continue                                    # met zuilen erin: zie de regel 'zuilen'
        kop = o['diep'] - sp.HOLTE_DAK - sp.CHAR_H
        schoon_r, red_r = sp.sprong(sp.LOOP * sp.SPRINT, lambda x: kop, 0)
        schoon_l, _ = sp.sprong(sp.LOOP, lambda x: kop, 0)
        if rijs_in(lv, q):
            # rijzende grond in de put (zie "rijzende grond"): dan tellen de stukken tussen de blokken, net als
            # bij een ravijn in de savanne
            stukken = rijs_gaten(lv, q)
            breedst = max(stukken) if stukken else 0
            if breedst > red_r:
                yield fout(q['x'], 'put met rijzende grond: het breedste stuk ernaast is %s, met sprint haalt Amir onder '
                                   'dit dak hoogstens %s' % (n0(breedst), n0(red_r)))
            else:
                yield info(q['x'], 'put van %s breed met rijzende grond: stukken van %s'
                           % (n0(q['w']), ', '.join(n0(x) for x in stukken) or 'niets'))
            continue
        if q['w'] > red_r:
            yield fout(q['x'], 'put van %s breed: met sprint haalt Amir onder dit dak hoogstens %s' % (n0(q['w']), n0(red_r)))
        elif q['w'] > schoon_r:
            yield letop(q['x'], 'put van %s breed: een sprintsprong komt %s ver, hij haalt de overkant alleen door '
                                'onder de rand te zakken' % (n0(q['w']), n0(schoon_r)))
        else:
            yield info(q['x'], 'put van %s breed (%s)' % (n0(q['w']), 'lopend te halen' if q['w'] <= schoon_l else 'alleen met sprint'))


@regel('zuilen')
def zuilen(lv, sp):
    """Zuilen met een hoogte (ZUIL_HOOG in de HTML) staan in een ravijn of in een put. Het ravijn moet ze
    helemaal bedekken, en elke sprong van de rand over de zuilen naar de overkant moet te halen zijn:
    op een zuil wordt een te korte sprong niet gered, dus met een schone sprong. Alleen op de overkant
    zelf, de gewone grond, mag hij onder de rand zakken."""
    lopen, rennen = sp.LOOP, sp.LOOP * sp.SPRINT
    gaten = [(g, None) for g in lv.gaps if not lv.holte(g['x'])]
    gaten += [(q, lv.holte(q['x'])) for q in lv.putten if lv.holte(q['x'])]
    for q in lv.zuilen:
        l, r = q['x'] - q['w'] / 2, q['x'] + q['w'] / 2
        if not any(g['x'] - g['w'] / 2 <= l and r <= g['x'] + g['w'] / 2 for g, o in gaten):
            yield fout(q['x'], 'zuil op %s staat niet helemaal in een ravijn of een put: waar geen gat is, staat hij in de grond'
                       % n0(q['x']))
    for g, o in gaten:
        gl, gr = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2
        erin = sorted([q for q in lv.zuilen if gl <= q['x'] <= gr], key=lambda q: -q['x'])
        if not erin:
            continue
        kop = (o['diep'] - sp.HOLTE_DAK - sp.CHAR_H) if o else math.inf   # onder het dak van een gang
        # de stappen: rand, zuilen, overkant; (rechterrand, linkerrand, hoogte) van elk stuk
        stukken = [(gr + 200, gr, 0)] + [(q['x'] + q['w'] / 2, q['x'] - q['w'] / 2, q.get('h') or 0) for q in erin] + [(gl, gl - 200, 0)]
        for (ar, al, ah), (br, bl, bh) in zip(stukken, stukken[1:]):
            afstand = al - br
            if bh - ah > sp.SPRONG_H - 10:
                yield fout((al + br) / 2, 'van %s naar %s omhoog is %s: hoger dan de sprong (%s)'
                           % (n0(ah), n0(bh), n0(bh - ah), n0(sp.SPRONG_H)))
                continue
            rl = sp.bereik(lopen, bh - ah, kop - ah)
            rr = sp.bereik(rennen, bh - ah, kop - ah)
            naar = 'de overkant' if (br, bl) == stukken[-1][:2] else 'de zuil op %s (hoogte %s)' % (n0((br + bl) / 2), n0(bh))
            if afstand > rr:
                if naar == 'de overkant':
                    yield letop((al + br) / 2, 'naar de overkant is %s: met sprint %s, hij haalt het alleen door onder de rand te zakken'
                                % (n0(afstand), n0(rr)))
                else:
                    yield fout((al + br) / 2, 'naar %s is %s: met sprint komt Amir %s ver, en op een zuil wordt een te korte sprong niet gered'
                               % (naar, n0(afstand), n0(rr)))
            else:
                yield info((al + br) / 2, 'naar %s: %s ver, %s' % (naar, n0(afstand), 'lopend' if afstand <= rl else 'met sprint'))


@regel('zuil')
def zuil(lv, sp):
    """Een strook grond van hoogstens ZUIL.max tussen twee ravijnen is een zuil (zie ZUIL in de HTML).
    Daar redt het spel een te korte sprong niet: wie onder de rand zakt glijdt langs de wand naar
    beneden. Het gat ervoor moet dus met een schone sprong te halen zijn, zonder wegzakken."""
    reeksen = [(sorted(lv.gaps, key=lambda g: -g['x']), None)]
    for o in lv.holtes:                              # en in een gang de putten (PUT)
        reeksen.append((sorted([q for q in lv.putten if o['l'] <= q['x'] <= o['r']], key=lambda g: -g['x']), o))
    paren = [(a, b, o) for gaps, o in reeksen for a, b in zip(gaps, gaps[1:])]
    for a, b, o in paren:                            # a ligt rechts (daar komt hij vandaan), b links
        r, l = a['x'] - a['w'] / 2, b['x'] + b['w'] / 2
        breed = r - l
        if breed <= 0 or breed > sp.ZUIL_MAX:
            continue
        if o is None and any(h['l'] < r and h['r'] > l for h in lv.holtes):
            continue
        if o is None:
            kop = lambda x: lv.kop(x) - lv.terrein(x)
        else:
            kop = lambda x, o=o: o['diep'] - sp.HOLTE_DAK - sp.CHAR_H
        rand = a['x'] + a['w'] / 2
        schoon_r, _ = sp.sprong(sp.LOOP * sp.SPRINT, kop, rand)
        schoon_l, _ = sp.sprong(sp.LOOP, kop, rand)
        if a['w'] > schoon_r:
            yield fout((r + l) / 2, 'zuil van %s breed achter een gat van %s: met sprint komt Amir %s ver, en te kort '
                       'springen wordt op een zuil niet gered' % (n0(breed), n0(a['w']), n0(schoon_r)))
        else:
            yield info((r + l) / 2, 'zuil van %s breed achter een gat van %s (%s)'
                       % (n0(breed), n0(a['w']), 'lopend te halen' if a['w'] <= schoon_l else 'alleen met sprint'))


@regel('ravijnen')
def ravijnen(lv, sp):
    """Het breedste gat dat de sprong haalt, met het plafond en het water erbij."""
    lopen = sp.LOOP
    rennen = sp.LOOP * sp.SPRINT
    gaps = sorted(lv.gaps, key=lambda g: -g['x'])
    for i, g in enumerate(gaps):
        if any(g['x'] - g['w'] / 2 <= q['x'] <= g['x'] + g['w'] / 2 for q in lv.zuilen):
            continue                                    # met zuilen erin: zie de regel 'zuilen'
        rand = g['x'] + g['w'] / 2                      # hier zet hij af, hij komt van rechts
        kop = lambda x: lv.kop(x) - lv.terrein(x)
        schoon_r, red_r = sp.sprong(rennen, kop, rand)
        schoon_l, _ = sp.sprong(lopen, kop, rand)
        w = g['w']
        # een takel-plateau dat dit gat overbrugt (zie "takelwiel met plateau"): de stukken van de rand
        # naar het dek moeten de sprong halen, net als bij de rijzende grond
        if takel_dekt(lv, g):
            dl, dr = takel_dek(lv)
            gl, gr = g['x'] - w / 2, g['x'] + w / 2
            stukken = [x for x in (max(0, dl - gl), max(0, gr - dr)) if x > 0]
            breedst = max(stukken) if stukken else 0
            if breedst > red_r:
                yield fout(g['x'], 'ravijn met een takel-plateau: het breedste stuk ernaast is %s, met sprint haalt '
                                   'Amir hoogstens %s' % (n0(breedst), n0(red_r)))
            else:
                yield info(g['x'], 'ravijn van %s breed, overbrugd door een takel-plateau%s'
                           % (n0(w), (': stukken van %s' % ', '.join(n0(x) for x in stukken)) if stukken else ''))
            continue
        plafond = lv.plafond_min(g['x'] - w / 2, rand) < sp.PLAFOND_WEG
        erbij = ' onder dit plafond' if plafond and schoon_r < sp.sprong(rennen, lambda x: math.inf, 0)[0] - 1 else ''
        # ligt er een gang onder (holtes), dan is dit de ingang: erin vallen is de bedoeling
        ingang = any(h['l'] <= g['x'] - w / 2 and g['x'] + w / 2 <= h['r'] for h in lv.holtes)
        half = any(g['x'] - w / 2 < h['r'] and rand > h['l'] for h in lv.holtes)
        treden = [t for t in lv.terraces if t['h'] < 0 and t['l'] < g['x'] + w / 2 and t['r'] > g['x'] - w / 2]
        if half and not ingang:
            pass                                          # half boven een gang: zie 'onder de grond'
        elif ingang and treden and max(t['h'] for t in treden) > -sp.SPRONG_H:
            yield info(g['x'], 'gat van %s breed boven een gang, met %d treden erin: een weg naar boven'
                       % (n0(w), len(treden)))
        elif ingang and w <= red_r:
            # Een ingang die je kunt overspringen: dan is de gang niet verplicht. Wie springt,
            # loopt over het dak verder en slaat alles over wat erin staat.
            yield info(g['x'], 'ingang van %s breed: %s komt Amir eroverheen, en dan slaat hij de gang over'
                       % (n0(w), 'lopend' if w <= schoon_l else 'met sprint'))
        elif ingang:
            yield info(g['x'], 'ravijn van %s breed boven een gang: de ingang, je valt erin' % n0(w))
        elif rijs_in(lv, g):
            # rijzende grond in het ravijn (zie "rijzende grond"): dan tellen de stukken tussen de blokken
            stukken = rijs_gaten(lv, g)
            breedst = max(stukken) if stukken else 0
            if breedst > red_r:
                yield fout(g['x'], 'ravijn met rijzende grond: het breedste stuk ernaast is %s, met sprint haalt Amir '
                                   'hoogstens %s' % (n0(breedst), n0(red_r)))
            else:
                yield info(g['x'], 'ravijn van %s breed met rijzende grond: stukken van %s'
                           % (n0(w), ', '.join(n0(x) for x in stukken)))
        elif w > red_r:
            yield fout(g['x'], 'ravijn van %s breed: met sprint haalt Amir hoogstens %s%s' % (n0(w), n0(red_r), erbij))
        elif w > schoon_r:
            yield letop(g['x'], 'ravijn van %s breed: een sprintsprong komt %s ver%s. Hij haalt de overkant alleen door '
                        'onder de rand te zakken en weer omhoog gezet te worden' % (n0(w), n0(schoon_r), erbij))
        elif w > schoon_l:
            yield info(g['x'], 'ravijn van %s breed: alleen met sprint (lopend %s, sprint %s, met wegzakken %s)'
                       % (n0(w), n0(schoon_l), n0(schoon_r), n0(red_r)))
        # water vlak voor de rand: daar sprint je niet en spring je zwakker
        for p in lv.d.get('water') or []:
            nl, nr = sp.poel_nat(p)
            if nl < rand + (schoon_r - w) and nr > rand:
                yield letop(g['x'], 'poel op %s ligt vlak voor dit ravijn: in het water geen sprint en %d%% springkracht'
                            % (n0(p['x']), round(sp.POOL['jump'] * 100)))
        # terras over de rand
        for t in lv.terraces:
            if ingang and t['h'] < 0:
                continue                                  # een trede in de schacht, zie 'onder de grond'
            if t['l'] < g['x'] + w / 2 and t['r'] > g['x'] - w / 2:
                yield letop(g['x'], 'ravijn loopt onder een terras (%s tot %s) door' % (n0(t['r']), n0(t['l'])))
        # grond tussen twee ravijnen
        if i + 1 < len(gaps):
            h = gaps[i + 1]
            tussen = (g['x'] - w / 2) - (h['x'] + h['w'] / 2)
            if tussen < 0:
                yield fout(g['x'], 'ravijnen op %s en %s overlappen' % (n0(g['x']), n0(h['x'])))
            elif tussen < 2 * sp.halfW:
                yield letop(g['x'], 'tussen de ravijnen op %s en %s ligt maar %s px grond, Amir is %s breed'
                            % (n0(g['x']), n0(h['x']), n0(tussen), n0(2 * sp.halfW)))


@regel('boven een ravijn')
def boven_ravijn(lv, sp):
    """Geen decor boven een ravijn. schoonLevel lost het in het spel op, maar CLAUDE.md
    zegt: reken er niet op, zet het meteen goed. Dezelfde maten en filters als schoonLevel."""
    if not lv.gaps:
        return
    for o in lv.d.get('props') or []:
        d = sp.PROPS.get(o.get('k'))
        if not d:
            continue
        if o.get('v') and (o.get('y') or 0) >= sp.FAR_GAP_LIFT and not d.get('bouwwerk'):
            continue
        if d.get('hang'):
            continue                                    # een hangrots hangt aan de rots erboven, ook boven een ravijn
        hw = sp.prop_halfw(o)
        if lv.in_gat(o['x'] - hw, o['x'] + hw):
            yield fout(o['x'], "%s '%s' staat boven een ravijn (schoonLevel schuift hem weg)"
                       % ('verre prop' if o.get('v') else 'prop', o['k']))
    for o in lv.d.get('village') or []:
        hw = sp.dorp_halfw(o)
        if o.get('id') in sp.VILLAGE and lv.in_gat(o['x'] - hw, o['x'] + hw):
            yield fout(o['x'], "dorpsplaat '%s' staat boven een ravijn" % o['id'])
    for o in lv.d.get('npcs') or []:
        hw = sp.npc_halfw(o)
        if (o.get('y') or 0) < sp.FAR_GAP_LIFT and lv.in_gat(o['x'] - hw, o['x'] + hw):
            yield fout(o['x'], "npc '%s' staat boven een ravijn" % o.get('k'))
    for t in lv.d.get('thickets') or []:
        hw = sp.doornbos_halfw(t) * sp.THICKET_BOX
        if lv.in_gat(t['x'] - hw, t['x'] + hw):
            yield fout(t['x'], 'doornbos staat boven een ravijn')
    # wat schoonLevel niet nakijkt
    for r in lv.rocks:
        l, rr, _ = sp.kei(r, lv.terrein)
        g = lv.in_gat(l, rr)
        if g and lv.in_gat(r['x'], r['x']):
            yield fout(r['x'], 'kei staat midden boven een ravijn')
        elif g:
            over = min(rr, g['x'] + g['w'] / 2) - max(l, g['x'] - g['w'] / 2)
            yield letop(r['x'], 'kei steekt %s px over de rand van het ravijn op %s (op een ander scherm meer of minder)'
                        % (n0(over), n0(g['x'])))
    for o in lv.d.get('skeletten') or []:
        hw = sp.skelet_halfw()
        if isinstance(o.get('x'), (int, float)) and not lv.holte(o['x']) and lv.in_gat(o['x'] - hw, o['x'] + hw):
            yield fout(o['x'], 'skelet staat boven een ravijn (schoonLevel schuift hem weg)')
    for o in lv.d.get('tekens') or []:
        if isinstance(o.get('x'), (int, float)) and not lv.holte(o['x']) and lv.in_gat(*sp.teken_voet(o)):
            yield fout(o['x'], "speerteken '%s' staat boven een ravijn (schoonLevel schuift hem weg)"
                       % (o.get('v') or 'teken'))
    for o in lv.d.get('poorten') or []:
        if isinstance(o.get('x'), (int, float)) and o.get('y') is None and not lv.holte(o['x']) and lv.in_gat(*sp.poort_voet(o)):
            yield fout(o['x'], "poort '%s' staat boven een ravijn (schoonLevel schuift hem weg)" % (o.get('id') or o.get('k')))
    for p in lv.d.get('hppotions') or []:
        if p.get('y') is None and lv.in_gat(p['x'] - 20, p['x'] + 20):
            yield fout(p['x'], 'kalebas op de grond, maar daar ligt een ravijn: hij is onbereikbaar')
    if lv.muur and lv.in_gat(lv.muur['x'] - 400, lv.muur['x']):
        yield fout(lv.muur['x'], 'de muur met de rune staat boven een ravijn')


@regel('waar een ravijn openscheurt')
def komend_ravijn(lv, sp):
    """Waar later een ravijn openscheurt (een rune of een zegel) staat niets wat vast in de grond
    zit: geen kei om op te springen, geen hut, geen doornbos, geen gebouw, geen skelet en geen
    speerteken. schoonKomend schuift ze in het spel naar de rand, maar zet het meteen goed. Wat
    los ligt (botten, kalebassen, planten, dorpelingen) mag er wel: dat valt of schuift (ravijnDecor)."""
    runes = lv.d.get('runes') or sp.RAVIJN_PROEF.get(lv.d.get('name'), [])   # zoals ravijnProef
    komend = [(e['x'], e.get('breed') or sp.RAVIJN_BREED) for e in runes if not e.get('doel')]   # een doel opent zijn eigen plek niet
    for e in runes:                                                 # maar met ravijn wel een andere
        r = e.get('ravijn')
        if e.get('doel') and isinstance(r, (int, float)) and not any(abs(x - r) < 1 for x, _ in komend):
            komend.append((r, e.get('breed') or sp.RAVIJN_BREED))
    for z in lv.d.get('zegels') or []:
        r = z.get('ravijn')
        if isinstance(r, (int, float)) and not any(abs(x - r) < 1 for x, _ in komend):
            komend.append((r, z.get('breed') or sp.RAVIJN_BREED))
    if not komend:
        return
    raakt = lambda a, b: next((x for x, w in komend if b > x - w / 2 and a < x + w / 2), None)
    def meld(x, a, b, wat):
        if isinstance(x, (int, float)) and not lv.holte(x):
            g = raakt(a, b)
            if g is not None:
                return fout(x, '%s staat waar later een ravijn openscheurt (op %s); schoonKomend schuift hem weg'
                            % (wat, n0(g)))
    uit = []
    for k in lv.rocks:
        l, rr, _ = sp.kei(k, lv.terrein)
        uit.append(meld(k['x'], l, rr, 'kei'))
    for o in lv.d.get('village') or []:
        if o.get('id') in sp.VILLAGE:
            hw = sp.dorp_halfw(o)
            uit.append(meld(o['x'], o['x'] - hw, o['x'] + hw, "dorpsplaat '%s'" % o['id']))
    for t in lv.d.get('thickets') or []:
        hw = sp.doornbos_halfw(t) * sp.THICKET_BOX
        uit.append(meld(t.get('x'), t['x'] - hw, t['x'] + hw, 'doornbos'))
    for o in lv.d.get('props') or []:
        d = sp.PROPS.get(o.get('k'))
        if d and d.get('bouwwerk'):
            hw = sp.prop_halfw(o)
            uit.append(meld(o['x'], o['x'] - hw, o['x'] + hw, "gebouw '%s'" % o['k']))
    for o in lv.d.get('skeletten') or []:
        hw = sp.skelet_halfw()
        uit.append(meld(o.get('x'), o['x'] - hw, o['x'] + hw, 'skelet'))
    for o in lv.d.get('tekens') or []:
        uit.append(meld(o.get('x'), *sp.teken_voet(o), "speerteken '%s'" % (o.get('v') or 'teken')))
    for o in lv.d.get('poorten') or []:
        if o.get('y') is None and isinstance(o.get('x'), (int, float)):
            uit.append(meld(o['x'], *sp.poort_voet(o), "poort '%s'" % (o.get('id') or o.get('k'))))
    for m in uit:
        if m:
            yield m


@regel('runes')
def runes(lv, sp):
    """Een rune op een rots als doel (doel: true) kan ook iets doen als je hem raakt, net als een zegel:
    ravijn, sluit, muur of speerval. Met muur moet er een rotswand zijn. De rots staat op de vloer
    onder zijn midden (een terras, of in een gang de bodem): in een gang moet hij er dan ook in passen."""
    for e in lv.d.get('runes') or []:
        x = e.get('x')
        if not isinstance(x, (int, float)):
            continue
        P = sp.OPSTELLINGEN.get(e.get('opstelling')) if e.get('opstelling') is not None else None
        if e.get('opstelling') is not None and P is None:
            yield fout(x, 'rune met opstelling \'%s\': die bestaat niet (wel: %s)' % (e.get('opstelling'), ', '.join(sp.OPSTELLINGEN)))
        if P:
            e = dict(e)
            for k in ('groot', 'hoog', 'kei'):
                if e.get(k) is None and P.get(k) is not None:
                    e[k] = P[k]
        if e.get('muur') and not lv.muur:
            yield fout(x, 'rune met muur, maar dit level heeft geen rotswand: hij doet niets')
        if not e.get('doel') and any(e.get(k) is not None for k in ('ravijn', 'sluit', 'speerval', 'muur')):
            yield letop(x, 'rune zonder doel: true opent zijn eigen ravijn; ravijn, sluit, muur en speerval gelden alleen voor een doel')
        o = lv.holte(x)
        if o and e.get('doel'):
            ruimte = o['diep'] - sp.HOLTE_DAK
            groot = (e.get('groot') or 3.5) * sp.CHAR_H
            if groot > ruimte:
                yield fout(x, 'rots van %s hoog in een gang van %s onder het dak: hij steekt door het dak (maak groot kleiner)' % (n0(groot), n0(ruimte)))


@regel('speer na een rune')
def speer_na_rune(lv, sp):
    """Een speer in een runeschijf zit vast (regel 9): na de rune heeft Amir geen speer meer, tot
    hij een nieuwe pakt uit een skelet. Of dat nodig is, is een keuze van het level, maar een
    doornbos kap je alleen met een speer (de stoot en de lage zwaai willen er allebei een). Een
    doornbos dat na een rune komt en voor het volgende skelet, houdt hem dus voorgoed tegen, en
    de speer daarachter krijgt hij nooit. Zo stond het in Jager 4.

    Het mes (Jackal Fang) kapt een doornbos ook, zonder speer, maar niemand heeft het nu (KIT_SLAAPT)."""
    runes = lv.d.get('runes') or sp.RAVIJN_PROEF.get(lv.d.get('name'), [])   # zoals ravijnProef
    mes_kan = False
    # Amir loopt naar links: alles op volgorde van hoog naar laag
    wat = [(e['x'], 0, 'rune') for e in runes if isinstance(e.get('x'), (int, float))]
    wat += [(o['x'], 1, 'skelet') for o in lv.d.get('skeletten') or [] if isinstance(o.get('x'), (int, float))]
    wat += [(t['x'], 2, 'doornbos') for t in lv.d.get('thickets') or [] if isinstance(t.get('x'), (int, float))]
    wat.sort(key=lambda w: (-w[0], w[1]))
    kwijt = None                                   # de x van de rune waar de speer in bleef
    for x, _, soort in wat:
        if soort == 'rune':
            kwijt = x
        elif soort == 'skelet':
            if kwijt is not None:
                yield from skelet_pull_vrij(lv, x, kwijt)   # de pull-zone van dit eerste skelet na de rune
            kwijt = None
        elif kwijt is not None:
            tekst = ('doornbos op %s komt na de rune op %s en voor een skelet: de speer zit in de schijf, '
                     'en zonder speer kap je dit doornbos niet' % (n0(x), n0(kwijt)))
            if mes_kan:
                yield letop(x, tekst + ' (alleen met het mes, Jackal Fang)')
            else:
                yield fout(x, tekst)


# De pull-zone van het eerste skelet na een rune (zie CLAUDE.md regel 9). Een speer uit een skelet
# trekken kost ~2 seconden stilstaan met lege handen (SKELET.trek.duur). Een bandiet is zo snel en
# aanhoudend (net onder sprint) dat weglopen geen raam geeft, dus die is binnen SPEER_HAAL_VRIJ voorbij
# het skelet een FOUT. Een slang, schorpioen, fosforslang of hyena mag wel dichtbij: traag of wachtend.
SPEER_HAAL_VRIJ = 1200
def skelet_pull_vrij(lv, skx, runex):
    """Het skelet op `skx` geeft de nieuwe speer na de rune op `runex`. De speer moet te trekken zijn
    (stelregel 'een speer halen bij een skelet na een rune moet te doen zijn'). Een bewust krappe
    situatie mag: de vijand doet iets, maar je kunt eerst ruimte maken en dan trekken, zolang dat
    echt haalbaar is en niet onmogelijk."""
    for s in lv.d.get('spawns') or []:
        sx, k = s.get('x'), s.get('k')
        if not isinstance(sx, (int, float)):
            continue
        d = skx - sx                               # > 0 als de vijand voorbij het skelet staat (meer negatief)
        if d <= 0 or d > SPEER_HAAL_VRIJ:
            continue
        if k == 'bandiet':
            yield fout(sx, 'bandiet op %s staat maar %d px voorbij het skelet op %s: de speer zit na de rune op %s '
                           'vast, en die uit het skelet trekken kost ~2 seconden stilstaan met lege handen. Een '
                           'bandiet rent je daar meteen onder, ook als je wegloopt, dus de nieuwe speer is niet te '
                           'halen. Zet de bandieten verder weg' % (n0(sx), round(d), n0(skx), n0(runex)))


@regel('zegels')
def zegels(lv, sp):
    """Een zegel ligt plat op de grond en gaat aan als Amir erop stapt. Boven een ravijn kan dat
    niet (in een gang wel: daar ligt hij op de bodem of een trede, ook onder een gat in het dak),
    en een ravijn dat opengaat onder het zegel zelf laat hem meteen vallen, behalve bij een val
    (vijand: true): daar is dat juist de bedoeling."""
    for z in lv.d.get('zegels') or []:
        half = (z.get('breed') or sp.RAVIJN_BREED) / 2
        x = z.get('x')
        if not isinstance(x, (int, float)):
            continue
        if lv.holte(x) and z.get('dak'):
            # dak: true, hij ligt op de savanne bovenop de gang; een gat in het dak draagt hem niet
            if lv.in_gat(x - sp.zegelR, x + sp.zegelR):
                yield fout(x, 'zegel met dak: true boven een gat in het dak: daar kan Amir niet op staan')
            else:
                yield info(x, 'zegel op het dak van de gang: hij ligt op de savanne erboven')
        elif lv.holte(x):
            yield info(x, 'zegel in de gang: hij ligt op de bodem of op een trede')
            if lv.in_gat(x - sp.zegelR - 200, x + sp.zegelR + 200):
                yield letop(x, 'zegel in een gang vlak bij een gat in het dak: hij ligt op de bodem, en wie op de '
                               'savanne boven langs loopt zet hem niet aan')
        elif lv.in_gat(x - sp.zegelR, x + sp.zegelR):
            yield fout(x, 'zegel boven een ravijn: daar kan Amir niet op staan')
        r = z.get('ravijn')
        if not isinstance(r, (int, float)):
            continue
        if abs(r - x) < half + sp.zegelR + sp.halfW:
            if z.get('vijand'):
                # een val: zo is hij bedoeld, een vijand die erop stapt staat vast en valt erin (ravijnVangt)
                yield info(x, 'val: het ravijn op %s gaat open onder het zegel, ook als een vijand erop stapt' % n0(r))
            else:
                yield fout(x, 'het ravijn op %s gaat open onder het zegel zelf: wie erop stapt valt er meteen in' % n0(r))
        if lv.in_gat(r - half, r + half):
            yield letop(r, 'het ravijn van het zegel gaat open over een ravijn dat er al ligt')
        if lv.holte(r) and lv.holte(r) is lv.holte(x):
            # zegel en ravijn in dezelfde gang: de vloer scheurt open, een put (zie PUT in de HTML)
            o = lv.holte(r)
            kop = o['diep'] - sp.HOLTE_DAK - sp.CHAR_H
            schoon_r, _ = sp.sprong(sp.LOOP * sp.SPRINT, lambda q: kop, 0)
            if 2 * half > schoon_r:
                yield letop(r, 'het zegel scheurt de vloer van de gang open, %s breed: met sprint haalt Amir '
                               'onder dit dak %s' % (n0(2 * half), n0(schoon_r)))
            else:
                yield info(r, 'het zegel scheurt de vloer van de gang open: een put van %s breed' % n0(2 * half))
        elif lv.holte(r):
            yield letop(r, 'het ravijn van het zegel gaat open boven een gang: je valt dan de gang in')
    for z in lv.d.get('zegels') or []:
        if z.get('muur') and not lv.muur:
            yield fout(z.get('x'), 'zegel met muur, maar dit level heeft geen rotswand: hij doet niets')


@regel('zakplafond')
def zakplafond(lv, sp):
    """Het zakkende plafond (zie "zakplafond"): er moet een zegel zijn dat het laat zakken, en een
    zegel dat het weer ophaalt, anders zit je er voorgoed onder. In een gang hangt een stuk aan het
    dak: meer ruimte eronder dan tot het dak kan niet. Een stuk dat al in rust lager hangt dan Amir
    houdt hem tegen voor er iets gebeurd is."""
    stukken = lv.d.get('zakplafond') or []
    if not stukken:
        return
    zegels = lv.d.get('zegels') or []
    x0 = stukken[0].get('r')
    if not any(z.get('plafond') == 'zak' for z in zegels):
        yield fout(x0, 'zakplafond zonder zegel met plafond: \'zak\': het zakt nooit')
    if not any(z.get('plafond') == 'op' for z in zegels):
        yield letop(x0, 'zakplafond zonder zegel met plafond: \'op\': eenmaal gezakt gaat het nooit meer omhoog')
    for s in stukken:
        r, l = s.get('r'), s.get('l')
        if not isinstance(r, (int, float)) or not isinstance(l, (int, float)) or l >= r:
            yield fout(x0, 'stuk van het zakplafond zonder goede r en l (l moet links van r liggen)')
            continue
        rust, dicht = s.get('rust') or 0, s.get('dicht') or 0
        o = lv.holte((l + r) / 2)
        if o:
            ruimte = (o.get('diep') or 600) - sp.HOLTE_DAK
            if rust > ruimte + 1:
                yield letop(r, 'stuk van het zakplafond op %s tot %s: rust %s, maar tot het dak is het maar %s'
                               % (n0(r), n0(l), n0(rust), n0(ruimte)))
        if rust < sp.CHAR_H:
            yield fout(r, 'stuk van het zakplafond op %s tot %s hangt in rust op %s, lager dan Amir (%s): '
                          'daar kom je nooit langs' % (n0(r), n0(l), n0(rust), n0(sp.CHAR_H)))
        if dicht > rust:
            yield letop(r, 'stuk van het zakplafond op %s tot %s: dicht (%s) is hoger dan rust (%s)'
                           % (n0(r), n0(l), n0(dicht), n0(rust)))


@regel('plafond')
def plafond(lv, sp):
    """Rechtop passen, en springen waar je moet springen. Amir is CHAR_H lang; om op iets
    te springen moet het plafond op de hoogte daarvan plus CHAR_H plus ongeveer 75 liggen
    (gemeten in CLAUDE.md: op 440 boven een kei van 114 lukt het ruim, op 400 alleen precies)."""
    if len(lv.plaf) < 2:
        return
    SPELING = 75
    eind = lv.einde()
    eind = eind if eind is not None else lv.plaf[0]['x']
    wand = lv.muurlijn()
    # rechtop lopen over het hele level
    x, krap = 0, None
    while x > max(eind, wand):
        ruimte = lv.plafond_min(x - sp.halfW, x + sp.halfW) - lv.terrein(x)
        if ruimte < sp.CHAR_H:
            if krap is None:
                krap = [x, x, ruimte]
            krap[1], krap[2] = x, min(krap[2], ruimte)
        elif krap:
            yield fout(krap[0], 'van %s tot %s hangt het plafond %s boven de grond: Amir is %s en komt er niet langs'
                       % (n0(krap[0]), n0(krap[1]), n0(krap[2]), sp.CHAR_H))
            krap = None
        x -= 10
    if krap:
        yield fout(krap[0], 'van %s tot %s hangt het plafond %s boven de grond: Amir is %s en komt er niet langs'
                   % (n0(krap[0]), n0(krap[1]), n0(krap[2]), sp.CHAR_H))

    def opstap(x0, x1, top, wat, xm):
        m = lv.plafond_min(x0 - sp.halfW, x1 + sp.halfW)
        if m >= sp.PLAFOND_WEG:
            return
        if m < top + sp.CHAR_H:
            yield fout(xm, '%s is %s hoog en het plafond erboven %s: Amir past er niet op, en de %s houdt hem tegen'
                       % (wat, n0(top), n0(m), wat.split()[0]))
        elif m < top + sp.CHAR_H + SPELING:
            yield letop(xm, '%s is %s hoog en het plafond erboven %s: erop springen lukt alleen precies op tijd '
                        '(minstens %s voor een ruime sprong)' % (wat, n0(top), n0(m), n0(top + sp.CHAR_H + SPELING)))
    for r in lv.rocks:
        l, rr, top = sp.kei(r, lv.terrein)
        yield from opstap(l, rr, top, 'kei op %s' % n0(r['x']), r['x'])
    for t in lv.terraces:
        vloer = lv.terrein(t['r'] + 1, zonder=t)
        if t['h'] > vloer:
            yield from opstap(t['r'] - 150, t['r'], t['h'], 'terras %s tot %s' % (n0(t['r']), n0(t['l'])), t['r'])
    # onder een laag plafond kun je een doornbos niet overslaan, maar dat kan toch nooit;
    # een vijand in een krappe gang is wel het melden waard als hij hoger is dan de ruimte
    for s in lv.d.get('spawns') or []:
        if s.get('k') in ('panter', 'hyenas') and isinstance(s.get('x'), (int, float)):
            ruimte = lv.plafond(s['x']) - lv.terrein(s['x'])
            if ruimte < sp.CHAR_H + sp.SPRONG_H:
                yield info(s['x'], '%s start in een gang van %s hoog: Amir kan er niet overheen springen'
                           % (s['k'], n0(ruimte)))


# savannelevels van voor 31-12-2026 zonder plantVoet: die meldt het script alleen met -v. Een nieuw level hoort het te hebben.
def _plantvoet_oud():
    pad = os.path.join(HIER, 'plantvoet_oud.json')
    with open(pad, encoding='utf-8') as f:
        return set(json.load(f))


# van waar tot waar de stam (of de grasstrook) in zijn plaat de grond raakt, als deel van de breedte, met breedte / hoogte van
# de plaat ervoor; gemeten op de plaat zelf. Een nieuwe boom hoort hier ook in.
VOET_IN_PLAAT = {
    'acacia': (2.564, 0.481, 0.520), 'acacia_hoog': (1.170, 0.459, 0.539), 'acacia_scheef': (1.314, 0.116, 0.226),
    'acacia_jong': (1.325, 0.480, 0.561), 'baobab_groot': (0.981, 0.336, 0.701), 'baobab_kaal': (0.848, 0.311, 0.696),
    'dood_hoog': (1.011, 0.324, 0.562), 'dood_stomp': (0.598, 0.250, 0.843), 'dood_breed': (1.198, 0.385, 0.663),
    'gras_c': (1.611, 0.202, 0.794),
}


def _voet_van(o, spel):
    r, a, b = VOET_IN_PLAAT[o['k']]
    w = spel.PROPS[o['k']]['h'] * (o.get('s') or 1) * spel.CHAR_H * spel.scale * r
    if o.get('f'):
        a, b = 1 - b, 1 - a
    return o['x'] + (a - 0.5) * w, o['x'] + (b - 0.5) * w


@regel('op de grond')
def op_de_grond(lv, sp):
    """Een plant groeit uit de grond (Tom, 31-12-2026: een boomvoet die onder het gras uitkwam). Vier dingen: het level
    heeft plantVoet (PLANTVOET), een plant staat met zijn voet niet half over de rand van een terras, en een lagere laag
    houdt onder de hogere op (eindigen ze samen, dan steekt zijn kant er als een blok onderuit), en
    de lage grasstrook gras_c ligt niet voor een stam: dan lijkt de boom onder het gras vandaan te komen."""
    d = lv.d
    if not d.get('savGrond') or d.get('stad'):
        return
    planten = [o for o in d.get('props') or [] if (sp.PROPS.get(o.get('k')) or {}).get('veg') and not o.get('v')]
    if planten and not d.get('plantVoet'):
        zeg = info if d.get('name') in _plantvoet_oud() else letop
        yield zeg(planten[0]['x'], 'savannelevel met planten zonder plantVoet: true: de voeten staan op de grond geplakt')
    for o in planten:
        voet = sp.prop_halfw(o) * 0.3                   # de stam of het hart van de pol, niet de kruin
        for t in lv.terraces:
            for rand in (t['l'], t['r']):
                if t.get('grond') and not t.get('opstap') and abs(o['x'] - rand) < voet and lv.terrein(rand - 3) != lv.terrein(rand + 3):
                    yield letop(o['x'], "'%s' staat met zijn voet over de rand van een terras op %s" % (o['k'], n0(rand)))
    if not d.get('plantVoet'):
        return                                          # de oude levels: hun terrassen staan vast
    voeten = [(o, _voet_van(o, sp)) for o in planten if o['k'] in VOET_IN_PLAAT]
    for g, (gl, gr) in voeten:
        for o, (l, r) in voeten:
            if g['k'] == 'gras_c' and o['k'] != 'gras_c' and gl < r and gr > l:
                yield letop(g['x'], "de grasstrook 'gras_c' ligt voor de stam van '%s' op %s: neem daar gras_a of gras_b, of schuif hem weg"
                            % (o['k'], n0(o['x'])))
    for t in lv.terraces:
        for h in lv.terraces:
            if h is t or not (t.get('grond') and h.get('grond')) or t.get('opstap') or h['h'] <= t['h'] or t['h'] <= 0:
                continue
            for kant in ('l', 'r'):
                if abs(t[kant] - h[kant]) < 60:
                    yield letop(t[kant], 'de laag van %s hoog eindigt samen met die van %s: laat de lage eerder ophouden, onder de hoge'
                                % (n0(t['h']), n0(h['h'])))


@regel('terrassen')
def terrassen(lv, sp):
    """Elke trede omhoog moet met een sprong te halen zijn (SPRONG_H: 200 op 60 beelden per
    seconde), of er moet een richel of kei staan om op te stappen. In een gang kapt het dak de
    sprong af: daar mogen zijn voeten niet hoger dan -HOLTE_DAK - CHAR_H komen."""
    KRAP_T = 0.15          # zo lang (seconden) zijn zijn voeten boven de trede: korter is precisiewerk
    eind = lv.einde()
    for t in lv.terraces:
        if t['l'] >= t['r']:
            yield fout(t['r'], 'terras met l (%s) rechts van r (%s): l is de linkerrand, dus negatiever'
                       % (n0(t['l']), n0(t['r'])))
            continue
        vloer = lv.terrein(t['r'] + 1, zonder=t)
        if t['h'] <= vloer:
            continue
        if eind is not None and t['r'] < eind - sp.EIND_BEREIK:
            yield info(t['r'], 'terras van %s hoog staat achter het einde: een eindmuur, beklimmen hoeft niet' % n0(t['h']))
            continue
        # met rand ligt de rechtergrens RAND.ruimte (320, of het getal zelf) achter de start: een wand die daar voorbij ligt
        # haalt Amir nooit (Stad 17: de terrassen van de Waterhof lopen door tot voorbij de grens)
        rd = lv.d.get('rand')
        if rd and t['r'] > (lv.d.get('start') or 0) + (rd if isinstance(rd, (int, float)) and rd is not True else 320):
            yield info(t['r'], 'terras van %s hoog: zijn rechterwand ligt voorbij de grens van rand, beklimmen hoeft niet' % n0(t['h']))
            continue
        # het kelderluik staat tegen deze muur: de straat loopt hier dood en de kelder is het einde
        kel = lv.d.get('kelder')
        if kel and abs(t['r'] - kel.get('x', 1e9)) < 1:
            yield info(t['r'], 'terras van %s hoog achter het kelderluik: een eindmuur, beklimmen hoeft niet' % n0(t['h']))
            continue
        # een stadje van straten: een muur tegen het uiteinde van een straat maakt hem doodlopend (Sandville)
        st = lv.d.get('straten') or {}
        if any(isinstance(q.get('r'), (int, float)) and (abs(t['r'] - q['r']) < 1 or abs(t['l'] - q['l']) < 1)
               for q in st.get('lijst') or []):
            yield info(t['r'], 'terras van %s hoog aan het uiteinde van een straat: doodlopend, beklimmen hoeft niet' % n0(t['h']))
            continue
        # opstappen die er staan: richels aan deze wand en keien ervoor
        treden = []
        for o in lv.ledges:
            if abs(o['x'] - t['r']) < 60:
                treden.append(o['h'])
        for r in lv.rocks:
            l, rr, top = sp.kei(r, lv.terrein)
            if t['r'] - 20 < rr and l < t['r'] + 400:
                treden.append(top)
        # de richels van rotsen met richels (KOPJE) vlak voor de wand: elke richel is een loopvlak
        for kp in lv.d.get('kopjes') or []:
            if not isinstance(kp.get('x'), (int, float)):
                continue
            for ri in kp.get('richels') or []:
                rx = kp['x'] + (ri.get('dx') or 0) * (kp.get('s') or 1)
                if isinstance(ri.get('h'), (int, float)) and t['r'] - 60 < rx + (ri.get('breed') or 0) / 2 and rx < t['r'] + 500:
                    treden.append(ri['h'])
        # een hangende stam (HSTAM) vlak voor de wand: sla een liaan door en hij wordt een helling, van een laag eind
        # op de grond (de dikte van de stam, zo'n 90) tot de hoogte waar hij hing (h); daar spring je vanaf
        for hs in lv.d.get('hangstammen') or []:
            if isinstance(hs.get('x'), (int, float)) and t['r'] - 50 < hs['x'] + 700 and hs['x'] < t['r'] + 900:
                treden += [90, hs.get('h', 190)]

        def kop(van):
            k = lv.plafond_min(t['r'] - 150, t['r'] + sp.halfW) - sp.CHAR_H
            return min(k, lv.dak_kop(t['r'] + sp.halfW))   # hij zet af tegen de wand, misschien onder het dak

        def apex(van):
            return min(sp.SPRONG_H, kop(van) - van)
        bereikt, rij = {vloer}, [vloer]
        while rij:
            a = rij.pop()
            for b in treden + [t['h']]:
                if b not in bereikt and b > a and b - a < apex(a):
                    bereikt.add(b)
                    rij.append(b)
        # rijzende grond die tegen deze wand omhoog komt, tot vlak onder of op de hoogte van het terras:
        # een lift. Wie erop staat (of erop springt terwijl hij langskomt) gaat mee naar boven.
        lift = [b for b in lv.d.get('rijzers') or [] if isinstance(b.get('l'), (int, float)) and isinstance(b.get('r'), (int, float))
                and b['l'] - 60 <= t['r'] <= b['r'] + 60
                and (b.get('tot') if isinstance(b.get('tot'), (int, float)) else -1) + sp.SPRONG_H - 10 > t['h']]
        if t['h'] not in bereikt and lift:
            yield info(t['r'], 'terras van %s hoog op %s: te halen met de rijzende grond %s (tot %s)'
                       % (n0(t['h']), n0(t['r']), lift[0].get('id'), n0(lift[0].get('tot', -1))))
            continue
        # een buurterras aan de overkant van een dodelijk gat: je springt van dat plateau hierheen
        # (mis is dan vallen in het gat). Reikbaar als het hoogteverschil binnen de sprong valt en het
        # gat met sprint te halen is.
        brug = None
        for t2 in lv.terraces:
            if t2 is t or t2['h'] <= 0:
                continue
            for g in lv.gaps:
                gl, gr = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2
                tussen = (abs(t['r'] - gl) < 40 and abs(t2['l'] - gr) < 40) or (abs(t2['r'] - gl) < 40 and abs(t['l'] - gr) < 40)
                if not tussen:
                    continue
                kop2 = lambda x: math.inf
                schoon_r, red_r = sp.sprong(sp.LOOP * sp.SPRINT, kop2, 0)
                if abs(t['h'] - t2['h']) <= sp.SPRONG_H - 10 and g['w'] <= red_r:
                    brug = (t2, g)
        if t['h'] not in bereikt and brug:
            yield info(t['r'], 'terras van %s hoog op %s: te bereiken met een sprong van het terras op %s over het gat van %s'
                       % (n0(t['h']), n0(t['r']), n0(brug[0]['r']), n0(brug[1]['w'])))
            continue
        # een zwevende savannelaag vlak naast dit terras op ongeveer dezelfde hoogte: je stapt er vanaf
        # op het terras (de lus in Test 24 eindigt zo op een massief blok)
        zwever_op = None
        for z in lv.d.get('zwevers') or []:
            if not all(isinstance(z.get(k), (int, float)) for k in ('l', 'r', 'h')):
                continue
            naast = abs(z['r'] - t['l']) < 340 or abs(t['r'] - z['l']) < 340
            if naast and abs(z['h'] - t['h']) <= sp.SPRONG_H - 10:
                zwever_op = z
        if t['h'] not in bereikt and zwever_op:
            yield info(t['r'], 'terras van %s hoog op %s: te bereiken vanaf de zwevende laag ernaast' % (n0(t['h']), n0(t['r'])))
            continue
        if t['h'] not in bereikt:
            waarom = 'Amir springt %s' % n0(sp.SPRONG_H)
            if kop(vloer) - vloer < sp.SPRONG_H:
                waarom = 'het dak van de gang laat zijn voeten niet hoger komen dan %s' % n0(kop(vloer))
            yield fout(t['r'], 'terras van %s hoog op %s: vanaf %s is dat %s omhoog, %s en er staat '
                       'geen richel of kei om op te stappen' % (n0(t['h']), n0(t['r']), n0(vloer),
                                                              n0(t['h'] - vloer), waarom))
        else:
            stap = t['h'] - max(b for b in bereikt if b < t['h'])
            if sp.boven_tijd(stap) < KRAP_T:
                yield letop(t['r'], 'de laatste stap op het terras op %s is %s: bijna de hele sprong van %s '
                            '(op een traag toestel springt hij %s)' % (n0(t['r']), n0(stap), n0(sp.SPRONG_H),
                                                                       n0(sp.SPRONG_TRAAG)))
    for o in lv.ledges:
        if not any(abs(o['x'] - t['r']) < 60 and t['h'] > o['h'] for t in lv.terraces):
            yield letop(o['x'], 'richel op %s hangt niet aan een terraswand' % n0(o['x']))


@regel('zwevende lagen')
def zwevende_lagen(lv, sp):
    """Een zwevende savannelaag (Test 24): je landt erbovenop en loopt er onderdoor. De sprongen
    tussen de blokken moeten met een sprint te halen zijn, en onder een blok waar je doorloopt hoort
    een hele Amir ruimte te zitten (anders is zijn zijkant gewoon een wand)."""
    zs = [z for z in lv.d.get('zwevers') or [] if all(isinstance(z.get(k), (int, float)) for k in ('l', 'r', 'h', 'onder'))]
    if not zs:
        return
    _, red = sp.sprong(sp.LOOP * sp.SPRINT, lambda x: math.inf, 0)   # hoe breed een gat je met een sprint haalt
    def vloer(z):                                     # de hoogste grond (savanne of terras) onder het blok
        return max([0] + [t['h'] for t in lv.terraces if t['h'] > 0 and t['l'] <= z['r'] and t['r'] >= z['l']])
    def van_onder(z):                                 # vanaf de grond eronder spring je er zelf op
        return z['h'] - vloer(z) <= sp.SPRONG_H - 10
    # een kruipdak: laag boven de grond (je kruipt eronder door) en bovenop niet te halen. Daar spring je niet
    # tussen, dus het telt niet mee in de sprongen tussen de blokken (Test 89)
    zs = [z for z in zs if not (z['onder'] - vloer(z) < sp.CHAR_H and not van_onder(z))]
    zs = sorted(zs, key=lambda z: z['l'])
    for i in range(len(zs) - 1):
        a, b = zs[i], zs[i + 1]                       # a ligt links van b (negatiever)
        if b['l'] <= a['r']:
            continue                                   # ze raken of overlappen: geen sprong ertussen
        if binnen_strook(lv, a['r']) is not binnen_strook(lv, b['l']):
            continue                                   # twee huizen (binnen): daar spring je niet tussen, je gaat door de deur
        if van_onder(b):
            continue                                   # b haal je ook vanaf de grond: de sprong vanaf a hoeft niet
        gat, dh = b['l'] - a['r'], abs(b['h'] - a['h'])
        if dh > sp.SPRONG_H - 10:
            yield letop(a['r'], 'de stap tussen de zwevende lagen op %s en %s is %s hoog: bijna de hele sprong van %s'
                        % (n0(a['r']), n0(b['l']), n0(dh), n0(sp.SPRONG_H)))
        if gat > red:
            yield fout(a['r'], 'het gat tussen de zwevende lagen op %s en %s is %s breed: met een sprint haal je maar %s'
                       % (n0(a['r']), n0(b['l']), n0(gat), n0(red)))
    for z in zs:
        if z['onder'] < sp.CHAR_H:
            yield letop(z['l'], 'onder de zwevende laag op %s is maar %s ruimte (Amir is %s hoog): daar loop je niet '
                        'onderdoor, zijn zijkant is dan een wand' % (n0(z['l']), n0(z['onder']), n0(sp.CHAR_H)))


@regel('onder de grond')
def onder_de_grond(lv, sp):
    """Een gang onder de grond (holtes) en de weg eruit. Een trede onder de grondlijn is een
    terras met een negatieve h: hij hoort in een gang te staan, en waar Amir erop met zijn kruin
    boven het dak uit zou komen, moet er een gat boven zitten. Ligt het einde voorbij de gang, dan
    moet er een trap naar buiten zijn: een gat in het dak met treden erin, en de bovenste binnen
    een sprong van de savanne."""
    dak = -sp.HOLTE_DAK - sp.CHAR_H                 # zo hoog mogen zijn voeten onder het dak
    for o in lv.holtes:
        if o['l'] >= o['r']:
            yield fout(o['r'], 'gang met l (%s) rechts van r (%s): l is de linkerrand, dus negatiever'
                       % (n0(o['l']), n0(o['r'])))
    for t in lv.terraces:
        if t['h'] >= 0:
            continue
        waar = 'trede op %s (%s tot %s)' % (n0(t['h']), n0(t['r']), n0(t['l']))
        o = lv.holte(t['r'])
        if not o or not lv.holte(t['l']) or lv.holte(t['l']) is not o:
            yield fout(t['r'], '%s staat onder de grondlijn maar niet helemaal in een gang: dat is massieve grond' % waar)
            continue
        if t['h'] <= -o['diep']:
            yield letop(t['r'], '%s ligt niet boven de bodem van de gang (%s): die doet niets' % (waar, n0(-o['diep'])))
        if t['h'] > dak:
            # hier steekt hij met zijn kruin boven het dak uit: dat mag alleen onder een gat
            x = t['r']
            while x > t['l']:
                if not lv.in_gat(x - 1, x - 1):
                    yield fout(x, '%s: op %s staat Amir erop met zijn hoofd in het dak (voeten hoger dan %s '
                               'kan alleen onder een gat)' % (waar, n0(x), n0(dak)))
                    break
                x -= 10
            g = lv.in_gat(t['r'], t['r'])
            if g and t['r'] + sp.halfW > g['x'] + g['w'] / 2:
                yield fout(t['r'], '%s: wie ertegenaan staat, staat nog onder het dak en springt er niet op. '
                           'Zet de rechterrand minstens %s binnen het gat' % (waar, n0(sp.halfW)))
    # de weg naar boven
    eind = lv.einde()
    for o in lv.holtes:
        if eind is None or eind >= o['l'] or lv.holte(eind):
            continue                                      # het einde ligt in de gang, of ervoor
        ingang = [g for g in lv.gaps if o['l'] <= g['x'] - g['w'] / 2 and g['x'] + g['w'] / 2 <= o['r']]
        if not ingang:
            continue                                      # er komt niemand in
        uit = False
        for g in ingang:
            gl = g['x'] - g['w'] / 2
            for t in lv.terraces:
                if t['h'] < 0 and t['l'] <= gl + sp.halfW and t['r'] > gl and -t['h'] < sp.SPRONG_H:
                    uit = True
            # of een lift: rijzende grond in het gat die van de bodem (binnen een sprong) tot de grondlijn komt
            for b in rijs_in(lv, g):
                van, tot = b.get('van', -900), b.get('tot', -1)
                if not b.get('zak') and van <= -o['diep'] + sp.SPRONG_H and tot > -sp.SPRONG_H:
                    uit = True
            # of een takel-lift uit de Maker: een platform in het gat dat van de bodem (binnen een sprong) tot bij
            # de grondlijn reist (de Maker maakt het gat in het dak boven zo'n platform zelf, zie mkNaarLevel)
            for t in liften_in(lv, g):
                if t['laag'] <= -o['diep'] + sp.SPRONG_H and t['hoog'] > -sp.SPRONG_H:
                    uit = True
        if not uit:
            yield fout(o['l'], 'het einde (%s) ligt voorbij de gang van %s tot %s, maar er is geen weg naar boven: '
                       'een gat in het dak met treden erin, de bovenste tegen de linkerrand van het gat en '
                       'minder dan %s onder de grondlijn, of een lift in het gat (rijzende grond of een '
                       'takel-platform) van de bodem tot de grondlijn' % (n0(eind), n0(o['r']), n0(o['l']), n0(sp.SPRONG_H)))


@regel('onder de grond')
def gangen(lv, sp):
    """Wat er mis kan gaan met de gang zelf en wat erboven of erin staat. Elk hiervan is met de
    speelrobot in een proefgang nagelopen (zie CLAUDE.md, "een gang onder de grond")."""
    dak = -sp.HOLTE_DAK - sp.CHAR_H                 # zo hoog mogen zijn voeten onder het dak
    ruw = [o for o in (lv.d.get('holtes') or []) if isinstance(o, dict)]
    for o in ruw:
        if (o.get('diep') or 600) < sp.HOLTE_DAK + sp.CHAR_H:
            yield letop(o.get('r'), 'gang van %s tot %s is %s diep: readLevel maakt daar %s van (het dak op %s plus Amir), '
                        'en daar rekent dit script ook mee' % (n0(o['r']), n0(o['l']), n0(o.get('diep') or 0),
                                                               n0(sp.HOLTE_DAK + sp.CHAR_H), n0(sp.HOLTE_DAK)))
    # Twee gangen tegen elkaar: holteBlok houdt hem in allebei tegelijk vast, dus op de naad
    # staat hij klem en komt hij niet verder, ook niet als de ene gang dieper is dan de andere.
    marge = 2 * (sp.halfW + 60)
    hs = sorted(lv.holtes, key=lambda o: -o['r'])
    for a, b in zip(hs, hs[1:]):
        if b['r'] > a['l'] - marge:
            yield fout(a['l'], 'de gangen van %s tot %s en van %s tot %s liggen tegen elkaar: op de naad houdt de wand '
                       'van de ene hem vast en die van de andere ook, en daar staat hij klem. Maak er een gang van '
                       '(de diepste diep) en leg de hogere stukken als treden: terrassen met een negatieve h'
                       % (n0(a['r']), n0(a['l']), n0(b['r']), n0(b['l'])))
    for g in lv.gaps:
        gr, gl = g['x'] + g['w'] / 2, g['x'] - g['w'] / 2
        for o in lv.holtes:
            if gl < o['r'] and gr > o['l'] and not (o['l'] <= gl and gr <= o['r']):
                yield fout(g['x'], 'het gat van %s tot %s ligt maar voor een deel boven de gang (%s tot %s): wie aan '
                           'de kant zonder gang erin valt, valt recht naar beneden en is dood. Leg het gat helemaal '
                           'boven de gang, of de gang verder door' % (n0(gr), n0(gl), n0(o['r']), n0(o['l'])))
    if not lv.holtes:
        return
    # een terras op de savanne boven een gang: drawClimb tekent zijn wand tot onder in beeld, en
    # blockByPlatforms houdt Amir er beneden tegen, dus het staat als een pilaar door de gang
    for t in lv.terraces:
        if t['h'] < 0:
            continue
        for o in lv.holtes:
            if t['l'] < o['r'] and t['r'] > o['l']:
                yield fout(t['r'], 'terras van %s tot %s (h %s) staat boven de gang van %s tot %s: zijn wand loopt '
                           'door tot in de gang en staat daar als een pilaar, waar Amir beneden niet langs komt'
                           % (n0(t['r']), n0(t['l']), n0(t['h']), n0(o['r']), n0(o['l'])))
    # keien: in een gang staat een kei op de bodem, en daar kapt het dak zijn sprong af
    for r in lv.rocks:
        if not lv.holte(r['x']) or lv.in_gat(r['x'] - 150, r['x'] + 150):
            continue
        l, rr, top = sp.kei(r, lv.terrein)
        if top > dak:
            yield fout(r['x'], 'kei op %s staat in de gang en is %s hoog: bovenop zou Amir met zijn hoofd in het dak zitten '
                       '(voeten hoger dan %s), dus hij komt er niet overheen en er ook niet langs'
                       % (n0(r['x']), n0(top), n0(dak)))
        elif top > dak - 60:
            yield letop(r['x'], 'kei op %s staat in de gang en is %s hoog: het dak kapt de sprong erop af op %s, '
                        'erop komen is precisiewerk' % (n0(r['x']), n0(top), n0(dak)))
    # decor in de gang staat op de bodem; wat hoger is dan de gang steekt door het dak
    def door_dak(x, hoog):
        return lv.holte(x) and not lv.in_gat(x - 60, x + 60) and lv.terrein(x) + hoog > -sp.HOLTE_DAK
    for o in lv.d.get('props') or []:
        d = sp.PROPS.get(o.get('k'))
        if not d or o.get('v') or d.get('hang'):
            continue                                    # ver decor blijft boven op de savanne; een hangrots hangt aan het dak
        hoog = sp.CHAR_H * d['h'] * (o.get('s') or 1) * (1 - (d.get('sink') or 0.02))
        if door_dak(o['x'], hoog):
            yield fout(o['x'], "prop '%s' staat in de gang, op de bodem (%s), en is %s hoog: hij steekt door het dak "
                       '(op %s)' % (o['k'], n0(lv.terrein(o['x'])), n0(hoog), n0(-sp.HOLTE_DAK)))
    for o in lv.d.get('village') or []:
        d = sp.VILLAGE.get(o.get('id'))
        if d and lv.holte(o['x']):
            depth = max(0, min(1, o.get('depth') or 0))
            hoog = sp.CHAR_H * d['h'] * (1 - sp.VILLAGE_FAR * depth)
            if door_dak(o['x'], hoog):
                yield fout(o['x'], "dorpsplaat '%s' staat in de gang en steekt door het dak" % o['id'])
    for o in lv.d.get('npcs') or []:
        d = sp.NPCS.get(o.get('k'))
        if d and door_dak(o['x'], sp.CHAR_H * d['tall'] * (o.get('s') or 1) + (o.get('y') or 0)):
            yield fout(o['x'], "npc '%s' staat in de gang en steekt door het dak" % o['k'])
    for o in lv.d.get('skeletten') or []:
        if isinstance(o.get('x'), (int, float)) and door_dak(o['x'], sp.skelet_hoog()):
            yield fout(o['x'], 'skelet op %s staat in de gang en is %s hoog: het steekt door het dak'
                       % (n0(o['x']), n0(sp.skelet_hoog())))
    for o in lv.d.get('tekens') or []:
        if isinstance(o.get('x'), (int, float)) and door_dak(o['x'], sp.teken_hoog(o)):
            yield fout(o['x'], "speerteken '%s' op %s staat in de gang en is %s hoog: de speer steekt door het dak"
                       % (o.get('v') or 'teken', n0(o['x']), n0(sp.teken_hoog(o))))
    for o in lv.d.get('poorten') or []:
        if isinstance(o.get('x'), (int, float)) and o.get('y') is None and door_dak(o['x'], sp.poort_hoog(o)):
            yield fout(o['x'], "poort '%s' op %s staat in de gang en is %s hoog: hij steekt door het dak"
                       % (o.get('id') or o.get('k'), n0(o['x']), n0(sp.poort_hoog(o))))
    for t in lv.d.get('thickets') or []:
        if isinstance(t.get('x'), (int, float)) and door_dak(t['x'], sp.doornbos_hoog(t)):
            yield fout(t['x'], 'doornbos op %s staat in de gang en is %s hoog: hij steekt door het dak'
                       % (n0(t['x']), n0(sp.doornbos_hoog(t))))
    # de speer: aan het begin staat hij op SPEAR_AHEAD in de grond, en in een gang staat hij beneden.
    # Met geenSpeer staat er geen startspeer (je haalt er een uit een skelet), en met speerInHand (de Level
    # Maker) begint Amir met de speer in de hand: in beide gevallen staat er niets in de grond, dus geldt dit niet.
    if not lv.muur and not lv.d.get('geenSpeer') and not lv.d.get('speerInHand') and lv.holte(sp.SPEAR_AHEAD) and not lv.in_gat(sp.SPEAR_AHEAD - 30, sp.SPEAR_AHEAD + 30):
        yield fout(sp.SPEAR_AHEAD, 'je speer staat aan het begin op %s, en daar ligt een gang: hij staat beneden op de '
                   'bodem, onder de savanne waar Amir begint. Laat de gang verderop beginnen' % n0(sp.SPEAR_AHEAD))


@regel('vallen')
def vallen(lv, sp):
    """Met valschade: de weg die Amir aflegt als hij gewoon naar links loopt, met elke val die
    onderweg niet te vermijden is. Een val loopt hij op looptempo in: wie rent, komt verder en
    soms lager of hoger uit. De kalebassen in het level drinkt hij zodra hij er een heeft en niet
    vol zit; de losse kalebassen die af en toe verschijnen tellen niet mee."""
    if not lv.d.get('valschade'):
        return
    kalebassen = sorted((p['x'] for p in lv.d.get('hppotions') or [] if isinstance(p.get('x'), (int, float))),
                        reverse=True)
    levens, zak, k = sp.LEVENS, 0, 0
    for x, van, naar in lv.route():
        while k < len(kalebassen) and kalebassen[k] >= x:
            zak += 1; k += 1
        while zak and levens < sp.LEVENS:
            zak -= 1; levens = min(sp.LEVENS, levens + sp.HPPOTION_HEAL)
        if naar is None:
            continue                                    # een ravijn: dat is voor de regel ravijnen
        diep = van - naar
        waar = 'de ingang van de gang' if lv.in_gat(x, x) and lv.holte(x) else 'de rand op %s' % n0(x)
        if diep >= sp.VAL_DOOD:                         # zes Amir of dieper: dodelijk, ongeacht de levens
            yield fout(x, 'val van %s naar %s bij %s is %s Amir diep: dat is dodelijk (vanaf %s Amir), ook met alle levens en kalebassen'
                       % (n0(van), n0(naar), waar, round(diep / sp.CHAR_H, 1), round(sp.VAL_DOOD / sp.CHAR_H)))
            return
        kost = 0 if diep < sp.VAL_VRIJ else (1 if diep < sp.VAL_ZWAAR else sp.VAL_MAX)
        if not kost:
            continue
        levens -= kost
        if levens <= 0:
            yield fout(x, 'val van %s naar %s bij %s kost %s: dan is hij dood, ook met de kalebassen die hij tot hier '
                       'heeft gevonden. Onderweg kost vallen alleen al meer dan de %s levens die hij heeft'
                       % (n0(van), n0(naar), waar, '2 levens' if kost == 2 else '1 leven', sp.LEVENS))
            return
        yield letop(x, 'val van %s naar %s bij %s kost %s (daarna nog %s)' % (
            n0(van), n0(naar), waar, '2 levens' if kost == 2 else '1 leven', levens))


@regel('water')
def water(lv, sp):
    for p in lv.d.get('water') or []:
        nl, nr = sp.poel_nat(p)
        for t in lv.terraces:
            if t['l'] < nr and t['r'] > nl:
                yield letop(p['x'], 'poel op %s ligt onder een terras' % n0(p['x']))


# ---- uitvoeren --------------------------------------------------------------

def lees_levels(bron):
    reeksen = re.findall(r'const (\w+_LEVELS) = \[([^\]]*)\]', bron.src)
    if not reeksen:
        stop('geen *_LEVELS-reeksen gevonden')
    uit = []
    for reeks, namen in reeksen:
        if '(' in namen: continue                          # OEF_LEVELS: gemaakt door een functie (oefLevel), geen losse level-objecten
        for naam in re.findall(r'\w+', namen):
            try:
                d = bron.const(naam)
            except ValueError as e:
                stop('%s is niet te lezen: %s' % (naam, e))
            uit.append((reeks, naam, d))
    return uit


def heist_trekkers(bron):
    """The Heist en de karavaanrondes op Ishmul: elk konvooi in HEIST.puzzels heeft minstens twee hyena's die de kar
    trekken, dat is een hyena met een plek in KV.trekZone (kvTrekt). Een hyena achter de kar trekt niet: zonder twee
    trekkers rijdt de kar zonder hyena's ervoor (op verzoek van Tom, 17-12-2026)."""
    m = re.search(r'trekZone: \[(-?[\d.]+), (-?[\d.]+)\]', bron.src)
    if not m:
        return ['  FOUT    KV.trekZone niet gevonden']
    lo, hi = float(m[1]), float(m[2])
    blok = bron.src[bron.src.find('const HEIST = {'):]
    blok = blok[blok.find('puzzels: ['):blok.find('\n  ],')]
    uit = []
    for l in blok.split('\n'):
        k = re.search(r"\{ id: '(\w+)', n: \d+, naam: '([^']*)', .*?leden: (\[.*?\]\]),", l)
        if not k:
            continue
        hy = [float(p) for s, p in re.findall(r"\['(\w+)', (-?[\d.]+)\]", k[3]) if s == 'hyena']
        trek = [p for p in hy if lo <= p <= hi]
        if len(trek) < 2:
            uit.append("  FOUT    %-4s %s: %d hyena('s) aan de dissel (plek tussen %s en %s), minstens 2 nodig; "
                       "achter de kar: %s" % (k[1], k[2], len(trek), lo, hi,
                                               ', '.join(str(p) for p in hy if p not in trek) or 'geen'))
    return uit


def main(argv):
    hoog, formaat, uitgebreid, filters, breed, bestanden = 720, 25, False, [], None, []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in ('-h', '--help'):
            print(__doc__)
            return 0
        if a == '-v':
            uitgebreid = True
        elif a == '--hoog':
            i += 1; hoog = float(argv[i])
        elif a == '--breed':
            i += 1; breed = float(argv[i])
        elif a == '--formaat':
            i += 1; formaat = float(argv[i])
        elif a.endswith('.json'):
            bestanden.append(a)
        else:
            filters.append(a.lower())
        i += 1
    bron = Bron(HTML)
    sp = Spel(bron, hoog, formaat, breed)
    levels = lees_levels(bron)
    if bestanden:                                   # een level uit de Maker (Spel-JSON), of met de hand
        levels = []
        for pad in bestanden:
            with open(pad, encoding='utf-8') as f:
                levels.append(('json', os.path.basename(pad), json.load(f)))
    print('scherm %d hoog, Formaat %d: Amir %.0f px breed, sprong %.0f hoog, lopend %d px/s, sprint %d px/s'
          % (hoog, formaat, 2 * sp.halfW, sp.SPRONG_H, sp.LOOP, sp.LOOP * sp.SPRINT))
    fouten = letops = 0
    for reeks, naam, d in levels:
        titel = d.get('name') or naam
        if filters and not any(f in titel.lower() or f in naam.lower() for f in filters):
            continue
        lv = Level(naam, d, sp)
        meldingen = []
        for rnaam, f in REGELS:
            for m in f(lv, sp):
                if m.ernst == 'info' and not uitgebreid:
                    continue
                meldingen.append((rnaam, m))
        fouten += sum(m.ernst == 'FOUT' for _, m in meldingen)
        letops += sum(m.ernst == 'LET OP' for _, m in meldingen)
        kop = '%s (%s)' % (titel, naam)
        if not meldingen:
            print('\n' + kop + ': in orde')
            continue
        print('\n' + kop)
        volg = {'FOUT': 0, 'LET OP': 1, 'info': 2}
        meldingen.sort(key=lambda rm: (volg[rm[1].ernst], -(rm[1].x if isinstance(rm[1].x, (int, float)) else 1)))
        for rnaam, m in meldingen:
            waar = ('x=%s' % n0(m.x)) if isinstance(m.x, (int, float)) else ''
            print('  %-6s  %-8s  %-18s %s' % (m.ernst, waar, rnaam, m.tekst))
    if not bestanden and (not filters or any(f in 'the heist karavaan caravan' for f in filters)):
        uit = heist_trekkers(bron)
        print('\nThe Heist: de trekkers van de konvooien' + ('' if uit else ': in orde'))
        for r in uit:
            print(r)
        fouten += len(uit)
        import heist_vier                          # de set voor vier spelers (HEIST.vier): plaatsing, trekkers, aantallen
        vier = heist_vier.nakijk()[0]
        print('The Heist, vier spelers (HEIST.vier)' + ('' if vier else ': in orde'))
        for r in vier:
            print('  FOUT    ' + r)
        fouten += len(vier)
    print('\n%d fout%s, %d keer let op' % (fouten, '' if fouten == 1 else 'en', letops))
    return 1 if fouten else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
