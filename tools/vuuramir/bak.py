#!/usr/bin/env python3
"""Bakt de eigen beelden van de vuurspuwer (VA in de HTML): per set een vel met het lijf en de vingers, en vuur.json.

    python3 tools/vuuramir/bak.py <bronmap> [set ...]

Zonder setnamen alle sets waarvan de bron er is; met namen alleen die (de rest van vuur.json blijft staan).

De bron staat in het kader van de Animeer tool (cel 600 x 560, grondlijn 501, midden tussen de voeten 322, hoofd 81 breed):
- D.json: het blok D uit de tool (anims, init) met de vellen als <anim>.png, of
- part_<set>.json met de losse lijven in f/<id>.png, zoals uit.py ze schrijft. Zo is de sprong erin gekomen, en zo komen ren en rol erin.
De fakkel en de kalebas zitten NIET in het lijf: vuur.json zegt per beeld waar ze zitten, en het spel legt ze eroverheen
uit karakters/amir/vuur/items/. Een andere fakkel of kalebas is dus alleen een andere map met items.

RECEPT zegt per set welke beelden mee gaan (hun nummer in de bron) en wanneer ze in beeld zijn (s vanaf het begin).
Vereist: pip install opencv-python-headless numpy
"""
import json, math, os, sys
import cv2, numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UIT = os.path.join(REPO, 'karakters/amir/vuur')
CW, CH, GROND, MIDDEN = 600, 560, 501, 322       # het kader van de tool
K = 0.62                                          # toolpixel naar spelmaat: het hoofd komt op 50, net als bij de gewone Amir
W, H, ANKER, GROUND = 440, 360, 224, 350          # het doek per beeld in het spel

def gelijk(van, tot, n): return [round(van + (tot - van) * i / n, 4) for i in range(n)]

