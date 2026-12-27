#!/bin/sh
# De geluiden van de Impundulu Seed uit de ElevenLabs-originelen (sounds/impundulu/bron/). Draaien vanuit de hoofdmap, daarna tools/gen-offline-manifest.py.
# Alles begint op 0 s met geluid, want het spel start het precies op de inslag. Een andere versie: verander de bron hieronder.
D=sounds/impundulu; B=$D/bron
knip="silenceremove=start_periods=1:start_threshold=-38dB"
uit(){ ffmpeg -v error -y -i "$1" -af "$2" -ar 44100 -ac 1 -b:a 96k "$D/$3.mp3"; }
uit $B/donder_*Kb0bI.opus "$knip,loudnorm=I=-14:TP=-1:LRA=11,afade=t=out:st=3:d=0.7,atrim=0:3.7" donder
uit $B/vuur_yAuWJk*.opus "$knip,loudnorm=I=-15:TP=-1:LRA=11,afade=t=out:st=2.4:d=0.8,atrim=0:3.2" vuur
uit $B/spoor_*.opus "loudnorm=I=-20:TP=-2:LRA=11,afade=t=in:d=0.5,atrim=0:3.8,afade=t=out:st=3.6:d=0.2" spoor
uit $B/vleugels_*.opus "$knip,loudnorm=I=-19:TP=-2:LRA=11,atrim=0:2,afade=t=out:st=1.4:d=0.6" vleugels
stem="silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
uit $B/bid.mp3 "$stem,loudnorm=I=-17:TP=-1.5:LRA=11" bid
uit $B/op.mp3 "$stem,loudnorm=I=-15:TP=-1.5:LRA=11" op
