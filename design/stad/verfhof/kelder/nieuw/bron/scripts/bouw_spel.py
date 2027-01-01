import sys
from kit import *
import os;LG=os.environ.get('LG','laag_licht');os.makedirs(LG,exist_ok=True);S=324;VAN,TOT,BOV,OND=1.0463,14.2407,0.83,7.09
W=round((TOT-VAN)*S);H=round((OND-BOV)*S);X=lambda a:(a-VAN)*S;Y=lambda b:(b-BOV)*S
K='verfhof/kelder/'
leeg=lambda:np.zeros((H,W,4),np.float32)
def plaat(n,b,h): im=Image.open(R+n);return np.asarray(im.convert('RGBA').resize((round(b*S),round(h*S)),Image.LANCZOS)).astype(np.float32)
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def kleur(p,k):                               # wit/grijs stuk inkleuren zoals vhkStuk
    q=p.copy();q[...,:3]=np.minimum(255,p[...,:3]*hx(k)/255*1.7);return q
FAK=([float(os.environ['F2'])] if os.environ.get('F2') else [])+[7.30 if float(__import__('os').environ.get('HEK','1'))==1 else 7.42];DZ=.55;FY=4.42
VAT=[(4.213,'#1b2a72'),(5.448,'#2740b4'),(6.673,'#4f8ae6'),(9.52,'#d08a2c'),(11.476,'#2a58cc')]
POTDY=.235
# ---- vloer en plafond
SV=S/386
vl=schaal(np.load('laag/vloer.npy'),SV);pl=schaal(np.load('laag/plafond.npy'),SV)
# ---- dichte muur: voorste stukken dichterbij, wand ertussen dieper
RR=.89;YA=5.40;YV=5.78                          # schuiffactor van de achterwand, voet achter en voor
LK,GL,GR,RK=3.58,7.08,9.84,12.18                # randen van de voorste stukken
w=np.load('laag/wand.npy')[:872];dd=rustig(vol(rgb(G+'dicht2.jpg')),3,.5)[:872]
f=S/277
def stuk(m,x):                                  # stuk muur met voet op YV, linkerkant op x
    m=np.concatenate([m[1:135][::-1],m],0);M=leeg();q=schaal(m,f);leg(M,q,X(x),Y(YV)-q.shape[0]);return M
n1=round((LK-VAN)*277);n3=round((TOT-RK)*277)
M1=stuk(np.concatenate([dd[:,:n1]],1),VAN)
gm=koppel(koppel(dd[:,1290:1290+round((8.42-GL)*277)-(1620-1322)+44],w[:,1322:1892],44),dd[:,560:900],44)[:,:round((GR-GL)*277)]
PK=float(os.environ.get('HEK','1'))              # maat van het valhek (1 = eerst)
KORT=os.environ.get('KORT')                       # lagere poort op volle breedte: acht rijen baksteen uit de zuilen
if PK<1 or KORT:
    vlak=np.concatenate([dd[:,560:1060],dd[:,560:1060][:,::-1]],1)[:,:gm.shape[1]];mx=round((8.42-GL)*277)
    b=w[:,1322:1892].astype(np.float32).copy();b=np.concatenate([b[:487],b[691:]],0) if KORT else b;pm=b[...,3:]/255;b[...,:3]*=pm;b=np.dstack([schaal(b[...,:3],PK),schaal(np.dstack([b[...,3]]*3),PK)[...,:1]]);al_=b[...,3:]/255;b[...,:3]/=np.maximum(al_,.02)
    hb,wb=b.shape[:2];xa=mx-round((1620-1322)*PK);ya_=872-hb;fe=round(46*PK)
    mk=np.clip(np.minimum(np.arange(wb),wb-1-np.arange(wb))/fe,0,1)[None]*np.clip(np.arange(hb)/fe,0,1)[:,None];gat=al_[...,0]<.5;gat[:round(60*PK)]=0;dst=nd.distance_transform_edt(~gat);mk=mk*np.clip(((104 if KORT else 122*PK)-dst)/(20 if KORT else 34*PK),0,1);mk=(mk*mk*(3-2*mk))[...,None]
    d=vlak[ya_:872,xa:xa+wb].copy();al2=np.where(dst[...,None]<3,al_,al_*mk+(1-mk));kl=(b[...,:3]*al_*mk+d[...,:3]*(1-mk))/np.maximum(al2,.02);vlak=vlak.copy();vlak[ya_:872,xa:xa+wb]=np.dstack([kl,al2*255]);gm=vlak
