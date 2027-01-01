# voorstel kelder Water Court (Ishmul): python3 ish.py A|B|C  -> lagen/<V>/achter.webp + voor.webp (platte proef, zelfde assen als de kelder van Kofara)
import sys,os,json
from kit import *
from PIL import ImageDraw
V=sys.argv[1];LG=f'lagen/{V}'+os.environ.get('FAK','')+os.environ.get('DEUR','')+os.environ.get('DIM','')+os.environ.get('NAT','');os.makedirs(LG,exist_ok=True)
S=216;VAN,TOT,BOV,OND=1.0463,14.2407,0.83,7.0893
W=round((TOT-VAN)*S);H=round((OND-BOV)*S);X=lambda a:(a-VAN)*S;Y=lambda b:(b-BOV)*S
xx=(np.arange(W)/S+VAN)[None,:,None];yy=(np.arange(H)/S+BOV)[:,None,None]
leeg=lambda:np.zeros((H,W,4),np.float32);YV=5.78;YA=5.40;SCH=12.86
K='verfhof/kelder/'
def beeld(p,b=None,h=None,r=2,mx=.4,k=1,snij=None,flip=0):
    im=Image.open(p if p[0] in'/' else R+p).convert('RGBA');im=im.crop(snij) if snij else im;im=im.crop(im.getchannel('A').point(lambda v:255*(v>12)).getbbox())
    b=b or h*im.width/im.height;h=h or b*im.height/im.width
    q=np.asarray(im.resize((round(b*S),round(h*S)),Image.LANCZOS)).astype(np.float32);q=q[:,::-1] if flip else q
    q=rustig(q,r,mx) if r else q.copy();q[...,:3]*=np.array(k);return q
def donker(D,x,y,rx,ry,a): D[...,:3]*=(1-a*vlek(H,W,X(x),Y(y),rx*S,ry*S))[...,None]
def valsch(D,q,x,y,dx,dy,bl,a):
    p=int(bl*4);sh=np.zeros((q.shape[0]+2*p,q.shape[1]+2*p,4),np.float32);sh[p:-p,p:-p,3]=q[...,3];sh[...,3]=nd.gaussian_filter(sh[...,3],bl)*a;leg(D,sh,x-p+dx,y-p+dy)
def zet(D,q,x,voet,grond=.75,muur=0):           # midden x, voet op de vloer, met contactschaduw
    b=q.shape[1]/S
    if grond: donker(D,x+.04,voet-.02,b*.68,.11,grond)
    if muur: valsch(D,q,X(x)-q.shape[1]/2,Y(voet)-q.shape[0],-.05*S*np.sign(muur),.02*S,.05*S,abs(muur))
    leg(D,q,X(x)-q.shape[1]/2,Y(voet)-q.shape[0])
# ---- bouwstof
SV=S/386;f=S/277
vl=schaal(np.load('laag/vloer.npy'),SV);pl=schaal(np.load('laag/plafond.npy'),SV)
wand=np.load('laag/wand.npy')[:872];dd=rustig(vol(rgb(G+'dicht2.jpg')),3,.5)[:872]
def ishmul(a):                                  # de leem van Ishmul: lichter en bleker dan Kofara
    g=a[...,:3].mean(2,keepdims=True);a=a.copy();a[...,:3]=(a[...,:3]*.60+g*np.array([1.06,1.0,.90])*.40)*1.10;return a
wand=ishmul(wand);dd=ishmul(dd)
dt=np.concatenate([dd,dd[:,::-1]],1)
def stuk(m,x,voet=YV,s=1):
    m=np.concatenate([m[1:150][::-1],m],0);M=leeg();q=schaal(m,f*s);leg(M,q,X(x),Y(voet)-q.shape[0]);return M
def dicht(x0,x1,o=0): return stuk(np.take(dt,(np.arange(round((x1-x0)*277)+1)+o)%dt.shape[1],1),x0)
def vocht(M,voet,seed,st=.30):
    rs=np.random.RandomState(seed);n=nd.gaussian_filter1d(rs.randn(W),40);n=n/n.std()*.15
    h=voet-yy[...,0];g=np.clip((.70+n[None]-h)/.25,0,1);M[...,:3]*=(1-st*g)[...,None]
