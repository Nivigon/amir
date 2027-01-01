# De tempel met drie koepels (VERFHOF_DRIE), gekozen door Tom op 01-01-2027. Alles komt uit bestaande platen, geen Grok:
# tempel.webp op 1,4 keer met een dichte opening, twee keer op 0,74 ervoor, en de bakstenen boog van poort_recht.webp om de poort.
# Draaien vanuit de hoofdmap: python3 design/stad/verfhof/bron/scripts/tempel_drie.py (print de maten in Amir voor VERFHOF_DRIE).
import cv2,os,numpy as np
HIER=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
S=os.path.join(HIER,'..','..','');K=260
def laad(f): 
    o=cv2.imread(S+f,-1).astype(np.float32); return o
def sch(o,s):
    a=o[...,3:]/255; p=np.dstack([o[...,:3]*a,a]); p=cv2.resize(p,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    a=np.clip(p[...,3:],0,1); return np.dstack([(p[...,:3]/np.maximum(a,1e-3)).clip(0,255)*(a>0),a*255])
def leg(C,o,x,y,sterk=1):
    x,y=int(round(x)),int(round(y));h,w=o.shape[:2];x0,y0=max(x,0),max(y,0);x1,y1=min(x+w,C.shape[1]),min(y+h,C.shape[0])
    q=o[y0-y:y1-y,x0-x:x1-x];a=q[...,3:]/255*sterk;d=C[y0:y1,x0:x1];da=d[...,3:]/255;ua=a+da*(1-a)
    d[...,:3]=(q[...,:3]*a+d[...,:3]*da*(1-a))/np.maximum(ua,1e-3);d[...,3:]=ua*255
rng=np.random.default_rng(4)
def ruis(h,w,s):
    n=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),s);return n/n.std()
def rafel(m,s=2.2,k=.2):
    h,w=m.shape;return np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),s)+ruis(h,w,2.4)*k*.5-.42)/.16,0,1)
T=laad('verfhof/tempel.webp')
P=laad('poort_recht.webp')
# --- de tempel met een dichte opening: leem van zijn eigen midden erin
def vloei(img,gat,n=700):
    # laagfrequente toon van de muur, doorgetrokken over het gat
    f=.125;k=cv2.resize((~gat).astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA);k[k<.999]=0
    q=cv2.resize(cv2.GaussianBlur(img,(0,0),5),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)*k[...,None];w=k.copy();u=q/np.maximum(w,1e-3)[...,None]
    d=q.copy();dw=k.copy()
    for s_ in (3,8,20,45):
        bq=cv2.GaussianBlur(q,(0,0),s_);bw=cv2.GaussianBlur(k,(0,0),s_);m=(dw<.5)&(bw>.02);d[m]=(bq/np.maximum(bw,1e-4)[...,None])[m];dw[m]=1
    for _ in range(n):
        g=cv2.blur(d,(3,3));d=np.where((k>0)[...,None],u,g)
    return cv2.resize(d,(img.shape[1],img.shape[0]),interpolation=cv2.INTER_CUBIC)
