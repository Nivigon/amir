#!/bin/sh
# sh vachtpas.sh NN tegel : Grok-pas (kh_vacht_rug) terugzetten en alleen het schoudergebied in voor_benen plakken
cd /home/claude/amir/tools/krijgsheer; W=/home/claude/kh/w; B=../../karakters/amir/krijgsheer/bron
cp $(ls -t /tmp/claude-tool-results/*/*$2* | head -1) $W/va$1_grok.png
python3 paar.py terug $W/va$1 $W/va$1_grok.png | tail -1
python3 vacht_plak.py $W/va$1_uit.png $B/voor_benen/stapslag_$1.png $B/schouder_fout/stapslag_$1.png $W/vp$1.png 14
cp $W/vp$1.png $B/voor_benen/stapslag_$1.png
