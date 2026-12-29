#!/usr/bin/env python3
"""De Kampvuurtak, de gewone fakkel van Mwenge: knipt de tak uit het Grok-beeld en bakt de vijf kantelstanden.

    python3 tools/vuuramir/tak.py [map]

Schrijft naar karakters/amir/vuur/items/ (of de map): tak_N.webp (brandend, de naden van de houtskool gloeien) en
tak_N_uit.webp (koud). Drukt de maten af voor VA.tak in index.html. Daarna: python3 tools/gen-offline-manifest.py.
Vereist: opencv-python-headless, numpy, Pillow.
"""
import os, sys
import cv2, numpy as np
from PIL import Image
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); UIT=sys.argv[1] if len(sys.argv)>1 else os.path.join(REPO,'karakters/amir/vuur/items')
SRC=os.path.join(REPO,'karakters/amir/vuur/bron/kampvuurtak/kampvuurtak_b2f57fe4-ac18-4e6c-8cba-fe265182aa7b.jpg')
HOEK=[0,16,33,53,69]; OS=3.2258; LU=112                              # LU: zo lang is hij in maten van vuur.json, even lang als de vorige fakkel
im=cv2.resize(cv2.imread(SRC)[:,700:1040],None,fx=1.5636,fy=1.5636,interpolation=cv2.INTER_CUBIC).astype(np.float32); H,W=im.shape[:2]
mn=im.min(2); n,l,st,_=cv2.connectedComponentsWithStats((mn>215).astype(np.uint8),connectivity=4); wit=np.isin(l,[k for k in range(1,n) if st[k,4]>3000])
d=cv2.distanceTransform((~wit).astype(np.uint8),cv2.DIST_L2,5); al=np.where(wit,0,np.where(d<5,np.clip((240-mn)/190,0,1),1)).astype(np.float32)
n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8)); al*=(l==1+st[1:,4].argmax())
rgb=np.clip((im-(1-al[...,None])*252)/np.maximum(al[...,None],.05),0,255)
r=np.where(al.max(1)>.5)[0]; T0,B0=r[0],r[-1]; LEN=B0-T0; SC=LU/LEN; GR=T0+.82*LEN; yy=np.arange(H)[:,None]
c0=[np.where(al[y]>.5)[0] for y in range(B0-300,B0-60)]; AX=np.mean([(q[0]+q[-1])/2 for q in c0])
R=np.zeros(H,np.float32)                                             # halve dikte per rij, links gemeten: daar zit de zijtak niet
for y in range(T0,B0+1): R[y]=max(5,AX-np.where(al[y]>.5)[0][0])
R[:T0]=R[T0+25]; R[T0:T0+25]=R[T0+25]; R=np.convolve(np.pad(R,20,mode='edge'),np.ones(41)/41,'valid')
L=rgb.mean(2); sat=(rgb.max(2)-rgb.min(2))/np.maximum(rgb.max(2),1); kool=cv2.GaussianBlur(((sat<.22)&(al>.9)).astype(np.float32),(0,0),12)
naad=np.clip((26-cv2.GaussianBlur(L,(0,0),2.5))/16,0,1)*np.clip((kool-.35)/.3,0,1)*np.clip((T0+.42*LEN-yy)/(.22*LEN),0,1)*np.clip((d-9)/8,0,1)
aan=(rgb*(1-naad[...,None]*.92)+np.float32([40,125,250])*naad[...,None]*.92).astype(np.float32)
n2=np.clip((30-cv2.GaussianBlur(L,(0,0),2))/14,0,1)[...,None]*.95; aan2=(rgb*(1-n2)+np.float32([60,155,255])*n2).astype(np.float32); rgb=rgb.astype(np.float32)
vy,vx=np.meshgrid(np.arange(T0-5,B0+5,.33,dtype=np.float32),np.arange(0,W-1,.6,dtype=np.float32),indexing='ij')
def warp(q,t,k,PH,PW,OY,lit):
    # t: kanteling naar de kijker. Elk punt op zijn plek op de ronde tak, het voorste wint; vier keer zo groot, dus daarna glad
    c,s=np.cos(t),np.sin(t); o=np.zeros((PH,PW,4),np.float32)
    if t>0:                                                          # de verbrande kopse kant: een schijf houtskool met een rafelige rand
        Y0,X0=np.mgrid[0:PH,0:PW].astype(np.float32); q9=np.where(al[T0+70]>.5)[0]; mh=(q9[0]+q9[-1])/2-AX; dx=(X0-PW/2)/k-mh; dy=(Y0-((T0+58-GR)*c*k+OY))/k/s; rad=np.hypot(dx,dy); an=np.arctan2(dy,dx); r0=(q9[-1]-q9[0])/2*.93
        raf=r0*(1+.035*np.sin(an*7+1)+.03*np.sin(an*13+2)); T=cv2.remap(aan2 if lit else q,(AX+dx*.8).astype(np.float32),(T0+190+dy*.9).astype(np.float32),cv2.INTER_LINEAR)*np.float32(.8 if lit else .75)
        T=np.where((rad>raf-9)[...,None],np.float32([10,11,13]),T)
        if lit: g=np.clip(1-rad/(r0*.95),0,1)[...,None]*.55; T=T*(1-g)+np.float32([50,140,250])*g
        o=np.where((rad<raf)[...,None],np.dstack([T,np.ones((PH,PW),np.float32)]),o).astype(np.float32)
    M=cv2.remap(np.dstack([q,al*255]),vx,vy,cv2.INTER_LINEAR); u=vx-AX; RR=np.interp(vy,np.arange(H),R); z=np.sqrt(np.maximum(RR**2-u*u,0)); v=vy-GR
    ok=M[...,3]>127; X=np.round(u[ok]*k+PW/2).astype(int); Y=np.round((v*c+z*s)[ok]*k+OY).astype(int); D=np.argsort((z*c-v*s)[ok],kind='stable')
    C=np.dstack([M[...,:3],M[...,3]*0+1])[ok][D]; X,Y=X[D],Y[D]; g=(X>=0)&(X<PW)&(Y>=0)&(Y<PH); o[Y[g],X[g]]=C[g]; return o