# anim: de bron; b: de beeldnummers; t: het begin van elk beeld (s); eind: als de set klaar is; schuif: x erbij in toolpixels.
# los: vanaf hier mag het spel afbreken (de weg terug naar de vechthouding)
RECEPT = {
    'vecht': dict(anim='vecht', b=list(range(2100, 2112)), t=gelijk(0, 1.5, 12), eind=1.5, lus=True),
    # laden: de fakkel gaat omhoog en hij ademt in; daarna blijven de laatste twee
    'laden': dict(anim='spuwlang', b=[2001, 2003, 2005, 2007, 2008], t=[0, .06, .12, .18, .3], eind=.42, lusvan=3),
    'spuw': dict(anim='spuwkort', b=[3010, 3014, 3042, 3044, 3068, 3070, 3072, 3074, 3080, 3088, 4044, 5028, 5030, 5032, 5034, 5036, 5136, 5282, 5182, 5082],
                 t=[0, .015, .03, .045, .06, .075, .09, .16, .2, .26, .36, .4, .44, .48, .52, .56, .6, .64, .68, .72], eind=.76, los=.52, reis=(3008, 3044, 91)),
    'spuwvol': dict(anim='spuwlang', b=[3010, 3014, 3042, 3044, 3068, 3070, 3072, 3074, 3100, 3120, 3143, 4044, 5028, 5030, 5032, 5034, 5036, 5136, 5282, 5182, 5082],
                 t=[0, .015, .03, .045, .06, .075, .09, .15, .19, .25, .31, .38, .42, .46, .5, .54, .58, .62, .66, .7, .74], eind=.78, los=.52, reis=(3008, 3044, 91)),
    'slok': dict(anim='slok', b=[6003, 6005, 6007, 6009, 6011, 6014, 6018, 6023, 6028, 6034, 6040, 6046, 6052],
                 t=[0, .03, .06, .09, .12, .15, .18, .21, .25, .37, .49, .61, .73], eind=.85, lusvan=8),
    'slokneer': dict(anim='slok', b=[6062, 6069, 6073, 6075, 6077, 6079, 6082, 6088], t=gelijk(0, .28, 8), eind=.28, los=0),
    # de terugsprong: hij hangt al in de lucht als hij begint, dus zonder de hurk en de afzet
    'lucht': dict(anim='lucht', b=[8044, 8048, 8054, 8076, 8110, 8143, 9004], t=[0, .03, .06, .1, .16, .24, .32], eind=.4, lucht=True, lusvan=5),
    'val': dict(anim='lucht', b=[9008, 9011, 9014, 9017, 9019, 9022], t=[0, .03, .06, .09, .12, .15], eind=.18, lucht=True, lusvan=5),
    'land': dict(anim='lucht', b=[9025, 9033, 9060, 9084, 9098, 9103, 9109, 9115, 9118, 9121, 9124, 9128],
                 t=[0, .05, .1, .15, .19, .23, .27, .31, .35, .39, .43, .47], eind=.51, los=0, schuif=-110, glij=(9033, 9112, 120)),
    # slag 1: raakt op 0,34; vanaf 0,68 (los) de weg terug
    'slag1': dict(anim='slag1s', b=[10016, 10024, 10028, 10032, 16050, 16068, 16080, 16085, 16092, 16098, 16104, 16110, 16124, 17018, 17021, 17025, 17029, 17033, 17037, 17042, 17052,
                                    19033, 19035, 19037, 19041, 19046, 19050, 19054, 19060, 5082],
                  t=[0, .025, .05, .075, .105, .135, .165, .195, .222, .25, .28, .31, .34, .4, .425, .45, .475, .5, .525, .555, .59] + gelijk(.68, .95, 9), eind=.98, raak=.34, los=.68),
    # slag 2, de doordraai: begint waar slag 1 ophoudt. 20028 en 20030 kijken de camera in en doen niet mee
    'slag2': dict(anim='comboA', na=27, b=[20006, 20034, 20036, 20038, 20042, 20044, 20046, 20048, 20050, 20053, 20060, 20086, 20093, 20097, 20101, 20105, 20109, 20124,
                                    22046, 22051, 22056, 22064, 22104, 5082],
                  t=[0, .024, .048, .072, .096, .12, .144, .168, .192, .216, .24, .264, .288, .305, .322, .34, .38, .46, .68, .72, .76, .8, .84, .88], eind=.92, raak=.34, los=.68),
    # de schouderstoot uit de hurk (tools/vuuramir/stoot.py): rug naar de camera op 0,46 (raak), dan landen en doorstappen. Beelden 100 tot 110 en 118 tot 126
    # van clip 1 fietsen met de benen, 37 en 41 tot 80 van clip 2 hebben vlekken of een extra zwaai
    'stoot': dict(anim='stoot', b=[1026, 1084, 1088, 1091, 1094, 1098, 1112, 1114, 1116, 1130, 1141, 2008, 2016, 2022, 2026, 2030, 2032, 2034, 2036, 2038, 2039, 2040, 2084, 2092, 2104, 2116, 2140],
                  t=[0, .1, .16, .2, .24, .28, .32, .35, .38, .42, .46, .56, .6, .64, .68, .74, .78, .82, .86, .9, .94, .98, 1.04, 1.08, 1.12, 1.16, 1.2], eind=1.24, raak=.46, los=1.0),
    # ineenkrimpen als hij geraakt wordt (tools/vuuramir/flinch.py): dezelfde beelden en hetzelfde tempo als FLINCH.ms in de HTML. Tot beeld 4 (0,335 s) krimpt hij
    'flinch': dict(anim='flinch', b=[20, 22, 24, 26, 27, 71, 74, 77, 82, 87, 92], t=[0, .045, .085, .125, .165, .335, .395, .455, .515, .585, .655], eind=.735),
    # bidden met de fakkel in twee handen (tools/vuuramir/bid.py): optillen, een adem lang stil, en vanaf `los` weer zakken. Duurt even lang als ZHR.bid in de HTML
    'bid': dict(anim='bid', b=[106, 102, 99, 96, 93, 0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 93, 96, 99, 102, 106],
                t=[0, .05, .1, .15, .2, .26, .4, .54, .68, .82, .98, 1.14, 1.3, 1.46, 1.62, 1.78, 2.08, 2.15, 2.21, 2.27, 2.33], eind=2.4, los=2.08),
    # de sprong: dezelfde zeven houdingen en dezelfde fases als de gewone Amir (J_CROUCH tot J_LAND), beeld 0 is staand
    'sprong': dict(anim='sprong', b=list(range(7)), t=gelijk(0, .7, 7), eind=.7),
    # de ren: een lus van twaalf beelden, twee passen. eind is een hele lus op sprintsnelheid; VA.ren in de HTML rekt hem bij lopen
    # (de overgetrokken ren van 23-12-2026, b=list(range(12)) uit bron/overtrek/r*, is op verzoek van Tom weer vervangen door deze)
    'ren': dict(anim='ren', b=list(range(23028, 23040)), t=gelijk(0, .5, 12), eind=.5, lus=True),
    # sluipen, omlaag en laag stilstaan: de beelden van beweging/sluipen en beweging/bukken overgetrokken
    'sluip': dict(anim='sluip', b=list(range(14)), t=gelijk(0, 14 / 12, 14), eind=round(14 / 12, 4), lus=True),
    'buk': dict(anim='buk', b=list(range(8)), t=gelijk(0, 1, 8), eind=1.),
    'laag': dict(anim='laag', b=list(range(10)), t=gelijk(0, 2, 10), eind=2., lus=True),
    'rust': dict(anim='rust', b=list(range(14)), t=gelijk(0, 2.8, 14), eind=2.8, lus=True),
    'neer': dict(anim='neer', b=list(range(33)), t=None, eind=2.26),
    # een slag tijdens het rennen, niet in gebruik (in de ren speelt het spel slag1 en slag2): raakt op 0,34 s (VS.klap.zwaar)
    'renslag': dict(anim='renslag', b=list(range(5)), t=[0, .06, .31, .46, .58], eind=.68, raak=.34),
    'fontein': dict(anim='fontein', b=[0, 1], t=[0, .05], eind=.6),
    # de rol: het spel rekt hem over de duur van de gewone rol en verplaatst hem zelf; het laatste beeld is de vechthouding
    'rol': dict(anim='rol', b=[23014, 23018, 23022, 23030, 23034, 23039, 23045, 23050, 23054, 23056, 23058, 23060, 23066, 23080, 23082, 23084, 23086, 23088, 23090, 23092, 23094, 23096, 23098,
                               23106, 23110, 23112, 23114, 23116, 5082], t=gelijk(0, .957, 29), eind=.957),
}

