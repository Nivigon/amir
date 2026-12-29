import sys;sys.path.insert(0,'/tmp/bouw')
from lib import *
import os,math,random
from functools import lru_cache
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
cv2.setNumThreads(0)
Q=2; RX,RY,RW,RH=440,420,1440,540; U=.854; GR=880; FS=60
BG=cv2.imread('bg.png').astype(np.float32); ROI=cv2.resize(BG[RY:RY+RH,RX:RX+RW].astype(np.uint8),None,fx=Q,fy=Q,interpolation=cv2.INTER_CUBIC).astype(np.float32)
XS=230; CX=1426+XS; ENT=1000+XS-80; KS=.394
def aff(sx,sy,tx,ty): return np.float32([[sx,0,tx],[0,sy,ty]])
def leg(C,S,M,al=1.,sch=1):      # S bgra float; M: bron -> scherm 1x
    M=np.float32(M).copy(); M[0,2]-=RX; M[1,2]-=RY; M=M*Q
    s=np.hypot(M[0,0],M[1,0]); 
    if s<.6: # eerst netjes verkleinen
        k=s; T=S.copy(); T[...,:3]*=T[...,3:]/255; T=cv2.resize(T,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); M[:,:2]/=k
    else: T=S.copy(); T[...,:3]*=T[...,3:]/255
    hk_=np.array([[0,0,1],[T.shape[1],0,1],[0,T.shape[0],1],[T.shape[1],T.shape[0],1]],float)@M.T; x0,y0=np.maximum(0,np.floor(hk_.min(0)).astype(int)-2); x1,y1=np.minimum([RW*Q,RH*Q],np.ceil(hk_.max(0)).astype(int)+3); uit_=np.zeros((RH*Q,RW*Q),np.float32)
    if x1<=x0 or y1<=y0: return uit_
    M=M.copy(); M[0,2]-=x0; M[1,2]-=y0; W=cv2.warpAffine(T,M,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR,borderValue=(0,0,0,0)); a=W[...,3:]/255*al; P=C[y0:y1,x0:x1]; P[:]=P*(1-a)+W[...,:3]*al; uit_[y0:y1,x0:x1]=a[...,0]; return uit_
lees=lru_cache(200)(lambda p:cv2.imread(p,-1).astype(np.float32))
ITEM={k:(lees(G+f'items/{k}.png'),v) for k,v in J['items'].items() if k.startswith('fakkel') or k.startswith('kalebas_dicht')}
SL={n:lees(G+n+'.png') for n in('slag1','slag2','vecht')}; ZN={n:np.array(Image.open(G+f'zones/{n}.png')) for n in SL}
for n in SL:
    im=SL[n];mx=im[...,:3].max(2)
    for k in range(6):
        m=ZN[n]==k+1; im[m,:3]=np.minimum(255,np.array(VU7['zones'][k][::-1],np.float32)*np.clip(mx[m]/O['vref'][k],.15,1.45)[:,None])
def j2s(x,y,r): return CX+(x-224-r)*U, GR-(350-y)*U
VL=[]
for f in range(120,142):
    v=cv2.imread(f'/tmp/kand/fv/{f:03d}.png').astype(np.float32); a=np.clip((v.max(2)-16)/202,0,1); VL.append(np.dstack([np.clip(v/np.maximum(a[...,None],.05),0,255),a*255]))
def _zv(S):
    T=S.copy(); y=np.arange(S.shape[0],dtype=np.float32); T[...,3]*=np.clip((800-y)/230,0,1)[:,None]**.8; return T
VZ=[_zv(S) for S in VL]
def vlam(C,x,y,h,t,al=1.,hoek=0,rek=1,zacht=False):    # voet van de vlam op x,y
    if h<3 or al<=0: return
    s=h/700; S=(VZ if zacht else VL)[int(t*24)%22]; c,sn=math.cos(math.radians(hoek)),math.sin(math.radians(hoek))
    M=np.float32([[s*c,-s*rek*sn,0],[s*sn,s*rek*c,0]]); M[:,2]=np.array([x,y])-M[:,:2]@np.array([465,770]); leg(C,S,M,al)
def fakkel(C,x,y,h,n,u=1.):
    S,I=ITEM[f'fakkel_{n}']; s=I['w']/S.shape[1]*U; c,sn=math.cos(math.radians(h)),math.sin(math.radians(h)); g=np.array(I['g'])/I['w']*S.shape[1]
    M=np.float32([[s*c,-s*sn,0],[s*sn,s*c,0]]); M[:,2]=np.array([x,y])-M[:,:2]@g; leg(C,S,M)
    d=I['kop']*U; return x+math.sin(math.radians(h))*d, y-math.cos(math.radians(h))*d
def kalebas(C,x,y,h):
    S,I=ITEM['kalebas_dicht']; s=I['w']/S.shape[1]*U; c,sn=math.cos(math.radians(h)),math.sin(math.radians(h)); g=np.array([71*I['s'],70*I['s']])/I['w']*S.shape[1]
    M=np.float32([[s*c,-s*sn,0],[s*sn,s*c,0]]); M[:,2]=np.array([x,y])-M[:,:2]@g; leg(C,S,M)
YY,XX=np.mgrid[0:RH*Q,0:RW*Q].astype(np.float32)
def gloed(C,x,y,r,kl,k,mask=None):
    x=(x-RX)*Q;y=(y-RY)*Q;r*=Q; x0,x1=max(0,int(x-3*r)),min(RW*Q,int(x+3*r));y0,y1=max(0,int(y-3*r)),min(RH*Q,int(y+3*r))
    if x1<=x0 or y1<=y0: return
    g=np.exp(-((XX[y0:y1,x0:x1]-x)**2+(YY[y0:y1,x0:x1]-y)**2)/(r*r))*k
    if mask is not None: g=g*mask[y0:y1,x0:x1]
    P=C[y0:y1,x0:x1]; P[:]=255-(255-P)*(1-g[...,None]*np.array(kl[::-1],np.float32)/255)
def vlek(C,x,y,rx,ry,kl,k,mask=None,zacht=2.):
    X=(x-RX)*Q;Y=(y-RY)*Q; R=max(rx,ry)*Q*2; x0,x1=max(0,int(X-R)),min(RW*Q,int(X+R));y0,y1=max(0,int(Y-R)),min(RH*Q,int(Y+R))
    if x1<=x0 or y1<=y0: return
    d=((XX[y0:y1,x0:x1]-X)/(rx*Q))**2+((YY[y0:y1,x0:x1]-Y)/(ry*Q))**2; g=np.exp(-d**zacht)*k
    if mask is not None: g=g*mask[y0:y1,x0:x1]
    P=C[y0:y1,x0:x1]; P[:]=P*(1-g[...,None])+np.array(kl[::-1],np.float32)*g[...,None]