if __name__=='__main__':
    os.makedirs(UIT,exist_ok=True); M=[]; k=OS*SC*4; PW=int(W*k)//8*8+80; PH=int(H*k*1.15)//8*8; OY=int((GR+20)*k)+40
    for i,h in enumerate(HOEK):
        P={s:warp(q,np.radians(h),k,PH,PW,OY,s=='') for s,q in(('',aan),('_uit',rgb))}
        a=np.where(P[''][...,3]>0); y0,y1=max(a[0].min()//4*4-4,0),a[0].max()//4*4+8; x0,x1=a[1].min()//4*4-4,a[1].max()//4*4+8; G={}
        for s,p in P.items():
            p=p.copy(); p[...,:3]*=p[...,3:]; p=cv2.resize(p[y0:y1,x0:x1],None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); q=np.dstack([p[...,:3]/np.maximum(p[...,3:],1e-3),p[...,3]*255]).clip(0,255).astype(np.uint8); G[s]=q
            Image.fromarray(q[...,[2,1,0,3]]).save(os.path.join(UIT,f'tak_{i}{s}.webp'),quality=94,method=6,alpha_quality=100)
        v=np.where((np.abs(G[''].astype(int)-G['_uit']).max(2)>6).any(1))[0][-1]/p.shape[0]
        M.append([round(p.shape[1]/OS,2),round(p.shape[0]/OS,2),round(float((PW/2-x0)/4/OS),2),round(float((OY-y0)/4/OS),2)]); print(f'stand {i}: verschil aan/uit tot {v:.2f} van de hoogte')
    print('tak:',M)
