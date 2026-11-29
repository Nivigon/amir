# stitch.py uit.png tile_LT tile_RT tile_LB tile_RB  (tegels 500x500, samen 1000x1000 vanaf beeldpx 400,75)
import sys
from PIL import Image
out,*t=sys.argv[1:]
C=Image.new('RGB',(1000,1000))
for i,p in enumerate(t):
    C.paste(Image.open(p).convert('RGB'),((i%2)*500,(i//2)*500))
C.save(out)