M2=stuk(gm,GL)
M3=stuk(dd[:,1500:1500+n3] if 1500+n3<=2096 else dd[:,2096-n3:],RK)
A=leeg()
# poort: ondiepe nis met een dichte stenen achterkant, geen gang
nis=leeg();q=schaal(dd[:,560:1060],f*.9);q[...,:3]=q[...,:3].mean(2,keepdims=True)*np.array([.30,.29,.31]);leg(nis,q,X(7.6),Y(5.60)-q.shape[0])
MYST=PK<1 or os.environ.get('DONKER')
nis[int(Y(5.60)):int(Y(YV)),int(X(7.6)):int(X(9.25))]=[26,17,12,255]
g=np.zeros((H,W),np.float32);g[int(Y(2.9)):int(Y(5.7)),int(X(8.02)):int(X(9.0))]=1;nis[...,:3]*=(.45+.55*nd.gaussian_filter(g,38))[...,None]
al=M2[...,3]/255;bin=np.zeros((H,W),bool);bin[int(Y(2.7)):int(Y(YV)),int(X(7.6)):int(X(9.25))]=1
nis[...,:3]=nis[...,:3]*(.16 if MYST else 1)+(np.array([5,4,6]) if MYST else 0);nis[...,3]*=bin*(0 if __import__('os').environ.get('POORT') else 1);leg(A,nis,0,0)
sh=al.copy()
for q in(.02,.045,.085,.12): sh=np.maximum(sh,np.roll(al,round(q*S),1))
sh=np.maximum(sh,np.roll(sh,round(.04*S),0))*bin
dik=leeg();tex=np.roll(M2,round(.12*S),1);tex=np.where(tex[...,3:]>200,tex,np.array([110,62,40,255],np.float32));dik[...,:3]=tex[...,:3]*.42;dik[...,3]=sh*255;leg(A,dik,0,0)
gate=plaat(K+'valhek.webp',1.2593*PK,1.9537*PK);r0,r1=round(.36*S*PK),round(.36*S*PK)+round(2*.249*S*PK);gate=gate if KORT else np.concatenate([gate[:r1],gate[r0:]],0)
gs=np.roll(np.roll(gate,0,0),0,1).copy();gs[...,:3]=0;gs[...,3]*=0 if os.environ.get('POORT') or MYST else .55;leg(A,gs,X(8.42-.63*PK)+22,Y(5.80)-gate.shape[0]+14)
gate[...,:3]*=.78 if os.environ.get('POORT') else .95;gate[...,3]*=0 if os.environ.get('GEENHEK') else 1;leg(A,gate,X(8.42-.63*PK),Y(5.80)-gate.shape[0])
def vocht(M,voet,seed):
    rs=np.random.RandomState(seed);n=nd.gaussian_filter1d(rs.randn(W),60);n=n/n.std()*.16+nd.gaussian_filter1d(rs.randn(W),14)*.35
    h=(voet-(np.arange(H)/S+BOV))[:,None];g=np.clip((.75+n[None]-h)/.22,0,1);M[...,:3]*=(1-.34*g)[...,None]*(1-g[...,None]*np.array([.0,-.03,-.07]))
for i,M in enumerate((M1,M2,M3)): vocht(M,YV,i)
leg(A,M1,0,0);leg(A,M2,0,0);leg(A,M3,0,0)
# afgeronde hoeken: lichte kant aan de rand
for x,t in((LK,-1),(GL,1),(GR,-1),(RK,1)):
    xs=(np.arange(W)-X(x))*t/S;kk=1+.20*np.exp(-((xs-.035)/.03)**2)-.35*np.clip(1-xs/.022,0,1)*(xs>=0);kk[xs<0]=1;A[...,:3]*=kk[None,:,None]
# vaten
va=key(rgb(G+'vat.jpg'));bl=np.clip((va[...,2]-va[...,0]*.75-va[...,1]*.12)/45,0,1)*(va[...,3]>0)
lum=va[...,:3].mean(2,keepdims=True)
def vat(k):
    q=va.copy();c=hx(k);doel=np.clip(c*(lum/70),0,255);q[...,:3]=va[...,:3]*(1-bl[...,None])+doel*bl[...,None];return q