# ---------- tijdlijn ----------
T0=.25
STO=[(0,12),(.05,13),(.09,14),(.115,17),(.13,19)]
TL=T0+.145
TR=TL+.165                # raak: de tijd staat stil
HS=.12
TW=TR+HS; TA=TW+.40; TD=TA+.34; WD=TD-TW
TE=TD+.01; HS2=.1; TK=99.; TZ=99.
TB=TD+.02                 # hij kijkt op
TX=TB+.92                 # vroem
TR2=TX+.42                # gooit zijn gewicht naar achteren
TU=TX+.86                 # ruk
P1=TD+.03; P2=TD+.25; P3=TD+.35; TG=TD+.02; TO=TU-.02; TOP=99.
TS=TU+.95; TV=TS+.80; EIND=TV+1.15
AANL=(600-338)*.5045*U    # aanloop tot het contact
D1=J['sets']['slag1']['b'];D2=J['sets']['slag2']['b'];DV=J['sets']['vecht']['b']
def kies(b,t): return [i for i,e in enumerate(b) if e['t']<=t+1e-6][-1]
VOET=np.array([338,384,422,454,508,558,600,650,672,706,740,754,764.])
TAB=np.concatenate([(VOET-338),(VOET[1:]-338)+426])*.5045*U; DIST=float(TAB[-1])     # wat de voet in de clip aflegt = wat hij vooruitgaat
VT=[338,384,422,454,508,558,600]
WEG=-4   # zo ver houdt hij afstand
AD=[f for f in range(1,59)]
def adf(t):               # welk beeld van de duwpas
    u=min(1,max(0,(t-TW)/WD)); f=np.interp(u,[0,.10,.24,.48,.58,.88,1],[1,9,19,35,40,43,46]); return min(AD,key=lambda q:abs(q-f))
def adx(t):               # extra zet met de hele schouder op het eind
    u=min(1,max(0,(t-TD+.05)/.09)); v=min(1,max(0,((t-TW)/WD-.08)/.5)); return -4-WEG+SCH*u*u*(3-2*u)+14*v*v*(3-2*v)
SCH=7
STICK={12:(700,372,84),13:(657,388,90),14:(622,402,100),17:(306,452,-122),18:(290,413,-108),19:(272,399,-101),21:(262,386,-100),91:(272,385,-99),92:(280,393,-96),93:(304,396,-88),96:(342,352,-57),98:(352,338,-45),110:(361,334,-40)}
def amir(t):
    if t<T0: return ('spel','vecht',kies(DV,(t*1)%1.5),304-(AANL+WEG)/U)
    if t<TL: return ('nieuw',[f for a,f in STO if T0+a<=t+1e-6][-1],-AANL-WEG)
    if t<TR: d=AANL*((t-TL)/(TR-TL)); return ('loop',min(12,int(round(float(np.interp(d/(.5045*U)+338,VT,np.arange(0,14,2)))))),d-AANL-WEG)
    if t<TOP: return ('g',*gbeeld(t))
    a=t-TOP; f=92 if a<.05 else 96 if a<.10 else 98 if a<.15 else 110+int((a-.15)*24)%30
    return ('nieuw',f,j2s(110.4-338*.5045,350,348.9)[0]-(GV-276*.5045*U))
UIT=6
# ---- Amir uit de nieuwe clips: hij stapt langs hem heen ----
SG=.447; GI={m:json.load(open(f'a{m}/info.json')) for m in('g1','g2','g4','g6','g7')}
def _glad(v,n):
    v=np.array(v,float); k=np.arange(len(v)); g=~np.isnan(v); v=np.interp(k,k[g],v[g]); p=np.pad(v,n,'edge'); v=np.array([np.median(p[i:i+2*n+1]) for i in range(len(v))]); return np.convolve(np.pad(v,2,'edge'),np.ones(5)/5,'valid')
def _pad(m):              # vuist en hoek van de stok per beeld
    F=[]
    for f in range(145):
        q=GI[m][str(f)]['stok']
        if q is None or np.hypot(q[2]-q[0],q[3]-q[1])<70: F.append(None); continue
        a_,b_=(q[0],q[1]),(q[2],q[3])
        if m in('g1','g6') or (m=='g7' and f<57) or (m=='g2' and f<60): v_,p_=(a_,b_) if a_[0]>b_[0] else (b_,a_)
        elif m in('g2','g7'): v_,p_=(a_,b_) if a_[0]<b_[0] else (b_,a_)
        elif f<76: v_,p_=(a_,b_) if a_[1]<b_[1]-4 or (abs(a_[1]-b_[1])<=4 and a_[0]<b_[0]) else (b_,a_)
        else: v_,p_=(a_,b_) if a_[0]>b_[0] else (b_,a_)
        F.append((*v_,math.degrees(math.atan2(p_[0]-v_[0],-(p_[1]-v_[1])))))
    k=[i for i,q in enumerate(F) if q and not(m=='g2' and 29<i<112) and not(m=='g4' and 70<i<102) and not(m=='g1' and i>104)]
    an=np.unwrap([math.radians(F[i][2]) for i in k]); 
    if m=='g4': an=[math.radians(F[i][2]%360) for i in k]
    return [np.interp(range(145),k,[F[i][0] for i in k]),np.interp(range(145),k,[F[i][1] for i in k]),np.interp(range(145),k,np.degrees(an))]
GP={m:_pad(m) for m in GI}
GG={m:_glad([GI[m][str(f)]['gr'] for f in range(145)],5) for m in GI}
def _sj(m,f):
    q=GI[m][str(f)]; j=q['sj']; d=j and j[1]-q['top']; e=j and j[0]-q['kop'][0]; return j if j and (m in('g6','g7') or 150<d<262 and 40<e<235) else [np.nan]*2
GJ={m:[_glad([_sj(m,f)[c] for f in range(145)],7) for c in(0,1)] for m in GI}
_kop=lambda m,f:np.mean([GI[m][str(q)]['kop'][0] for q in range(max(0,f-1),min(145,f+2))])
GV=ENT+46                                     # vuist bij het contact
X1=GV-GP['g1'][0][0]*SG; RAF=28               # RAF: zoveel minder ver komt hij (anders gaat zijn vuist door hem heen)
X2=X1+RAF+(_kop('g1',104)-_kop('g2',0))*SG; X4=X2+(_kop('g2',142)-_kop('g4',1))*SG
G1T=([TW,TW+.16,TA,TA+.10,TA+.20,TA+.28,TD],[0,12,30,39,50,58,60])
DR=20; X6=X1+DR+(_kop('g1',60)-_kop('g6',0))*SG; V0=float(np.mean(GP['g6'][0][22:28])); T7=TX+.44
G6A=([TD,TB+.05,TB+.13,TB+.24,TB+.34,TB+.46,TX],[0,10,14,19,23,25,27.4])           # adem in, hele lijf omhoog, blik
G6B=([TX+.07,TX+.15,TX+.21,TX+.30,TX+.37,T7],[73,80,86,97,106,114])                  # hoofd omlaag, tweede hand erbij, arm strekt
G7T=([T7,T7+.05,T7+.20,TU,TU+.017,TU+.040,TU+.0401,TU+.067,TU+.084,TU+.13,TU+.18,TU+.23,TU+.28,TU+.33,TU+.38,TU+.50,TU+.85,TU+1.10,TU+1.40,TU+1.9,TU+3],[0,10,27,46,49,50.3,55,56,57,60,64,70,78,79.4,81,85,97,110,126,136,144])
SPR=30; DIEP=10
def gbeeld(t):
    if t<TD: f=int(round(np.interp(t,*G1T))); f={35:36}.get(f,f); return 'g1',f,X1+DR*float(np.interp(f,[36,58],[0,1]))
    if t<T7: f=int(round(np.interp(t,*(G6A if t<TX+.07 else G6B)))); m='g6'
    else: f=int(round(np.interp(t,*G7T))); m='g7'; f={83:84,58:59,61:62}.get(f,f)
    vs=GP['g6'][0][f] if m=='g6' else GP['g7'][0][min(f,46)]
    los=float(np.interp(t,[TX+.15,T7],[0,1]))                                         # bandiet deinst iets terug, fakkel iets dieper, de rest schuiven zijn hielen
    sch=max(0,(V0-vs)*SG-24-DIEP)*los
    return m,f,X6+sch+SPR*float(np.interp(t,[TU,TU+.10,TU+.22],[0,.85,1]))
