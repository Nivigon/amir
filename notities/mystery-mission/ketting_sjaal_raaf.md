# Joyembe: ketting, sjaal, hoofddoek en raaf (proef 28-12-2026)

Hoort bij `overdracht.md`. Film `joyembe.mp4` staat in de chat. Dit is een proef buiten het spel, geen spelcode.

- **Ankers** (`ank.py`): per sleutelbeeld drie punten in canvaspixels: ketting voor, ketting achter (onder de rand van de hoofddoek) en de knoop. Tussenliggende beelden zijn geinterpoleerd. Met de hand geplaatst voor idle, run, slag, worp, dood en walk. Lopen (walk) is er op 28-12 om 04:05 bij gekomen. NOG TE DOEN: look, flinch, vault, hurk_in, hurk_idle, schouder, schouder_sta, spot, idle_in, sneakdood.
- **Ketting**: koord tussen de twee ankers, tanden (`design/winkel/tand.png`) hangen langs de lijn hals naar sjerp zodra hij achterover valt, anders recht omlaag, met een kleine veer erop. Handen en klingen gaan ervoor (`voor()`: grote niet-blauwe vlakken). In run 8 tot 12 zit zijn bovenarm ervoor en is de ketting onzichtbaar.
- **Sjaal**: geen plaatjes maar stof in code (twee strengen, 8 punten) vanaf de knoop. Bij een sprong van de knoop schuift de stof grotendeels mee, anders klapt hij over zijn hoofd. Vanaf dood-beeld 11 niet getekend: hij ligt dan onder zijn hoofd.
- **Hoofddoek kaki** (`kap.py`): vlakken tussen de lijnen die binnen een vorm om het hoofd vallen. Kleine foutjes in de vaagste beelden (worp 53, 54, slag 2): met de hand nakijken.
- **Raaf** (besloten door Tom): zit op zijn schouder, vliegt weg zodra je Joyembe nadert, landt op zijn lichaam als hij dood is. Joyembe blijft liggen tot het einde van de ronde. Landen = `opzij` in een dalende baan, dan `schrik` 6 tot 3 achterstevoren, dan `kra` en `idle`. Let op: het lijk wordt nu door een lage zwaai weggeveegd (`veeg`), dat moet bij hem uit.

