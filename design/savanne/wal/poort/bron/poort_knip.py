import numpy as np
from PIL import Image
from scipy import ndimage
PX=259; DOEL_H=404   # poorthoogte in px (1,7 Amir)
stand=[('poort_heel','e2f0c6c1'),('poort_schade1','d652d54f'),('poort_schade2','1bd7c94b'),('poort_schade3','64957804'),('poort_kapot','bc2dc0b5')]
BASE_TOP,BASE_BOT,BASE_L,BASE_W=61,742,78,280
def meet(a):
    w=a.min(2)<200; ys=np.where(w.any(1))[0]; H=ys.max()
    xs=np.where(w[H-30])[0]; return ys.min(),H,xs.min(),xs.max()-xs.min()
def key(a):
    a=a.astype(float); mn=a.min(2); wit=mn>226
    # kieren: wit met hout binnen 7 px links en rechts in dezelfde rij
    hout=mn<200
    L=np.zeros_like(hout); R=np.zeros_like(hout)
    for d in range(1,8):
        L|=np.roll(hout,d,axis=1); R|=np.roll(hout,-d,axis=1)
    kier=wit&L&R
    kier=ndimage.binary_opening(kier,structure=np.ones((14,1)))
    kier=ndimage.binary_dilation(kier,iterations=1)&(mn>150)
    lab,n=ndimage.label(wit&~kier)
    rand=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(rand))
    m=ndimage.sum(np.ones_like(lab),lab,range(1,n+1)) if n else []
    bg|=np.isin(lab,[i+1 for i,v in enumerate(m) if v>40])   # gaten in het hout zijn doorzichtig
    alpha=np.ones(mn.shape); alpha[bg]=0
    zone=ndimage.binary_dilation(bg,iterations=2)&~bg&~kier
    w=np.clip((mn-150)/(255-150),0,1); alpha[zone]=np.minimum(alpha[zone],1-w[zone])
    al=np.clip(alpha,1e-3,1)[...,None]; kleur=np.clip((a-(1-al)*255)/al,0,255)
    kleur[kier]=(52,43,36)   # schaduw tussen de planken
    return np.dstack([kleur,alpha*255])
uit={}
for naam,gid in stand:
    a=np.asarray(Image.open(f'bron_{gid}.png').convert('RGB'))
    top,bot,l,w=meet(a)
    sx=BASE_W/w; sy=(BASE_BOT-BASE_TOP)/(bot-top) if naam!='poort_kapot' else sx
    rgba=key(a); rgba[...,3][rgba[...,3]<10]=0
    pm=rgba.copy(); pm[...,:3]*=pm[...,3:4]/255
    H,W=a.shape[:2]; nw,nh=round(W*sx),round(H*sy)
    im=Image.fromarray(pm.astype(np.uint8),'RGBA').resize((nw,nh),Image.LANCZOS)
    dx=round(BASE_L-l*sx); dy=round(BASE_BOT-bot*sy)
    can=Image.new('RGBA',(520,900)); can.alpha_composite(im,(dx+40,dy+60))
    uit[naam]=can
# gezamenlijk kader
bbs=[c.getbbox() for c in uit.values()]
x0=min(b[0] for b in bbs); y0=min(b[1] for b in bbs); x1=max(b[2] for b in bbs); y1=BASE_BOT+60+1
s=DOEL_H/(BASE_BOT-BASE_TOP)
for naam,c in uit.items():
    c=c.crop((x0,y0,x1,y1)); w,h=c.size
    c=c.resize((round(w*s),round(h*s)),Image.LANCZOS)
    p=np.asarray(c).astype(float); al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255); p[p[...,3]<8]=0
    Image.fromarray(p.astype(np.uint8),'RGBA').save(f'uit/{naam}.png',optimize=True)
    print(naam,c.size)
print('schaal',s,'planken links x',round((BASE_L+40-x0)*s),'breedte planken',round(BASE_W*s),'bovenkant heel y',round((BASE_TOP+60-y0)*s))
