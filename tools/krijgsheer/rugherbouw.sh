#!/bin/sh
# Een rugframe opnieuw opbouwen nadat het bovenlijf (voor_benen) veranderd is, met de bewaarde Grok-tegels.
# sh rugherbouw.sh NN benentegel schorttegel [pas]   (pas: de benen kwamen uit een 16:9-beeld, via beenpas.sh)
cd /home/claude/amir/tools/krijgsheer; export S=${S:-stapslag}
sh beenpijp.sh prep $1 >/dev/null 2>&1
if [ "$4" = pas ]; then sh beenpas.sh $1 $2 | grep IoU; else sh beenpijp.sh benen $1 $2 | grep IoU; fi
sh beenpijp.sh klaar $1 $3 | tail -1
