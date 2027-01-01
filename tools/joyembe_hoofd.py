#!/usr/bin/env python3
"""Het icoon van Joyembe's Head (INV_DING.hoofd), keuze B van Tom (1-1-2027): gescheurde doek met een stuk ruggengraat.

    python3 tools/joyembe_hoofd.py

Het hoofd en de doek komen uit Grok (items/missie/bron/, het middelste ontwerp), in de stijl van onze items. Grok tekent
geen afgehakt hoofd; het bloedrood en het bot (uit de verf van de houten paal van het eerste ontwerp) zet dit script erin.
Vereist numpy, scipy en Pillow.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S=np.array(Image.open('items/missie/bron/joyembe_hoofd_grok_e77a2c9b-ae12-4ddc-8e0d-19fe46be89f3.jpg').convert('RGB')).astype(np.float32)
INK=np.array([24,18,14],np.float32)
def key(x0,x1,y0=130,y1=900):
    c=S[y0:y1,x0:x1]; licht=c.min(2); wit=licht>205
    lab,n=nd.label(wit); rand=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]); bg=np.isin(lab,rand[rand>0])
    m=~bg; lab,n=nd.label(m); m=lab==1+int(np.argmax(nd.sum(m,lab,range(1,n+1))))
    d=nd.distance_transform_edt(m); a=np.clip(nd.gaussian_filter((d>1.5).astype(np.float32),.8),0,1)
    ix=nd.distance_transform_edt(d<4,return_distances=False,return_indices=True); rgb=np.where((d<4)[...,None],np.minimum(c,c[ix[0],ix[1]]),c)
    return np.dstack([rgb,a*255])
def over(o,b):
    a,A=o[...,3:]/255,b[...,3:]/255; u=a+A*(1-a); return np.dstack([(o[...,:3]*a+b[...,:3]*A*(1-a))/np.maximum(u,1e-4),u*255])
def lum(c): return c[...,:3]@np.array([.3,.59,.11],np.float32)
def kleur(c,kl,basis,k=1.):          # andere kleur, zelfde verf: de lichtverdeling van Grok blijft staan
    l=(lum(c)/basis)[...,None]; n=np.clip(np.array(kl,np.float32)*l,0,255); o=c.copy(); k=np.asarray(k,np.float32); k=k[...,None] if k.ndim else k
    o[...,:3]=c[...,:3]*(1-k)+n*k; return o
def warp(c,cx,y0,y1,s,rek=1.):       # onder y0 smaller (tot factor s bij y1) en korter (rek)
    H,W=c.shape[:2]; y,x=np.mgrid[:H,:W].astype(np.float32); t=np.clip((y-y0)/(y1-y0),0,1); f=1-(1-s)*t
    ys=np.where(y>y0,y0+(y-y0)/rek,y); p=np.dstack([c[...,:3]*c[...,3:]/255,c[...,3]])
    q=np.dstack([nd.map_coordinates(p[...,i],[ys,cx+(x-cx)/f],order=1,cval=0) for i in range(4)])
    return np.dstack([q[...,:3]/np.maximum(q[...,3:]/255,1e-3),q[...,3]])
def zet(doek,s,x,y):
    l=np.zeros_like(doek);h,w=s.shape[:2];l[y:y+h,x:x+w]=s;return l
yy,xx=np.mgrid[:770,:560]
BOT=(226,206,166)
a=key(90,650)[:, :560]                       # oorsprong (90,130)
paal=a[556:662,180:292].copy()               # de houten paal: bot en vlees in dezelfde verf
def bot(br,h,hoek=0,n=2):            # ruggengraat: n wervels met een taille, in de verf van de paal, nerf zacht
    p=paal.copy(); g=np.dstack([nd.gaussian_filter(p[...,i],(5,7)) for i in range(3)]); p[...,:3]=p[...,:3]*.3+g*.7; p[...,3]=255; p=p[8:-12,8:-8]
    p=kleur(p,BOT,118); wh=h//n; uit=np.zeros((h+8,br+8,4),np.float32)
    for k in range(n):
        q=np.array(Image.fromarray(np.clip(p,0,255).astype(np.uint8),'RGBA').resize((br,wh+6),Image.LANCZOS)).astype(np.float32)
        Y,X=np.mgrid[:wh+6,:br]; t=Y/(wh+5)*2-1; half=br/2*(.66+.32*np.abs(t)**1.6)-1.5; rond=np.clip(1-np.abs(t),0,.16)/.16
        half=half-(1-rond)**2*9; q[...,3]=np.clip(half-np.abs(X-br/2+.5),0,1)*255
        q[...,:3]*=(1.08-.34*(X/br)-.16*np.clip(t,0,1))[...,None]; q=omlijn(q,4)
        l=np.zeros_like(uit); l[k*wh:k*wh+wh+6,4:4+br]=q; uit=over(uit,l)
    i=Image.fromarray(np.clip(uit,0,255).astype(np.uint8),'RGBA').rotate(hoek,Image.BICUBIC,expand=True); return np.array(i).astype(np.float32)
def omlijn(c,w=3.5):
    d=nd.distance_transform_edt(np.pad(c[...,3]>127,1))[1:-1,1:-1];k=np.clip(w-d,0,1)[...,None];c=c.copy();c[...,:3]=c[...,:3]*(1-k)+INK*k;return c
def rood(c,sterk=1):
    gat=(lum(c)<62)&(c[...,2]>c[...,0]-4)&(yy>120)&(yy<175)&(xx>330)&(xx<375); gat=nd.binary_dilation(gat,iterations=4); ix=nd.distance_transform_edt(gat,return_distances=False,return_indices=True)
    if gat.any():
        g=c[ix[0],ix[1]]; g=np.dstack([nd.gaussian_filter(g[...,i],3) for i in range(3)]); c=c.copy(); c[...,:3]=np.where(gat[...,None],g[...,:3],c[...,:3])
    r=(c[...,0]-c[...,1]>28)&(c[...,0]-c[...,2]>22)&(yy>330); k=nd.gaussian_filter(r.astype(np.float32),1.2); return kleur(c,(84,16,16),52,k)
def hoofd():
    c=key(660,1220)[:,:560]; c=rood(c); c=warp(c,250,400,770,.74,.80)
    return over(c,over(zet(a,bot(76,186,-5,4),212,452),np.zeros_like(a)))
def af(c):
    c=c.copy(); l=lum(c)[...,None]; c[...,:3]=np.clip(l+(c[...,:3]-l)*1.18,0,255); c[...,:3]=255*(np.clip(c[...,:3],0,255)/255)**.84
    i=Image.fromarray(np.clip(c,0,255).astype(np.uint8),'RGBA'); y,x=np.where(c[...,3]>30); return i.crop((x.min(),y.min(),x.max()+1,y.max()+1))
i=af(hoofd()); i.thumbnail((256,256),Image.LANCZOS); i.save('items/missie/hoofd_joyembe.webp',quality=92,method=6); print(i.size)
