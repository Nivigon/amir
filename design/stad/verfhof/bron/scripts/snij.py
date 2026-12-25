import os,json
from heel import *
src=open('pilaar.py').read(); src=src[:src.index("if __name__")].replace("[c+q for c in PC for q in(-62,0,62)]","[]"); exec(src)
BW,BH=5950,3060; DK=164
ST=laad('sp/design_stad_straat.png')[46:312]; ST=sch_(ST,324/318); SN=ST.shape[1]
def straat(x0,x1,h=None,rafel=False):
    r=np.hstack([ST]*(BW//SN+2))[:,x0:x1].copy(); r=r if h is None else r[:h]
    if rafel:
        l=cv2.GaussianBlur(cv2.cvtColor((r[...,:3]).clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),2.5); zoek=l[118:h]; rij=118+np.argmin(zoek+np.linspace(0,6,h-118)[:,None],0).astype(np.float32); rij=cv2.GaussianBlur(cv2.medianBlur(rij[None].astype(np.float32),5) if False else rij[None],(7,1),0)[0]; r*=np.clip(rij[None]+1-np.arange(h)[:,None],0,1)[...,None]
    return r
G0=1980; X_=lambda m:int(m*mk)
LG=[]; OUT='snij/'; os.makedirs(OUT,exist_ok=True); nu=[None]
def laag(naam):
    global Z
    if nu[0]:
        ys=np.where(Z[...,3].max(1)>1)[0]; xs=np.where(Z[...,3].max(0)>1)[0]; y0,y1,x0,x1=int(ys[0]),int(ys[-1])+1,int(xs[0]),int(xs[-1])+1; bew(OUT+nu[0]+'.png',Z[y0:y1,x0:x1]); LG.append(dict(laag=nu[0],x=x0,y=y0,b=x1-x0,h=y1-y0)); print(LG[-1],flush=True)
    nu[0]=naam; Z=np.zeros((BH,BW,4),np.float32)
def donker(a,b,c,d,m): Z[a:b,c:d,:3]*=(1-m)[...,None]; Z[a:b,c:d,3]=255-(255-Z[a:b,c:d,3])*(1-m)
laag('_achtergrond'); v=np.clip(np.arange(BH)/G0,0,1)[:,None,None]; Z[...,:3]=np.array([196,120,58.])*(1-v)+np.array([226,190,150.])*v; Z[...,3]=255
def waas(o,h,k=(205,196,186)): o=o.copy(); o[...,:3]=o[...,:3]*(1-h)+np.array(k)*h*o[...,3:]/255; return o
def schaduw(x0,x1,y0,y1,f=.45,s=9,klem=None):
    p=int(s*3); a=max(0,y0-p); b=min(BH,y1+p); c=max(0,x0-p); d=min(BW,x1+p); m=np.zeros((b-a,d-c),np.float32); m[y0-a:y1-a,x0-c:x1-c]=f; m=cv2.GaussianBlur(m,(0,0),s)
    if klem is not None: m[:max(0,klem-a)]=0
    donker(a,b,c,d,m)
# verte uit het spel
pal=laad('nw/design__stad__paleis.png'); op(Z,waas(sch_(pal,.95),.42),1330,G0+20-int(1028*.95))
mo=laad('nw/design__stad__verte__moskee.png'); op(Z,waas(sch_(mo,1.5),.45),3560,G0+30-int(488*1.5))
rg=np.random.default_rng(4); x=-60
for lag,(sc,hz) in enumerate(((1.55,.40),(1.9,.20))):
    x=-100-lag*170
    while x<BW: q=laad(f'nw/design__stad__verte__daken_0{rg.integers(1,5)}.png'); s=sc*rg.uniform(.85,1.2); q=sch_(q,s); q=q[:,::-1] if rg.random()<.5 else q; op(Z,waas(q,hz),x,G0+36-q.shape[0]+lag*10); x+=int(q.shape[1]*.93)
# straat links en rechts, met de ondergrond uit het spel
ond=cv2.imread('sp/design_stad_straat_onder.png').astype(np.float32); ond=np.dstack([ond,np.full(ond.shape[:2],255,np.float32)])
def grond(x0,x1,y): 
    for yy in range(y,BH,ond.shape[0]-4):
        for xx in range(x0,x1,ond.shape[1]): op(Z,ond[:,:max(0,min(ond.shape[1],x1-xx))]*np.array([.8,.8,.8,1]),xx,yy)
YH=G0+DK+392-6                       # voet van de achterwand van de hof
VH=190; YV=YH+VH                         # diepte van de hofvloer
grond(0,BW,YV+60); grond(0,X_(135),G0+240); grond(BW-X_(135),BW,G0+240)
# huizen aan de rand
for n,x0,fl in(('g_koopman',-330,0),('g_gewoon',BW-660,0)):
    q=laad(n+'.png'); dr=sch_(laad('nw/design__deur__deur_00.png')[:432,102:],1.0); q=sch_(q,PA/318); op(Z,q,x0,G0+6-q.shape[0])
    dw=int(225*PA/318); d_=cv2.resize(dr,(dw+8,int(432*PA/318)),interpolation=cv2.INTER_AREA); op(Z,d_,x0+int(365*PA/318)-(26 if 'koop' in n else 22),G0+5-d_.shape[0])
laag('hof_vloer')
pl=metsel(1100,BW,bw=165,bh=92,seed=33,kleur=(163,141,161),spr=(8,1.0,2.2),voeg=1.9); Yf,Xf=np.mgrid[0:(VH+4)*3,0:BW*3].astype(np.float32); Xf=(Xf+.5)/3-.5; D_=np.linspace(0,1,(VH+4)*3,dtype=np.float32)[:,None]; per=1/(1+1.15*(1-D_)); fl=cv2.remap(pl,((Xf-BW/2)/per*.62+BW/2).astype(np.float32),(1050-(1/per-1)*560+0*Xf).astype(np.float32),cv2.INTER_CUBIC); fl=cv2.resize(fl,(BW,VH+4),interpolation=cv2.INTER_AREA); fl=np.dstack([fl*.97,np.full(fl.shape[:2],255.)]); op(Z,fl,0,YH-2)
# tweede hof en bogen links
xb=X_(206); hf=laad('los/brug/achterhof.png'); yb=YH-392-36+4; laag('achterhof'); op(Z,hf,xb,yb); laag('bogen'); M=bouw(0); op(Z,M,xb,yb)
# dichte muur rechts
LINKS=True
def leemvrij(h,w,u,vv):
    """leem zonder gespiegelde vlekken: blijf binnen het vlak, anders twee stukken met een zachte naad"""
    MW,MH=int(W0*324/318)-6,int(H0*324/318)-6; vv=int(vv)%max(1,MH-h) if h<MH else 0
    if w<=MW: return leem(h,w,int(u)%max(1,MW-w),vv)
    k=w//2+20; a=leemvrij(h,k,u,vv); b=leemvrij(h,w-k+40,u+MW//2+90,vv+260); m=np.clip((np.arange(40)-8+ruis(h,40,14,int(u)+3)*5)/24,0,1)[...,None]
    n=a[:,-40:]*(1-m)+b[:,:40]*m; return np.hstack([a[:,:-40],n,b[:,40:]]).astype(np.float32)
def muur(x0,x1,y0,y1,u,vv,pl_=(),don=1.,seed=3):
    h,w=y1-y0,x1-x0; F=leemvrij(h,w,u,vv); B_=metsel(h,w,bw=54,bh=23,seed=seed,kleur=(111,142.5,158),spr=(8,.9,1.6),voeg=1.9); YY,XX=np.mgrid[0:h,0:w].astype(np.float32); t=np.zeros((h,w),bool)
    for i,(c,hh,bb) in enumerate(pl_): t|=(h-YY)<hh*np.clip(1-np.abs(XX+ruis(h,w,18,seed+i)*8-c)/bb,0,1)+ruis(h,w,12,seed+i+9)*6-4
    s=np.clip((cv2.GaussianBlur(t.astype(np.float32),(0,0),1.1)-.4)/.2,0,1); dk=np.clip(cv2.GaussianBlur(s,(0,0),2.4)-s,0,1); F=F*(1-.6*dk[...,None]); F=F*(1-s[...,None])+B_*s[...,None]; return np.dstack([F*don*np.array([.95,.985,1.02]),np.full((h,w),255.)])
yw=YH-392; laag('hof_muur_links'); op(Z,muur(X_(112),X_(212),yw,YH,60,500,(),.9,7),X_(112),yw); laag('hof_muur_rechts'); op(Z,muur(X_(1015),X_(1310),yw,YH,900,300,((150,120,150),(560,80,120),(820,140,130)),.93,5),X_(1015),yw)
laag('_schaduw_brug'); schaduw(X_(206),(BW-X_(192)),yw,yw+34,.5,14)
# vooruitstekende stukken: midden (deur) en rechts (luik)
def blok(x0,x1,u,pl_,seed): 
    yy=YH+44; op(Z,muur(x0,x1,yw,yy,u,120,pl_,1.0,seed),x0,yw)
    for xx in(x0,x1-86):                 # steunberen met ronding
        q=muur(0,86,yw,yy,u+500+xx%300,700,((43,rg.uniform(120,210),70),),1.0,seed+2); r_=np.linspace(-1,1,86); q[...,:3]*=(1.06-.42*np.abs(r_+.25)**2.2)[None,:,None]; op(Z,q,xx,yw)
    schaduw(x1,x1+30,yw+10,YH,.5,13); schaduw(x0-14,x0,yw+10,YH,.35,9); schaduw(x0,x1,yy,yy+10,.55,7,klem=yy); schaduw(x0,x1,yw,yw+26,.45,12)
    schaduw(x0+86,x0+100,yw,yy,.35,7); schaduw(x1-98,x1-86,yw,yy,.25,7); return yy
laag('hof_deurblok'); yy=blok(X_(770),X_(1024),200,((330,60,90),),14); cx=X_(900); hw,hh=118,372
def boogdeur(soort='dicht'):
    w,h=2*hw+110,hh+50; Y,X=np.mgrid[0:h,0:w].astype(np.float32); c=w/2; sp=h-hh+132.; d_=np.abs(X-c)/hw; b=sp-132*np.clip(1-np.clip(d_,0,1)**2,0,1)**.62*.92-132*.08*np.clip(1-d_,0,1); O=((d_<1)&(Y>b)).astype(np.uint8); n=cv2.distanceTransform(1-O,cv2.DIST_L2,5); ang=np.arctan2(X-c,sp-Y); sv=np.where(Y<sp,ang*(hw+16)*1.0+400,np.where(X>c,400+(hw+16)*np.pi/2+(Y-sp),400-(hw+16)*np.pi/2-(Y-sp)))
    st=metsel(1000,60,bw=62,bh=20,seed=71,kleur=(113,142.5,158),spr=(7,.9,1.6),voeg=1.7); rr=cv2.remap(st,(n+12).astype(np.float32),sv.astype(np.float32),cv2.INTER_LINEAR); ring=((n<31+ruis(h,w,12,72)*1.3)&(O==0)&(Y<sp+70+ruis(h,w,16,73)*14)).astype(np.float32); ring=np.clip((cv2.GaussianBlur(ring,(0,0),.9)-.4)/.2,0,1)
    D=laad('nw/design__deur__deur_00.png')[34:430,132:322]; D=cv2.resize(D,(2*hw,hh),interpolation=cv2.INTER_CUBIC)[...,:3]*np.array([.70,.84,1.0]); V=np.zeros((h,w,3),np.float32); V[h-hh:,int(c-hw):int(c-hw)+2*hw]=D; di=cv2.distanceTransform(O,cv2.DIST_L2,5); V*=(.30+.70*np.clip(di/22,0,1)**.8)[...,None]; V=np.where((di<9)[...,None],V*.55,V)
    if soort=='open': V=np.array([20,30,44.])*(.55+.75*np.clip((Y-(h-hh))/hh,0,1))[...,None]*(.45+.55*np.clip(di/16,0,1))[...,None]; V=V.astype(np.float32)
    if soort=='blad': aO=cv2.GaussianBlur(O.astype(np.float32),(3,3),0); D2=np.zeros((h,w,3),np.float32); D2[h-hh:,int(c-hw):int(c-hw)+2*hw]=D; D2*=(.62+.38*np.clip(di/7,0,1))[...,None]; return np.dstack([D2*aO[...,None],aO*255])
    aO=cv2.GaussianBlur(O.astype(np.float32),(3,3),0); a=np.maximum(ring,aO); C=rr*(1-aO[...,None])+V*aO[...,None]; C*=(1-.4*np.exp(-n/2.5)*(O==0))[...,None]; return np.dstack([C*a[...,None],a*255])
bew(OUT+'hof_deur_open.png',boogdeur('open')); bew(OUT+'hof_deur_blad.png',boogdeur('blad')); bew(OUT+'hof_deur_dicht.png',boogdeur()); bd=boogdeur(); LG_d=dict(laag='hof_deur_dicht',x=int(round(cx-bd.shape[1]/2)),y=yy-bd.shape[0],b=bd.shape[1],h=bd.shape[0]); ms=np.zeros((bd.shape[0]+40,bd.shape[1]+40),np.float32); ms[16:16+bd.shape[0],24:24+bd.shape[1]]=bd[...,3]/255*.55; ms=cv2.GaussianBlur(ms,(0,0),6)[:bd.shape[0]+10]; X0=cx-bd.shape[1]//2-20; Y0=yy-bd.shape[0]-10; ms=ms[:yy-Y0]; donker(Y0,yy,X0,X0+ms.shape[1],ms); schaduw(cx-hw,cx+hw,yy,yy+8,.45,6,klem=yy); laag('_'); LG.append(LG_d); Z[0,0,3]=255
laag('hof_luikblok'); yy=blok(X_(1310),BW-X_(190),650,((150,90,110),(700,110,120)),24); k=laad('ref/k_dicht.png'); mk_=(k[...,3]>215).astype(np.uint8); mk_=cv2.morphologyEx(mk_,cv2.MORPH_OPEN,np.ones((13,13),np.uint8)); n_,l_,s_t,_=cv2.connectedComponentsWithStats(mk_); mk_=(l_==1+np.argmax(s_t[1:,4])).astype(np.float32); mk_=cv2.GaussianBlur(cv2.erode(mk_,np.ones((3,3))),(3,3),0); k=k*255/np.maximum(k[...,3:],1)*mk_[...,None]; k=sch_(k,.78); sd=cv2.GaussianBlur(np.pad(k[...,3]/255,24),(0,0),7)*.5; luik_sd=np.dstack([np.zeros(sd.shape+(3,),np.float32),sd*255]); q=k[...,:3]; g=(k[...,3:]>200)&(q.max(2,keepdims=True)-q.min(2,keepdims=True)<42)&(q.mean(2,keepdims=True)>150); lm=leem(k.shape[0],k.shape[1],300,600); k[...,:3]=np.where(g,lm*q.mean(2,keepdims=True)/205,q); laag('kelderluik_dicht'); luik_sd[:,:]*=1; luik_sd[24+k.shape[0]:]=0; op(Z,luik_sd,X_(1428)-k.shape[1]/2-24+5,yy+10-k.shape[0]-24+3); op(Z,k,X_(1428)-k.shape[1]/2,yy+10-k.shape[0])
# putten op een rij
for m,(r_,v_) in zip((451,583,714,1092,1228),(('put_rand','nacht'),('put_rand','indigo'),('put_rand','licht'),('put_rand_oker','oker'),('put_rand','kobalt'))):
    w=360; yc=YH+58
    s0=laad(f'los/putten/{r_}.png'); s0=sch_(s0,w/s0.shape[1]); cxx=X_(m); laag('_put_schaduw_%d'%m); schaduw(cxx-150,cxx+165,yc+20,yc+72,.42,12); laag('_put_%d'%m); LG.append(dict(laag='put:'+r_+'+put_verf_'+v_,x=int(cxx-w/2),y=int(round(yc-s0.shape[0]/2)),b=w,h=s0.shape[0])); op(Z,s0,cxx-w/2,yc-s0.shape[0]/2); s1=laad(f'los/putten/put_verf_{v_}.png'); op(Z,sch_(s1,w/s1.shape[1]),cxx-w/2,yc-s0.shape[0]/2)
# voorrand van de hofvloer
laag('hof_voorrand'); st=dek(0)[58:104]; st=np.hstack([st,st[:,::-1]]*2)[:,:BW]; op(Z,st,0,YV-6); op(Z,st[:,:BW-st.shape[1]],st.shape[1],YV-6); laag('_ondergrond_voor'); grond(0,BW,YV+34); schaduw(0,BW,YV+34,YV+46,.6,9,klem=YV+34); grond(0,X_(128),G0+180); grond(BW-X_(128),BW,G0+180)
# de brug
bx=652; a_,b_=X_(114),BW-X_(114); d1=dek(0); T2=lambda q,w:np.hstack([q,q[:,::-1]]*3)[:,:w]
laag('brug_balken'); balk=T2(d1[142:174],b_-a_).copy(); Z[G0+90:G0+DK+2,a_:b_,:]=np.array([22,34,50.,255]); op(Z,balk,a_,G0+DK-balk.shape[0]); schaduw(a_,b_,G0+118,G0+146,.75,7,klem=G0+116)
laag('brug_straat'); op(Z,straat(a_,b_,146,True),a_,G0); laag('_straat_zij'); op(Z,straat(0,a_),0,G0); op(Z,straat(b_,BW),b_,G0); op(Z,straat(0,BW,100),0,G0)
laag('brug_borstwering'); schaduw(bx,BW-bx,G0-2,G0+9,.45,6,klem=G0-1); bor=T2(d1[:88],BW-2*bx); op(Z,bor,bx,G0+4-84)
t=sch_(laad('los/tmp_toren_kleed.png'),1.2*324/343); tx=X_(897)-int(421*1.2*324/343); laag('_voet_toren'); schaduw(tx+14,tx+t.shape[1]-12,G0+20,G0+30,.55,8,klem=G0+20); laag('_toren_kleed'); op(Z,t,tx,G0+24-t.shape[0])
k=laad('los/tmp_tempel_kleed.png'); kx=X_(1365)-498; laag('_voet_tempel'); schaduw(kx+8,kx+k.shape[1]-8,G0+20,G0+30,.55,8,klem=G0+20); laag('_tempel_kleed'); op(Z,k,kx,G0+24-k.shape[0])
F_=laad('nw/design__fakkel__frame_04.png')[12:216,6:124]; F_[-26:]*=np.linspace(1,0,26)[:,None,None]; F_=sch_(F_,1.2)
for c in(205,792): op(Z,F_,kx+c-F_.shape[1]/2,G0+24-205*.62*324/433-F_.shape[0]+8-60)
# Amir
am=laad(sp.replace('jumpspeer__amirjumpspear0','jump__amirjump0')); ys,xs=np.where(am[...,3]>40); am=am[ys.min():ys.max()+1,xs.min():xs.max()+1]; am=sch_(am,324/am.shape[0])
def zet(x,y,f=False): schaduw(x-70,x+75,y-6,y+6,.5,8); q=am[:,::-1] if f else am; op(Z,q,x-q.shape[1]/2,y+4-q.shape[0])
laag('_amir'); zet(X_(520),G0+VOET+14,True); zet(X_(1185),G0+VOET+14); zet(X_(660),YV-44,True)
# trapwanden, als laatste (voor Amirs voeten)
def trapwand():
    """zijmuur voor de trap: deklijst loopt van de straatrand naar de hofvloer, treden en voeten vallen erachter weg"""
    w=1130; y0=G0+92; h=YV+48-y0; Y,X=np.mgrid[0:h,0:w].astype(np.float32); xa,xb=150,w-120; ya,yb_=0.,YV-78-y0
    xs=np.arange(w,dtype=np.float32); u=np.clip((xs-xa)/(xb-xa),0,1); r_=.16; f=np.where(u<r_,u*u/(2*r_),np.where(u>1-r_,(1-r_)-(1-u)**2/(2*r_),u-r_/2))/(1-r_); c=ya+(yb_-ya)*f
    hel=np.gradient(c); co=1/np.sqrt(1+hel**2); s_=np.cumsum(1/co); t=(Y-c[None])*co[None]; LD=36.
    F=muur(0,w,0,h,140,620,((250,150,190),(560,110,150),(820,80,110)),.93,51)[...,:3]
    F*=(1-.52*np.exp(-np.clip(t-LD,0,200)/13.))[...,None]
    lijst=np.hstack([d1[102:146],d1[102:146][:,::-1]])[...,:3]; tm=np.clip(t/LD,0,1)*43; L=cv2.remap(lijst.astype(np.float32),np.repeat((s_%(lijst.shape[1]-2))[None],h,0).astype(np.float32),tm.astype(np.float32),cv2.INTER_LINEAR); L*=(1.05-.10*np.clip(t/LD,0,1)+.12*np.clip(1-t/5,0,1)-.35*np.clip((t-LD+4)/4,0,1))[...,None]
    inl=np.clip(LD-t+.5,0,1)[...,None]; q=L*inl+F*(1-inl); a=np.clip(t+.5,0,1); q*=(1-.4*np.clip(1-t/2.5,0,1))[...,None]
    # eind links en onder
    a[:,w-96:]=0; q=np.dstack([q*a[...,None],a*255]); 
    def paal(x,yt,yv,b):           # ronde lemen paal met kegel, uit het brugbeeld
        p=S[376:472,372:424].astype(np.float32); m=(p.min(2)<222).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(st[1:,4])).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); m[40:,:3]=0; m[40:,-4:]=0; m=cv2.erode(m,np.ones((3,3),np.uint8))
        L=cv2.cvtColor(p.astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); L[...,0]=134+(L[...,0]-120)*1.14; L[...,2]+=3; p=lab2bgr(L); o=np.dstack([p*m[...,None],m*255.]).astype(np.float32); f=b/52.; kop=cv2.resize(o[:46],None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC); hh=yv-yt-kop.shape[0]; bw=kop.shape[1]
        r2=np.linspace(-1,1,bw); sch=muur(0,bw,0,hh,500+x,300,((bw/2,90,60),),1.0,61+x%7); sch[...,:3]*=(1.08-.50*np.abs(r2+.3)**2.0)[None,:,None]; al=np.ones(bw); al[:int(3*f)]=0; al[-int(4*f):]=0; sch*=al[None,:,None]; return kop,sch,bw
    k1,s1,b1=paal(1,0,150,104)
    big=np.zeros((h+130,w,4),np.float32); big[130:]=q
    kop,sch,bw=paal(0,YV-190-y0,YV+48-y0,112); x=w-150; yk=130+YV-190-y0; m2=np.zeros(big.shape[:2],np.float32); m2[yk+40:,max(0,x-14):x]=.5; big[...,:3]*=(1-cv2.GaussianBlur(m2,(0,0),7))[...,None]; op(big,sch,x,yk+kop.shape[0]-1); op(big,kop,x,yk)
    kop,sch,bw=paal(3,0,0,112) if False else paal(3,-108,YV+48-y0,112); yk=130-108; op(big,sch,0,yk+kop.shape[0]-1); op(big,kop,0,yk)
    return big,c,y0
tw_,crv,y0t=trapwand(); TW=tw_.shape[1]; tx0=X_(112)
def optrap(dx,links=True):
    y=y0t+crv[dx]+56; x=tx0+dx if links else BW-tx0-dx; q=am if links==False else am[:,::-1]; op(Z,q,x-q.shape[1]/2,y-q.shape[0])
optrap(560,True); optrap(760,False)
laag('trapwand_links'); op(Z,tw_,tx0,y0t-130); laag('trapwand_rechts'); op(Z,tw_[:,::-1],BW-tx0-TW,y0t-130)
laag(None)
looplijn=[[int(x),round(float(y0t+crv[x]+56-G0),1)] for x in range(0,TW,50)]
json.dump(dict(BW=BW,BH=BH,G0=G0,YH=YH,YV=YV,VOET=VOET,yw=yw,cx=int(cx),tx=int(tx),kx=int(kx),toren_f=1.2*324/343,trap_x=int(tx0),TW=int(TW),looplijn=looplijn,lagen=LG),open('snij/lagen.json','w'),indent=1)
