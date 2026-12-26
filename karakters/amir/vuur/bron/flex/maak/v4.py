import json,os,sys,math,cv2,numpy as np
from bouw3 import *
from plak import riem
fps=30
ST={int(k):v for k,v in json.load(open('stok4.json')).items()}
ST[45]=[563,211,13.];ST[53]=[371,500,139.];ST[42][2]=73.
FK={0:2,6:2,12:2,13:2,14:2,15:1,16:1,121:1,123:1,126:2,130:2,136:2,144:2}
# de volgorde uit een clip (e6ee99a2): de eerste, halve zwaai (23 tot 41) en de extra slag (59 tot 97) zijn eruit
Q=[0,12,13,14,15,16,17,18,19,20,21,22,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,58,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,121,123,126,130,144]
ix={i:n for n,i in enumerate(Q)}
# tempo: (tot beeld, plekken per filmbeeld aan het begin, aan het eind)
TEMPO=[(12,.2,.55),(20,.6,.95),(43,.95,1.),(46,.95,.5),(48,.42,.3),(49,.42,.5),(56,1.,1.),(58,.6,.45),(100,1.,.9),(104,.42,.85),(112,.9,.95),(121,.95,.7),(144,.6,.32)]
def tijdlijn():
    P=[0.]*6; p=0.; VAST=[(ix[20],ix[45]),(ix[50],ix[56])]     # snelle stukken: elk beeld precies een keer
    def loop(tot,a,b):
        nonlocal p
        d=tot-p; n=max(1,round(d/((a+b)/2))); g=np.linspace(a,b,n); g*=d/g.sum()
        for x in g: p+=float(x); P.append(p)
        p=float(tot); P[-1]=p
    def stappen(tot):
        nonlocal p
        while p<tot: p+=1.; P.append(p)
    loop(ix[13],.2,.55); loop(ix[20],.6,1.); stappen(ix[45]); loop(ix[46],.75,.6); loop(ix[48],.5,.3); loop(ix[49],.4,.6); loop(ix[50],.75,.95); stappen(ix[56]); loop(ix[58],.5,.5); stappen(ix[100]); loop(ix[104],.4,.85); loop(ix[121],.9,.8); loop(ix[144],.65,.3)
    n=len(P); return P+[len(Q)-1.]*42,n
P,RUST=tijdlijn()
TOP=(next(n for n,p in enumerate(P) if p>=ix[46]-.1),next(n for n,p in enumerate(P) if p>=ix[49]-.1))
raak=next(n for n,p in enumerate(P) if p>=ix[56]-.12)
def bron(i):
    L=None
    im=cv2.imread(f'm/{i:03d}.png'); x,y,h=ST[i][:3]
    if i in(42,): hh=(x,y,95.1)      # de getekende stok staat hier anders dan de fakkel
    else: hh=(x,y,h)
    L=lijf(f'm{i}',im,hh); q=L['im']; a=q[...,3]; v=q[...,:3].max(2); Y,X=np.mgrid[:q.shape[0],:q.shape[1]]
    z=L['z']; bij=(np.hypot(X-x,Y-y)<(125 if i==53 else 52))&(13<=i<=58)
    hd=(z==0)&(a>40)&(v>38)&(v<150)
    if 13<=i<=58:
        b=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int); src=im.max(2); hd|=bij&(z!=1)&(z!=2)&(a>40)&(src>50)&(src<150); v=np.where(bij,np.minimum(src,92),v)
    arm=(np.hypot(X-x,Y-y)<(125 if i==53 else 52))&(13<=i<=58)&(a>70); q[arm,3]=255
    q[hd,:3]=np.array([44,46,82],np.float32)*(np.clip(v[hd]/82,.3,1.3)[:,None])
    ro=(im[...,2]>120)&(im[...,0]>110)&(im[...,1]<.62*im[...,2])&(np.hypot(X-x,Y-y)>60)&(Y<430); q[ro]=0
    w=(z==0)&(a>40)&(v>=150)&(Y<420)&~ro; q[w,:3]=np.repeat(q[w,:3].min(1)[:,None]*.35+v[w][:,None]*.65,3,1)
    t,bx,_,_=riem(im); L['heup']=(bx,t+12.); L['fak']=(x,y,h); return L
C_={}
def B(i):
    if i not in C_: C_[i]=bron(i)
    return C_[i]
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1)
def pm(q): p=q.astype(np.float32).copy(); p[...,:3]*=p[...,3:]/255; return p
def grijs(q): p=pm(q); return (p[...,:3].mean(2)+(255-p[...,3])).clip(0,255).astype(np.uint8)
FL={}
def flow(i,j):
    if (i,j) not in FL: FL[i,j]=(dis.calc(grijs(B(i)['im']),grijs(B(j)['im']),None),dis.calc(grijs(B(j)['im']),grijs(B(i)['im']),None))
    return FL[i,j]
