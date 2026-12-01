"""Controle: zit het schouderstuk op zijn RECHTERschouder?
Amir kijkt naar rechts. Met de borst naar de kijker is zijn rechterschouder de achterste: links in beeld.
Met de rug naar de kijker is zijn rechterschouder de voorste: rechts in beeld (de arm vooraan).
Per set staat hieronder welke frames met de rug naar de kijker staan (een keer vastgesteld uit het origineel).
De controle meet het schouderstuk (grootste ijzerstuk in de bovenste helft) tegen het midden van de riem.
python3 schouder_check.py [set]     -> per frame OK of FOUT, exit 1 bij een FOUT"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kleur
K = '/home/claude/amir/karakters/amir/krijgsheer/hulp'
RUG = {'stapslag': set(range(21, 28))}      # rug naar de kijker EN rechterschouder rechts in beeld
# rug naar de kijker maar halverwege de draai: de rechterschouder (opgeheven arm) zit nog links in beeld (Tom, 01-12)
DRAAI = {'stapslag': {19, 20}}
LOS = {'stapslag': set(range(15, 28))}   # schouderstuk als losse laag in de Animeer tool, frame is kaal
ACHTER = {s: RUG.get(s, set()) | DRAAI.get(s, set()) for s in set(RUG) | set(DRAAI)}   # schort achter het lijf


def meet(p):
    a = np.array(Image.open(p).convert('RGBA')); z, _ = kleur.zones(a); H = a.shape[0]
    lab, n = nd.label(z == 3); stukken = []
    for i in range(1, n + 1):
        yy, xx = np.nonzero(lab == i)
        if len(yy) > 60: stukken.append((len(yy), yy.mean(), xx.mean(), np.ptp(xx)))
    riem = max([s for s in stukken if s[1] > .4 * H], key=lambda s: s[3], default=None)
    sch = max([s for s in stukken if s[1] < riem[1] - 15], key=lambda s: s[0], default=None) if riem else None
    return (None if not (riem and sch) else sch[2] - riem[2])


if __name__ == '__main__':
    S = sys.argv[1] if len(sys.argv) > 1 else 'stapslag'
    fout = 0
    for f in sorted(os.listdir(f'{K}/{S}')):
        n = int(f.split('_')[-1][:2])
        if n in LOS.get(S, set()): print(f, 'los (laag in de tool)'); continue
        d = meet(f'{K}/{S}/{f}'); rug = n in RUG.get(S, set())
        if d is None: print(f, 'GEEN METING'); fout += 1; continue
        goed = (d > 0) if rug else (d < 0)
        print(f, 'rug ' if rug else 'borst', f'{d:+6.1f}', 'OK' if goed else 'FOUT: schouderstuk aan de verkeerde kant')
        fout += not goed
    sys.exit(1 if fout else 0)