**Ronde 2 (na Toms opmerking dat raaf, ketting en sjaal beter moesten):** de raaf staat nu met zijn poten op de schouder, op het achterste kettinganker plus (7; 5,5), maat 0,56 in plaats van 0,61, en veert licht na bij elke stap. De ketting heeft 7 tanden van drie maten met een schaduw, en het masker voor de handen knipt de linkerkant niet meer weg (het V'tje huid onder de sjaal telt niet als hand). De sjaal heeft plooien, een schaduwkant, een gescheurde rand en begint onder de knoop. Op het lijk staat de raaf op (262, 319) in canvaspixels van de set dood.

## ank.py
```python
import numpy as np
A={'walk':{0: ((175.0, 270.0), (231.0, 242.0), (223.0, 201.0)), 1: ((174.5, 267.5), (230.5, 239.5), (222.5, 198.5)), 2: ((176.0, 266.0), (232.0, 238.0), (224.0, 197.0)), 3: ((176.0, 264.5), (232.0, 236.5), (224.0, 195.5)), 4: ((174.0, 266.0), (230.0, 238.0), (222.0, 197.0)), 5: ((174.0, 268.5), (230.0, 240.5), (222.0, 199.5)), 6: ((172.0, 271.0), (228.0, 243.0), (220.0, 202.0)), 7: ((173.0, 272.0), (229.0, 244.0), (221.0, 203.0)), 8: ((173.5, 269.5), (229.5, 241.5), (221.5, 200.5)), 9: ((171.5, 267.5), (227.5, 239.5), (219.5, 198.5)), 10: ((171.5, 265.5), (227.5, 237.5), (219.5, 196.5)), 11: ((171.5, 265.0), (227.5, 237.0), (219.5, 196.0)), 12: ((175.5, 267.0), (231.5, 239.0), (223.5, 198.0)), 13: ((174.0, 269.0), (230.0, 241.0), (222.0, 200.0)), 14: ((175.0, 271.0), (231.0, 243.0), (223.0, 202.0)), 15: ((175.0, 269.5), (231.0, 241.5), (223.0, 200.5))},
'idle':{0:((177,270),(227,242),(222,195)),14:((177,270),(227,242),(222,195))},
'run':{0:((200,237),(230,220),(235,172)),1:((205,227),(240,210),(235,165)),2:((200,222),(252,202),(235,157)),3:((197,220),(247,200),(235,156)),4:((200,227),(247,200),(235,159)),5:((200,222),(247,205),(235,167)),6:((197,230),(250,212),(235,170)),7:((197,235),(235,212),(235,172)),8:((200,227),(230,210),(235,167)),9:((197,222),(225,200),(232,157)),10:((197,220),(225,198),(232,150)),11:((197,222),(225,200),(235,155)),12:((198,224),(226,204),(235,155)),13:((200,230),(230,212),(235,170))},
'slag':{0:((275,232),(325,220),(327,165)),1:((257,240),(320,222),(312,175)),2:((235,250),(295,245),(282,202)),3:((222,282),(287,260),(264,215)),4:((220,280),(285,265),(264,215)),5:((220,277),(292,262),(272,212)),6:((227,277),(292,255),(286,212)),7:((227,275),(292,255),(292,210)),8:((232,272),(295,255),(297,210)),12:((232,272),(295,255),(297,210)),14:((227,275),(290,257),(282,212)),16:((222,280),(280,260),(271,212)),18:((222,282),(287,262),(263,215)),20:((222,285),(287,262),(259,217)),24:((225,285),(285,265),(256,217)),26:((225,265),(287,245),(266,197)),28:((230,240),(292,227),(277,177)),30:((230,232),(297,215),(286,165)),32:((230,215),(295,205),(291,152))},
'worp':{0:((329,142),(377,120),(376,82)),10:((330,142),(381,120),(381,82)),20:((329,142),(379,122),(376,82)),28:((329,140),(380,122),(381,82)),30:((330,140),(381,122),(383,82)),33:((329,142),(385,122),(383,85)),35:((330,140),(386,127),(385,85)),37:((331,135),(387,125),(374,88)),40:((330,135),(388,122),(388,88)),50:((318,147),(371,140),(374,100)),52:((292,165),(357,142),(351,110)),53:((280,170),(332,140),(327,110)),54:((257,165),(315,142),(309,111)),55:((252,165),(287,137),(282,110)),57:((240,165),(285,140),(272,115)),60:((237,165),(282,140),(265,120)),65:((252,165),(300,140),(287,117)),70:((297,145),(347,127),(337,95)),75:((325,140),(372,122),(369,82)),80:((330,140),(380,122),(378,82))},
'dood':{0:((198,117),(250,92),(246,46)),6:((194,125),(247,97),(234,57)),8:((199,122),(252,97),(241,56)),10:((212,110),(280,100),(292,80)),11:((222,105),(290,102),(305,97)),12:((230,105),(302,105),(310,105)),16:((242,112),(312,105),(310,118)),20:((245,112),(312,105),(314,118)),28:((247,120),(315,117),(317,125)),32:((257,132),(322,130),(325,140)),36:((265,147),(335,155),(337,160)),40:((282,180),(347,199),(350,200)),42:((289,202),(354,224),(357,226)),44:((293,240),(358,261),(361,262)),46:((302,293),(360,312),(368,312)),48:((306,315),(359,345),(378,345)),50:((305,303),(358,345),(380,350)),52:((305,308),(357,351),(385,352)),56:((309,318),(359,358),(388,357)),62:((308,321),(358,361),(388,360))}}
def ank(s,f):
    k=sorted(A[s]); return np.array([[np.interp(f,k,[A[s][q][p][c] for q in k]) for c in (0,1)] for p in range(3)])
GEO={'worp':(349,408,358),'dood':(219,406,394)}
```

## kap.py
```python
import numpy as np,cv2,sys,math,functools
sys.path.insert(0,'/tmp/sch')
from PIL import Image
from kooiman_kleur import naar_hsv,hertint
from ank import ank
DC={0:(218,42),6:(205,65),8:(213,65),10:(268,50),11:(300,65),12:(310,70),16:(318,78),20:(322,80),28:(333,90),32:(340,107),36:(350,137),40:(362,165),42:(362,195),44:(370,232),46:(372,280),48:(374,325),50:(376,325),52:(374,330),56:(379,333),62:(383,337)}
def kap(s,n,im):
    a=np.array(im.convert('RGBA')).astype(float); P=ank(s,n); M=(P[0]+P[1])/2
    if s=='dood': k=sorted(DC); C=np.array([np.interp(n,k,[DC[i][c] for i in k]) for c in (0,1)])
    else:
        r=math.atan2(*(P[2]-M)[::-1])-math.atan2(-49,28); c,q=math.cos(r),math.sin(r); C=M+np.array([[c,-q],[q,c]])@np.array([-2,-46])
    ax=M-C; ax=ax/np.hypot(*ax); tip=M+ax*24
    pts=[C+37*np.array([math.cos(t),math.sin(t)]) for t in np.linspace(0,6.28,40)]+[P[0]-ax*-2,P[1],tip]
    if s!='dood' or n<11: pts+=[P[2]+(30,-12),P[2]+(26,28)]
    H=np.zeros(a.shape[:2],'uint8'); cv2.fillConvexPoly(H,cv2.convexHull(np.array(pts).astype('int32')),1); H=cv2.dilate(H,np.ones((7,7)))
    h,sa,v=naar_hsv(a[...,:3]); bl=(a[...,3]>40)&(h>195)&(h<290)&(sa>.12); lic=(bl&(v>.17)).astype('uint8')
    c,l,st,_=cv2.connectedComponentsWithStats(lic,connectivity=4); m=np.zeros_like(bl)
    inn=np.bincount(l.ravel(),H.ravel(),c); tot=st[:,4]
    for i in range(1,c):
        if inn[i]/tot[i]>.72: m|=l==i
    K=np.zeros_like(H); q=[C+33*np.array([math.cos(t),math.sin(t)]) for t in np.linspace(0,6.28,40)]+([P[0]+(P[1]-P[0])*.1,P[0]+(P[1]-P[0])*.8,M+ax*13] if not(s=='run' and n>=8) else [P[0]+(2,-6)])+([P[2]] if s!='dood' or n<11 else []); cv2.fillConvexPoly(K,cv2.convexHull(np.array(q).astype('int32')),1); m|=bl&(K>0)
    m=(cv2.morphologyEx(m.astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5)))>0)&bl; m|=(cv2.dilate(m.astype('uint8'),np.ones((3,3)))>0)&bl&(v<=.17)
    a[...,:3]=hertint(a[...,:3],m,tint=46,verz=.36,laag=.13,hoog=.50); return Image.fromarray(a.clip(0,255).astype('uint8'))
if __name__=='__main__':
    L=[('run',i) for i in range(0,14,2)]+[('worp',i) for i in (0,20,28,30,33,35,37,40,50,52,53,54,55,60,70)]+[('slag',i) for i in (0,2,3,6,8,14,18,24,30)]+[('dood',i) for i in (6,10,12,20,36,44,48,62)]
    S=Image.new('RGB',(10*190,4*200),(200,150,120))
    for j,(s,n) in enumerate(L):
        im=kap(s,n,Image.open(f'f/enemies/bandiet/{s}/{s}_{n:02d}.png')); M=ank(s,n)[:2].mean(0); c=im.crop((int(M[0]-95),int(M[1]-110),int(M[0]+95),int(M[1]+90))); S.paste(c,(j%10*190,j//10*200),c)
    S.save('kap.png')
```

## film.py (ronde 2)
```python
import numpy as np,json,math,subprocess,os
from PIL import Image,ImageDraw
from ank import ank,A
from kap import kap
Z=2; bg=Image.open('bgv.png').convert('RGB').resize((1660,990),Image.LANCZOS)
FPS=30; GY=436; K=.684
GEO={'walk':(199,555,351),'run':(231,497,351),'slag':(231,497,351),'idle':(199,555,351),'worp':(349,408,358),'dood':(219,406,394)}
TF={'walk':20,'run':24,'slag':26,'idle':12,'worp':32,'dood':30}
import functools
@functools.lru_cache(None)
def fr(s,n):
    a=np.array(kap(s,n,Image.open(f'f/enemies/bandiet/{s}/{s}_{n:02d}.png'))).astype(float); a[...,:3]*=(.93,.84,.88)
    return Image.fromarray(a.astype('uint8'))
@functools.lru_cache(None)
def voor(s,n):   # handen en klingen die voor de ketting horen: grote niet-blauwe vlakken
    import cv2
    a=np.array(fr(s,n)).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; nb=((r>b+12)|((np.minimum(np.minimum(r,g),b)>85)))&(a[...,3]>120)
    k=cv2.dilate(nb.astype('uint8'),np.ones((3,3))); c,l,st,_=cv2.connectedComponentsWithStats(k); m=np.zeros(k.shape,bool); P=ank(s,n); mid=(P[0]+P[1])/2
    sj=SJ[s][n]; ax=np.array([math.cos(sj),math.sin(sj)]); yy,xx=np.mgrid[:k.shape[0],:k.shape[1]]; vlek=set()
    for q in (10,18,27):
        v=P[0]+(P[1]-P[0])*.3+ax*q; vlek|=set(np.unique(l[(xx-v[0])**2+(yy-v[1])**2<36]))
    for i in range(1,c):
        x,y,w,h,A_=st[i]
        if A_>600 and not(i in vlek): m|=l==i
        elif A_>1500:
            af=(xx-(P[0]+P[1])[0]/2)*ax[0]+(yy-(P[0]+P[1])[1]/2)*ax[1]; m|=(l==i)&(af>34)
    m=cv2.dilate(m.astype('uint8'),np.ones((3,3))); o=np.array(fr(s,n)); o[...,3]=o[...,3]*m; return Image.fromarray(o)
@functools.lru_cache(None)
def sjerp(s,n):
    a=np.array(fr(s,n)).astype(int); m=(a[...,0]>70)&(a[...,1]<a[...,0]*.35)&(a[...,2]<a[...,0]*.4)&(a[...,3]>200); y,x=np.nonzero(m)
    return (np.median(x),np.median(y)) if len(x)>150 else None
SJ={}
for s in A:
    n=max(A[s])+1; v=[sjerp(s,i) for i in range(n)]; P=[ank(s,i) for i in range(n)]
    o=[(np.array(q)-(p[0]+p[1])/2) if q is not None else None for q,p in zip(v,P)]; idx=[i for i,q in enumerate(o) if q is not None]
    if not idx: o=[np.array([10,90.])]*n; idx=[0]
    ang=[np.unwrap([math.atan2(o[i][1],o[i][0]) for i in idx])]; a=np.interp(range(n),idx,ang[0]); a=np.convolve(np.pad(a,2,'edge'),np.ones(5)/5,'valid'); SJ[s]=a
R=json.load(open('r/design/raaf/raaf.json'))['sets']; RI={k:Image.open(f'r/design/raaf/{k}.webp').convert('RGBA') for k in ('idle','kra','schrik','opzij')}
def raaf(im,set_,i,x,y,flip,k=.56):
    q=R[set_]; i=max(0,min(q['n']-1,int(i))); c=i%q['kol']; r=i//q['kol']; a=RI[set_].crop((c*q['w'],r*q['h'],(c+1)*q['w'],(r+1)*q['h'])); px,py=q['px'],q['py']
    if flip: a=a.transpose(Image.FLIP_LEFT_RIGHT); px=q['w']-px
    kk=k*Z; a=a.resize((round(q['w']*kk),round(q['h']*kk)),Image.LANCZOS); im.alpha_composite(a,(max(0,round(x*Z-px*kk)),max(0,round(y*Z-py*kk)))) if -60<x<900 and y>5 else None
def seq(set_,t):   # beeld uit tel
    q=R[set_]; k=int(t*q.get('fps',12)); 
    for i,c in enumerate(q['tel']):
        k-=c
        if k<0: return i
    return None
tand=Image.open('/tmp/gr/tand.png').convert('RGBA').crop((0,60,85,220)); ta=np.array(tand).astype(float); ta[...,:3]*=(.86,.78,.8); tand=Image.fromarray(ta.astype('uint8'))
# tijdlijn: (tijd, set, frame, x)
X0=585+78*3.2; TL=[]; t=0; x=640.
def add(s,n0,n1,dx=0,fps=None,loop=1):
    global x
    f=fps or TF[s]
    for _ in range(loop):
        for i in range(n0,n1): TL.append((s,i,1/f,dx/f))
add('walk',0,16,-78,loop=4); t_stil=sum(q[2] for q in TL); add('worp',0,1,fps=1/1.5); mark_schrik=t_stil+1.25
add('worp',0,81,fps=36); add('run',0,14,-190,loop=2); add('slag',0,33); add('slag',32,33,fps=2)
for i in range(63): TL.append(('dood',i,1/30,0))
TL.append(('dood',62,3.4,0))
T=np.cumsum([0]+[q[2] for q in TL]); tot=T[-1]; tdood=T[len(TL)-1]
def staat(t):
    j=min(len(TL)-1,int(np.searchsorted(T,t,'right')-1)); xx=X0+sum(q[3] for q in TL[:j])+TL[j][3]*min(1,(t-T[j])/TL[j][2]); return TL[j][0],TL[j][1],xx
def scr(s,x,p): a,g,f=GEO[s]; k=K*351/f; return np.array([x+(p[0]-a)*k,GY+(p[1]-g)*k])
N=8
s0,f0,x0=staat(0); k0=scr(s0,x0,ank(s0,f0)[2])
S=[[k0+np.array([i*1.5,i*7.0*L]) for i in range(N)] for L in (1,.78)]; V=[[p.copy() for p in q] for q in S]
sway=np.zeros(2); sv=np.zeros(2); pm=None; pv=np.zeros(2)
os.makedirs('out',exist_ok=True); n=0; sub=4; t=0; vraag=[]
body_rest=None
while t<tot:
    for _ in range(sub):
        s,f,xx=staat(t); P=ank(s,f); kn=scr(s,xx,P[2]); mid=scr(s,xx,(P[0]+P[1])/2); dt=1/FPS/sub
        if pm is not None:
            v=(mid-pm)/dt; v=np.clip(v,-600,600); acc=v-pv; pv=pv+(v-pv)*.35; sv+=(-sway*160-sv*9)*dt-acc*.10*.35; sway+=sv*dt; sway=np.clip(sway,-9,9)
        pm=mid
        kn=kn+np.array([4,1.0]); jump=kn-S[0][0]; jl=np.hypot(*jump); mee=.82 if jl>2.2 else (.35 if jl>.8 else 0)
        for q,(st,ol) in enumerate(zip(S,V)):
            for i in range(N): st[i]=st[i]+jump*mee; ol[i]=ol[i]+jump*mee
            seg=8.6*(1,.72)[q]
            for i in range(1,N):
                p=st[i]; vel=(p-ol[i])*.955; ol[i]=p.copy(); w=22*math.sin(t*2.3+i*.5+q)+38
                st[i]=p+vel+np.array([w*(1 if s!='run' else 6),900])*dt*dt
            st[0]=kn+np.array([0,q*1.5])
            for _i in range(10):
                for i in range(1,N):
                    d=st[i]-st[i-1]; l=np.hypot(*d)+1e-6; c=d*(1-seg/l)
                    if i==1: st[i]-=c
                    else: st[i]-=c/2; st[i-1]+=c/2
                st[0]=kn+np.array([0,q*1.5])
            for i in range(1,N):
                if st[i][1]>GY-1: st[i][1]=GY-1; ol[i][0]=st[i][0]
        t+=1/FPS/sub
    im=bg.copy().convert('RGBA'); d=ImageDraw.Draw(im); a,g,fig=GEO[s]; k=K*351/fig
    sh=Image.new('RGBA',im.size); w=60 if s!='dood' or f<44 else 120; ImageDraw.Draw(sh).ellipse(((xx-w)*Z,(GY-6)*Z,(xx+w)*Z,(GY+7)*Z),fill=(29,20,15,70)); im.alpha_composite(sh)
    d=ImageDraw.Draw(im)
    F=fr(s,f); sz=(round(F.width*k*Z),round(F.height*k*Z)); pos=(round((xx-a*k)*Z),round((GY-g*k)*Z))
    def leg(b):
        L=Image.new('RGBA',im.size); L.paste(b.resize(sz,Image.LANCZOS),pos); im.alpha_composite(L)
    leg(F)
    lig=(s=='dood' and f>=11)
    if not lig:
        G=3; bx=(kn[0]-130,kn[1]-60); L=Image.new('RGBA',(260*Z*G,200*Z*G)); dl=ImageDraw.Draw(L); sc=lambda v:((v[0]-bx[0])*Z*G,(v[1]-bx[1])*Z*G)
        for q in (1,0):
            ip=np.linspace(0,N-1,29); pts=np.stack([np.interp(ip,range(N),np.array(S[q])[:,c]) for c in (0,1)],1)
            for _ in range(3): pts[1:-1]=(pts[:-2]+2*pts[1:-1]+pts[2:])/4
            tn=np.gradient(pts,axis=0); tn/=np.hypot(*tn.T)[:,None]+1e-6; nn=np.stack([-tn[:,1],tn[:,0]],1); u=np.linspace(0,1,29)
            br=(np.interp(u,[0,.12,.45,.8,1],[2.2,3.6,6.2,7.6,7.2])*(1,.8)[q]+.5*np.sin(u*9+t*5+q))[:,None]; l=pts+nn*br; r=pts-nn*br*.9; e=pts[-1]; d_=tn[-1]; m=nn[-1]*(1,.8)[q]
            tip=[l[-1]+d_*5,e+m*4.6+d_*1,e+m*2.6+d_*7.5,e+m*.6+d_*2,e-m*1.6+d_*5.5,e-m*3.2+d_*.6,e-m*5+d_*4,r[-1]+d_*1]
            poly=[sc(v) for v in list(l)+tip+list(r[::-1])]; cc=((107,94,66),(80,70,49))[q]; dl.polygon(poly,fill=cc+(255,))
            sch_=[sc(v) for v in list(pts-nn*br*.25)+list((pts-nn*br*.82)[::-1])]; dl.polygon(sch_,fill=tuple(int(c*.78) for c in cc)+(255,))
            li=[sc(v) for v in (pts+nn*br*.42)[2:22]]; dl.line(li,fill=tuple(int(c*.52) for c in cc)+(255,),width=int(.7*Z*G),joint='curve')
            li=[sc(v) for v in (pts-nn*br*.2)[8:]]; dl.line(li,fill=tuple(int(c*.5) for c in cc)+(255,),width=int(.7*Z*G),joint='curve')
            dl.line(poly+[poly[0]],fill=(20,17,12,255),width=int(1.5*Z*G),joint='curve')
        L=L.resize((int(260*Z),int(200*Z)),Image.LANCZOS) if G!=2 else L; im.alpha_composite(L,(max(0,round(bx[0]*Z)),max(0,round(bx[1]*Z)))) if bx[0]>0 else None
        kopje=fr(s,f).copy(); ka=np.array(kopje); yy,xx2=np.mgrid[:ka.shape[0],:ka.shape[1]]; ka[...,3]=np.where((xx2-P[2][0])**2+(yy-P[2][1])**2<81,ka[...,3],0); leg(Image.fromarray(ka))
    # ketting
    toon=not(s=='run' and 8<=f<=12)
    if toon:
        p1,p2=scr(s,xx,P[0]),scr(s,xx,P[1]); an=SJ[s][f]; ax=np.array([math.cos(an),math.sin(an)]); 
        lean=max(0,min(1,(ax[1]-.2)/.6)); ax=ax*(1-lean)+np.array([0,1])*lean; ax/=np.hypot(*ax)
        W=np.hypot(*(p2-p1)); dep=W*.42+4; u=np.linspace(0,1,21); c=np.outer(1-u,p1)+np.outer(u,p2)+np.outer(4*u*(1-u),ax*dep+sway*.6)
        G=3; bx=mid-np.array([70,60]); L=Image.new('RGBA',(140*Z*G,140*Z*G)); dd=ImageDraw.Draw(L); sc=lambda v:((v[0]-bx[0])*Z*G,(v[1]-bx[1])*Z*G); pl=[sc(v) for v in c]
        dd.line(pl,fill=(18,11,9,255),width=int(2.5*Z*G),joint='curve'); dd.line(pl,fill=(104,68,42,255),width=int(1.3*Z*G),joint='curve')
        sl=np.cumsum(np.r_[0,np.hypot(*np.diff(c,axis=0).T)]); sl/=sl[-1]
        for uu,h in ((.2,8.5),(.8,8.5),(.31,11),(.69,11),(.41,13.5),(.59,13.5),(.5,16)):
            if s=='run' and f in(0,7,13) and uu>.55: continue
            j=np.array([np.interp(uu,sl,c[:,0]),np.interp(uu,sl,c[:,1])]); dr=ax+sway*.06+(j-(p1+p2)/2)/(W+1)*.35; rot=math.degrees(math.atan2(dr[0],dr[1])); H=int(h*Z*G); q=tand.resize((int(H*.56),H),Image.LANCZOS)
            al=q.getchannel('A'); rand=Image.new('RGBA',(q.width+int(1.0*Z*G)*2,q.height+int(1.0*Z*G)*2)); 
            can=Image.new('RGBA',(2*H+40,2*H+40)); can.paste(q,(H+20-q.width//2,H+20-int(.08*H)),q); can=can.rotate(rot,resample=Image.BICUBIC,center=(H+20,H+20)); x_,y_=sc(j); o=(round(x_-H-20),round(y_-H-20))
            sd=Image.new('RGBA',can.size,(6,6,18,0)); sd.putalpha(can.getchannel('A').point(lambda v:int(v*.55))); L.alpha_composite(sd,(max(0,o[0]+int(.9*Z*G)),max(0,o[1]+int(.8*Z*G)))); L.alpha_composite(can,(max(0,o[0]),max(0,o[1])))
        L2=Image.new('RGBA',im.size); L2.paste(L.resize((140*Z,140*Z),Image.LANCZOS),(round(bx[0]*Z),round(bx[1]*Z))); L=L2
        im.alpha_composite(L); leg(voor(s,f))
    # raaf
    kn=scr(s,xx,P[2]); sch0=scr(s,xx,P[1]+np.array([7,5.5])); RS=sch0.copy() if n==0 else RS+(sch0-RS)*.8; sch=np.array([sch0[0],RS[1]])   # schouder
    ts=mark_schrik
    if t<ts:
        raaf(im,'kra' if t_stil+.12<t<t_stil+1.2 else 'idle',(seq('kra',t-t_stil-.12) or 0) if t_stil+.12<t<t_stil+1.2 else (seq('idle',max(0,t*1.0+.9)) or 0),*sch,False); vlucht=sch
    elif t<ts+.10: raaf(im,'schrik',seq('schrik',t-ts) or 0,*sch,False)
    elif t<ts+.39+0: raaf(im,'schrik',seq('schrik',t-ts) if seq('schrik',t-ts) is not None else 9,*sch,False)
    elif t<ts+2.6:
        q=R['opzij']; tt=t-ts-.39; i=int(tt*40); l0,l1=q['lus']; i=i if i<=l1 else l0+(i-l0)%(l1-l0+1); los=np.array(q['los'])*.56; b=sch+los+np.array([-(1.5*tt+.8*tt*tt)*230,-(1.5*tt+.8*tt*tt)*230*.75]); raaf(im,'opzij',i,*b,False)
    # terug op het lijk
    tl=tdood+1.75; land=scr('dood',staat(tot)[2],(262,319))
    if t>tl-1.5 and s=='dood':
        if t<tl:
            tt=tl-t; q=R['opzij']; l0,l1=q['lus']; i=l0+int(t*34)%(l1-l0+1); e=tt/1.5; b=land+np.array([-26,-58])*1.0+np.array([(e**1.25)*330,-(e**1.6)*300]); b+=np.array([0,30])*(1-min(1,tt/.3))
            raaf(im,'opzij',i,*b,False)
        else:
            u=t-tl
            if u<.16: raaf(im,'schrik',[6,5,4,3][min(3,int(u/.04))],*land,False)
            elif .55<u<1.6: raaf(im,'kra',seq('kra',u-.55) or 0,*land,False)
            else: raaf(im,'idle',seq('idle',max(0,u-1.6)) or 0,*land,False)
    CX=(xx if n==0 else CX+(xx+(35 if s=='dood' else -20)-CX)*.09); x0_=max(0,min(1660-1040,CX*2-520)); im.convert('RGB').crop((round(x0_),285,round(x0_)+1040,945)).resize((1280,812),Image.LANCZOS).save(f'out/{n:04d}.jpg',quality=93); n+=1
print(n,tot,tdood)
```

