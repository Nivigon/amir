#!/usr/bin/env python3
"""Maakt het winkelpaneel van Gerard 1 (hij houdt zijn kistje open): design/gerard1/paneel.png, 770x770.

    python3 tools/gerard1_paneel.py

Bron: Grok 04cb3245-5d97-4534-8bdd-30811ce5b416 (origineel, 1408x1408). De drie lapjes op de doek liet Grok daar weg; die
komen uit edc052d7-af3d-4df8-90cf-9c54dbd7b9ef (schermafdruk 878x878). Stappen: magenta eruit, de doek doffer, de lapjes
terug met een schaduw, de slang uitgesneden in het hout, en de randen boven en opzij zacht (zoals bij Kivuli en Shani).
De plek van de zes lapjes, in % van de plaat (het midden, rij na rij), voor de haken in het spel:
[33.5, 47.0], [49.0, 47.0], [64.7, 47.0], [33.5, 66.0], [49.0, 66.0], [64.7, 66.0]
"""
import cv2, glob, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
from gerard1_knip import slang
G = cv2.GaussianBlur
L = lambda k: cv2.imread(glob.glob(os.path.join(ROOT, f'design/gerard1/bron/*{k}*'))[0])
im = cv2.resize(L('04cb3245'), (878, 878), interpolation=cv2.INTER_AREA).astype(np.float32); old = L('edc052d7').astype(np.float32)
b,g,r=im[...,0],im[...,1],im[...,2];m=np.minimum(b,r)-g;bg=np.median(m[5:30,5:100])
a=1-np.clip((m/bg-.12)/.55,0,1);a[a<.04]=0
n,l,s,_=cv2.connectedComponentsWithStats((a>.1).astype(np.uint8));k=1+s[1:,4].argmax();a[(l!=k)&(l>0)]=0
ex=np.clip(m-3,0,None)*(cv2.erode((a>.98).astype(np.uint8),np.ones((3,3)))==0);im[...,0]-=ex;im[...,2]-=ex
warm=((im[...,2]-im[...,0])>28).astype(np.uint8);warm[:600]=0;warm[:,162:714]=0;warm=cv2.morphologyEx(cv2.morphologyEx(warm,cv2.MORPH_CLOSE,np.ones((7,7))),cv2.MORPH_OPEN,np.ones((5,5)))
# doek doffer
hsv=cv2.cvtColor(np.clip(im,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32)
doek=((hsv[...,0]>11)&(hsv[...,0]<24)&(hsv[...,1]>120)&(hsv[...,2]>95)).astype(np.uint8);doek[:488]=0;doek[785:]=0
doek=cv2.morphologyEx(doek,cv2.MORPH_CLOSE,np.ones((9,9)));doek[520:625,230:630]=1;dm=G(doek.astype(np.float32),(0,0),1.2)[...,None]
gr=im.mean(2,keepdims=True);im=im*(1-dm)+((gr+(im-gr)*.88)*.92)*dm
# lapjes terug
for (x0,x1),cx in (((266,374),313),((380,500),432),((509,616),553)):
    c=old[486:590,x0:x1];mk=((c[...,1]<78)&(c[...,2]<135)).astype(np.uint8)
    mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,np.ones((9,9)));mk=cv2.morphologyEx(mk,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)));n,l,s,_=cv2.connectedComponentsWithStats(mk);mk=(l==1+s[1:,4].argmax()).astype(np.float32)
    f=.92;c=cv2.resize(c,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);mk=G(cv2.resize(mk,None,fx=f,fy=f,interpolation=cv2.INTER_AREA),(0,0),.6)
    h,w=mk.shape;x=cx-w//2;y=572-h//2;big=np.zeros(im.shape[:2],np.float32);big[y:y+h,x:x+w]=mk
    sh=G(np.roll(big,(4,2),(0,1)),(0,0),5)[...,None];im*=1-.45*sh
    im[y:y+h,x:x+w]=im[y:y+h,x:x+w]*(1-mk[...,None])+c*mk[...,None]
# de slang, uitgesneden in het hout
S = 16
e = slang(S, rand=False)[16 * S:57 * S, 6 * S:42 * S, 3]
e = np.array(Image.fromarray(e.astype(np.uint8)).resize((96, 109), Image.LANCZOS)) / 255.
X,Y=390,694;M=np.zeros(im.shape[:2],np.float32);M[Y:Y+109,X:X+96]=e
rng=np.random.default_rng(4);ns=G(rng.random(M.shape).astype(np.float32),(0,0),sigmaX=9,sigmaY=1.3);ns=(ns-ns.mean())/ns.std()
wood=im.mean(2);tex=np.clip(wood/G(wood,(0,0),9),.7,1.35)
slijt=np.clip(.80+.20*ns,.30,1)
cut=np.clip(G(M,(0,0),1)-np.roll(G(M,(0,0),2),(3,3),(0,1)),0,1)     # schaduw linksboven in de groef
hi=np.clip(np.roll(G(M,(0,0),1),(2,2),(0,1))-M,0,1)                  # lichtrand rechtsonder
im*=1-.55*np.clip(G(M,(0,0),1.6)-M,0,1)[...,None]
pig=np.array([60,112,156],np.float32)*tex[...,None]
A=(M*.82*slijt)[...,None];im=im*(1-A)+pig*A
im*=1-.75*(cut*M)[...,None];im+=np.array([22,34,46])*hi[...,None]*.9
# randen: boven en zijkanten zacht, onder het kistje niets
yy,xx=np.mgrid[:878,:878].astype(np.float32);sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
gew=(yy<828)&~((xx>198)&(xx<678)&(yy>232))
C=(60,62,820,832);x0,y0,x1,y1=C;R=x1-x0
f=sm((yy-y0)/95)
low=np.where((xx<162)|(xx>714),1-sm((yy-640)/90),1);cl=G(warm.astype(np.float32),(0,0),.8);low=np.maximum(low,cl)
a=a*f*low;a[829:]=0
n,l,st,_=cv2.connectedComponentsWithStats((a>.05).astype(np.uint8));a[l!=1+st[1:,4].argmax()]=0
o=np.dstack([np.clip(im[...,::-1],0,255),a*255]).astype(np.uint8);P4 = Image.fromarray(o).crop((x0 - 5, y0, x0 - 5 + 770, y0 + 770)); P4.save(os.path.join(ROOT, 'design/gerard1/paneel.png')); print('design/gerard1/paneel.png', P4.size)