def tussen(p):
    a=int(p+1e-6); u=p-a
    if ix[20]<=p<=ix[45]+.01 or ix[49]<p<ix[56] or ix[58]<p<ix[100]: p=float(round(p)); a=int(p); u=0.
    if u<.12 or a+1>=len(Q): L=B(Q[min(a,len(Q)-1)]); return {**L,'id':Q[min(a,len(Q)-1)]}
    if u>.88: return {**B(Q[a+1]),'id':Q[a+1]}
    i,j=Q[a],Q[a+1]; I,J_=B(i),B(j); mix=lambda A,Bb:tuple(x+(y-x)*u for x,y in zip(A,Bb))
    dh=(J_['fak'][2]-I['fak'][2]+180)%360-180; f=(*mix(I['fak'][:2],J_['fak'][:2]),I['fak'][2]+dh*u); L=dict(fak=f,heup=mix(I['heup'],J_['heup']),id=i if u<.5 else j)
    f0,f1=flow(i,j); Y,X=np.mgrid[:f0.shape[0],:f0.shape[1]].astype(np.float32); 
    W=lambda q,F,k:cv2.remap(q,X-F[...,0]*k,Y-F[...,1]*k,cv2.INTER_LINEAR)
    # stroming op de plek van het tussenbeeld benaderen
    A=W(pm(I['im']),W(f0,f0,u),u); Bq=W(pm(J_['im']),W(f1,f1,1-u),1-u); near,far,k=(A,Bq,u) if u<.5 else (Bq,A,1-u)
    zelfde=np.abs(A-Bq).max(2)<46; m=np.where(zelfde[...,None],A*(1-u)+Bq*u,near); m[...,:3]/=np.maximum(m[...,3:]/255,1e-3); L['im']=m.clip(0,255)
    def mm(k_): 
        return W(I[k_].astype(np.float32),W(f0,f0,u),u)>.5 if u<.5 else W(J_[k_].astype(np.float32),W(f1,f1,1-u),1-u)>.5
    L['vin']=mm('vin'); L['huid']=mm('huid'); return L
def buig(L,op=0.,opzij=0.,hx=0.,hy=0.):
    """zachte verbuiging van het hele lijf vanaf de voeten: op/opzij voor het bovenlijf (hoofd het meest), hx/hy voor de heup; voeten blijven staan"""
    if max(map(abs,(op,opzij,hx,hy)))<.05: return L
    q=pm(L['im']); Y,X=np.mgrid[:q.shape[0],:q.shape[1]].astype(np.float32); HY=L['heup'][1]; g=lambda u:np.clip(u,0,1)**2*(3-2*np.clip(u,0,1))
    ub=lambda y:g((HY-y)/170); uh=lambda y:g((672-y)/(672-HY)); dx=lambda y:opzij*ub(y)+hx*uh(y); dy=lambda y:-op*ub(y)+hy*uh(y)
    mx=(X-dx(Y)).astype(np.float32); my=(Y-dy(Y)).astype(np.float32); w=lambda a:cv2.remap(a,mx,my,cv2.INTER_LINEAR)
    q=w(q); q[...,:3]/=np.maximum(q[...,3:]/255,1e-3); x,y,h=L['fak']; M=dict(L); M['im']=q.clip(0,255); M['vin']=w(L['vin'].astype(np.float32))>.5; M['huid']=w(L['huid'].astype(np.float32))>.5
    M['fak']=(float(x+dx(y)),float(y+dy(y)),h+op*.3); M['heup']=(L['heup'][0]+hx,HY+hy); return M
if __name__=='__main__':
    only=[int(a) for a in sys.argv[1:]]; TR=[]; th=om=0; pk=None; pv=np.zeros(2)
    print('filmbeelden',len(P),'aan op',raak,round(raak/fps,2),'weer stil op',RUST,round(RUST/fps,2))
    for n,p in enumerate(P):
        L=tussen(p)
        # bovenin: gewicht zakt door naar het achterste been, borst gaat verder open; loopt door tot de slag begint (heup zet in)
        if TOP[0]<=n<=TOP[1]+3:
            u=np.clip((n-TOP[0])/(TOP[1]-TOP[0]),0,1); g_=u*u*(3-2*u); uit=np.clip((TOP[1]+3-n)/3,0,1) if n>TOP[1] else 1.; hf=np.clip((TOP[1]+1-n)/3,0,1) if n>TOP[1]-2 else 1.   # de heup gaat eerder terug dan de schouders
            L=buig(L,5*g_*uit,7*g_*uit,(9*g_)*hf-3*(1-hf)*uit,4*g_*hf)
        # na het aangaan: het lijf veert dieper door naar de volgende stand
        if L['id']==58: j=n-raak; L=buig(L,-4.5*max(0,j),-5.*max(0,j))
        if L['id'] in(100,) and p<=ix[100]+.02: L=buig(L,3.,3.)
        if n>=RUST: L=buig(L,1.7*math.sin((n-RUST)/fps*2.4)*min(1,(n-RUST)/12))
        hx,hy=L['heup']; k=np.array([hx+22,hy-2.]); v=(k-(k if pk is None else pk))*fps; pk=k; ax=(v-pv); pv=v; om+=(-th*95-om*6)/fps-ax[0]*.045+ax[1]*.012; th+=om/fps*8; th=max(-18,min(18,th))
        if only and n not in only: continue
        x,y,h=L['fak']; L['x'],L['y'],L['h']=x,y,h; fk=FK.get(L['id'],0); W=[]
        for bgc in(0.,255.): D=np.full((FH,FW,3),bgc,np.float32); hp=tek(D,L,fk,(k[0],k[1],-6+th),1 if n>=raak else 0,False); W.append(D)
        al=1-((W[1]-W[0]).mean(2)/255); rgb=np.where(al[...,None]>0,W[0]/np.maximum(al[...,None],1e-3),0); cv2.imwrite(f'l4/{n:03d}.png',np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8),[1 and cv2.IMWRITE_PNG_COMPRESSION,1])
        TR.append([float(hp[0]),float(hp[1]),L['id'],n,float(x),float(y),float(hx),float(hy),float(p)])
    if not only: json.dump(dict(raak=raak,rust=RUST,t=TR,n=len(P)),open('track4.json','w'))
