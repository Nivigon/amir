import sys, numpy as np
from PIL import Image
PRE=__import__('os').environ.get('PRE','a')
O='/home/claude/amir/karakters/amir/stokken/sluipen/sluipen_%02d.png'
uit=sys.argv[1]; frames=[int(a) for a in sys.argv[2:]]; Z=3
ont=Image.open('/home/claude/amir/karakters/amir/tau1/bron/ontwerp34_kop_hr.png').convert('RGB')
rows=[]
for k in frames:
    o=Image.open(O%k).convert('RGBA'); n=Image.open(PRE+'%02d.png'%k).convert('RGBA')
    b=np.array(o.getbbox()); b2=np.array(n.getbbox()); bb=(min(b[0],b2[0])-8,min(b[1],b2[1])-8,max(b[2],b2[2])+8,max(b[3],b2[3])+4)
    def op(im):
        im=im.crop(bb); im=im.resize((im.width*Z,im.height*Z),Image.LANCZOS); c=Image.new('RGB',im.size,(255,0,255)); c.paste(im,(0,0),im); return c
    a,c=op(o),op(n); h=a.height; on=ont.resize((round(ont.width*h/ont.height),h),Image.LANCZOS)
    R=Image.new('RGB',(a.width+c.width+on.width+20,h),(30,30,30)); R.paste(a,(0,0)); R.paste(on,(a.width+10,0)); R.paste(c,(a.width+on.width+20,0)); rows.append(R)
W=max(r.width for r in rows); C=Image.new('RGB',(W,sum(r.height+10 for r in rows)),(30,30,30)); y=0
for r in rows: C.paste(r,(0,y)); y+=r.height+10
C.save(uit)
