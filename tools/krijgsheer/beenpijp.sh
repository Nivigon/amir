#!/bin/sh
# Stapslag (en later andere sets) met de benen van het origineel, scherp nagetekend door Grok, en een schort die meebeweegt.
# Per frame NN (set S, standaard stapslag), werkmap /home/claude/kh/w:
#   sh beenpijp.sh prep NN           -> W/legNN_in.png (benen alleen, voor Grok met kh_benen)
#   sh beenpijp.sh benen NN tegel    -> W/nNN.png (scherpe benen + Krijgsheer boven de riem) en W/schNN.png (voor Grok met kh_schort2)
#   sh beenpijp.sh klaar NN tegel    -> schort erop, naar hulp/kleur/zones van de set
# tegel: een stuk van de bestandsnaam van de opgeslagen zoom (het volle Grok-beeld).
set -e
S=${S:-stapslag}; W=/home/claude/kh/w; K=/home/claude/amir/karakters/amir/krijgsheer; T=/home/claude/amir/tools/krijgsheer
O=/home/claude/amir/karakters/amir/stokken/bron/lijf/${S}_$2.png; H=$K/hulp/$S/${S}_$2.png
cd $T
tegel() { ls -t /tmp/claude-tool-results/*/*$1* | head -1; }
case $1 in
prep)
  [ -f $K/bron/voor_benen/${S}_$2.png ] || cp $H $K/bron/voor_benen/${S}_$2.png      # de Grok-Krijgsheer van voor de benen, bewaard
  python3 benen.py $O $K/bron/voor_benen/${S}_$2.png $W/b$2z.png 0
  python3 - $W/b$2z.png $W/leg$2_in <<'PY'
import sys, json
from PIL import Image
a = Image.open(sys.argv[1]).convert('RGBA'); b = a.getbbox(); y0 = int(open('/dev/stdin').read() or 0) if False else None
import numpy as np, kleur
from scipy import ndimage as nd
z, _ = kleur.zones(np.array(a)); lab, n = nd.label(z == 3); best = None
for i in range(1, n + 1):
    yy, xx = np.nonzero(lab == i)
    if yy.mean() > .35 * a.height and (best is None or np.ptp(xx) > best[0]): best = (np.ptp(xx), i)
y0 = int(np.nonzero(lab == best[1])[0].min()) + 4
box = (max(b[0] - 10, 0), y0, min(b[2] + 10, a.width), a.height)
c = a.crop(box); s = min(1500 / c.width, 1000 / c.height)
c2 = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
C = Image.new('RGB', (1650, 1100), (255, 0, 255)); px = (1650 - c2.width) // 2; py = (1100 - c2.height) // 2
C.paste(c2, (px, py), c2); C.save(sys.argv[2] + '.png')
json.dump({'box': list(box), 's': s, 'px': px, 'py': py, 'w': c2.width, 'h': c2.height}, open(sys.argv[2] + '.json', 'w'))
PY
  echo $W/leg$2_in.png ;;
benen)
  python3 benen_terug.py $(tegel $3) $W/leg$2_in.json $W/b$2z.png $K/bron/voor_benen/${S}_$2.png - $W/n$2.png
  python3 paar.py bouw $W/sch$2 $W/n$2.png; echo $W/sch$2.png ;;
klaar)
  python3 plak.py $W/sch$2_grok.png 1728 1152 $3:576:0:1152:1152 >/dev/null
  python3 paar.py terug $W/sch$2 $W/sch$2_grok.png
  A=$(python3 -c "import schouder_check as c;print('--achter' if int("$2") in c.ACHTER.get('$S',set()) else '')" 2>/dev/null | tail -1)
  python3 schort_plak.py $W/sch$2_uit.png $W/n$2.png $W/k$2.png $A
  python3 hoorn_plak.py $W/sch$2_uit.png $W/k$2.png $W/k$2.png      # een ontbrekende tweede hoorn uit dezelfde Grok-pas
  mkdir -p $K/hulp/$S $K/kleur/$S $K/zones/$S
  cp $W/k$2.png $H; python3 kleur.py $H $K/kleur/$S/${S}_$2.png $K/zones/$S/${S}_$2.png
  python3 schouder_check.py $S | grep "${S}_$2" ;;   # schouderstuk op zijn RECHTERschouder (rug: rechts in beeld)
esac