def gvuist(t): m,f,x0=gbeeld(t); return x0+GP[m][0][f]*SG,GR-(GG[m][f]-GP[m][1][f])*SG,GP[m][2][f]
_BT=[TU+.03+i*.01 for i in range(45)]
def _bp(t): fx,fy,h=gvuist(t); a=math.radians(h); return fx+math.sin(a)*66,fy-math.cos(a)*66
def boog(t):               # vloeiende baan van de kop van de fakkel: vuist en hoek lopen door
    k0=[TU+.05,TU+.084,TU+.13,TU+.20,TU+.32,TU+.50]; V=[gvuist(k) for k in k0]; fx,fy,h=[float(np.interp(t,k0,[v[c] for v in V])) for c in range(3)]; a=math.radians(h); return fx+math.sin(a)*66,fy-math.cos(a)*66
BI=json.load(open('bk/info.json')); KB=.394; KD=.70; KI=.68
def _foot(p,n=25): a=lees(p)[...,3]>120; y=np.where(a.any(1))[0].max(); b=np.where(a[y-n:].any(0))[0]; return (b.min()+b.max())/2,float(y)
IDP=lambda f:f'/tmp/spel/enemies/bandiet/idle/idle_{f:02d}.png'
IX,IY=_foot(IDP(0)); _g={f:float(np.mean([BI[str(min(144,max(0,f+k)))]['gr'] for k in range(-3,4)])) for f in range(145)}
_e={f:np.mean([BI[str(min(144,max(0,f+k)))]['e'] for k in range(-2,3)],0) for f in range(145)}
def _oog():
    o=np.array([BI[str(f)]['oog'][0][:2] if BI[str(f)]['oog'] else [np.nan]*2 for f in range(145)]); o[:62]=np.nan
    for f in range(62,145):
        if f>62 and np.hypot(*(o[f]-np.array([728,98])))>70: o[f]=np.nan
    k=np.arange(145)
    for c in(0,1): g=~np.isnan(o[:,c]); o[:,c]=np.interp(k,k[g],o[g,c]); o[:,c]=np.convolve(np.pad(o[:,c],2,'edge'),np.ones(5)/5,'valid')
    return o
OOG=_oog()
WAN=lambda t:-24*(1-math.exp(-max(0,t-TX)*5))-16*min(1,max(0,(t-TU-.10)/.45))**2*(3-2*min(1,max(0,(t-TU-.10)/.45)))   # wankelt achteruit
TREK=lambda t:0 if t<TR2 else float(np.interp(t,[TR2,TR2+.22,TU,TU+.05,TU+.30],[0,5,8,15,0]))
def kooi(t):
    if t<TR: return ('i',int(t*12)%15,0)
    dx=-4*min(1,(t-TR)/.05)-5*min(1,max(0,(t-TD+.05)/.09))
    if t<TW: return ('c',0,dx)
    if t<TD: return ('c',int(np.interp(t,[TW,TA,TD],[0,9,20])),dx)
    if t<TG: return ('c',20,dx)
    if t<TX: return ('c',int(np.interp(t,[TG,TB-.04,TB+.14,TX-.12,TX],[20,25,36,39,43])),dx)
    if t<TX+.45: return ('c',int(np.interp(t,[TX,TX+.14,TX+.30,TX+.45],[41,56,68,75])),dx+WAN(t)+TREK(t))
    a=t-TX-.45; dx+=WAN(min(t,TS))+TREK(t)
    if t<TS: return ('c',75+int(a*38),dx)
    a=t-TS; dx-=16*min(1,a/.6); D_=[12,13,14,15,16,17,18,19,20]
    if a<.27: return ('d',D_[int(a/.03)],dx)
    return ('d',min(62,30+int(32*min(1,(a-.27)/.62)**1.1)),dx)
def cpt(x,y,f,dx): return ENT-(x-606)*KB+dx,GR-(_g[f]-y)*KB
def dpt(x,y,dx): return ENT-23-(x-219)*KD+dx,GR-(408-y)*KD
_DF=[12,14,16,20,30,34,38,46,50,62]
_dt=lambda f,P:(float(np.interp(f,_DF,[p[0] for p in P])),float(np.interp(f,_DF,[p[1] for p in P])))
def oogpt(t):       # (nabije oog, verre oog, mond)
    s,f,dx=kooi(t)
    if s=='d': e=dpt(*_dt(f,[(288,58),(298,66),(311,72),(312,76),(320,87),(330,105),(341,137),(353,268),(371,318),(376,321)]),dx); m=dpt(*_dt(f,[(261,78),(268,85),(278,88),(290,90),(302,92),(310,108),(324,137),(338,266),(357,314),(362,316)]),dx); return e,None,m
    if s=='c' : x,y=OOG[f]; return cpt(x,y,f,dx),cpt(x-27,y-6,f,dx),cpt(x-37,y+30,f,dx)
    return None,None,None
def mond(t): return oogpt(t)[2]
def scherm_wond(t):
    s,f,dx=kooi(t)
    if s=='c': return cpt(_e[f][0]-4,_e[f][1],f,dx)
    if s=='d': return dpt(*_dt(f,[(192,160),(195,160),(200,160),(204,162),(207,165),(212,180),(228,215),(235,300),(245,335),(250,338)]),dx)
    return ENT,GR-257*KS
def snee(t,u,v=0.):       # punt op de brandsnee: u=0 bij de buikwond, 1 aan het eind van zijn zij
    w=scherm_wond(t); mo=mond(t); a=np.array([mo[0]+8-w[0],mo[1]-w[1]]); a/=np.hypot(*a); l=np.array([a[1],-a[0]]); return np.array(w)+l*LS*u-a*(3+7*u+v)
LS=43
def scheur(t): return float(np.interp(t,[TZ,TZ+.10,TZ+.16,TZ+.27],[0,.22,.26,1]))
def borst(f): return (float(np.interp(f,[38,55,64,74],[655,682,695,700])),float(np.interp(f,[38,55,64,74],[235,215,212,225])))
RND=random.Random(4)
VONK=[(TR+RND.random()*.03,RND.uniform(-1.0,2.6),RND.uniform(120,420),RND.uniform(.16,.36)) for _ in range(30)]+[(TW+RND.random()*WD,RND.uniform(-.5,1.3),RND.uniform(80,320),RND.uniform(.14,.32)) for _ in range(130)]+[(TD+.03+RND.random()*.05,RND.uniform(-.8,2.6),RND.uniform(120,340),RND.uniform(.15,.35)) for _ in range(20)]+[(TU+.06+RND.random()*.05,RND.uniform(-.7,1.6),RND.uniform(140,420),RND.uniform(.2,.45)) for _ in range(26)]
VRUG=[(TK+.10+RND.random()*.12,RND.uniform(2.3,3.9),RND.uniform(200,760),RND.uniform(.2,.55)) for _ in range(90)]
STOF=[(TW+.02+RND.random()*(WD+.05),RND.choice('kka'),RND.uniform(-34,40),RND.uniform(4,8)) for _ in range(30)]+[(TW+WD*.52+RND.random()*.08,'a',RND.uniform(-150,-60),RND.uniform(5,9)) for _ in range(14)]+[(TU+.02+RND.random()*.12,'k',RND.uniform(-40,30),RND.uniform(4,7)) for _ in range(8)]+[(TU+RND.random()*.12,'a',RND.uniform(-10,120),RND.uniform(6,11)) for _ in range(26)]+[(TV+RND.random()*.06,'k',RND.uniform(-190,20),RND.uniform(4,7)) for _ in range(12)]
ROOK=[]   # tijd, straal, leven, dx, stijg, donker
t=TR
while t<EIND:
    sterk=1.0 if t<TD else .55 if t<TX else .3 if t<TO else 1.2 if t<TU+.4 else .7
    ROOK.append((t,RND.uniform(2.5,5)*(.75+.5*sterk),RND.uniform(.8,1.7),RND.uniform(-20,20),RND.uniform(80,150),RND.uniform(0,1),sterk)); t+=RND.uniform(.018,.04)/sterk