def bronnen(map_):
    D = I = None
    if os.path.exists(f'{map_}/D.json'):
        D = json.load(open(f'{map_}/D.json')); I = json.load(open(f'{map_}/items.json'))
    vel = {}
    def cel(src):
        s, xy = src.split('#'); s = os.path.basename(s); x, y = map(int, xy.split(','))
        if s not in vel: vel[s] = cv2.imread(f'{map_}/{s}', -1)
        assert vel[s] is not None, 'ontbreekt: ' + s
        return vel[s][y:y + CH, x:x + CW]
    def greep(L, it, g):                          # van het midden van het plaatje terug naar het greeppunt
        r = math.radians(L['rot']); dx, dy = it['w'] / 2 - g[0], it['h'] / 2 - g[1]
        return L['cx'] * CW - (math.cos(r) * dx - math.sin(r) * dy), L['cy'] * CH - (math.sin(r) * dx + math.cos(r) * dy)
    def lees(naam):
        p = f'{map_}/part_{naam}.json'
        if os.path.exists(p):
            P = json.load(open(p)); P = P.get(naam) or next(iter(P.values()))
            for f in P:
                kl = f.get('kal')
                yield dict(nr=f['orig'], t=f.get('t'), uit=f.get('uit'), mond=f.get('mond'), im=cv2.imread(f"{map_}/f/{f['id']}.png", -1), vim=f.get('vim') and cv2.imread(f"{map_}/f/{f['id']}_v.png", -1), voor=f['voor'], root=f.get('rootX', 0), lift=f.get('liftY', 0),
                           fak=[*f['fist'], 90 - f['a'], f['k'], bool(f.get('achter'))], kal=kl and [*kl['p'], kl['r'], kl['a'], bool(kl.get('achter')), *kl['g']])
            return
        i = next((i for i, a in enumerate(D['anims']) if a['id'] == naam), None) if D else None
        assert i is not None, 'geen bron voor ' + naam
        for f, r in zip(D['anims'][i]['frames'], D['init'][naam]):
            L = r['L']; F, B = L['fakkel'], L['kalebas']; it = I['fakkel_' + F['angle'][1:]]; x, y = greep(F, it, it['g'])
            b = I['kalebas_' + B['angle']]; g = [71, 70]; gs = [(g[0] - b['o'][0]) * b['s'], (g[1] - b['o'][1]) * b['s']]
            yield dict(nr=f['orig'], im=cel(f['src']), voor=r['body']['gewoon'], root=f.get('rootX', 0), lift=f.get('liftY', 0),
                       fak=[x, y, F['rot'], int(F['angle'][1:]), F['behind']], kal=[*greep(B, b, gs), B['rot'], B['angle'], B['behind'], *g] if B['on'] else None)
    return lees