fv=1.28*S/1300;
Yg,Xg=np.mgrid[:va.shape[0],:va.shape[1]]
bol=np.clip(1.12-.62*(np.abs(Xg-1040)/650)**2.2-.25*(Yg/820.),.3,1.2)[...,None]
SCH=np.zeros((H,W),np.float32)
for x,_ in VAT: SCH=np.maximum(SCH,.62*vlek(H,W,X(x+.12),Y(2.62+DZ),.85*S,.85*S))
A[...,:3]*=(1-SCH[...,None])
# paneel links, doorgetrokken tot het plafond
pan=plaat(K+'kelder_muurstuk_paneel.webp',1.25,2.0432);px=2.037;py=5.80-2.0432
deur=plaat('kelder/binnen/deur/deur_0_heel.png',.8782,1.9);
D=leeg();dn=leeg();dn[int(Y(4.3)):int(Y(5.78)),int(X(2.25)):int(X(3.1))]=[7,5,5,255]
leg(D,dn,0,0);leg(D,deur[:round(1.9*817/874*S)],X(2.216),Y(4.13))
A[int(Y(4.31)):int(Y(5.80)),int(X(px+.24)):int(X(px+1.02)),3]=0
fr0=np.zeros_like(pan);k=pan.shape[1]/405
def deel(x0,x1,y0,y1): fr0[round(y0*k):round(y1*k),round(x0*k):round(x1*k)]=pan[round(y0*k):round(y1*k),round(x0*k):round(x1*k)]
deel(49,356,127,182);deel(54,92,182,663);deel(309,349,182,663)
sf=np.zeros((fr0.shape[0]+40,fr0.shape[1]+40,4),np.float32);sf[20:-20,20:-20,3]=nd.gaussian_filter(fr0[...,3],5)*.6;leg(D,sf,X(px)-18,Y(py)-14)
leg(D,fr0,X(px),Y(py))
leg(A,D,0,0)
# schacht rechts
x0=int(X(12.8611));ya,yb=int(Y(3.0)),int(Y(4.75));seg=A[ya:yb,x0:].copy()      # zelfde leem door naar boven, geen grijze steen
n0=ya
while n0>0:
    seg=seg[::-1];h0=min(n0,seg.shape[0]);A[n0-h0:n0,x0:]=seg[-h0:];n0-=h0
# vloer: naar achteren doorgetrokken, stenen worden kleiner en platter
FT=Y(5.905)-365*SV
FL=leeg();t=vl.copy();tr=round(.36*S);v0=int(round((YV-.02-5.905)*S+365*SV))
leg(FL,rij(vl,W,500),0,FT)
hv0=round(.40*S);bron=vl[v0:v0+round(.40*S)];ac=schaal(bron,.82,.66)
ac=np.concatenate([schaal(bron,.72,.42),ac],0) if 0 else ac
a2=schaal(np.roll(bron,700,1),.70,.50)
ac=rij(ac,W,260);a2=rij(a2,W,900)
def onder(a,b,ov): return np.transpose(koppel(np.transpose(a,(1,0,2)),np.transpose(b,(1,0,2)),ov),(1,0,2))
fr=rij(vl,W,500)[v0:];sm=onder(onder(a2,ac,16),fr,16);y0=FT+v0-(sm.shape[0]-fr.shape[0])
FL=leeg();leg(FL,sm,0,y0);FLT=int(round(y0));print('vloer achter begint op',FLT/S+BOV)
FL[:int(Y(YA)),:,3]=0
yy1=np.clip(((np.arange(H)/S+BOV)-YA)/(YV-YA),0,1);FL[...,:3]*=(.90+.10*yy1**.7)[:,None,None]
for x0,x1 in((VAN,LK),(GL,GR),(RK,TOT)):
    g=np.zeros((H,W),np.float32);g[int(Y(YV-.14)):int(Y(YV+.02)),int(X(x0)):int(X(x1))]=.6;FL[...,:3]*=(1-nd.gaussian_filter(g,10))[...,None]