_b=T[455:705,290:550,:3];_b=_b/cv2.GaussianBlur(_b,(0,0),38)
def stop(img,gat,schaal=1.,seed=0):
    # img (bgr, a), gat bool: dicht met leem van de koepel, toon van de muur eromheen
    H,W=gat.shape;t=cv2.resize(_b,None,fx=schaal,fy=schaal) if schaal!=1 else _b
    r=np.vstack([t,t[::-1]]);r=np.hstack([r,r[:,::-1]]);r=np.tile(r,(H//r.shape[0]+2,W//r.shape[1]+2,1))
    ox,oy=[(200,60),(200,200),(200,10)][seed%3];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    dv=np.interp(np.arange(W),np.linspace(0,W,16),np.random.default_rng(seed).uniform(-90,90,16)).astype(np.float32)
    r=cv2.remap(r.astype(np.float32),(xx+ox),(yy+oy+200+dv[None])%(r.shape[0]-1),cv2.INTER_LINEAR)
    gat=gat|(img[...,3]<250)&(cv2.dilate(gat.astype(np.uint8),np.ones((9,9),np.uint8))>0)
    lo=vloei(img[...,:3],gat|(img[...,3]<250));V=(lo*r).clip(0,255);m=rafel(cv2.dilate(gat.astype(np.uint8),np.ones((11,11),np.uint8)))[...,None]
    o=img.copy();o[...,:3]=img[...,:3]*(1-m)+V*m;return o
def dicht(seed=0):
    H,W=T.shape[:2];gat=np.zeros((H,W),bool);y,x=np.mgrid[0:H,0:W]
    gat=((np.hypot(x-498.5,y-1108)<180)&(y<1110))|((abs(x-498.5)<180)&(y>=1108));return stop(T,gat,1.,seed)
TD=dicht()
# --- bakstenen boog uit de stadspoort, om het kozijn heen
def boog():
    h,w=P.shape[:2];m=np.zeros((h,w),np.uint8);bgr=P[...,:3];hs=cv2.cvtColor(bgr.astype(np.uint8),cv2.COLOR_BGR2HSV)
    cx,cy=617,712;yy,xx=np.mgrid[0:h,0:w];r=np.hypot(xx-cx,yy-cy);m=((r>140)&(r<208)&(yy<706)).astype(np.float32)
    rood=((bgr[...,2]/np.maximum(bgr[...,1],1)>1.42)|(bgr.max(2)<115)).astype(np.uint8);rood=cv2.morphologyEx(rood,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));rood=cv2.morphologyEx(rood,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    m*=rood;n,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));m=(l==1+st[1:,4].argmax()).astype(np.float32);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8));m=cv2.GaussianBlur(m,(0,0),1);bgr=bgr*np.array([.74,.84,.87])
    o=np.dstack([bgr,m*255]);return o[490:712,395:840]
BOOG=boog()
def deurvak(C,cx,voet):
    # de poort zelf tekent het spel; hier de stenen boog, het donker erachter en een schaduwrand in de leem
    b=1.2284*K;h=2.0216*K;top=voet-h;k=(b+.06*K)/300;o=sch(BOOG,k*.985)
    H,W=C.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);R=b/2+.02*K;cy=top+R
    d=np.where(yy<cy,np.hypot(xx-cx,yy-cy),abs(xx-cx))-R
    sh=np.clip(1-d/(.16*K),0,1)**1.6*.38;C[...,:3]*=(1-np.where(d>0,sh,0))[...,None]
    leg(C,o,cx-(617-395)*k*.985,cy-(712-490)*k*.985+.03*K)
    m=(d<-4)[...,None];C[...,:3]=np.where(m,(22,31,47),C[...,:3])
VOET=int(8*K);W=int(8*K)
def leeg(): return np.zeros((VOET,W,4),np.float32)
def tempel(C,t,s,cx,voet=VOET,sterk=1):
    o=sch(t,s*K/324);leg(C,o,cx-508/324*s*K,voet-o.shape[0],sterk);return o
def zonpl(cx,top,s): # de zon op de punt: midden 0.2827 breed, zijn voet raakt de punt
    return [cx-.5653*s/2,top-.565*s,s]
if __name__=='__main__':
    c=4*K
    # C: drie koepels, de grote met de poort en twee kleine ervoor opzij
    MID=13.75;X0=MID-4;C=leeg();tempel(C,TD,1.4,c)
    for i,kant in enumerate((-1,1)):
        o=dicht(i+1);s_=.74*K/324
        if kant>0:o=o[:,::-1].copy()
        o=sch(o,s_);x=c+kant*1.82*K-(508 if kant<0 else 1028-508)*s_;y=VOET-o.shape[0]
        v=np.zeros_like(o);v[...,3]=cv2.GaussianBlur(o[...,3],(0,0),13)*.55;v[...,:3]=(20,35,55);D=C[...,3].copy();leg(C,v,x+4,y+2);C[...,3]=D;leg(C,o,x,y)
    deurvak(C,c,VOET)
    a=C[...,3]>8;ys,xs=np.where(a);y0,x0,x1=ys.min(),xs.min(),xs.max()+1;D=C[y0:VOET,x0:x1].clip(0,255).astype(np.uint8)
    cv2.imwrite(HIER+'platen/tempel_drie.png',D);cv2.imwrite(S+'verfhof/tempel_drie.webp',D,[cv2.IMWRITE_WEBP_QUALITY,92])
    print('x %.4f y %.4f b %.4f h %.4f'%(X0+x0/K,.0741-(VOET-y0)/K,(x1-x0)/K,(VOET-y0)/K),D.shape)