def klein(im, m=None):
    """verkleind met voorvermenigvuldigde alpha; m: alleen dit masker"""
    p = im.astype(np.float32); a = p[..., 3:] / 255
    if m is not None: a = a * (m[..., None].astype(np.float32) / 255)
    p = np.dstack([p[..., :3] * a, a * 255])
    p = cv2.resize(p, (round(CW * K), round(CH * K)), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    p = p.clip(0, 255).round().astype(np.uint8); p[p[..., 3] < 3] = 0
    return p

def vak(p):
    ys, xs = np.where(p[..., 3] > 0)
    return None if not len(xs) else (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)

def bak(naam, R, lees):
    alle = [f for f in lees(R['anim'])][R.get('na', 0):]; F = []; q = 0
    for nr in R['b']:                             # het eerste beeld met dit nummer na het vorige
        q = next(i for i in range(q, len(alle)) if alle[i]['nr'] == nr); F.append(alle[q])
    stuk = []; out = []
    if R.get('lucht'):                            # in de lucht: het lijf bij de landing aansluiten, en het zwaartepunt op zijn hoogte
        land = next(f for f in alle if f['nr'] == 9025)
        zw = lambda f: np.array([v.mean() for v in np.where(f['im'][..., 3] > 120)][::-1])
        lx = zw(land)[0] - 110 + 120; vy = 293.
    for f, t in zip(F, R['t'] or [f['t'] for f in F]):
        im = f['im']; dx = R.get('schuif', 0); op = 0; root = -f['root']
        if R.get('reis'):                         # de pas zit nog in de beelden: haal hem eruit en laat het spel schuiven
            a, b, ver = R['reis']; u = 0 if f['nr'] <= a else 1 if f['nr'] >= b else (f['nr'] - a) / (b - a); u = u * u * (3 - 2 * u); root = ver * u; dx += root
        if R.get('glij'):                         # de landing: hij glijdt door zijn vaart nog een stukje naar achteren
            a, b, ver = R['glij']; u = min(1, max(0, (f['nr'] - a) / (b - a))); u = 1 - u * u * (3 - 2 * u); root = ver * u; dx += root
        if R.get('lucht'):
            z = zw(f); dx = lx - z[0]; root = 0
            op = max(0, z[1] - vy) if naam == 'lucht' else 0
        m = np.zeros((CH, CW), np.uint8)
        for s in f['voor']:
            p = [(round(q[0] * CW), round(q[1] * CH)) for q in s['p']]; cv2.line(m, p[0], p[-1], 255, max(1, round(s['s'] * CW)))
        p = klein(im); v = klein(f['vim'] if f.get('vim') is not None else im, m)
        ox, oy = ANKER - MIDDEN * K + dx * K, GROUND - GROND * K - op * K
        e = dict(t=t, r=round(root * K, 1)); 
        for sleutel, q in (('l', p), ('v', v)):
            c = vak(q)
            if c is None: continue
            stuk.append((q[c[1]:c[3], c[0]:c[2]], e, sleutel, [round(c[0] + ox, 1), round(c[1] + oy, 1)]))
        P = lambda x, y: [round(x * K + ox, 1), round(y * K + oy, 1)]
        x, y, h, k, ach = f['fak']; e['f'] = [*P(x, y), round((h + 180) % 360 - 180, 1), k, int(ach)]
        if f['kal']: x, y, h, st, ach, gx, gy = f['kal']; e['k'] = [*P(x, y), round((h + 180) % 360 - 180, 1), int(st == 'open'), int(ach), gx, gy]
        ys, xs = np.where(im[..., 3] > 120); top = ys.min(); r = np.where(im[top + 40, :, 3] > 120)[0]   # de mond: links onder in het hoofd
        g = np.split(r, np.where(np.diff(r) > 1)[0] + 1); hk = min(g, key=lambda q: abs(len(q) - 80)); e['m'] = P(hk.mean() - 36, top + 66)
        if f.get('mond'): e['m'] = P(*f['mond'])      # hoofd achterover: de mond staat in de bron
        if f.get('uit'): e['u'] = 1                   # de vlam is uit
        out.append(e)
    # inpakken op planken
    stuk.sort(key=lambda s: -s[0].shape[0]); B = 1500; x = y = rij = 0; plek = []
    for q, e, sl, p in stuk:
        h, w = q.shape[:2]
        if x + w + 1 > B: x = 0; y += rij + 1; rij = 0
        plek.append((x, y)); e[sl] = [x, y, w, h, *p]; x += w + 1; rij = max(rij, h)
    vel = np.zeros((y + rij, B, 4), np.uint8)
    for (q, *_), (x, y) in zip(stuk, plek): vel[y:y + q.shape[0], x:x + q.shape[1]] = q
    cv2.imwrite(f'{UIT}/{naam}.png', vel, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    S = dict(eind=R['eind'], w=B, b=out)
    for k in ('lus', 'lusvan', 'raak', 'los', 'fase'):
        if k in R: S[k] = R[k]
    print(naam, len(out), 'beelden', vel.shape, os.path.getsize(f'{UIT}/{naam}.png') // 1024, 'kB, reis', out[-1]['r'])
    return S

if __name__ == '__main__':
    bron = sys.argv[1]; wil = sys.argv[2:]; os.makedirs(UIT + '/items', exist_ok=True)
    pad = UIT + '/vuur.json'; J = json.load(open(pad)) if os.path.exists(pad) else {}
    J.update(W=W, H=H, ANKER=ANKER, GROUND=GROUND); J.setdefault('sets', {})
    lees = bronnen(bron)
    if os.path.exists(f'{bron}/items.json'):      # de items: greep in pixels van het plaatje, w in spelmaat
        I = json.load(open(f'{bron}/items.json')); J['items'] = {}
        for n, it in I.items():
            im = cv2.imread(f'{bron}/i/{n}.png', -1); cv2.imwrite(f'{UIT}/items/{n}.png', im); s = im.shape[1] / it['w']
            e = dict(w=round(it['w'] * K, 2), h=round(it['h'] * K, 2))
            if 'g' in it: e['g'] = [round(it['g'][0] * K, 2), round(it['g'][1] * K, 2)]
            if 'o' in it: e['o'] = it['o']; e['s'] = round(it['s'] * K, 4)
            if 'kop' in it: e['kop'] = round(it['kop'] * K, 2)
            J['items'][n] = e
    for naam, R in RECEPT.items():
        if wil and naam not in wil: continue
        J['sets'][naam] = bak(naam, R, lees)
    json.dump(J, open(pad, 'w'), separators=(',', ':')); print('vuur.json', os.path.getsize(pad) // 1024, 'kB')