fv0=FL.copy();fv0[:int(Y(YV)),:,3]=0
g=np.zeros((H,W,4),np.float32);b=int(FT+300*SV)
leg(A,fv0,0,0)
# plafond tot aan de schacht
CT=Y(.80+DZ);n=int(X(12.86));c=rij(pl,n,130)
g=np.zeros((H,W,4),np.float32);yb=int(CT+655*SV);g[yb:yb+110,:n,3]=0;g[...,:3]=[8,5,5]
leg(A,g,0,0);
bo=int(CT);aard=c[8:60];ho=np.concatenate([aard,aard[::-1]]*8,0)[-(bo+4):];leg(A,ho,0,0);c[round(630*SV):round(702*SV),:,3]*=np.linspace(1,0,round(702*SV)-round(630*SV))[:,None];c[round(702*SV):]=0;leg(A,c,0,CT)
for x,_ in VAT: A[...,:3]*=(1-.5*vlek(H,W,X(x+.1),Y(2.62+DZ),.80*S,.62*S))[...,None]*1.0
for x,k in VAT:
    q=vat(k);q[...,:3]*=bol*.86;leg(A,schaal(q,fv),X(x)-1045*fv,Y(2.13+DZ))
leg(A,c[:round(541*SV)],0,CT)
g=np.zeros((H,n,4),np.float32);yb=int(CT+541*SV);g[yb:yb+34,:,3]=np.linspace(95,0,34)[:,None];g[...,:3]=[12,7,5];leg(A,g,0,0)

# potten
def pot(x,k,f):
    for n in('verfpot','verfpot_vloeistof','verfpot_verf'):
        q=plaat(K+n+'.webp',.66,.64);q=q[:,::-1] if f else q
        if n!='verfpot': q=kleur(q,k)
        leg(A,q,X(x)-.33*S,Y(4.96+POTDY))
def grond(x,y,rx,ry,a): A[...,:3]*=(1-a*vlek(H,W,X(x),Y(y),rx*S,ry*S))[...,None]
DS=R
def ding(p,h,x,voet,flip=0,k=1.,snij=None,kaal=0):
    im=Image.open(p).convert('RGBA');im=im.crop(snij) if snij else im;im=im.crop(im.getbbox());b=h*im.width/im.height
    q=np.asarray(im.resize((round(b*S),round(h*S)),Image.LANCZOS)).astype(np.float32);q=q[:,::-1] if flip else q;q=rustig(q,3,.5);q[...,:3]*=k
    q[...,3]*=~((q[...,:3].min(2)>150*k)&(np.arange(q.shape[0])[:,None]>q.shape[0]*.9));
    if kaal: bl=np.clip((q[...,2:3]-q[...,:1]*.80)/25,0,1);q[...,:3]=q[...,:3]*(1-bl)+q[...,:3].mean(2,keepdims=True)*np.array([1.18,.98,.78])*1.1*bl
    grond(x+.04,voet-.03,b*.72,.13,.75);leg(A,q,X(x)-q.shape[1]/2,Y(voet)-q.shape[0]);return b
def open_achter(x,voet,rx): pass
AT='/home/user/amir/design/kamer/spul.webp';ton=DS+'ton/ton_0.webp';hk=DS+'haven/kist.webp';zd=DS+'binnen/zak_dicht.webp';zo=DS+'binnen/zak_open.webp';kj=DS+'kooi/kistje.png'
def SPUL():
    ding(ton,.92,4.72,5.58,k=.9);ding(ton,.92,4.98,5.66,1)
    ding(hk,.62,6.02,5.60,k=.95,kaal=1);ding(hk,.50,6.12,5.60-.55,1,.9,kaal=1);ding(zd,.55,6.28,5.68)
    None if os.environ.get('NEGEN') else (ding(kj,.86,10.86,5.62),ding(hk,.50,10.80,5.62-.80,0,.95))
    ding(ton,.92,1.72,5.72,k=.9);ding(zo,.60,1.98,5.80)
