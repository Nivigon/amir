#!/usr/bin/env python3
"""De Heavy Iron Torch: knipt de ijzeren korf uit het Grok-beeld in lagen (achterkant, kolen, voorkant) en bakt de vijf kantelstanden.

    python3 tools/vuuramir/korf.py [map]

Schrijft naar karakters/amir/vuur/items/ (of de map): zwaar_N.webp (brandend), zwaar_N_uit.webp (de kolen smeulen) en
zwaar_N_korf.webp (de voorste spijlen, die gaan over de vlam). Drukt de maten af voor VA.korf in index.html.
Daarna: node tools/zwarefakkel_icoon.js en python3 tools/gen-offline-manifest.py. Vereist: opencv-python-headless, numpy, Pillow.
"""
import os, sys
import cv2, numpy as np
from PIL import Image
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); UIT=sys.argv[1] if len(sys.argv)>1 else os.path.join(REPO,'karakters/amir/vuur/items')
SRC=os.path.join(REPO,'karakters/amir/vuur/bron/heavy_iron_torch/ijzeren_korf_4acc4707-6b00-4ca9-bae6-3c77ce576a66.jpg')
SC=.0897; OS=3.2258; GREEP=1247; KOOL=400; AX=576.7; HOEK=[0,16,33,53,69]
im=cv2.imread(SRC).astype(np.float32); im=np.vstack([im[:900],im[1003:],np.full((103,im.shape[1],3),252,np.float32)])   # steel iets korter, zodat zijn bereik gelijk blijft
_y,_x=np.mgrid[0:im.shape[0],0:im.shape[1]].astype(np.float32); _f=1+.24*np.clip((_y-655)/6,0,1); im=cv2.remap(im,((_x-AX)/_f+AX).astype(np.float32),_y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)   # steel, kragen en greep dikker
H,W=im.shape[:2]
mn=im.min(2); wit=(mn>225).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(wit,connectivity=4); wit=np.isin(l,[k for k in range(1,n) if st[k,4]>60])
d=cv2.distanceTransform((~wit).astype(np.uint8),cv2.DIST_L2,5)
al=np.where(wit,0,np.where(d<4,np.clip((250-mn)/215,0,1),1)).astype(np.float32)
rgb=np.clip((im-(1-al[...,None])*252)/np.maximum(al[...,None],.05),0,255); rgb[al<.02]=0
G=lambda P:np.int32([[(320+x/2)*8,(50+y/2)*8] for x,y in P]); SP=lambda P:[(1027-x,y) for x,y in P]
def pol(*PP):
    m=np.zeros((H,W),np.uint8)
    for P in PP: cv2.fillPoly(m,[G(P)],255,cv2.LINE_AA,3)
    return m.astype(np.float32)/255
O=[(270,76),(235,80),(190,108),(155,160),(118,225),(85,310),(58,420),(50,510),(58,610),(84,700),(112,770),(145,845),(195,915),(265,995),(325,1060),(335,1090),(395,1090),(388,1050),(342,970),(275,880),(205,780),(170,690),(152,600),(149,500),(156,430),(170,365),(206,275),(230,200),(255,150),(281,122),(281,92)]
I=[(392,178),(365,167),(338,176),(306,220),(281,280),(258,370),(246,480),(246,600),(261,700),(286,800),(326,900),(366,1010),(386,1090),(467,1092),(463,1030),(429,950),(394,860),(364,760),(346,650),(342,530),(349,430),(369,340),(389,270),(401,210)]
R1=[(75,251),(46,310),(56,352),(85,366),(170,361),(270,354),(400,353),(650,353),(860,361),(945,366),(982,320),(964,256),(910,248),(860,261),(640,258),(400,258),(160,264),(110,251)]
R2=[(84,756),(91,812),(106,844),(150,852),(200,845),(300,849),(370,853),(650,853),(730,849),(830,845),(880,852),(939,839),(947,766),(925,744),(850,761),(640,776),(380,776),(180,761),(100,744)]
B=[(342,190),(385,34),(440,42),(434,190),(410,262),(406,440),(392,520),(338,545)]
C=[(396,480),(426,440),(485,406),(570,422),(618,465),(642,530),(700,560),(755,562),(808,590),(842,690),(835,740),(840,790),(760,900),(640,1015),(560,1040),(470,1040),(380,1015),(280,910),(195,790),(183,690),(203,605),(250,566),(345,536),(380,530)]
yy=np.arange(H)[:,None]; onder=(yy>=50+1062/2).astype(np.float32)
band=np.maximum(onder,pol([(460,1015),(565,1015),(565,1070),(460,1070)]))
fm=np.maximum(np.maximum(pol(O,SP(O),I,SP(I),R1,R2),band),0); voor=np.dstack([rgb,al*fm])
bm=pol(B,SP(B),R1,R2)*(1-onder); achter=np.dstack([rgb*.62,al*np.where(pol(R1,R2)>.5,pol(R1,R2),bm)])
tip=pol(B,SP(B))*(yy<50+262/2); am=np.maximum(np.maximum(pol(O,SP(O),I,SP(I),R1,R2),tip)*(1-onder),0); achterK=np.dstack([rgb*.62,al*am])
cm=pol(C); vul=((fm>.3)|(pol(B,SP(B))>.3)|(al<.9)).astype(np.uint8)*255; vul[cm<.02]=0
kool=cv2.inpaint(np.where(cm[...,None]>0,rgb,20).astype(np.uint8),vul,5,cv2.INPAINT_TELEA).astype(np.float32)
def gloei(k):    # brandend: de naden tussen de kolen gloeien, de vlakken blijven donker
    L=k.mean(2); naad=np.clip((19-cv2.GaussianBlur(L,(0,0),2.2))/9,0,1)
    y=np.clip((yy-250)/330,0,1); warm=.62+.38*y
    basis=np.dstack([L*.45+6,L*.62+12,L*1.15+46])                     # BGR, donkerrood
    heet=np.float32([48,138,250]); z=(naad*warm)[...,None]*.88
    r=basis*(1-z)+heet*z; kern=np.clip((naad-.75)/.25,0,1)[...,None]*.35*y[...,None]; return r*(1-kern)+np.float32([130,214,255])*kern
