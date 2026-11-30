#!/bin/sh
# verwerk.sh naam postid tegel : een zoom van het rechterdeel (x 575-1728, volle hoogte), terugzetten (print IoU), post-id bewaren
W=/home/claude/kh/w; N=$1; P=$2
cd /home/claude/amir/tools/krijgsheer
python3 plak.py $W/${N}_grok.png 1728 1152 $3:576:0:1152:1152 >/dev/null && python3 paar.py terug $W/$N $W/${N}_grok.png
echo "$N $P" >> $W/ids.txt
