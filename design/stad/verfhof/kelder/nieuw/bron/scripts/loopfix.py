import numpy as np
from PIL import Image
B={9:(276,332,318,400),10:(260,330,302,409),2:(136,375,200,408),3:(128,371,197,410),4:(132,386,204,414),0:(166,371,234,406),23:(196,352,253,406)}
P=lambda i:f'/home/user/amir/enemies/jasusi/loop/loop_{i:03d}.png'
def L(a):return a[...,0]*.3+a[...,1]*.59+a[...,2]*.11
r=np.array(Image.open(P(7)).convert('RGBA')).astype(float)
s=r[380:408,150:190];m=(s[...,3]>200)&(L(s)>50)&(L(s)<85);sch=np.median(s[m][:,:3],0);q=r[345:372,168:182];hm=(q[...,3]>200)&(L(q)>85);huid=np.median(q[hm][:,:3],0);print(sch,huid)
o=Image.new('RGB',(1280,330),(120,120,120))
for k,(i,(x0,y0,x1,y1)) in enumerate(B.items()):
    a=np.array(Image.open(P(i)).convert('RGBA')).astype(float);b=a[y0:y1,x0:x1];l=L(b);mx=b[...,:3].max(-1);mn=b[...,:3].min(-1);sat=(mx-mn)/(mx+1)
    h=(b[...,1]-b[...,2])/(b[...,0]-b[...,2]+1e-6)
    gr=(l>26)&((sat<.45)|(b[...,2]>=b[...,0]-12)|((h>.62)&(l<88)));ge=(h>.62)&(l>=88)&(sat>.45)
    kap=(i in(9,10))&(l>100)&(sat<.45);gr&=~kap
    sl=L(sch);hl=L(huid)
    b[...,:3]=np.where(gr[...,None],l[...,None]*sch/sl,b[...,:3]);b[...,:3]=np.where(ge[...,None],l[...,None]*huid/hl,b[...,:3])
    a[y0:y1,x0:x1]=b;im=Image.fromarray(np.clip(a,0,255).astype('uint8'));im.save(f'laag_nis/loop/loop_{i:03d}.png');c=im.crop((110,300,350,420)).resize((320,160));o.paste(c,((k%4)*320,(k//4)*165),c)
o.save('z.png')