rand=np.clip(cv2.distanceTransform((cm>.5).astype(np.uint8),cv2.DIST_L2,5)/7,0,1)[...,None]
def laag(k): return np.dstack([k*rand+np.float32([10,10,12])*(1-rand),cm])
smeul=gloei(kool)*np.float32([.55,.42,.72])*.62+kool*.38
KOOLL={'uit':laag(smeul),'aan':laag(gloei(kool))}
# halve breedte per rij: het voorwerp is rond om zijn as
Rr=np.zeros(H,np.float32)
for y in range(H):
    x=np.where(voor[y,:,3]>.5)[0]
    if len(x): Rr[y]=max(AX-x[0],x[-1]-AX)
Rr=cv2.GaussianBlur(Rr[:,None],(1,0),5)[:,0] if False else np.convolve(np.pad(Rr,12,mode='edge'),np.ones(25)/25,'valid')
RV=Rr.copy(); RV[:112]=RV[112]
vi=np.arange(0,H-1,1/5.,dtype=np.float32); ui=np.arange(300,854,1/1.6,dtype=np.float32); MX,MY=np.meshgrid(ui,vi)
def warp(L,t,s,PH,PW,k,bol=False):
    # t: kanteling naar de kijker; s=+1 voorkant, -1 achterkant. Elk punt op zijn plek, het voorste wint; vier keer zo groot, dus daarna glad
    c,sn=np.cos(t),np.sin(t); out=np.zeros((PH,PW,4),np.float32); q=np.dstack([L[...,:3],L[...,3]*255])
    M=cv2.remap(q,MX,MY,cv2.INTER_LINEAR); u=MX-AX; v=MY-GREEP; R=np.interp(MY,np.arange(H),RV)
    if bol: Y=(KOOL-GREEP)*c+(MY-KOOL)*(.25*c+.75); z=u*0
    else: z=s*R*np.sqrt(np.maximum(1-(u/np.maximum(R*np.where(MY<590,.8,1),1))**2,0)); Y=v*c+z*sn
    D=z*c-v*sn; ok=M[...,3]>127; X=np.round(u[ok]*k+PW/2).astype(int); Y=np.round(Y[ok]*k+OY).astype(int); o=np.argsort(D[ok],kind='stable')
    C=np.dstack([M[...,:3],M[...,3]*0+1])[ok]; X,Y,C=X[o],Y[o],C[o]; g=(X>=0)&(X<PW)&(Y>=0)&(Y<PH); out[Y[g],X[g]]=C[g]; return out
def over(a,b): return b+a*(1-b[...,3:])
K4=OS*SC*4; PW=int(520*K4)//8*8; OY=int(1450*K4); PH=int(1800*K4)//8*8
if __name__=='__main__':
    os.makedirs(UIT,exist_ok=True); M=[]
    for i,h in enumerate(HOEK):
        t=np.radians(h); Va=warp(achterK if i else achter,t,-1,PH,PW,K4); dk=np.zeros((PH,PW,4),np.uint8); cv2.ellipse(dk,(PW//2,int(OY+(590-GREEP)*np.cos(t)*K4)),(int(96*K4),int(96*np.sin(t)*K4)+1),0,0,360,(22,20,19,1),-1); Va=over(Va,dk.astype(np.float32)); Vv=warp(voor,t,1,PH,PW,K4)
        vm=voor.copy(); vm[...,3]*=(1-onder); Vk=warp(vm,t,1,PH,PW,K4)
        uit={s:over(over(over(Va,warp(KOOLL[s]*(np.float32([1,1,1,1]) if 1 else 0)*np.dstack([np.ones((H,W,3)),(yy>390)*np.ones((H,W))]).astype(np.float32),t,.85,PH,PW,K4)),warp(KOOLL[s],t,1,PH,PW,K4,True)),Vv) for s in KOOLL}
        a=np.where(uit['aan'][...,3]>.02); y0,y1=a[0].min()//4*4,-(-a[0].max()//4)*4+4; x0,x1=a[1].min()//4*4,-(-a[1].max()//4)*4+4
        def bew(P,n):
            P=cv2.resize(P[y0:y1,x0:x1],None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); q=np.dstack([P[...,:3]/np.maximum(P[...,3:],1e-3),P[...,3]*255]).clip(0,255).astype(np.uint8); Image.fromarray(q[...,[2,1,0,3]]).save(os.path.join(UIT,n),quality=94,method=6,alpha_quality=100); return P.shape
        s=bew(uit['aan'],f'zwaar_{i}.webp'); bew(uit['uit'],f'zwaar_{i}_uit.webp'); bew(Vk,f'zwaar_{i}_korf.webp')
        M.append([round(s[1]/OS,2),round(s[0]/OS,2),round(float((PW/2-x0)/4/OS),2),round(float((OY-y0)/4/OS),2)])
    print('korf:',M)