SPUL()
def doek(n,x,y,h,k,b=.30):                      # geverfd doek aan een balkkop, met een zachte schaduw op de muur
    im=Image.open(R+'verfhof/aankleding/'+n+'.webp').convert('RGBA');im=im.crop(im.getbbox());q=np.asarray(im.resize((round(b*S),round(h*S)),Image.LANCZOS)).astype(np.float32);q=rustig(q,2,.4)
    q[...,:3]=q[...,:3]*.62+q[...,:3].mean(2,keepdims=True)*np.array([.80,.88,1.06])*.38;q[...,:3]*=np.linspace(.72,1.08,q.shape[0])[:,None,None]
    u=np.linspace(0,1,q.shape[1])[None,:,None];q[...,:3]=q[...,:3]*k*(1+.16*np.sin(u*17+.6)-.10*np.cos(u*7))
    sh=np.zeros((q.shape[0]+60,q.shape[1]+60,4),np.float32);sh[30:-30,30:-30,3]=q[...,3];sh[...,3]=nd.gaussian_filter(sh[...,3],7)*.6;leg(A,sh,X(x)-q.shape[1]/2-30+11,Y(y)-30+9);leg(A,q,X(x)-q.shape[1]/2,Y(y))
def los(n,br,k=1.,r=3,mx=.6):
    im=Image.open('negen/'+n+'.png');q=np.asarray(im.resize((round(br*S),round(br*S*im.height/im.width)),Image.LANCZOS)).astype(np.float32);q=rustig(q,r,mx);q[...,:3]*=k;return q
def valsch(q,x,y,dx,dy,bl,a):                    # zachte schaduw op de muur erachter
    p=bl*4;sh=np.zeros((q.shape[0]+2*p,q.shape[1]+2*p,4),np.float32);sh[p:-p,p:-p,3]=q[...,3];sh[...,3]=nd.gaussian_filter(sh[...,3],bl)*a;leg(A,sh,x-p+dx,y-p+dy)
if os.environ.get('NEGEN'):
    dq=los('doeken',1.96);g_=dq[...,:3].mean(2,keepdims=True);dq[...,:3]=(dq[...,:3]*.60+g_*np.array([.86,.94,1.02])*.40)*1.12
    xd,yd=X(1.52),Y(2.80);valsch(dq,xd,yd,16,20,9,.62);leg(A,dq,xd,yd)
    from PIL import ImageDraw
    k0=Image.open('negen/doeken.png').crop((0,0,110,95));ec=np.asarray(k0).astype(np.float32);kl=ec[ec[...,3]>250][:,:3];lc=np.array([176,150,112.]) 
    for hx_,hy in((1.57,2.875),(3.395,2.925)):    # touw een paar slagen om de balkkop, met een knoop
        KK=3;n=round(.42*S);im=Image.new('RGBA',(n*KK,n*KK));d=ImageDraw.Draw(im);c=n*KK/2;rx=.118*S*KK
        for j,dy in enumerate((.0,)):
            for w_,col in((.030,(50,38,26,255)),(.021,tuple(int(v) for v in lc*(.62))+(255,))):
                d.arc([c-rx,c+dy*S*KK-.05*S*KK,c+rx,c+dy*S*KK+.05*S*KK],8,172,fill=col,width=round(w_*S*KK))
        q=np.asarray(im.resize((n,n),Image.LANCZOS)).astype(np.float32);g_=q[...,:3].mean(2,keepdims=True);q[...,:3]=(q[...,:3]*.6+g_*np.array([.86,.94,1.02])*.4);valsch(q,X(hx_)-n/2,Y(hy)-n/2,5,8,4,.6);leg(A,q,X(hx_)-n/2,Y(hy)-n/2)
if os.environ.get('DOEK'):
    st=plaat('verfhof/aankleding/doekstok.webp',.62,.045);leg(A,st,X(1.68)-st.shape[1]/2,Y(3.235));doek('rekdoek_1',1.60,3.225,.86,1.15,.34);doek('verfdoek_2',3.36,2.99,1.28,1.0,.29)
for i,(x,k) in enumerate(VAT): grond(x+.05,5.83,.6,.12,.8);pot(x,k,i%3==0)
leg(A,plaat(K+'teerplas.webp',1.0,.15),X(3.05),Y(5.80));leg(A,plaat(K+'teerpot.webp',.5988,.6358),X(3.24),Y(5.27))
if os.environ.get('NEGEN'):
    tq=los('tafel',1.66,1.30,1,.0);tq[...,:3]*=np.array([1.10,1.0,.86]);TX,TV=10.80,5.945;yt=Y(TV)-tq.shape[0];xt=X(TX)-tq.shape[1]/2;None if os.environ.get('TACHTER') else grond(TX,5.90,1.12,.16,.85);SAVE_T=tq
    if os.environ.get('TACHTER'):
        im=Image.open('negen/tafel_nieuw.png');br=round(1.36*S);q=np.asarray(im).astype(np.float32);q=np.concatenate([q[:300],schaal(q[300:],1,1.62)],0);tq=schaal(q,br/q.shape[1]);tq[...,:3]*=1.30*np.array([1.10,1.0,.86]);TX,TV=11.0,5.64;yt=Y(TV)-tq.shape[0];xt=X(TX)-br/2;SAVE_T=tq
