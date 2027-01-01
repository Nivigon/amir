#!/usr/bin/env python3
"""Leest een opname van de designer (OPN) uit de tester-log.

De kolom `data` op het tabblad Opnames (of de hele cel `extra` uit de log) in een tekstbestand zetten, dan:

    python3 tools/opname_lees.py cel.txt                  alle beelden, een regel per beeld
    python3 tools/opname_lees.py cel.txt --van -1500 --tot 800     alleen rond het moment (ms, 0 is het moment)
    python3 tools/opname_lees.py cel.txt --terug          waar Amir achteruit ging: in de wereld (x) of op het scherm (sx)

x is zijn plek in de wereld, sx waar hij op het scherm staat (css-px), cam de camera, im het getekende beeld, steek en duw
welk frame er loopt, knock de terugslag, js onze rekentijd in ms, v1 en v2 de twee dichtste vijanden met hun plek.
"""
import argparse, base64, gzip, json, re


def lees(tekst):
    m = re.search(r'"data"\s*:\s*"([^"]+)"', tekst)
    pak = json.loads(gzip.decompress(base64.b64decode(m.group(1) if m else tekst.strip().strip('"'))))
    rijen = []
    for kol in pak['kol']:                     # getallen zijn het verschil met het vorige getal in die kolom
        som, uit = 0, []
        for v in kol:
            if isinstance(v, (int, float)):
                som = round(som + v, 3); v = som
            uit.append(v)
        rijen.append(uit)
    return [dict(zip(pak['velden'], r)) for r in zip(*rijen)]


def terug(B):
    """Elke stap tegen zijn kijkrichting in, zonder dat hij die kant op loopt."""
    for a, b in zip(B, B[1:]):
        if a['kijk'] != b['kijk'] or not isinstance(a['sx'], (int, float)) or not isinstance(b['sx'], (int, float)):
            continue
        weg = 'L' if b['kijk'] == 1 else 'R'
        dx, ds, dc = (b['x'] - a['x']) * b['kijk'], (b['sx'] - a['sx']) * b['kijk'], (b['cam'] - a['cam']) * b['kijk']
        if weg in str(b['toets']) or (dx > -1 and ds > -3):
            continue
        print(f"{b['t']:>7} ms  wereld {dx:7.1f}  scherm {ds:7.1f}  camera {dc:7.1f}  {b['im']:<18} steek {b['steek'] or '-':<8} duw {b['duw'] or '-':<6} "
              f"knock {b['knock']:>5} hurt {b['hurt']} levens {b['levens']} toets {b['toets'] or '-'} | {b['v1']} op {b['v1x']}")


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('bestand'); p.add_argument('--van', type=float, default=-1e9); p.add_argument('--tot', type=float, default=1e9)
    p.add_argument('--terug', action='store_true')
    a = p.parse_args()
    B = [b for b in lees(open(a.bestand, encoding='utf-8').read()) if a.van <= b['t'] <= a.tot]
    if a.terug:
        terug(B)
    else:
        for b in B:
            print(' '.join(f'{k}={v}' for k, v in b.items() if v != ''))
