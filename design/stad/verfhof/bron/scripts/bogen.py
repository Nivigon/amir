from stof import *
PA=324; W=1732; T=36; H=T+392          # T: stuk dat achter het dek verdwijnt
CX=[339,742,1142,1539]; HB=158; TOP=T+44; SP=T+168; Y,X=np.mgrid[0:H,0:W].astype(np.float32)
nx=ruis(H,W,14,3)*1.5+ruis(H,W,50,4)*2.2
def opening(cx,hb,top,sp,foot=H+50):
    d=np.abs(X+nx-cx)/hb; b=sp-(sp-top)*np.clip(1-np.clip(d,0,1)**2.0,0,1)**.62*1.0-10*np.clip(1-d*3.2,0,1)      # licht gepunt
    return ((d<1)&(Y+nx*.6>b)).astype(np.uint8)
O=np.zeros((H,W),np.uint8); I=O.copy()
for c in CX: O|=opening(c,HB,TOP,SP); I|=opening(c+9,HB-19,TOP+15,SP+6)
I&=O
# voorvlak
F=leem(H,W,40,310); ln=ruis(H,W,120,7); F*=(1+.035*ln)[...,None]
# bakstenen ring: rechte metselstrook, om de boog gebogen
n=cv2.distanceTransform(1-O,cv2.DIST_L2,5); RB=33; ring=np.zeros((H,W),np.float32); Rk=np.zeros((H,W,3),np.float32)
for i,c in enumerate(CX):
    st=metsel(700,60,bw=60,bh=19,seed=20+i,kleur=(112,142.5,158),spr=(8,.9,1.6),voeg=1.8)      # hoogte = langs de boog
    ang=np.arctan2(X-c,(SP+30)-Y); s=(ang*(HB+16)*.86+350); m=(np.abs(X-c)<HB+RB+14)&(Y<SP+34); mx=np.where(m,n+8,0); r=cv2.remap(st,mx.astype(np.float32),np.where(m,s,0).astype(np.float32),cv2.INTER_LINEAR); Rk=np.where(m[...,None],r,Rk)
    d=RB+ruis(H,W,16,40+i)*3.2+ruis(H,W,44,50+i)*5; ring=np.maximum(ring,(m&(n<d)&(Y+ruis(H,W,20,60+i)*9<SP+18)).astype(np.float32))
# baksteen bij de voeten
Ms=metsel(H,W,bw=54,bh=23,seed=5,kleur=(111,142.5,158),spr=(8,.9,1.6),voeg=1.9); rr=np.random.default_rng(12); vt=np.zeros((H,W),bool)
for c in [70,150,540,560,942,1340,1345,1712]: h_=rr.uniform(55,165); b_=rr.uniform(45,95); vt|=(H-Y)<h_*np.clip(1-np.abs(X+ruis(H,W,18,int(c))*7-c)/b_,0,1)+ruis(H,W,12,int(c)+1)*6-4
st=np.maximum(ring,vt.astype(np.float32)); sm=np.clip((cv2.GaussianBlur(st,(0,0),1.1)-.4)/.2,0,1); Bk=np.where(ring[...,None]>0,Rk,Ms)
dk=np.clip(cv2.GaussianBlur(sm,(0,0),2.4)-sm,0,1); F=F*(1-.6*dk[...,None]); lip=np.clip(np.roll(sm,2,0)-sm,0,1); F=F*(1+.10*lip[...,None]); Fr=F*(1-sm[...,None])+Bk*sm[...,None]
# balkkoppen onder het dek
for i,x in enumerate(range(60,W,116)):
    bx,by=[(294,152),(384,152),(574,152),(665,152),(294,556),(574,556),(665,556),(203,556)][i*3%8]; p=GV[by-34:by+96,bx-34:bx+38]*np.array([.97,.99,1.01]); h,w=p.shape[:2]; pm=np.zeros((h,w),np.float32); pm[7:-22,8:-8]=1; pm=cv2.GaussianBlur(pm,(0,0),3.6)[...,None]; y0=T-24+(0); x0=x-w//2
    if x0<0 or x0+w>W: continue
    ow=1-cv2.GaussianBlur(sm[y0+30:y0+30+0+1,x0:x0+w],(1,1),0) if False else 1; Fr[max(0,y0):y0+h,x0:x0+w]=(Fr[max(0,y0):y0+h,x0:x0+w]*(1-pm)+p*pm)