def hoek(M,x,t):                                # afgeronde muurhoek met een lichte kant
    xs=(np.arange(W)-X(x))*t/S;k=1+.20*np.exp(-((xs-.035)/.03)**2)-.35*np.clip(1-xs/.022,0,1)*(xs>=0);k[xs<0]=1;M[...,:3]*=k[None,:,None]
def band(D,x0,x1,y,h=.20):                      # de blauwe tegelrand van de Water Court (uit bekken_a)
    im=Image.open(R+'waterhof/bekken_a.webp').convert('RGBA').crop((6,110,546,139));q=np.asarray(im).astype(np.float32);q[...,3]=255
    q=schaal(q,h*S/q.shape[0]);q=np.concatenate([q,q[:,::-1]],1);n=round((x1-x0)*S);q=rij(q,n,40).copy();q=rustig(q,2,.4);al=D[...,3].copy()
    q[...,:3]*=.92;leg(D,q,X(x0),Y(y));D[...,3]=np.minimum(D[...,3],np.maximum(al,0))
L=np.ones((H,W,3),np.float32)*np.array((.20,.225,.29),np.float32)
def licht(x,y,rx,ry,k):
    global L
    L=L+vlek(H,W,X(x),Y(y),rx*S,ry*S)[...,None]*np.array(k,np.float32)
def fakkel(x,y=4.42,s=1): 0 if os.environ.get('FAK')=='uit' else fakkel_(x,y,s)
def fakkel_(x,y=4.42,s=1): licht(x-.05,y+.1,2.6*s,2.1*s,(.85*s,.52*s,.24*s));licht(x,y+.05,.8,.75,(.45,.30,.13));licht(x-.05,6.0,2.3*s,.5,(.70*s,.43*s,.20*s))
def lamp(x,y=3.83): licht(x,y+.5,2.3,2.0,(.80,.52,.25));licht(x,y,.55,.55,(.5,.33,.15));licht(x,6.0,2.1,.5,(.75,.48,.23))
# ---- water
TEAL=np.array([58,150,160.],np.float32)
def rimpel(q,seed,st=5):                        # spiegeling: rijen die heen en weer schuiven, sterker naar voren
    h,w=q.shape[:2];o=np.empty_like(q);rs=np.random.RandomState(seed);n=nd.gaussian_filter1d(rs.randn(h),1.2);n/=n.std()
    for y in range(h): o[y]=np.roll(q[y],int(round(n[y]*(1+st*y/h))),0)
    return nd.gaussian_filter(o,(.6,1.2,0))
def glans(h,w,seed,dicht_=.5):                  # langgerekte lichtstreepjes, naar voren groter
    rs=np.random.RandomState(seed);o=np.zeros((h,w),np.float32);im=Image.new('L',(w*2,h*2));d=ImageDraw.Draw(im)
    for _ in range(int(w*h/900*dicht_)):
        u=rs.rand()**.8;y=u*h;l=(5+26*u)*(0.5+rs.rand());x=rs.rand()*w;t=.5+1.5*u
        d.ellipse([2*(x-l),2*(y-t),2*(x+l),2*(y+t)],fill=int(80+150*rs.rand()))
    return nd.gaussian_filter(np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255,.6)
