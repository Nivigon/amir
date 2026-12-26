import cv2,numpy as np,json
from bouw3 import H as H0
MG=(255,0,255)
def laad(i):
    q=cv2.imread(f'f/{i}.png')[:700]; o=np.full((760,900,3),MG,np.uint8); o[40:40+q.shape[0],100:100+q.shape[1]]=q; return o   # ruimte eromheen
def soorten(q):
    b,g,r=[q[...,k].astype(int) for k in range(3)]; bg=(r>150)&(b>150)&(g<110)&(abs(r-b)<70)
    blauw=(b>90)&(b>1.35*g)&(b>1.8*r)&~bg; oranje=(r>150)&(b<60)&(g>60)&(g<160)&(r>1.5*g); groen=(g>1.35*np.maximum(r,b))&(g>60)&(g<175); stok=(g>175)&(r<110)&(b<110)
    return bg,blauw,oranje,groen,stok
def grootste(m):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8)); return l==1+s[1:,4].argmax()
def riem(q):
    _,_,_,g,_=soorten(q); g=grootste(cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)))); w=np.array([np.ptp(np.where(r)[0])+1 if r.any() else 0 for r in g]); y=np.where(w>50)[0]; t=y[0]; m=g[t:t+30]; x=np.where(m.any(0))[0]; return t,(x.min()+x.max())/2,x.max()-x.min(),g
# hoofd uit de idle (beeld c008), met kin en een stukje hals
K=laad('c008'); kb=soorten(K)[0]; P=np.array([[515,205],[560,200],[618,225],[622,290],[606,306],[596,326],[566,332],[560,318],[532,317],[515,290],[510,240]],np.int32); KM=np.zeros(K.shape[:2],np.uint8); cv2.fillPoly(KM,[P],1); KM&=(~kb).astype(np.uint8)
KM=grootste(cv2.morphologyEx(KM,cv2.MORPH_OPEN,np.ones((3,3)))).astype(np.uint8)
HOOFD={'a028':((257+100,180+40),(300,222,49,58)),'a030':((273+100,165+40),(317,212,50,56)),'a031':((276+100,161+40),(320,207,50,56))}
def boven(i):
    q=laad(i)
    if i in HOOFD:
        (lx,ty),(ex,ey,rx,ry)=HOOFD[i]; E=np.zeros(q.shape[:2],np.uint8); cv2.ellipse(E,(ex+100,ey+40),(rx,ry),0,0,360,1,-1); ys,xs=np.where(KM); dx,dy=lx-xs.min(),ty-ys.min()
        o=q.copy(); o[E>0]=MG; o[ys+dy,xs+dx]=K[ys,xs]; q=o
    return q
B=laad('d056'); bt,bx,bw,bg_=riem(B)
def benen():
    q=B.copy(); bg,bl,o,g,s=soorten(q); Y,X=np.mgrid[:q.shape[0],:q.shape[1]]
    m=grootste(cv2.dilate((bl|o).astype(np.uint8),np.ones((5,5))))|(Y>572); m&=~bg; m|=bg_&(Y>bt+12)
    v=cv2.dilate((bg_|((Y<bt+45)&(q.max(2)<60))).astype(np.uint8),np.ones((7,7)))>0; v&=m&(Y<560); q=cv2.inpaint(q,v.astype(np.uint8),5,cv2.INPAINT_TELEA) if 0 else q; q[v&(Y<560)]=(188,92,2)
    q[~m]=MG; return q
BEN=benen()
def maak(i,dx=0,dip=0,rot=0):
    """bovenlijf van beeld i op de staande benen van d056; de voeten blijven pixel voor pixel staan. dip: zoveel zakt de heup, dx: opzij"""
    q=boven(i); t,x,w,g=riem(q); bg,bl,o,_,s=soorten(q); o&=np.arange(q.shape[0])[:,None]>t+45; Y,X=np.mgrid[:q.shape[0],:q.shape[1]].astype(np.float32)
    broek=cv2.dilate((bl|o).astype(np.uint8),np.ones((7,7)))>0; m=~bg&~broek; m|=~bg&(Y<t+34)&~(bl|o); m|=cv2.dilate(g.astype(np.uint8),np.ones((5,5)))>0; m&=~bg&~(bl|o)
    # voeten en losse resten van de broek weg: alleen wat aan het bovenlijf vastzit
    m|=s; n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))); hoofd=np.argmax([0]+[st[k,4] for k in range(1,n)]); ok=l==hoofd
    for k in range(1,n):
        if k!=hoofd and st[k,1]+st[k,3]<t+135 and (st[k,4]>60) and (s[l==k].mean()>.3): ok|=l==k
    m&=cv2.dilate(ok.astype(np.uint8),np.ones((3,3)))>0
    M=cv2.getRotationMatrix2D((float(x),float(t+15)),rot,1); M[0,2]+=bx-x+dx; M[1,2]+=bt-t+dip
    U=cv2.warpAffine(q,M,(900,760),flags=cv2.INTER_CUBIC,borderValue=MG); mm=cv2.warpAffine((m*255).astype(np.uint8),M,(900,760))
    y0,y1=bt+15.,598.; u=np.clip((Y-(y0+dip))/(y1-y0-dip),0,1); sy=np.where(Y<y0+dip,Y-dip,np.where(Y<y1,y0+u*(y1-y0),Y)); buig=np.sin(np.pi*np.clip(u,0,1))*dip*.55; sx=X-dx*(1-u)*(1-u)*(1+2*u)+buig
    L=cv2.remap(BEN,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderValue=MG) if dip or dx else BEN.copy()
    a=(mm/255.)[...,None]; out=(L*(1-a)+U*a).round().clip(0,255).astype(np.uint8)
    return out,M
