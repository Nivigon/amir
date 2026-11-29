# sluip_stitch.py uit.png LB RB LO RO [boven_L boven_R]
# Tegels van 500x500 (beeldpx 400..1400, 75..1075 van het 1728x1152-beeld). Met twee extra stroken van 500x75
# (beeldpx 0..75) komt er een strook boven, voor een kap die hoog in beeld zit.
import sys
from PIL import Image
out, *t = sys.argv[1:]
top = 75 if len(t) == 6 else 0
C = Image.new('RGB', (1000, 1000 + top))
for i, p in enumerate(t[:4]):
    C.paste(Image.open(p).convert('RGB'), ((i % 2) * 500, top + (i // 2) * 500))
if top:
    for i, p in enumerate(t[4:]):
        C.paste(Image.open(p).convert('RGB').resize((500, 75)), (i * 500, 0))
C.save(out)