def straal(D,x,y0,y1,b,a=.9,i=0):               # het vallende water uit de haven
    q=np.asarray(Image.open(R+'haven/val_straal.webp').convert('RGBA'));cb,ch=q.shape[1]//4,q.shape[0]//6;c=q[:ch,i*cb:(i+1)*cb].astype(np.float32)
    c=schaal(c,b*S/cb,1.0);n=round((y1-y0)*S);c=np.concatenate([c]*(n//c.shape[0]+1),0)[:n].copy();c[...,3]*=a;c[...,:3]*=.95;leg(D,c,X(x)-c.shape[1]/2,Y(y0))
def plons(D,x,y,b,a=.9,i=0):
    q=np.asarray(Image.open(R+'haven/val_plons.webp').convert('RGBA'));cb,ch=q.shape[1]//4,q.shape[0]//9;c=q[ch*(i//4):ch*(i//4+1),cb*(i%4):cb*(i%4+1)].astype(np.float32);c=schaal(c,b*S/cb);c[...,3]*=a;leg(D,c,X(x)-c.shape[1]/2,Y(y)-c.shape[0]*.86)
A=leeg();exec(open('ish_'+V+'.py').read())
# ---- schacht rechts: dezelfde leem door naar boven
x0=int(X(SCH));ya,yb=int(Y(3.1)),int(Y(4.75));seg=A[ya:yb,x0:].copy();n0=ya
while n0>0: seg=seg[::-1];h0=min(n0,seg.shape[0]);A[n0-h0:n0,x0:]=seg[-h0:];n0-=h0
# ---- plafond
CT=Y(1.35);n=int(X(SCH));c=rij(pl,n,130).copy();a0=int(CT);aard=c[8:40];leg(A,np.concatenate([aard,aard[::-1]]*12,0)[-(a0+4):],0,0)
q0,q1=round(630*SV),round(702*SV);c[q0:q1,:,3]*=np.linspace(1,0,q1-q0)[:,None];c[q1:]=0;leg(A,c,0,CT)
rs=np.random.RandomState(11 if V!='B' else 5);n1=nd.gaussian_filter1d(rs.randn(W),.55*S,mode='wrap');n1/=np.abs(n1).max();kp=np.clip(.62+.62*n1,.16,1.12)[None,:,None];mb=np.clip((2.52-yy)/.25,0,1)*(xx<SCH);A[...,:3]*=1-mb+mb*kp
if 'NA' in globals(): NA()
# ---- de aarde links
A[:,:int(X(1.95)),:3]*=np.linspace(.35,1,int(X(1.95)))[None,:,None]
# ---- licht
licht(13.45,2.2,1.0,2.6,(.52,.495,.44));licht(13.0,4.6,1.5,2.0,(.31,.29,.26));licht(12.5,6.0,1.6,.4,(.31,.29,.26))
L=np.where(L>1.05,1.05+(L-1.05)*.45,L);o=np.clip((yy-6.05)/.3,0,1);L=L*(1-o)+o*np.maximum(L*.8,np.array([.17,.16,.20]));L=L*(1-.6*np.clip((yy-6.3)/.75,0,1))
pd=np.clip((2.75-yy)/.3,0,1)*(xx<SCH);L=L*(1-pd)+pd*(.17+.05*np.clip((yy-1.85),0,1))*np.array([1.0,.93,.88])
eig=EIG[...,None] if 'EIG' in globals() else 0  # waar het water al zijn eigen licht heeft
if os.environ.get('NAT'):                        # de versierde boog en de natte vloer (plak.py)
    n2=np.load('ruw2.npy');A[...,:3]=n2[...,:3];EIG=n2[...,3]*.94;eig=EIG[...,None]
if os.environ.get('NAT'): exec(open('schacht.py').read());L=SCHL(L)
RUW=A[...,:3].copy();A[...,:3]*=L*(1-eig)+eig
if os.environ.get('NAT'):
    eb=np.load('bak.npy')[...,None];A[...,:3]=A[...,:3]*(1-eb)+np.clip(RUW*np.array([.80,.98,1.0])*1.0,0,255)*eb   # het water in de bak ving het licht van de val
    N=np.load('nat.npy');ya,yb,xa,xb=int(Y(5.66)),int(Y(6.42)),int(X(4.9)),int(X(8.9));q=np.dstack([np.clip(A[...,:3],0,255),N*255])[ya:yb,xa:xb];bewaar(q,LG+'/nat.webp');print('nat',(xa/S+VAN,ya/S+BOV,(xb-xa)/S,(yb-ya)/S),q.shape)
if 'LICHT' in globals(): LICHT()
VO=leeg();t=Image.open(R+K+'kelder_trapwand.webp').convert('RGBA');t=ishmul(np.asarray(t.resize((round(2.5494*S),round(2.463*S)),Image.LANCZOS)).astype(np.float32));leg(VO,t,X(11.6914),Y(3.7272));VO[...,:3]*=L
A[...,3]=255;bewaar(globals().get('VOORLAAG',A),LG+'/achter.webp');vx,vy=round(X(11.7006)),round(Y(4.1572));bewaar(VO[vy:vy+round(2.034*S),vx:vx+round(2.5401*S)],LG+'/voor.webp')
json.dump({'bron':BRON,'fak':FAK,'lamp':LAMPEN,'vx':globals().get('VX'),'wl':globals().get('WL'),'ex':globals().get('EX'),'dim':bool(os.environ.get('DIM'))},open(LG+'/maat.json','w'))
T=A.copy();leg(T,VO,0,0);bewaar(schaal(T,.68)[...,:3],f'out/{V}{os.environ.get("DEUR","")}{os.environ.get("DIM","")}_plat.jpg')
