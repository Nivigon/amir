import sys
from PIL import Image
# plak.py uit.png W H x,y,pad ...  (de muis staat linksboven in elke tegel: dat hoekje wordt wit)
uit,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
c=Image.new('RGB',(W,H),'white')
for t in reversed(sys.argv[4:]):
    x,y,p=t.split(',',2); im=Image.open(p).convert('RGB'); im.paste((255,255,255),(0,0,24,28)); c.paste(im,(int(x),int(y)))
c.save(uit); print(uit,c.size)
