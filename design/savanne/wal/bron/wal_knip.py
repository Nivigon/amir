# de brede verdedigingswal (Grok b058b6a3): uitknippen, puin los, midden inkorten tot 5,5 Amir, voet tot de voorrand,
# halve opening links en halve poort rechts, puin terug op de voorrand. Draaien vanuit design/savanne/wal/.
import numpy as np, sys, os
from PIL import Image, ImageDraw
from scipy import ndimage
PX=259
TENT=os.environ.get('TENT_KNIP','../tent/bron/tent_knip.py'); POORT=os.environ.get('POORT','poort/poort_'); BRON=os.environ.get('BRON','bron/wal_grok_b058b6a3.jpg')
exec(open(TENT).read().split('src,uit,deur_top')[0])
def schaal(arr,w,h):
    pm=arr.astype(float).copy(); pm[...,:3]*=pm[...,3:4]/255
    p=np.asarray(Image.fromarray(pm.clip(0,255).astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(float)
    al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255); return p
r=key(np.asarray(Image.open(BRON).convert('RGB'))); r[...,3][r[...,3]<10]=0
BASE=617; KAP=222
# --- puin los knippen ---
def veelhoek(pts,shape):
    m=Image.new('L',(shape[1],shape[0]),0); ImageDraw.Draw(m).polygon(pts,fill=255); return ndimage.gaussian_filter(np.asarray(m).astype(float)/255,2)
ml=veelhoek([(0,651),(0,585),(110,518),(205,500),(290,545),(372,612),(372,651)],r.shape)
mr=veelhoek([(2640,651),(2640,585),(2540,520),(2440,490),(2380,545),(2290,612),(2290,651)],r.shape)
def los(m,box):
    p=r.copy(); p[...,3]*=m; return p[box[1]:box[3],box[0]:box[2]]
puin_l=los(ml,(0,490,380,640)); puin_r=los(mr,(2280,480,2640,640))
# --- het leem onder het puin herstellen: rechte zijkant, leem van verderop ---
def kant(y,links): return (207-(y-240)*0.105) if links else (2476+(y-240)*0.118)
yy,xx=np.mgrid[0:r.shape[0],0:r.shape[1]]
for links in (True,False):
    rijen=(yy>=470)&(yy<=640)
    ex=kant(yy,links)
    zone=rijen&((xx>=ex)&(xx<420) if links else (xx<=ex)&(xx>2230))
    bron=np.roll(r,-230 if links else 230,axis=1)
    w=np.clip((yy-470)/30,0,1)*np.clip(((420-xx)/40) if links else ((xx-2230)/40),0,1)*zone
    r=r*(1-w[...,None])+bron*w[...,None]
    buiten=rijen&((xx<ex) if links else (xx>ex))
    r[...,3][buiten]=0
r[...,3][yy>631]=0
# --- midden inkorten: snijden in een gat tussen twee staken ---
staak=(r[128:172,:,3]>60).sum(0)
def gat(x0): 
    xs=np.arange(x0-45,x0+45); return xs[np.argmin(ndimage.uniform_filter1d(staak[xs].astype(float),9))]
DOEL_BRON=round(5.5*PX/1.075); XL0,XR0=204,2478
A=gat(int(sys.argv[1]) if len(sys.argv)>1 else 950); B=gat(A+(XR0-XL0)-DOEL_BRON)
K=60; t=np.linspace(0,1,K)[None,:,None]
mix=r[:,A-K//2:A+K//2]*(1-t)+r[:,B-K//2:B+K//2]*t
hard=np.concatenate([r[:,A-K//2:A],r[:,B:B+K//2]],1)
mix[:KAP]=hard[:KAP]                       # de staken niet laten overvloeien
r=np.concatenate([r[:,:A-K//2],mix,r[:,B+K//2:]],1)
ys=np.where(r[...,3].max(1)>0)[0]; xs=np.where(r[...,3].max(0)>0)[0]
r=r[ys.min():ys.max()+1,xs.min():xs.max()+1]; top0=ys.min(); x00=xs.min()
S=1.6*PX/(BASE-(KAP+10))
r=schaal(r,round(r.shape[1]*S),round(r.shape[0]*S)); H,W=r.shape[:2]
base=round((BASE-top0)*S); loopvlak=round((KAP+10-top0)*S)
# --- voet 50 px langer, tot de voorrand van de vloer ---
VOOR=50; a0,a1=base-190,base-6
rk=schaal(r[a0:a1],W,a1-a0+VOOR); r=np.concatenate([r[:a0],rk,r[a1:]],0); H=r.shape[0]
LOOP=base; GROND=base+VOOR
# marge voor het puin
M=110; canvas=np.zeros((H,W+2*M,4)); canvas[:,M:M+W]=r; r=canvas; W=r.shape[1]
alpha=r[...,3]/255; yy,xx=np.mgrid[0:H,0:W]
rij=np.where(alpha[LOOP-200]>0.5)[0]; XL,XR=rij.min(),rij.max()
def nis(o,cx,rr,top,links):
    if links: vorm=((xx>=cx-40)&(xx<=cx+rr)&(yy>=top+rr)&(yy<=GROND+4))|((((xx-cx)**2+(yy-(top+rr))**2)<=rr*rr)&(yy<top+rr)&(xx>=cx-40))
    else:     vorm=((xx<=cx+40)&(xx>=cx-rr)&(yy>=top+rr)&(yy<=GROND+4))|((((xx-cx)**2+(yy-(top+rr))**2)<=rr*rr)&(yy<top+rr)&(xx<=cx+40))
    vorm&=(alpha>0.5)
    rand=ndimage.gaussian_filter((ndimage.binary_dilation(vorm,iterations=14)&~vorm).astype(float),3)*(alpha>0.5)
    o[...,:3]*=(1+0.10*rand[...,None])
    diep=np.clip(1-np.abs(xx-cx)/rr,0,1)
    kleur=np.stack([30+22*diep,22+17*diep,16+13*diep],-1)
    nz=ndimage.gaussian_filter(vorm.astype(float),1.2)[...,None]; o[...,:3]=o[...,:3]*(1-nz)+kleur*nz
    sch=ndimage.gaussian_filter(vorm.astype(float),7)*(~vorm); o[...,:3]*=(1-0.35*sch[...,None])
    return vorm
BH=round(1.3*PX)+VOOR; RR=96
basis=r.copy()
opening=nis(basis,XL-4,RR,GROND-BH,True)
def puin(o):
    for p,links in ((puin_l,True),(puin_r,False)):
        q=schaal(p,round(p.shape[1]*S*0.62),round(p.shape[0]*S*0.62)); h,w=q.shape[:2]
        x=(XL-w+70) if links else (XR-70); y=H-h+8
        y0=max(0,y); x0=max(0,x); x1=min(W,x+w); q=q[y0-y:H-y, x0-x:x1-x]
        a=q[...,3:4]/255; reg=o[y0:H,x0:x1]
        reg[...,:3]=reg[...,:3]*(1-a)+q[...,:3]*a; reg[...,3:4]=np.maximum(reg[...,3:4],q[...,3:4])
    return o
def maak(stand):
    o=basis.copy()
    if stand:
        g=np.asarray(Image.open(f'{POORT}{stand}.png').convert('RGBA')).astype(float)[:, 14:150]
        GS=0.80; GW=round(112*GS); GH=round(450*GS); g=schaal(g,GW,GH)
        x=np.arange(GW)[None,:,None]; g[...,:3]*=(1-0.30*(x/GW)**1.5)
        gy=GROND+6-GH; gx=XR-GW-8
        vorm=nis(o,XR+4,GW+22,gy+round(38*GS),False)
        laag=np.zeros_like(o); laag[gy:gy+GH,gx:gx+GW]=g[:H-gy]
        binnen=ndimage.binary_erosion(vorm,iterations=5).astype(float)
        balk=(yy>gy+round(38*GS)+GW+22)&(alpha>0.5)
        la=laag[...,3:4]/255*np.clip(ndimage.gaussian_filter(np.maximum(binnen,balk*(laag[...,3]>0)),1)*1.2,0,1)[...,None]
        o[...,:3]=o[...,:3]*(1-la)+laag[...,:3]*la
    o=puin(o)
    return Image.fromarray(o.clip(0,255).astype(np.uint8),'RGBA')
uit=sys.argv[2] if len(sys.argv)>2 else '.'
for st in ['heel','schade1','schade2','schade3','kapot']: maak(st).save(f'{uit}/wal_{st}.png')
k=r.copy(); Image.fromarray(puin(k).clip(0,255).astype(np.uint8),'RGBA').save(f'{uit}/wal_kaal.png')
print('maat',W,H,'looplijn',LOOP,'voorrand',GROND,'loopvlak',loopvlak,'wal x',XL,XR,'breed',round((XR-XL)/PX,2),'Amir; hoogte',round((LOOP-loopvlak)/PX,2),'Amir')
print('opening x',XL-4,XL-4+RR,'top',GROND-BH,'poort nis vanaf x',XR+4-(round(112*0.8)+22),'top',GROND+6-round(450*0.8)+round(38*0.8))