# de zijkant: de kamer is uit de aarde gehakt
def rand(x0,x1,links):
    n=int(abs(x1-x0)*S)+40;t=rij(vl,W,900)[int(560*SV):int(900*SV)];t=np.concatenate([t,t[::-1]]*6,0)[:H];t=np.ascontiguousarray(np.rot90(t[:W and H],1))
    e=np.asarray(rij(vl,H+50,300)[int(560*SV):int(560*SV)+n]);e=np.rot90(e,1 if links else 3)[:H].copy()
    rs=np.random.RandomState(4);no=nd.gaussian_filter1d(rs.randn(H),30);no=no/no.std()*9+nd.gaussian_filter1d(rs.randn(H),6)*8
    xs=np.arange(e.shape[1])[None];d=(e.shape[1]-28+no[:,None]-xs) if links else (xs-28+no[:,None])
    e[...,3]=np.clip(d/3,0,1)*255;e[...,:3]*=(.55+.45*np.clip(1-np.abs(d-10)/16,0,1))[...,None]
    s=np.zeros((H,W,4),np.float32);leg(A,e,X(x0) if links else X(x1)-e.shape[1],0)
A[:, :int(X(1.95)),:3]*=np.linspace(.35,1,int(X(1.95)))[None,:,None]
rand(VAN,1.30,True)
if os.environ.get('PLUS'):                      # rustiger plafond: wortels, spinrag en stukken die wegzakken
    rs=np.random.RandomState(11);n1_=nd.gaussian_filter1d(rs.randn(W),.55*S,mode='wrap');n1_/=np.abs(n1_).max();yv_=(np.arange(H)/S+BOV)[:,None]
    kp=np.clip(.62+.62*n1_,.16,1.12)[None];mb=np.clip((2.52-yv_)/.25,0,1);xx_=(np.arange(W)/S+VAN)[None];mb=mb*np.clip((12.86-xx_)/.02,0,1);A[...,:3]*=(1-mb+mb*kp)[...,None]
    wq=los('wortels',1.75,1.3)
    for sp,x,y,sc in((0,7.32,2.02,.92),(1,9.98,2.10,.5)):
        q=schaal(wq,sc);q=q[:,::-1] if sp else q;q=q.copy();q[...,3]*=np.clip(np.arange(q.shape[0])/(.10*S),0,1)[:,None];valsch(q,X(x),Y(y),12,14,6,.6);leg(A,q,X(x),Y(y))
    from PIL import ImageDraw
    def web(x,y,r,t):                             # spinrag in een hoek onder de balk
        KW=3;n=round(r*S);im=Image.new('L',(n*KW,n*KW));d=ImageDraw.Draw(im);rs=np.random.RandomState(3);hk=[np.pi/2*u for u in(.02,.17,.34,.52,.70,.85,.985)];L_=[n*KW*f for f in(.98,.82,.90,.66,.80,.72,.95)]
        P=lambda i,u:(np.cos(hk[i])*L_[i]*u,np.sin(hk[i])*L_[i]*u)
        for i in range(7): d.line([(0,0),P(i,1)],fill=170,width=KW)
        for u in(.22,.36,.50,.65,.80,.94):
            for i in range(6):
                if u>.7 and i==3: continue
                a,b_=P(i,u),P(i+1,u);m=((a[0]+b_[0])/2*.90,(a[1]+b_[1])/2*.90);pts=[((1-s)**2*a[0]+2*s*(1-s)*m[0]+s*s*b_[0],(1-s)**2*a[1]+2*s*(1-s)*m[1]+s*s*b_[1]) for s in np.linspace(0,1,9)];d.line(pts,fill=130,width=KW)
        q=np.asarray(im.resize((n,n),Image.LANCZOS)).astype(np.float32);q=q[:,::-1] if t<0 else q;e=np.dstack([np.full((n,n),v) for v in(205,196,180)]+[q*.8]);leg(A,e.astype(np.float32),X(x)-(n if t<0 else 0),Y(y))
    web(12.86,2.74,.62,-1)
