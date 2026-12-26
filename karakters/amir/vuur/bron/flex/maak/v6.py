import json,sys,math,cv2,numpy as np
from bouw3 import *
from plak import riem
from v4 import dis,pm,grijs,buig
fps=30; ST=json.load(open('stok6.json'))
# lijst: (beeld, duur in filmbeelden tot het volgende beeld)
def R_(k,*v): return [k+str(i) for i in v]
SEQ=[('A0',2.5),('A3',1.3),('A4',1.1)]+[(f'A{i}',1.) for i in range(5,17)]+[('A17',1.1),('A18',1.2),('A19',1.4),('A20',2.),('A22',2.5),('A24',2.),('A26',1.5),('A28',1.5),('A30',2.5),('A34',4.),('A40',5.),('A62',1.4),('A63',1.2),('A64',1.1)]+[(f'A{i}',1.) for i in range(65,80)]+[('A82',3.6),('A83',2.),('A84',3.),('A88',9.),('A94',9.),('A100',10.),('A110',8.),('A120',3.)]+[('A82',2.)]+[(f'A{i}',1.2) for i in (79,78,77,76,75,74)]+[('B36',1.6),('B38',2.5),('B42',4.),('B50',5.),('B60',8.),('B80',0.)]
Q=[a for a,_ in SEQ]; T0=[0.]
for _,d in SEQ[:-1]: T0.append(T0[-1]+d)
START=6; N0=int(math.ceil(T0[-1])); P=[0.]*START+[float(np.interp(f,T0,range(len(Q)))) for f in range(N0+1)]; RUST=len(P)-1; P+=[len(Q)-1.]*22
i80=Q.index('A79'); raak=next(n for n,p in enumerate(P) if p>=i80-.1); i62=Q.index('A64'); iB=len(Q)-7; TB=Q.index('A88')
ACH6={f'A{i}' for i in list(range(11,51))+list(range(62,72))+list(range(75,121))}
def fk(a):
    k,v=a[0],int(a[1:])
    if k=='A': return 2 if v<=5 else 1 if v<=8 else 0
    return 2
C_={}
def bron(a):
    im=cv2.imread(f'm6/{a}.png'); x,y,h=ST[a][:3]
    vlug=a[0]=='A' and (5<=int(a[1:])<=20 or 64<=int(a[1:])<=75 or 78<=int(a[1:])<=79)
    # vlug=(a[0]=='A' and 74<=int(a[1:])<=86) or (a[0]=='B' and 13<=int(a[1:])<=31)
    L=lijf('m'+a,im,(x,y,h) if a not in('A75','A76','A77') else (-900.,-900.,0.)); L['x'],L['y'],L['h']=x,y,h; q=L['im']; al=q[...,3]; v=q[...,:3].max(2); Y,X=np.mgrid[:q.shape[0],:q.shape[1]]; z=L['z']
    R_=np.hypot(X-x,Y-y)
    hd=(z==0)&(al>40)&(v>38)&(v<150)
    if vlug:
        bij=(R_<(150 if a in('A73','A74','A75','A13') else 60))&((X<516)|(a not in('A74','A75'))); src=im.max(2); hd|=bij&(z!=1)&(z!=2)&(al>40)&(src>50)&(src<150); v=np.where(bij,np.minimum(src,92),v)
    q[hd,:3]=np.array([44,46,82],np.float32)*(np.clip(v[hd]/82,.3,1.3)[:,None])
    w=(z==0)&(al>40)&(v>=150)&(Y<420); q[w,:3]=np.repeat(q[w,:3].min(1)[:,None]*.35+v[w][:,None]*.65,3,1)
    if a[0]=='A' and int(a[1:])>=77:      # dubbel dikke lijnen van de eindstand terug naar een gewone lijn
        g=im.astype(int); mgt=(g[...,1]<110)&(g[...,2]>150)&(g[...,0]>150); licht=(g.max(2)>62)&~mgt; E=cv2.distanceTransform((~licht).astype(np.uint8),cv2.DIST_L2,5)
        zn=np.zeros(im.shape[:2],np.uint8)
        for p in ([(490,428),(527,428),(522,570),(490,570)],[(598,470),(616,470),(640,575),(606,575)]): cv2.fillPoly(zn,[np.array(p,np.int32)],1)
        kn=cv2.GaussianBlur(np.clip((3.6-E)/1.2,0,1),(0,0),.6); q[...,3]=np.where(zn>0,q[...,3]*np.clip(kn,0,1),q[...,3])
    t,bx,_,_=riem(im); L['heup']=(bx,t+12.); L['fak']=(x,y,h); return L