for _ in range(16): ROOK.append((TR+RND.random()*.12,RND.uniform(4,7),RND.uniform(.35,.6),RND.uniform(-45,60),RND.uniform(60,140),0,.7))
ZW=lees('bk/zwaard.png')
def beeld(n):
    t=n/FS; D=float(np.interp(t,[TR,TR+.10,TD,TX-.10,TX-.02,TX+.02,TX+.25,TS,TV+.3],[1,.66,.46,.38,.30,.72,.55,.62,.92])); C=ROI*D; rnd=random.Random(n)
    A=amir(t);K=kooi(t); hs=TR<=t<TR+HS; inbuik=TR<=t<TU+.035
    if TR<t<TU+.5: w_=scherm_wond(t); gloed(C,w_[0]+10,w_[1]-10,175,(255,120,45),float(np.interp(t,[TR,TD,TX,TX+.05],[.42,.35,.35,.3]))*(.9+.1*math.sin(t*31))*min(1,(TU+.5-t)/.5),RAND)
    # schaduwen
    def sch(x,b): vlek(C,x,GR+3,b,7,(40,22,18),.42)
    # Amir: waar
    if A[0]=='spel': e=J['sets'][A[1]]['b'][A[2]]; ax=j2s(224,350,A[3])[0]; sch(ax,62)
    elif A[0]=='g': sch(A[3]+(np.mean(GI[A[1]][str(A[2])]['kop'])+90)*SG,72)
    else: sch(j2s(110.4+(560-338)*.5045,350,348.9)[0]-A[2],84)
    jit=(rnd.uniform(-1.3,1.3)*float(np.interp(t,[TD,TX,TX+.1,TS],[.4,1.1,1.7,1.0])) if TD<=t<TS else rnd.uniform(-1,1)*np.interp(t,[TW,TA,TD],[.2,.9,.5]) if TW<=t<TD else 0)
    jam=rnd.uniform(-1,1)*float(np.interp(t,[TW+.2,TA,TD,TX,TR2+.1,TU],[0,.7,.1,.1,.9,2.0])) if TW<=t<TU else 0
    _l=min(1,max(0,(K[1]-30)/22)) if K[0]=='d' else 0; sch(ENT-23+K[2]-95*_l,50+75*_l)
    # vlamstand
    if t<TR: vh=78
    elif t<TU+.02: vh=0
    else: a=t-TU-.02; vh=min(1,a/.07)*78*(1+.75*math.exp(-a*5))
    lijf=None
    def doe_amir(deel_=''):
        nonlocal vk
        if A[0]=='spel':
            e=J['sets'][A[1]]['b'][A[2]]; r=A[3]; S=SL[A[1]]
            def deel(v):
                x,y=j2s(v[4],v[5],r); leg(C,S[v[1]:v[1]+v[3],v[0]:v[0]+v[2]],aff(U,U,x,y))
            def f_(): 
                x,y=j2s(e['f'][0],e['f'][1],r); return fakkel(C,x,y,e['f'][2],e['f'][3])
            k_=lambda: kalebas(C,*j2s(e['k'][0],e['k'][1],r),e['k'][2])
            if e['k'][4]: k_()
            if e['f'][4]: kx_=f_(); vlam(C,kx_[0],kx_[1]+5,vh,t); 
            deel(e['l'])
            if not e['k'][4]: k_()
            if not e['f'][4]: kx_=f_()
            if e.get('v'): deel(e['v'])
            vk=(*kx_,e['f'][4])
        elif A[0]=='g':
            m_,f,x0=A[1:]; x0+=jam; y0=GR-GG[m_][f]*SG; fx,fy,h=x0+GP[m_][0][f]*SG,GR-(GG[m_][f]-GP[m_][1][f])*SG,GP[m_][2][f]
            if deel_!='amir':
                if inbuik:
                    w_=scherm_wond(t); h=-90-max(-30,min(44,math.degrees(math.atan2(w_[1]+1-fy,max(40,fx-w_[0]+50)))))
                    if True: fx+=0
                    else: h=math.degrees(math.atan2(snee(t,.86)[0]-fx,-(snee(t,.86)[1]-fy))); u_=min(1,max(0,(t-TU+.05)/.08)); h=h*(1-u_)+GP[m_][2][f]*u_
                g_=8 if inbuik else 8 if h<-60 or h>240 else 6; kx_=fakkel(C,fx-math.sin(math.radians(h))*g_,fy+math.cos(math.radians(h))*g_,h,2); vk=(*kx_,0)
                if t>=TU+.02:
                    if t<TU+.36:
                        qs=np.linspace(max(TU+.045,t-.12),t,160); P_=np.array([boog(q) for q in qs]); L_=np.r_[0,np.cumsum(np.hypot(*np.diff(P_,axis=0).T))]
                        if L_[-1]>24:
                            for l_ in np.arange(0,L_[-1]-16,5.):
                                bx,by=np.interp(l_,L_,P_[:,0]),np.interp(l_,L_,P_[:,1])-14; k_=(l_/L_[-1])**.9*max(0,1-(t-TU-.07)/.16)
                                if k_>.02: gloed(C,bx,by,5+15*k_,(255,90,20),.20*k_); gloed(C,bx,by,2+6*k_,(255,200,90),.20*k_)
                    vlam(C,vk[0],vk[1]+5,vh,t)
            if deel_!='fakkel':
                am_[0]=leg(C,lees(f'a{m_}/{f:03d}.png'),aff(SG,SG,x0,y0)); kalebas(C,x0+(GJ[m_][0][f]+22)*SG,y0+(GJ[m_][1][f]+22)*SG,4)
        else:
            f=A[1]; lp=A[0]=='loop'; dw=A[0]=='duw'; s=.5045*U; x0,y0=j2s(110.4-338*.5045,350-656*.5045,348.9); x0-=A[2]+(317*s if dw else 0); k=f if f in STICK else (21 if f<91 else 89 if f<91 else 110)
            gx,gy,h=STICK[k]
            if lp: q=INFL[str(f)][0]; q=q or INFL[str(f-1)][0] or INFL[str(f+1)][0]; gx,gy,h=q[1]+13,(q[2]+q[3])/2+2,-100
            if dw: q=IND[str(f)][0]; gx,gy,h=q[1]+13,(q[2]+q[3])/2+1,-92
            if inbuik:
                w_=scherm_wond(t); fx,fy=x0+gx*s,y0+gy*s; h=-90-min(44,math.degrees(math.atan2(w_[1]+1-fy,fx-w_[0])))
            gx+=0
            kx_=fakkel(C,x0+gx*s,y0+gy*s,h,2)
            leg(C,lees(f'{"ad" if dw else "al" if lp else "am"}/{f:03d}.png'),aff(s,s,x0,y0))
            q=(IND if dw else INFL if lp else INFO).get(str(f),[0,None])[1] or (545,425); kalebas(C,x0+(q[0]+26)*s,y0+(q[1]+22)*s,4)
            vk=(*kx_,0)
    vk=None; am_=[0]; HEEL=1.; RUG=46; vh2=float(np.interp(t,[TD-.02,TD+.04,TD+.3,3.0,3.08],[0,60,40,14,0]))
    def doe_kooi_m(K_,j_):
        nonlocal C
        O_=C.copy(); m_=doe_kooi(); C[:]=O_; return m_
    def doe_kooi(onder=False):
        s,f,dx=K; dx+=jit
        if s=='i': S=lees(IDP(f)); M=np.float32([[-KI,0,ENT-30+IX*KI],[0,KI,GR-IY*KI]])
        elif s=='c': S=lees(f'bk/{f:03d}.png'); M=np.float32([[-KB,0,ENT+606*KB+dx],[0,KB,GR-_g[f]*KB]]); 
        else: S=lees(f'bk/d{f:02d}.png'); M=np.float32([[-KD,0,ENT-23+219*KD+dx],[0,KD,GR-408*KD]])
        if onder: 
            if s=='c': return leg(C,lees(f'bk/u{f:03d}.png'),M)
            return np.zeros(C.shape[:2],np.float32)
        return leg(C,S,M)
    if t>=TR:                                       # zijn zwaard valt en blijft liggen
        a=min(1,(t-TR)/.34); hk=70*(1-a)**1.2; c_,s_=math.cos(math.radians(hk)),math.sin(math.radians(hk)); z_=.68; px,py=ENT-20+8*a,GR-105+107*a*a
        M=np.float32([[-z_*c_,-z_*s_,0],[-z_*s_,z_*c_,0]]); M[:,2]=np.array([px,py-6*a])-M[:,:2]@np.array([85,17]); leg(C,ZW,M)
    if t>TX-.02 and K[0]!='i':
        _tmp=np.zeros_like(C); _m=doe_kooi_m(K,jit); brand(C,t,_m,False,None)
    if inbuik:
        w_=scherm_wond(t); kn=int((w_[0]-10-RX)*Q); T_=C.copy(); ma=doe_kooi(True); T2=C.copy(); 
        doe_amir('fakkel')
        rg=int((w_[0]-RUG-RX)*Q); ma_=ma[...,None]
        if True: C[:,:kn]=T2[:,:kn]
        m=doe_kooi(); m=np.maximum(m,ma)
        if False: gloed(C,vk[0]+3,vk[1],26,(255,130,45),.8); vlam(C,vk[0]-1,vk[1]+4,vh2,t*1.2)
        q_=float(np.interp(t,[98,98.1,98.2,98.3],[0,1.25,.9,0]))
        if q_>0 and vk: hx=w_[0]-RUG+4; vlam(C,hx,w_[1]+3,92*q_,t*1.7,.97,hoek=-82,rek=1.5); vlam(C,hx,w_[1]+6,54*q_,t*1.9+.4,.95,hoek=-58,rek=1.3); gloed(C,hx-20,w_[1],95,(255,140,50),.6*min(1,q_)); gloed(C,hx-2,w_[1],20,(255,240,200),.95*min(1,q_))
        if False:                                     # de steel zit nog in hem en glijdt eruit als Amir doorloopt
            k3=C.copy(); doe_amir('fakkel'); fv=gvuist(t); wz=snee(t,.86); dv=np.array([wz[0]-fv[0],wz[1]-fv[1]]); ln=np.hypot(*dv); pr_=((XX/Q+RX-fv[0])*dv[0]+(YY/Q+RY-fv[1])*dv[1])/ln; w3=np.clip((ln-4-pr_)/5,0,1)[...,None] if t<TU-.04 else 1.; C[:]=k3*(1-w3)+C*w3; HEEL=1-np.clip(np.abs(C-k3).sum(2)/40,0,1)
        doe_amir('amir')
    else:
        ma=doe_kooi(True) if K[0]=='c' else 0; m=np.maximum(doe_kooi(),ma); doe_amir()
    if A[0]=='g': m=m*(1-am_[0])
    if t>TX-.02 and K[0]!='i':
        kr=min(1,max(0,(t-TX)/.35)); vv=np.clip((t-TX)/1.3,0,1); mk_=m[...,None]
        C[:]=C*(1-mk_*.80*np.clip((t-TX-.05)/.55,0,1))                                                      # hij verkoolt
        wx_,wy_=scherm_wond(t); C[:]=255-(255-C)*(1-mk_*np.array([8,42,96.])/255*float(np.interp(t,[TX,TX+.2,TX+.7],[0,.9,.22]))*(.85+.15*math.sin(t*33)))
        gloed(C,wx_-10,wy_-30,210,(255,125,40),.40*kr*(.9+.1*math.sin(t*29))*float(np.interp(t,[TV,EIND],[1,.6])),RAND)
        ra=np.clip(cv2.GaussianBlur(m,(0,0),2.2)*2-1,0,1); ra=np.clip(m-ra,0,1)*m; C[:]=255-(255-C)*(1-ra[...,None]*np.array([20,105,235.])/255*.8*kr*float(np.interp(t,[TV,EIND],[1,.6])))   # gloeiende rand
        if K[0]=='c' and K[1]>=60:
            for o in oogpt(t)[:2]: gloed(C,*o,6,(255,170,60),.9,m); gloed(C,*o,2.6,(255,245,200),1.,m)
        brand(C,t,m,True,None if A[0]!='g' else (1-am_[0])[...,None])
    wx,wy=scherm_wond(t); a=t-TR; fl=.82+.18*math.sin(t*47)+.1*rnd.uniform(-1,1)
    if a>=0:
        op=min(1,.35+a/.8); st=TR<=t<TU; nag=float(np.interp(t,[TR,TD,TX,TX+.3,TS],[1,.7,1.1,.6,.3]))
        if not st: vlek(C,wx,wy,8,9,(20,11,10),.95,m,1.2)
        else: vlek(C,wx+1,wy,5+5*op,8+8*op,(26,14,12),.8*op,m,1.2)
        gloed(C,wx-1,wy,10+8*op,(255,96,18),.9*fl*nag,m); gloed(C,wx,wy,5+2*op,(255,205,90),.85*fl*nag,m)
        if t<TX+.1:
            k=float(np.interp(t,[TA,TD,TX-.05,TX+.05],[1,.55,.65,1.2]))
            for i,(ox,oy,hh,ph,hk) in enumerate(((13,8,40,0,20),(3,10,30,.31,-16),(24,9,26,.57,40))): vlam(C,wx+ox,wy+oy,hh*k*(1+.16*math.sin(t*37+i*2)),t*1.4+ph,.95*k,hoek=hk)
            gloed(C,wx+8,wy,58,(255,120,35),.42*fl*k,None)
        # ---- het licht van binnen ----
        L_=float(np.interp(t,[TD+.03,TD+.25,TX-.05,TX+.05,TX+.6,TS],[0,.40,1.05,1.0,.25,.1]))*(1+.06*math.sin(t*39))
        if K[0]=='c' and L_>0 and t<TS:
            f=K[1]; bx,by=cpt(*borst(f),f,K[2]); nx,ny=cpt(OOG[f][0]-22 if f>62 else 690,175,f,K[2]); ax=np.array([nx-wx,ny-wy]); ln=np.hypot(*ax); ax/=ln; X_=XX/Q+RX; Y_=YY/Q+RY; x0,x1,y0,y1=[int(v) for v in((wx-75-RX)*Q,(wx+45-RX)*Q,(ny-75-RY)*Q,(wy+75-RY)*Q)]
            sl=np.s_[y0:y1,x0:x1]; X_=X_[sl]-wx+14;Y_=Y_[sl]-wy; u=(X_*ax[0]+Y_*ax[1])/ln; v=(-X_*ax[1]+Y_*ax[0])/24
            rij=float(np.interp(t,[TD+.03,TX-.05,TX+.1],[.1,.75,1.25])); g=np.exp(-(np.maximum(0,u-rij)/.22)**2-(np.maximum(0,-u)/.30)**2-(v/1.05)**4)
            rb=.5+.5*np.cos(2*np.pi*(u+.16*v*v)/.17); rib=1-.62*np.clip(rb*2-.75,0,1)*np.exp(-((u-.62)/.34)**4)*(np.abs(v)<1.15); rib*=1-.5*np.exp(-(v/.10)**2)*np.exp(-((u-.6)/.36)**4)
            P=C[sl]; txt=np.clip(P.mean(2,keepdims=True)/ (38*D),.35,1.5); g=(g*rib*m[sl]*L_)[...,None]*txt**.6
            heet=np.exp(-((u-.45)/.5)**2-(v/.6)**2)[...,None]*min(1.,L_)
            kl=np.array([22,92,255.])*(1-heet)+np.array([95,205,255.])*heet; P[...,0:1]*=1-.75*np.clip(g,0,1); P[:]=255-(255-P)*(1-np.clip(g,0,1)*kl/255)
            gloed(C,bx,by,70,(255,110,35),.30*L_*fl); gloed(C,nx+6,ny+4,15,(255,190,80),.75*L_*0,m)
        if t>TZ and K[0]!='i':
            uz=scheur(t); hv=float(np.interp(t,[TZ,TZ+.3,TX,TX+.05,TO,TO+.3,TU,EIND],[1.2,1,.8,1.35,1.2,.6,.5,.22]))*fl; N_=26; q=random.Random(5); rb_=[(q.uniform(-1.3,1.3),q.uniform(-1.3,1.3)) for _ in range(N_)]
            dk=lambda i:(1.0+4.3*math.sin(math.pi*min(1,(i/(N_-1))*.93+.05))**.7)*min(1,uz*1.6)
            bo=[snee(t,uz*i/(N_-1),-dk(i)+rb_[i][0]) for i in range(N_)]; on=[snee(t,uz*i/(N_-1),dk(i)*.85+rb_[i][1]) for i in range(N_)][::-1]
            Pn=np.array([[(x_-RX)*Q*8,(y_-RY)*Q*8] for x_,y_ in bo+on],np.int32); mk=np.zeros(C.shape[:2],np.uint8); cv2.fillPoly(mk,[Pn],255,cv2.LINE_AA,3); 0
            sn=(mk/255.*m*HEEL); roet=cv2.GaussianBlur(cv2.dilate(mk,np.ones((11,11))),(0,0),5)/255.*m*HEEL; C[:]=C*(1-.85*roet[...,None])                      # verkoolde rand
            C[:]=C*(1-sn[...,None])+np.array([10,8,17.])*sn[...,None]
            for u_ in(.15,.4,.65,.9): p_=snee(t,uz*u_,2); gloed(C,*p_,5,(255,80,14),.42*hv,sn)
            ml=np.zeros(C.shape[:2],np.uint8); cv2.polylines(ml,[Pn],True,255,1,cv2.LINE_AA,3); ml=cv2.GaussianBlur(ml,(0,0),.8)/255.*m*HEEL*np.clip(hv*.8,0,1)*np.clip(.42+.62*np.sin(XX*.21+YY*.13+t*3)*np.sin(XX*.05-t*2),.04,1); C[:]=C*(1-ml[...,None])+np.array([30,105,255.])*ml[...,None]
            p_=snee(t,uz*.5); gloed(C,*p_,26,(255,90,25),.22*hv,m)
            va=float(np.interp(t,[TZ,TZ+.12,TZ+.3,TZ+.55,TX-.02,TX+.05,TO-.15,TO+.05],[0,1,1,.25,.2,1,.9,0]))
            if va>0:
                for i,u_ in enumerate((.25,.55,.85)): p_=snee(t,uz*u_,1); T5=C.copy(); vlam(T5,p_[0],p_[1]+3,(30,38,26)[i]*va*(1+.15*math.sin(t*39+i*2)),t*1.5+i*.3,.95,hoek=(18,2,-20)[i]); k_=(1-am_[0])[...,None] if A[0]=='g' else 1; C[:]=C*(1-k_)+T5*k_
        # ---- ogen en mond ----
        o1,o2,mo=oogpt(t); V_=float(np.interp(t,[0,9],[0,0])); pr=float(np.interp(t,[P3,TX],[0,.6]))
        if False:
            for o in(o1,o2): gloed(C,*o,7+4*pr,(255,150,50),.95*pr); gloed(C,*o,3.5,(255,235,170),pr)
            gloed(C,*mo,13*pr+2,(255,110,30),.9*pr,m)
        if False:
            na=float(np.interp(t,[TX,TO,TO+.4,TU+2.4],[1,1,.8,.35])); liggend=K[0]=='d'
            mx_,my_=mo[0]-5,mo[1]+1; vlek(C,mx_,my_,15,14,(16,10,14),.6,m,1.)
            hk_=[i*2*math.pi/44 for i in range(44)]; rr=[1+.13*math.sin(h_*2+1)+.09*math.sin(h_*5+.4)+random.Random(70+i).uniform(-.09,.09) for i,h_ in enumerate(hk_)]; dr=-.35 if K[0]!='d' else 1.1
            pt=[(mx_+math.cos(h_)*7.5*q_*math.cos(dr)-math.sin(h_)*10*q_*math.sin(dr),my_+math.cos(h_)*7.5*q_*math.sin(dr)+math.sin(h_)*10*q_*math.cos(dr)) for h_,q_ in zip(hk_,rr)]
            Pn=np.array([[(x_-RX)*Q*8,(y_-RY)*Q*8] for x_,y_ in pt],np.int32); mk=np.zeros(C.shape[:2],np.uint8); cv2.fillPoly(mk,[Pn],255,cv2.LINE_AA,3); mk=(mk/255.*m)[...,None]; C[:]=C*(1-mk)+np.array([12,9,20.])*mk
            ml=np.zeros(C.shape[:2],np.uint8); cv2.polylines(ml,[Pn],True,255,1,cv2.LINE_AA,3); ml=cv2.GaussianBlur(ml,(3,3),.8); ml=(ml/255.*m)[...,None]*na*np.clip(.45+.75*np.sin(XX*.13+YY*.19+t*3),.06,1)[...,None]; C[:]=C*(1-ml)+np.array([30,120,255.])*ml
            gloed(C,mx_,my_,15,(255,90,20),.2*na,m)
            for o in(o1,o2):
                if o: vlek(C,*o,4.6,3.8,(12,6,6),.97,m,1.8); gloed(C,*o,3.0,(255,120,30),.9*na,m)
        if V_>0:
            gloed(C,mo[0]+20,mo[1]-15,150,(255,130,45),.55*V_*fl,RAND); gloed(C,mo[0]+10,mo[1]-10,70,(255,170,70),.5*V_*fl)
            w1=lambda i:1+.13*math.sin(t*41+i*2.3)+.06*math.sin(t*67+i)
            vlam(C,mo[0]-7,mo[1]+2,100*V_*w1(0),t*1.5+.1,.97,hoek=74,rek=1.55); vlam(C,mo[0]-5,mo[1]+4,58*V_*w1(1),t*1.7+.5,.96,hoek=96,rek=1.2)
            vlam(C,o2[0]-1,o2[1]+2,30*V_*w1(3),t*1.6+.7,.96,hoek=38,rek=2.1); vlam(C,o1[0]-1,o1[1]+2,34*V_*w1(4),t*1.6+.25,.98,hoek=14,rek=2.3)
            for o in(o1,o2,(mo[0]+3,mo[1])): gloed(C,*o,8,(255,240,190),.95*V_)
    # vlam op de fakkel, met zijn licht
    if vk and vh>1 and not vk[2] and A[0]!='g': vlam(C,vk[0],vk[1]+5,vh,t)
    if vk and vh>1: gloed(C,vk[0],vk[1]-18,62*vh/78,(255,130,40),.20*fl)
    # stoom uit zijn neus terwijl hij kijkt
    if TB+.4<t<TX+.5:
        for n_ in range(16):
            t0=TB+.44+n_*.022; a=t-t0; L=.62
            if not 0<a<L: continue
            RN=np.random.default_rng(900+n_); m_,f_,x_=gbeeld(min(t0,TX)); nx=x_+float(np.interp(f_,[25,27],[638,652]))*SG; ny=GR-(GG[m_][f_]-float(np.interp(f_,[25,27],[118,110])))*SG
            u=a/L; px=nx-3-20*(1-(1-u)**2)-RN.uniform(0,5)*u+3*math.sin(a*9+n_*.8)*u; py=ny+7*math.sin(min(1,u*2.2)*1.57)-20*u*u; rr=1.6+7.5*u**.8
            gloed(C,px,py,rr,(214,204,196),.17*min(1,a/.05)*(1-u)**1.2)
    # rook
    for (t0,r0,lv,dx,st,dk,ks) in ROOK:
        b=(t-t0)/lv
        if not 0<=b<1: continue
        x0,y0=scherm_wond(max(t0,TR)); k=min(1,b/.15)*(1-b)**1.2*(.12 if TW<=t0<TU else .22)*ks; g=225-95*dk if t0>TR+.15 else 238
        vlek(C,x0+3+(dx+14)*b*b*1.6+(3+9*b)*math.sin(t*2.6-b*5+dx*.08),y0-6-st*b**.85,r0*(1+3.4*b),r0*(1+3.0*b),(g,g-6,g-12),k,None,1.1)
    for (t0,wie,ox,rr) in STOF:
        b=(t-t0)/.42
        if 0<=b<1:
            x0=(ENT-40+kooi(t0)[2]) if wie=='k' else amir(t0)[3]+GI[amir(t0)[1]][str(amir(t0)[2])]['kop'][0]*SG+10
            vlek(C,x0+ox+18*b,GR-3-15*b,rr+13*b,rr*.6+8*b,(184,140,102),.36*(1-b)**1.3,None,1.1)
    # vonken
    if t>TX:
        for i in range(190):
            q=random.Random(6000+i); t0=TX+.02+(q.random()*.18 if i<50 else q.random()*(EIND-TX)); lv=q.uniform(.4,1.0); b=t-t0
            if 0<=b<lv:
                w0=scherm_wond(t0); x0=w0[0]+q.uniform(-45,15); y0=w0[1]+q.uniform(-70,60); v=q.uniform(60,190); P=lambda z:(x0+16*math.sin(z*5+i)+q0*z,y0-v*z); q0=(i%7-3)*9; p,o=P(b),P(max(0,b-.03)); z=1-b/lv
                L=lambda p:(int((p[0]-RX)*Q*8),int((p[1]-RY)*Q*8)); cv2.line(C,L(o),L(p),(50,140+70*z,255),max(1,int(1.5*z+1)),cv2.LINE_AA,3)
        for i in range(60):
            q=random.Random(7000+i); t0=TX+.15+q.random()*(EIND-TX-.15); lv=q.uniform(.9,1.6); b=(t-t0)/lv
            if 0<=b<1: w0=scherm_wond(t0); g=q.uniform(45,85); vlek(C,w0[0]-15+q.uniform(-30,30)+14*b*math.sin(t*2+i),w0[1]-95-120*b,q.uniform(6,11)*(1+2.6*b),q.uniform(6,11)*(1+2.4*b),(g,g-6,g-10),.30*min(1,b/.15)*(1-b)**1.1,None,1.1)
    for i in range(70):                                                              # vonken uit de scheur
        q=random.Random(1500+i); t0=TZ+.02+q.random()*.28; lv=q.uniform(.18,.45); b=t-t0
        if .03<=b<lv:
            x0,y0=snee(t0,scheur(t0)); h=q.uniform(1.2,3.9); v=q.uniform(120,480); P=lambda z:(x0+math.cos(h)*v*z,y0-math.sin(h)*v*z+420*z*z); p,o=P(b),P(max(0,b-.028)); z=1-b/lv; L=lambda p:(int((p[0]-RX)*Q*8),int((p[1]-RY)*Q*8)); cv2.line(C,L(o),L(p),(60,150+60*z,255),max(1,int(1.8*z+1)),cv2.LINE_AA,3)
    for (t0,h,v,lv) in VONK:
        b=t-t0
        if not .05<=b<lv: continue
        x0,y0=scherm_wond(t0) if t0<TU else (vk[0],vk[1]) if 0 else (scherm_wond(TU)[0]-10,scherm_wond(TU)[1]+4)
        P=lambda q:(x0+math.cos(h)*v*q,y0-math.sin(h)*v*q+420*q*q); p,o=P(b),P(max(0,b-.028)); z=1-b/lv
        L=lambda p:(int((p[0]-RX)*Q*8),int((p[1]-RY)*Q*8)); cv2.line(C,L(o),L(p),(60,150+60*z,255),max(1,int(1.8*z*Q/2+1)),cv2.LINE_AA,3)
    for (t0,h,v,lv) in VRUG:
        b=t-t0
        if 0<=b<lv:
            x0,y0=scherm_wond(t0); x0-=52; P=lambda q:(x0+math.cos(h)*v*q,y0-math.sin(h)*v*q+420*q*q); p,o=P(b),P(max(0,b-.028)); z=1-b/lv
            L=lambda p:(int((p[0]-RX)*Q*8),int((p[1]-RY)*Q*8)); cv2.line(C,L(o),L(p),(60,150+60*z,255),max(1,int(1.8*z*Q/2+1)),cv2.LINE_AA,3)
    if TX<=t<TX+.12: k=.9*(1-(t-TX)/.12); p_=scherm_wond(t); gloed(C,*p_,60,(255,235,190),.95*k); gloed(C,*p_,170,(255,160,70),.5*k,RAND)
    if False:                                                                      # vonken uit ogen en mond, daarna rook
        for i in range(150):
            q=random.Random(300+i); t0=TX+(q.random()*.12 if i<60 else q.random()*(TO-TX-.1)); lv=q.uniform(.3,.8); b=t-t0
            if .045<=b<lv:
                x0,y0=mond(t0); h=q.uniform(-.3,1.6); v=q.uniform(120,520); P=lambda z:(x0+4+math.cos(h)*v*(1-math.exp(-2.5*z))/2.5,y0-math.sin(h)*v*(1-math.exp(-2.5*z))/2.5+110*z*z-20*z); p,o=P(b),P(max(0,b-.025)); z=1-b/lv
                L=lambda p:(int((p[0]-RX)*Q*8),int((p[1]-RY)*Q*8)); cv2.line(C,L(o),L(p),(60,150+70*z,255),max(1,int(1.8*z+1)),cv2.LINE_AA,3)
        for i in range(150):
            q=random.Random(900+i); t0=TO-.08+(q.random()*.5 if i<60 else q.random()*(EIND-TO)); lv=q.uniform(.7,1.5); b=(t-t0)/lv
            if 0<=b<1 and t0<EIND:
                o1,o2,mo=oogpt(t0); w=[mo,o1,o2 or mo][i%3]; g=q.uniform(120,205); st=1 if t0<TU else .75; vlek(C,w[0]+(10*b if t0<TU else 0)+q.uniform(-16,16)*b+5*b*math.sin(t*3+i),w[1]-6-q.uniform(55,120)*b**.85,q.uniform(2,3.6)*(1+5*b),q.uniform(2,3.6)*(1+4.6*b),(g,g-5,g-10),.5*st*min(1,b/.08)*(1-b)**1.2,None,1.1)
    if hs:                                                                             # flits op de klap
        k=1-(t-TR)/HS; gloed(C,wx+4,wy,26+20*(1-k),(255,235,190),.95*k); gloed(C,wx+4,wy,80,(255,150,60),.45*k)
    if TU+.02<=t<TU+.25: gloed(C,vk[0],vk[1]-20,85,(255,150,50),.45*(1-(t-TU-.02)/.23))
    # kleine schok
    s=0
    if hs: s=3*(1-(t-TR)/HS)
    if TW<=t<TD: s=float(np.interp(t,[TW,TA,TD],[.2,.9,.5]))+(4.5*(1-(t-TA-.32)/.1) if 0<t-TA-.32<.1 else 0)
    if TE<=t<TE+.12: s=0
    if TZ<=t<TZ+.28: s=2.2*(1-(t-TZ)/.28)+(3*(1-(t-TZ-.16)/.12) if t>TZ+.16 else 0)
    if TX<=t<TO: s=.7+13*math.exp(-(t-TX)*11)
    for p_,k_ in():
        if p_<=t<p_+.1: s=k_*(1-(t-p_)/.1)
    if TU<=t<TU+.14: s=7*(1-(t-TU)/.14)
    if TV<t<TV+.14: s=2.6*(1-(t-TV)/.14)
    C=np.clip(C,0,255)
    G2=BG2*D; G2[RY*Q:(RY+RH)*Q,RX*Q:(RX+RW)*Q]=C
    z=1.; fx=960+rnd.uniform(-s,s); fy=540+rnd.uniform(-s,s)
    M=np.float32([[z/Q,0,960-fx*z],[0,z/Q,540-fy*z]]); 
    if z<1.5: V=cv2.warpAffine(cv2.GaussianBlur(G2,(3,3),.7),M,(1920,1080),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    else: V=cv2.warpAffine(G2,M,(1920,1080),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if D<1: V=V*(1-VIG*(1-D)*.8)
    h=1.
    if h: V=V+HUD*h
    return np.clip(V,0,255).astype(np.uint8)
_m=np.zeros((1080,1920),np.uint8); _m[990:1068,825:1095]=1; _m[990:1068,1740:1912]=1; _m[8:60,1750:1915]=1
_c=BG.copy(); _c[8:60,1750:1915]=BG[8:60,1560:1725]
_z=cv2.GaussianBlur(cv2.dilate(_m,np.ones((9,9)))*1.,(0,0),4)[...,None]; _k=BG.copy(); _k[980:1078,815:1105]=BG[980:1078,515:805]; _k[980:1078,1730:1920]=BG[980:1078,1420:1610]; _k[0:70,1740:1920]=BG[0:70,1540:1720]; _c=(BG*(1-_z)+_k*_z).astype(np.uint8); _c[_z[...,0]<.002]=BG[_z[...,0]<.002]; HUD=BG-_c; BGC=_c
BR=[]
for i in range(64):
    q=random.Random(4000+i); u=q.random()**.9; BR.append((u,q.uniform(.12,.88),q.uniform(.7,1.25),q.random(),q.uniform(-14,14),i%8<3))
def brandk(t,u):          # hoe hard brandt hoogte u (0 = voeten, 1 = hoofd): begint bij de buik, slaat omhoog en daarna omlaag
    d=(u-.46)*.20 if u>.46 else (.46-u)*.50; a=t-TX-d
    return 0 if a<=0 else min(1,a/.07)*(1+.95*math.exp(-a*6.5))*float(np.interp(t,[TS,TV,TV+.25,EIND],[1,.95,.8,.42]))
def brand(C,t,m,voor,rem):
    yy=np.where((m>.4).any(1))[0]
    if len(yy)<20: return
    # vaste omtrek: rijen (staand) of kolommen (liggend), met uitschieters eraf
    y0,y1=yy.min(),yy.max(); xx=np.where((m>.4).any(0))[0]; lig=(xx.max()-xx.min())>1.35*(y1-y0); T_=C.copy() if rem is not None else C
    for (u,v,h,ph,hk,vr) in sorted(BR,key=lambda b:b[0] if lig else -b[0]):
        if vr!=voor: continue
        k=brandk(t,u)
        if k<=0: continue
        if lig:
            x=int(xx.max()-(xx.max()-xx.min())*(.03+.94*u)); kol=np.where(m[:,min(max(x,0),m.shape[1]-1)]>.4)[0]
            if len(kol)<3: continue
            y=kol[0]+(kol[-1]-kol[0])*(.15+.6*v)
        else:
            y=int(y1-(y1-y0)*(.04+.93*u)); rij=np.where(m[max(0,y-3):y+4].max(0)>.4)[0]
            if len(rij)<4: continue
            lo,hi=np.percentile(rij,[6,94]); x=lo+(hi-lo)*v
        H=(62+34*math.sin(math.pi*min(1,u+.15)))*h*k*(1.18 if vr is False else .78)*(1+.14*math.sin(t*37+ph*20)+.08*math.sin(t*61+ph*9))
        vlam(T_,x/Q+RX,y/Q+RY+6,H,t*1.25+ph,min(1,k)*(.93 if voor else 1),hoek=hk+7*math.sin(t*9+ph*6),rek=1.15,zacht=True)
    if rem is not None: C[:]=C*(1-rem)+T_*rem
RAND=np.clip(np.minimum(np.arange(RH*Q),RH*Q-1-np.arange(RH*Q))/170,0,1).astype(np.float32); RAND=np.repeat((RAND*RAND*(3-2*RAND))[:,None],RW*Q,1)
BG2=cv2.resize(BGC,None,fx=Q,fy=Q,interpolation=cv2.INTER_CUBIC).astype(np.float32)
_a,_b=np.mgrid[0:1080,0:1920].astype(np.float32); VIG=np.clip(((_b-960)/1100)**2+((_a-560)/700)**2,0,1)[...,None]
def fistx(t):
    A=amir(t); return j2s(224,350,A[3])[0]-30 if A[0]=='spel' else 1040+XS-A[2]
INFO=json.load(open('am/info.json')); INFL=json.load(open('al/info.json')); IND=json.load(open('ad/info.json'))
for k_ in IND: IND[k_][1]=[float(np.interp(int(k_),[2,12,22,30,36,48,58],q)) for q in ([839,845,806,717,700,672,629],[413,393,380,373,380,418,440])]
def klus(n): cv2.setNumThreads(1); cv2.imwrite(f'uit13/v{n:04d}.jpg',beeld(n),[1,94]); return n
if __name__=='__main__':
    os.makedirs('uit13',exist_ok=True); N=int(EIND*FS); print('frames',N,{k:round(globals()[k],3) for k in('T0','TL','TR','TW','TD','TE','TG','P2','P3','TX','TO','TU','TS','TV','EIND')})
    A=sys.argv[1:]; deel=A and A[0].startswith('d')
    ns=list(range(N)) if not A else list(range(N))[int(A[0][1])::2] if deel else [int(float(x)*FS) for x in A]
    with ProcessPoolExecutor(4) as ex: list(ex.map(klus,ns,chunksize=1 if A and not deel else 8))
    if A and not deel:
        S=[]
        for n in ns: q=cv2.resize(cv2.imread(f'uit13/v{n:04d}.jpg'),(640,360),interpolation=cv2.INTER_AREA); cv2.putText(q,f'{n/FS:.2f}',(6,20),0,.6,(255,255,255),2); S.append(q)
        while len(S)%3: S.append(S[0]*0)
        cv2.imwrite('proef13.png',np.vstack([np.hstack(S[k:k+3]) for k in range(0,len(S),3)]))