# ---- voor: trapwand
V=leeg();leg(V,plaat(K+'kelder_trapwand.webp',2.5494,2.463),X(11.6914),Y(3.7272))
# ---- licht
def licht(basis,ps):
    L=np.ones((H,W,3),np.float32)*np.array(basis,np.float32)
    for x,y,rx,ry,k in ps: L+=vlek(H,W,X(x),Y(y),rx*S,ry*S)[...,None]*np.array(k,np.float32)
    return L
warm=(1.0,.73,.46)
LMP=(10.84,4.02)
ps=[]
for x in FAK: ps+=[(x-.1,FY+.1,2.7*(.8 if x<5 else 1),2.2*(.85 if x<5 else 1),tuple(v*(.62 if x<5 else 1) for v in(.85,.52,.24))),(x,FY+.05,.8,.75,(.45,.30,.13)),(x-.1,6.0,2.3*(.8 if x<5 else 1),.5,tuple(v*(.62 if x<5 else 1) for v in(.75,.46,.22)))]
x,y=LMP;ps+=[(x-.35,y+.4,2.5,2.2,(.88,.56,.26)),(x,y,.6,.6,(.55,.36,.16)),(x-.35,6.0,2.3,.5,(.85,.54,.26))]
ps+=[(2.55,4.9,2.4,2.0,(.13,.16,.22)),(3.6,6.0,2.4,.5,(.10,.12,.16))]
dag=(.50,.475,.42)
ps+=[(13.45,2.2,1.0,2.6,dag),(13.0,4.6,1.5,2.0,(.30,.28,.25)),(12.5,6.0,1.6,.40,(.30,.28,.25))]
for x,_ in VAT: ps+=[(x-.1,2.95+DZ,.9,.5,(.05,.05,.06))]
L=licht((.17,.185,.245),ps);L=np.where(L>1.05,1.05+(L-1.05)*.45,L)
yy=(np.arange(H)/S+BOV)[:,None,None]
o=np.clip((yy-6.05)/.3,0,1);L=L*(1-o)+o*np.maximum(L*.8,np.array([.17,.16,.20]));L*=1-.6*np.clip((yy-6.3)/.75,0,1)           # onder de vloer donker
xx=(np.arange(W)/S+VAN)[None,:,None]
pd=np.clip((2.20+DZ-yy)/.3,0,1)*(xx<12.86);L=L+(1-pd)*np.clip((2.75+DZ-yy)/.4,0,1)*(xx<12.86)*np.array([.03,.03,.035]);L=L*(1-pd)+pd*(.17+.05*np.clip((yy-1.3-DZ)/1.,0,1))*np.array([1.0,.93,.88])
A[...,:3]*=L;V[...,:3]*=np.maximum(L,.0)*1.0
# ---- achterwand (eigen laag, schuift iets trager)
B=leeg();fb=S*.9/277
for m,x in((dd[:,60:1560],3.0),(dd[:,900:2096],9.2)):
    m=np.concatenate([m[1:190][::-1],m],0);q=schaal(m,fb);leg(B,q,X(x),Y(YA)-q.shape[0])
