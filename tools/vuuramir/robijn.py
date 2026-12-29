# De robijnfakkel van Mwenge (ROB, VA.robijn): losknippen, de robijn feller voor de brandende versie, en 5 kantelstanden (zoals tak.py).
# python3 tools/vuuramir/robijn.py: schrijft items/robijn_N(.|_uit).webp en print de maten voor VA.robijn
import cv2,numpy as np
from PIL import Image
D='karakters/amir/vuur/'
HOEK=[0,16,33,53,69]; LU=124; OS=3.2258
if True:
    im=cv2.imread(D+'bron/robijnfakkel/fakkel_b.png').astype(np.float32); bg=np.median(im[:8].reshape(-1,3),0)
    m=np.minimum(im[...,0],im[...,2])-im[...,1]; al=1-np.clip((m-30)/150,0,1)
    l=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8)); al=al*cv2.dilate((l[1]==1+l[2][1:,4].argmax()).astype(np.uint8),np.ones((3,3)))
    rgb=np.clip((im-(1-al[...,None])*bg)/np.maximum(al[...,None],.05),0,255); e=al<.98; cap=rgb[...,1]+14; rgb[e,0]=np.minimum(rgb[e,0],cap[e]); rgb[e,2]=np.minimum(rgb[e,2],cap[e]+12)
    # kleur doortrekken onder de rand
    k=cv2.resize(np.dstack([rgb,al*255]),None,fx=2.4,fy=2.4,interpolation=cv2.INTER_CUBIC).clip(0,255); rgb,al=k[...,:3].astype(np.float32),(k[...,3]/255).astype(np.float32); H,W=al.shape
    r=np.where(al.max(1)>.5)[0]; T0,B0=r[0],r[-1]; LEN=B0-T0; SC=LU/LEN; GR=T0+.82*LEN; KOP=T0+.13*LEN
    q=[np.where(al[y]>.5)[0] for y in range(int(B0-.12*LEN),B0-30)]; AX=np.mean([(a[0]+a[-1])/2 for a in q])
    hsv=cv2.cvtColor((rgb/255).astype(np.float32),cv2.COLOR_BGR2HSV); rood=((hsv[...,1]>.6)&((hsv[...,0]<12)|(hsv[...,0]>340))&(al>.9)&(rgb[...,2]>50)).astype(np.uint8); rood=cv2.morphologyEx(rood,cv2.MORPH_CLOSE,np.ones((15,15)))
    c=cv2.connectedComponentsWithStats(rood); i=1+c[2][1:,4].argmax(); rob=cv2.GaussianBlur((c[1]==i).astype(np.float32),(0,0),1.5)[...,None]
    vol=rgb*(1-rob)+np.clip(rgb*np.float32([1.25,1.25,1.6])+np.float32([18,14,42]),0,255)*rob
    R=np.zeros(H,np.float32)
    for y in range(T0,B0+1): s=np.where(al[y]>.5)[0]; R[y]=max(5,AX-s[0])
    R[:T0]=R[T0+25]; R[T0:T0+25]=R[T0+25]; R=np.convolve(np.pad(R,20,mode='edge'),np.ones(41)/41,'valid')
    vy,vx=np.meshgrid(np.arange(T0-5,B0+5,.33,dtype=np.float32),np.arange(0,W-1,.6,dtype=np.float32),indexing='ij'); kk=OS*SC*4; PW=int(W*kk)//8*8+80; PH=int(H*kk*1.15)//8*8; OY=int((GR+20)*kk)+40; M0=[]
    for n,h in enumerate(HOEK):
        t=np.radians(h); C,S=np.cos(t),np.sin(t); P={}
        for s,qq in(('',vol),('_uit',rgb)):
            M=cv2.remap(np.dstack([qq,al*255]).astype(np.float32),vx,vy,cv2.INTER_LINEAR); u=vx-AX; RR=np.interp(vy,np.arange(H),R); z=np.sqrt(np.maximum(RR**2-u*u,0))*.8; bov=np.clip((T0+.2*LEN-vy)/(.12*LEN),0,1); z=z*(1-bov)+RR*.55*bov; v=vy-GR
            ok=M[...,3]>127; X=np.round(u[ok]*kk+PW/2).astype(int); Y=np.round((v*C+z*S)[ok]*kk+OY).astype(int); o=np.argsort((z*C-v*S)[ok],kind='stable'); K=M[ok][o]; K[:,3]=1; X,Y=X[o],Y[o]; g=(X>=0)&(X<PW)&(Y>=0)&(Y<PH); p=np.zeros((PH,PW,4),np.float32); p[Y[g],X[g]]=K[g]; P[s]=p
        a=np.where(P[''][...,3]>0); y0,y1=max(a[0].min()//4*4-4,0),a[0].max()//4*4+8; x0,x1=max(a[1].min()//4*4-4,0),a[1].max()//4*4+8
        for s,p in P.items():
            p[...,:3]*=p[...,3:]; p=cv2.resize(p[y0:y1,x0:x1],None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); q=np.dstack([p[...,:3]/np.maximum(p[...,3:],1e-3),p[...,3]*255]).clip(0,255).astype(np.uint8); Image.fromarray(q[...,[2,1,0,3]]).save(D+f'items/robijn_{n}{s}.webp',quality=92,alpha_quality=100,method=6)
        M0.append([round(p.shape[1]/OS,2),round(p.shape[0]/OS,2),round(float((PW/2-x0)/4/OS),2),round(float((OY-y0)/4/OS),2)])
    print('robijn:',M0)