def B(a):
    if a not in C_: C_[a]=bron(a)
    return C_[a]
FL={}
def flow(i,j):
    if (i,j) not in FL: FL[i,j]=(dis.calc(grijs(B(i)['im']),grijs(B(j)['im']),None),dis.calc(grijs(B(j)['im']),grijs(B(i)['im']),None))
    return FL[i,j]
def tussen(p):
    a=int(p+1e-6); u=p-a
    if Q.index('A5')<=p<=Q.index('A17')+.01 or i62<=p<=i80+1.01 or Q.index('A78',TB)-.2<=p<=len(Q)-7.01: p=float(round(p)); a=int(p); u=0.
    if u<.1 or a+1>=len(Q): i=Q[min(a,len(Q)-1)]; return {**B(i),'id':i}
    if u>.9: return {**B(Q[a+1]),'id':Q[a+1]}
    i,j=Q[a],Q[a+1]; I,J_=B(i),B(j); mix=lambda A,Bb:tuple(x+(y-x)*u for x,y in zip(A,Bb)); dh=(J_['fak'][2]-I['fak'][2]+180)%360-180
    L=dict(fak=(*mix(I['fak'][:2],J_['fak'][:2]),I['fak'][2]+dh*u),heup=mix(I['heup'],J_['heup']),id=i if u<.5 else j); f0,f1=flow(i,j); Y,X=np.mgrid[:f0.shape[0],:f0.shape[1]].astype(np.float32)
    W=lambda q,F,k:cv2.remap(q,X-F[...,0]*k,Y-F[...,1]*k,cv2.INTER_LINEAR); A=W(pm(I['im']),W(f0,f0,u),u); Bq=W(pm(J_['im']),W(f1,f1,1-u),1-u); near=A if u<.5 else Bq
    m=np.where((np.abs(A-Bq).max(2)<46)[...,None],A*(1-u)+Bq*u,near); m[...,:3]/=np.maximum(m[...,3:]/255,1e-3); L['im']=m.clip(0,255)
    mm=lambda k_:W(I[k_].astype(np.float32),W(f0,f0,u),u)>.5 if u<.5 else W(J_[k_].astype(np.float32),W(f1,f1,1-u),1-u)>.5
    L['vin']=mm('vin'); L['huid']=mm('huid'); return L
if __name__=='__main__':
    only=[int(a) for a in sys.argv[1:]]; TR=[]; th=om=0; pk=None; pv=np.zeros(2); print('beelden',len(P),'aan',raak,round(raak/fps,2),'rust',RUST,round(RUST/fps,2))
    for n,p in enumerate(P):
        L=tussen(p)
        if n>=RUST: L=buig(L,1.6*math.sin((n-RUST)/fps*2.4)*min(1,(n-RUST)/12))
        if TB<=p<=TB+4: w=math.sin(math.pi*(p-TB)/4); L=buig(L,2.2*math.sin((p-TB)/4*math.pi*2)*w)
        hx,hy=L['heup']; k=np.array([hx+22,hy-2.]); v=(k-(k if pk is None else pk))*fps; pk=k; ax=(v-pv); pv=v; om+=(-th*95-om*6)/fps-ax[0]*.045+ax[1]*.012; th+=om/fps*8; th=max(-18,min(18,th))
        if only and n not in only: continue
        x,y,h=L['fak']; L['x'],L['y'],L['h']=x,y,h; W=[]
        for bgc in(0.,255.): C=np.full((FH,FW,3),bgc,np.float32); hp=tek(C,L,fk(L['id']),(k[0],k[1],-6+th),1 if n>=raak else 0,L['id'] in ACH6); W.append(C)
        al=1-((W[1]-W[0]).mean(2)/255); rgb=np.where(al[...,None]>0,W[0]/np.maximum(al[...,None],1e-3),0); cv2.imwrite(f'l6/{n:03d}.png',np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
        lm=cv2.warpAffine(L['im'][...,3],np.float32([[S,0,OX],[0,S,OY]]),(FW,FH)) if n>=raak and L['id'][0]=='A' and int(L['id'][1:])>=75 else np.zeros((FH,FW),np.float32); cv2.imwrite(f'l6b/{n:03d}.png',lm.clip(0,255).astype(np.uint8))
        TR.append([float(hp[0]),float(hp[1]),L['id'],n,float(x),float(y),float(hx),float(hy),float(p)])
    if not only: json.dump(dict(raak=raak,rust=RUST,t=TR,n=len(P)),open('track6.json','w'))
