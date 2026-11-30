"""Plak zoom-tegels van een Grok-beeld terug tot het volle beeld.

python3 plak.py uit.png BREED HOOG tegel1:y0:h tegel2:y0:h ...
  tegelN  een opgeslagen zoom (pad of een stuk van de bestandsnaam in /tmp/claude-tool-results)
  y0, h   welk stuk van het natuurlijke beeld die tegel toont (in pixels van het Grok-beeld, volle breedte)
"""
import sys, glob
from PIL import Image
uit, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
S = Image.new('RGB', (W, H), (255, 0, 255))
for t in sys.argv[4:]:
    d = t.split(':')
    if len(d) == 3:
        p, y0, h = d; x0, w = 0, W
    else:
        p, x0, y0, w, h = d
    if '/' not in p:
        p = sorted(glob.glob('/tmp/claude-tool-results/*/*' + p + '*'))[-1]
    im = Image.open(p).convert('RGB')
    # de tegel toont de volle breedte van het beeld; schaal terug naar natuurlijke pixels
    im = im.resize((int(w), int(h)), Image.LANCZOS)
    S.paste(im, (int(x0), int(y0)))
S.save(uit)
print(uit, S.size)
