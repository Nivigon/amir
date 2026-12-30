#!/usr/bin/env python3
"""Het geluid van de brandende bandiet: de mix van film/geluid15.py (draai die eerst in de werkmap: bestaande spelgeluiden, Amirs eigen
kreten en opnames uit ElevenLabs, met per laag de versie in KEUS), afgeknipt op de treffer. Schrijft sounds/vuur/brandbandiet_proef.mp3. Versies en volumes zijn Toms keuze (30-12-2026).

  python3 tools/brandbandiet/geluid.py [werkmap]
"""
import sys, os, json, subprocess
W = sys.argv[1] if len(sys.argv) > 1 else '/tmp/bouw'; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
t = json.load(open(f'{R}/karakters/amir/vuur/brandbandiet/regie.json'))['tijd']
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-ss', str(t['TR'] - .012), '-i', f'{W}/geluid15.wav', '-c:a', 'libmp3lame', '-q:a', '3', f'{R}/sounds/vuur/brandbandiet_proef.mp3'], check=True)