# licht op het voorvlak: schaduw van het dek, zachte rand langs de opening
sh=.52+.48*np.clip((Y-T+6)/74,0,1)**.75; sh*=1-.10*np.clip((Y-(H-40))/40,0,1); ed=np.exp(-n/3.); Fr=Fr*(sh*(1+.13*ed*(Y>SP)))[...,None]; Fr=Fr*(1-.45*np.clip(1-n/1.8,0,1))[...,None]
Fr*=np.array([.95,.985,1.02])
# dagkant en onderkant van de boog, in de schaduw
S=leem(H,W,700,900)*.62+Ms*.38; di=cv2.distanceTransform(1-I,cv2.DIST_L2,5); lt=.30+.22*np.clip(1-di/22,0,1)+.12*np.clip((Y-SP)/200,0,1); S=S*lt[...,None]*np.array([.98,.95,.96]); S=S*(1-.5*np.clip(1-di/1.6,0,1))[...,None]
C=np.where(O[...,None]>0,S,Fr); a=1-I.astype(np.float32); a=cv2.GaussianBlur(a,(3,3),0); aO=cv2.GaussianBlur(O.astype(np.float32),(3,3),0)[...,None]; C=Fr*(1-aO)+S*aO
bogen=np.dstack([C*a[...,None],a*255]); bew('los/brug/bogen.png',bogen)
# ---------------------------------------------------------------- het zonnige hofje erachter
YB=T+176                                                                   # voet van de achterwand
A=np.zeros((H,W,3),np.float32); w_=leem(H,W,260,40,sch=205)*np.array([.98,1.0,1.02]); wm=metsel(H,W,bw=33,bh=14,seed=77,kleur=(118,141,157),spr=(7,.8,1.5),voeg=1.4)
bt=np.zeros((H,W),bool)
for c,h_,b_ in((210,60,80),(560,38,60),(900,70,90),(1330,46,80),(1640,74,90)): bt|=(YB-Y)<h_*np.clip(1-np.abs(X+ruis(H,W,14,int(c)+5)*6-c)/b_,0,1)+ruis(H,W,10,int(c)+6)*4-3
bs=np.clip((cv2.GaussianBlur(bt.astype(np.float32),(0,0),1)-.4)/.2,0,1)[...,None]; w_=w_*(1-bs)+wm*bs
A[:]=w_*1.14
# vloer: bestrating in perspectief
YH=YB-104.; k=np.where(Y>YB,1/np.maximum(Y-YH,1),0); PX=(X-W/2)*k*330+2800; PY=k*330*330/ .9
pl=metsel(1500,5600,bw=170,bh=92,seed=31,kleur=(165,141,161),spr=(8,1.0,2.2),voeg=1.9); PY=PY-PY[int(H-1),0]+60; dY=np.abs(np.gradient(PY,axis=0)); dX=k*330; pl2=cv2.GaussianBlur(pl,(0,0),.8); fl=sum(cv2.remap(pl2,(PX+dX*a).clip(0,5599).astype(np.float32),np.clip(PY+dY*b,0,1499).astype(np.float32),cv2.INTER_LINEAR) for a in(-.3,.3) for b in(-.42,-.21,0,.21,.42))/10
fl=cv2.GaussianBlur(fl,(0,0),.5); m=(Y>YB)[...,None]; A=np.where(m,fl*1.06,A); print('PY',PY[YB+1,0],PY[H-1,0])
A*=(1-.35*np.exp(-np.abs(Y-YB)/5.))[...,None]
# deurtje, rek, putten, kruiken
d=GV[1035:1505,318:632].copy(); dh=118; d=cv2.resize(d,(int(314*dh/470),dh),interpolation=cv2.INTER_AREA); dm=np.ones(d.shape[:2],np.float32); dm[:4]=0; dm[:,:5]=0; dm[:,-5:]=0; dm=cv2.GaussianBlur(dm,(0,0),2)[...,None]; x0=742-20; y0=YB+2-dh; r=A[y0:y0+dh,x0:x0+d.shape[1]]; g=(d[...,1:2]>d[...,2:3]+6)&(d[...,1:2]>40); d=np.where(g,np.array([30,34,44.]),d); r[:]=r*(1-dm)+d*1.08*dm
SH=np.zeros((H,W),np.float32)
def voet(cx,y,w,h,f=.5): cv2.ellipse(SH,(int(cx),int(y)),(int(w),int(h)),0,0,360,f,-1)
rek=sch_(laad('los/aankleding/droogrek.png'),128/562); rx,ry=1182,YB+34; voet(rx+16,ry-2,78,6,.45)
P_=[('put_rand','nacht',846-96,T+262,172),('put_rand','licht',1236,T+250,156),('put_rand_oker','oker',1588,T+264,176),('put_rand','indigo',402,T+270,170)]
for _,_,cx,cy,w in P_: voet(cx+8,cy+10,w*.52,w*.17,.4)
kr=laad('sp/voetdecor.png')[382:590,1117:1254]; print('kruik',kr.shape,kr[...,3].max()); kx=((1066,T+266,.46),(1112,T+276,.35))
for x,y,f in kx: voet(x+16,y-3,88*f,18*f,.5)
A*=(1-cv2.GaussianBlur(SH,(0,0),3.5))[...,None]
op(A,rek,rx-rek.shape[1]/2,ry-rek.shape[0])
for r_,v,cx,cy,w in P_:
    for z in(r_,'put_verf_'+v): o=laad(f'los/putten/{z}.png'); o=sch_(o,w/o.shape[1]); op(A,o,cx-w/2,cy-o.shape[0]/2)
