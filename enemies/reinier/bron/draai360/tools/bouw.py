import json, os, numpy as np, sys
sys.path.insert(0,'/home/claude/werk/draai360/tools')
from plaats import *
from scipy import ndimage as ndi
RJ=json.load(open('/home/claude/amir/enemies/reinier/reinier.json'))
kies=[1.5,1.75,2.0,2.25,2.5,2.75,3.0,3.5,4.25,5.0,5.25,5.5,5.75,6.0,6.25,6.5,6.75,7.0,7.5,8.25,9.0]
# bbox in d24-coordinaten (canvas 477x400, anker x 430.3, grond y 400)
P=400
big=[np.array(zet(K[ts.index(t)],P,P,477+2*P,400+2*P)) for t in kies]
al=np.max([b[...,3] for b in big],0); ys,xs=np.nonzero(al>20)
x0,x1,y0,y1=xs.min()-P,xs.max()-P,ys.min()-P,ys.max()-P
print('bbox d24-coord',x0,x1,y0,y1)
MARGE=70  # ruimte voor een grotere bijl
L=int(-x0+MARGE); T=int(max(0,-y0)+MARGE); CW=int(x1-x0+2*MARGE); CH=int(T+max(400,y1)+4)
print('canvas',CW,CH,'links',L,'boven',T)
d24=np.array(Image.open('/home/claude/amir/enemies/reinier/d24.webp').convert('RGBA')).astype(float)
ref=K[ts.index(9.95)]
refp=np.array(zet(ref,0,0,477,400)).astype(float)
def lijf(a): 
    g=(a[...,1]>150)&(a[...,0]<120)&(a[...,2]<120)
    return (a[...,3]>250)&~ndi.binary_dilation(g,iterations=3)
mA,mB=lijf(refp),lijf(d24)
qs=np.linspace(0,1,101)
curves=[(np.quantile(refp[...,c][mA],qs),np.quantile(d24[...,c][mB],qs)) for c in range(3)]
def kleur(a):
    a=a.astype(float); o=a.copy()
    for c in range(3): o[...,c]=np.interp(a[...,c],curves[c][0],curves[c][1])
    return o
def bijl_inkleur(a,groen):
    g=groen; o=a.copy()
    lum=a[...,1]/255.0
    yy,xx=np.mgrid[-8:9,-8:9]; schijf=(xx*xx+yy*yy)<=64
    blad=ndi.binary_opening(g,structure=schijf)
    blad=ndi.binary_dilation(blad,iterations=3)&g
    steel=g&~blad
    for m,col,f in ((blad,(150,152,158),0.78),(steel,(118,78,44),0.85)):
        for c in range(3): o[...,c]=np.where(m,np.clip(col[c]*f*(0.55+0.6*lum),0,255),o[...,c])
    return o
os.makedirs('uit/groen',exist_ok=True); os.makedirs('uit/kleur',exist_ok=True)
frames=[]
for n,t in enumerate(kies):
    fr=np.array(zet(K[ts.index(t)],L,T,CW,CH)).astype(float)
    groen=(fr[...,1]>140)&(fr[...,1]>fr[...,0]+60)&(fr[...,1]>fr[...,2]+60)&(fr[...,3]>100)
    c=kleur(fr); c[...,:3]=np.where(groen[...,None],fr[...,:3],c[...,:3])
    Image.fromarray(np.clip(c,0,255).astype(np.uint8),'RGBA').save(f'uit/groen/r{n}.png')
    k=bijl_inkleur(c,groen); 
    Image.fromarray(np.clip(k,0,255).astype(np.uint8),'RGBA').save(f'uit/kleur/r{n}.png')
    Image.fromarray(groen.astype(np.uint8)*255).save(f'uit/groen/r{n}_masker.png')
json.dump({'kies':kies,'canvas':[CW,CH],'d24_in_canvas':[L,T],'dx':-430.3-L,'dy':-400-T,'schaal':s,'verschuiving':[dx,dy]},open('uit/info.json','w'),indent=1)
