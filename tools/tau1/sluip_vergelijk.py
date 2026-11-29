# vergelijk.py uit.png frame... : per frame een rij origineel | ontwerp | nieuw | overlap (rood=alleen origineel, groen=alleen nieuw)
import sys, numpy as np
from PIL import Image, ImageDraw
O='/home/claude/amir/karakters/amir/stokken/sluipen/sluipen_%02d.png'
ONT='/home/claude/werk/proef/ontwerp_vel.png'
uit=sys.argv[1]; frames=[int(a) for a in sys.argv[2:]]
Z=2; W,H=511*Z,384*Z; BG=(255,0,255)
def op(im):
    im=im.resize((W,H),Image.LANCZOS); c=Image.new('RGB',(W,H),BG); c.paste(im,(0,0),im); return c
ont=Image.open(ONT).convert('RGB'); s=H/ont.height; ont=ont.resize((round(ont.width*s),H),Image.LANCZOS)
rows=[]
for k in frames:
    o=Image.open(O%k).convert('RGBA'); n=Image.open('/home/claude/werk/proef/a%02d.png'%k).convert('RGBA')
    mo=np.array(o)[...,3]>128; mn=np.array(n)[...,3]>128
    ov=np.zeros(mo.shape+(3,),np.uint8); ov[mo&mn]=(90,90,90); ov[mo&~mn]=(255,40,40); ov[mn&~mo]=(40,220,40)
    ov=Image.fromarray(ov).resize((W,H),Image.NEAREST)
    row=[op(o),ont,op(n),ov]
    R=Image.new('RGB',(sum(i.width for i in row)+30,H),(30,30,30)); x=0
    for i in row: R.paste(i,(x,0)); x+=i.width+10
    d=ImageDraw.Draw(R); d.text((8,8),'frame %d'%k,fill='white'); rows.append(R)
C=Image.new('RGB',(rows[0].width,sum(r.height+10 for r in rows)),(30,30,30)); y=0
for r in rows: C.paste(r,(0,y)); y+=r.height+10
C.save(uit)