for x,y,f in kx: o=sch_(kr,f*1.25); op(A,o,x-o.shape[1]/2,y-o.shape[0]*.97)
# schaduw: de brug valt over de voorste strook, een huis over de linkerhoek
s1=np.clip((Y-(H-88+ruis(H,W,60,90)*1.5))/3,0,1); s2=np.clip((X*-.62+520-(Y-T))/4,0,1); A0=A.copy()
for nm,SS in(('achterhof_nacht',np.clip((Y-(H-120))/110,0,1)*.55),('achterhof',np.clip(np.maximum(s1,s2*.86),0,1))):
    A=A0.copy(); s=SS[...,None]; A=A*(1-s)+A*np.array([.60,.52,.47])*s
    hz=np.where(Y<=YB,.13,.13*np.clip(1-(Y-YB)/170,0,1))[...,None]; A=A*(1-hz)+np.array([176,196,212.])*hz
    bew(f'los/brug/{nm}.png',np.dstack([A.clip(0,255),np.full((H,W),255.)]))
# dek uit het spel
G=laad('sp/design_stad_galerij.png'); f=PA/450; print('dek',f)
mid=G[:,890:1093]; reeks=np.hstack([mid]*13); D=sch_(reeks,f)[:,:W]
Z2=np.zeros((H+170,W,4),np.float32); op(Z2,laad('los/brug/achterhof.png'),0,170); Z2[:170+T]=0; op(Z2,laad('los/brug/bogen.png'),0,170); op(Z2,D,0,170+T-int(205*f)); Z=np.zeros((H+170,W,4),np.float32); Z[...,:3]=np.array([215,160,110.]); Z[...,3]=255
op(Z,laad('los/brug/achterhof.png'),0,170); op(Z,laad('los/brug/bogen.png'),0,170); op(Z,D,0,170+T-int(205*f)); 
bew('los/tmp_brug.png',np.dstack([Z[60:,:,:3],np.where(np.arange(60,H+170)[:,None]<170+T-int(205*f)+2,0,255)*np.ones((1,W))]) if False else Z2)
cv2.imwrite('z35.png',Z[...,:3].clip(0,255).astype(np.uint8))

bew('los/brug/brug_dek.png',sch_(mid,f))
Z=Z[...,:3].clip(0,255); cv2.imwrite('los/bogen_en_hofje.png',Z[40:].astype(np.uint8))
