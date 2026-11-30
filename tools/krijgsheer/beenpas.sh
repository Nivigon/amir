#!/bin/sh
# Benen uit een Grok-beeld met een andere verhouding (16:9): eerst op de bbox van de invoer, dan zoals beenpijp.sh benen.
# sh beenpas.sh NN tegel   (S=stapslag)
S=${S:-stapslag}; W=/home/claude/kh/w; B=/home/claude/amir/karakters/amir/krijgsheer/bron/voor_benen
cd /home/claude/amir/tools/krijgsheer
python3 pas_bbox.py $(ls -t /tmp/claude-tool-results/*/*$2* | head -1) $W/leg$1_in.png $W/leg$1_pas.png >/dev/null
python3 benen_terug.py $W/leg$1_pas.png $W/leg$1_in.json $W/b$1z.png $B/${S}_$1.png - $W/n$1.png
python3 paar.py bouw $W/sch$1 $W/n$1.png; echo $W/sch$1.png
