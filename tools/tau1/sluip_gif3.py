# gif3.py uit.gif ms frame... : drie panelen origineel | ontwerp | nieuw, zelfde uitsnede voor alle frames
import sys, numpy as np
from PIL import Image
O='/home/claude/amir/karakters/amir/stokken/sluipen/sluipen_%02d.png'
uit=sys.argv[1]; ms=int(sys.argv[2]); fr=[int(a) for a in sys.argv[3:]]; Z=2
bx=[]
for k in fr:
    for im in (Image.open(O%k), Image.open((__import__('os').environ.get('PRE','a')+'%02d.png')%k)): bx.append(im.convert('RGBA').getbbox())
bb=(min(b[0] for b in bx)-6,min(b[1] for b in bx)-6,max(b[2] for b in bx)+6,max(b[3] for b in bx)+4)
def op(p):
    im=Image.open(p).convert('RGBA').crop(bb); im=im.resize((im.width*Z,im.height*Z),Image.LANCZOS)
    c=Image.new('RGB',im.size,(255,0,255)); c.paste(im,(0,0),im); return c
ont=Image.open('/home/claude/amir/karakters/amir/tau1/bron/ontwerp34_kop_hr.png').convert('RGB')
out=[]
for k in fr:
    a,c=op(O%k),op((__import__('os').environ.get('PRE','a')+'%02d.png')%k); h=a.height; on=ont.resize((round(ont.width*h/ont.height),h),Image.LANCZOS)
    R=Image.new('RGB',(a.width*2+on.width+20,h),(30,30,30)); R.paste(a,(0,0)); R.paste(on,(a.width+10,0)); R.paste(c,(a.width+on.width+20,0)); out.append(R)
out[0].save(uit,save_all=True,append_images=out[1:],duration=ms,loop=0)