g=np.zeros((H,W),np.float32)
for x,_ in VAT: g=np.maximum(g,.35*vlek(H,W,X(x),Y(2.75+DZ),.95*S,.8*S))
B[...,:3]*=(1-g[...,None])*np.array([.90,.91,.98])
yv=(np.arange(H)/S+BOV);B[...,:3]*=(1-.38*np.exp(-((YA-yv)/.09)))[:,None,None]*(1-.45*np.clip((2.7+DZ-yv)/.5,0,1))[:,None,None]
ps2=[(6.3,4.8,2.2,1.6,(.12,.07,.03)),(10.6,4.4,2.0,1.6,(.12,.08,.04))];E=licht((0,0,0),ps2);vocht(B,YA,7);B[...,:3]*=(L+E);dv=np.clip((YV+.1-yv)/.25,0,1)[:,None,None];ps3=[(6.2,5.6,2.0,.5,(.22,.13,.06)),(10.6,5.6,1.8,.5,(.28,.18,.08))];FL[...,:3]*=(L+licht((0,0,0),ps3)*dv)
Zt=np.concatenate([dd[1:135,300:420][::-1],dd[:,300:420]],0);Zt=schaal(Zt,f);zy=YV-np.arange(Zt.shape[0])[::-1]/S;zl=(.10+.07*np.exp(-((zy-4.6)/.9)**2))*(1-.55*np.clip((2.8-zy)/.5,0,1));Zt[...,:3]*=zl[:,None,None]*np.linspace(1.12,.72,Zt.shape[1])[None,:,None]*np.array([.95,.85,.85])
im=Image.open(AT).convert('RGBA').crop((219,0,335,378));im=im.crop(im.getbbox());h=1.35;q=np.asarray(im.resize((round(h*S*im.width/im.height),round(h*S)),Image.LANCZOS)).astype(np.float32)
q[...,:3]*=np.array([1.0,.80,.58])*(.35+.9*np.linspace(0,1,q.shape[0])[:,None,None]**2);lx,ly=X(LMP[0]),Y(LMP[1]);bewaar(q,LG+'/lamp.webp') if os.environ.get('PLUS') else leg(A,q,lx-q.shape[1]/2,Y(2.72))
if os.environ.get('TACHTER'):
    FL[...,:3]*=(1-.72*vlek(H,W,X(TX),Y(5.62),0.95*S,.15*S))[...,None];p=48;sh=np.zeros((tq.shape[0]+2*p,tq.shape[1]+2*p,4),np.float32);sh[p:-p,p:-p,3]=tq[...,3];sh[...,3]=nd.gaussian_filter(sh[...,3],12)*.55;sh[max(0,round(Y(YA)-yt)+p):]=0;leg(B,sh,xt-p+14,yt-p+8)
bewaar(B,LG+'/achterwand.webp');bewaar(FL,LG+'/vloer.webp');bewaar(A,LG+'/achter.webp');bewaar(V,LG+'/voor.webp')
if os.environ.get('NEGEN'):
    y0_,x0_=round(yt),round(xt);tq=SAVE_T.copy();tq[...,:3]*=np.maximum(L[y0_:y0_+tq.shape[0],x0_:x0_+tq.shape[1]],.5);bewaar(tq,LG+'/tafel.webp')
if 1:pass;bewaar(Zt[...,:3],LG+'/zij.jpg')
import json;json.dump({'tachter':[11.12,5.56,.95] if os.environ.get('TACHTER') else None,'diep':{'r':RR,'ya':YA,'yv':YV,'rand':[[LK,1],[GL,-1],[GR,1],[RK,-1]],'zh':Zt.shape[0]/S},'fak':FAK,'FY':FY,'van':VAN,'bov':BOV,'b':W/S,'h':H/S,'potdy':POTDY,'pers':{'basis': [0.47, 0.49, 0.62], 'bron': [{'x': FAK[0], 'y': 4.42, 'r': 3.2, 'k': [1.0, 0.7, 0.38], 'rk': '255,150,60', 'rs': 0.8}, {'x': 10.84, 'y': 4.1, 'r': 3.2, 'k': [1.0, 0.7, 0.38], 'rk': '255,165,80', 'rs': 0.8}, {'x': 13.3, 'y': 3.6, 'r': 3.0, 'k': [0.46, 0.44, 0.39], 'rk': '235,215,180', 'rs': 0.7}]},'negen':[x0_/S+VAN,y0_/S+BOV,tq.shape[1]/S,tq.shape[0]/S] if os.environ.get('NEGEN') else None,'los':[LMP[0],2.72,q.shape[1]/S,1.35] if os.environ.get('PLUS') else None,'lamp':[LMP[0],2.72+1.35-.24],'bundel':.5,'kegel':1,'van_y':2.905+DZ,'verf':[(x,c) for (x,_),c in zip(VAT,['#0e1540','#142463','#2a4c85','#d08a2c','#1d3a86'])]},open(LG+'/maat.json','w'))
T=leeg();T[...,3]=255;leg(T,B,0,0);leg(T,FL,0,0);leg(T,A,0,0);leg(T,V,0,0);bewaar(schaal(T,.47)[...,:3],'out/Tl.jpg')
