import sys; sys.path.insert(0,'/home/claude/werk'); import os; os.chdir('/home/claude/werk')
from leven import *
S=200; f=S/324; O='/home/claude/pano/'; B=cv2.imread(O+'court_stad_dag2500.png').astype(np.float32); X0=float(sys.argv[1]) if len(sys.argv)>1 else 5330.; YS=float(sys.argv[2]) if len(sys.argv)>2 else 1279.
HH=int(YS+7.25*S); C=np.zeros((HH,B.shape[1],3),np.float32); C[:B.shape[0]]=B
g=laad(R+'straat_onder.png'); g=sch(g,f); g0=int(YS+.93*S)
for y in range(g0,HH,g.shape[0]-3):
    for x in range(0,C.shape[1],g.shape[1]): op(C,g,x,y)
sg=laad('/home/claude/live/design/savanne/grond/onder.png'); sg=sch(sg,f*1.0); V2=C.copy()
for y in range(g0,HH,sg.shape[0]-3):
    for x in range(0,2200,sg.shape[1]): op(V2,sg,x,y)
mk=np.clip((1750-np.arange(C.shape[1]))/700,0,1)[None,:,None].astype(np.float32); C[g0:]=C[g0:]*(1-mk)+V2[g0:]*mk
gm=C[g0:HH].mean((0,1))
for y in range(g0,HH):
    k=np.interp((y-YS)/S,[1.1,2.4,4.],[0,.6,.88]); C[y]=C[y]*(1-k)+gm*k; C[y]*=np.interp((y-YS)/S,[1.0,2.6,4.2,7.2],[.92,.72,.45,.34])
def zet(o,x,y,b,h): o=cv2.resize(o,(max(1,int(round(b*S))),max(1,int(round(h*S)))),interpolation=cv2.INTER_AREA if o.shape[1]>b*S else cv2.INTER_CUBIC); op(C,o,int(round(X0+x*S)),int(round(YS+y*S)))
BU='/home/claude/buiten/amir_verfhof_buiten/'; J=json.load(open(BU+'plaatsing.json')); am=laad(B_:='/home/claude/bron/amir_verfhof_bron/uit_het_spel/nw/karakters__amir__mkuki_spel__beweging__jump__jump__amirjump0staand.png'); ys,xs=np.where(am[...,3]>40); am=am[ys.min():ys.max()+1,xs.min():xs.max()+1]; ab=am.shape[1]/am.shape[0]
def amir(x,y,r=1): zet(am if r>0 else am[:,::-1],x-ab/2,y-1,ab,1.)
# ondergrond onder de hof eerst dicht
x1,x2=int(X0+1.06*S),int(X0+17.3*S)
rijen=sorted(J['stukken'],key=lambda r:r['laag']); gedaan=False
# het huis aan het eind
q=cv2.imread('/home/claude/bron/amir_verfhof_bron/uit_het_spel/g_gewoon.png',-1).astype(np.float32); q[...,:3]*=q[...,3:]/255; d=laad('/home/claude/bron/amir_verfhof_bron/uit_het_spel/nw/design__deur__deur_00.png')[:432,102:]

ST='/home/claude/repo/design/stad/'; AK=BU+'aankleding/'
def pz(o,x,y,b,h): o=cv2.resize(o,(int(round(b)),int(round(h))),interpolation=cv2.INTER_AREA); op(C,o,int(round(x)),int(round(y)))
def slag(x1,x2,l=120):
    m=np.zeros(C.shape[:2],np.float32); cv2.fillPoly(m,[np.array([[x1,1281],[x2,1281],[x2-l,1322],[x1-l,1322]],np.int32)],.38); m=cv2.GaussianBlur(m[1260:1345],(0,0),3); C[1260:1345]*=(1-m[...,None]*np.array([.75,.9,1],np.float32))
def huis(x,lagen,kleur=1.):
    o=q.copy()
    if lagen==2: o=np.vstack([o[:566],o[982:]])
    k=.6; o[...,:3]*=np.array([.97,.98,1.])*kleur; h=o.shape[0]*k; slag(x+20,x+o.shape[1]*k-20)
    pz(o,x,1282-h,o.shape[1]*k,h); dd=432*k; pz(d,x+343*k,1281-dd,233*k,dd)
def galerij(x1,x2,n):
    o=laad(ST+'galerij.png'); b=(x2-x1)/n
    for i in range(n): pz(o,x1+i*b,936,b+1,128)
    sc=np.linspace(.42,0,110)[:,None,None]; C[1062:1172,int(x1)+20:int(x2)-20]*=1-sc
def lijn(x1,y1,x2,y2,w,schaal=1.):
    t=np.linspace(0,1,80); zak=26; X=x1+(x2-x1)*t; Y=y1+(y2-y1)*t+zak*4*t*(1-t)
    n=len(w)
    for i,k in enumerate(w):
        u=(i+.75)/(n+.5); o=laad(AK+'verfdoek_%d.png'%k) if isinstance(k,int) else laad(ST+'gordijn/%s.png'%k)[40:]
        o=o.copy(); gr=o[...,:3].mean(2,keepdims=True); o[...,:3]=(o[...,:3]*.68+gr*.32)*np.array([.86,.9,.95],np.float32)+o[...,3:]*.05
        h=(190 if i%2 else 165)*schaal; bb=min(h*o.shape[1]/o.shape[0]*1.15,(x2-x1)/(n+.3)); pz(o,x1+(x2-x1)*u-bb/2,y1+(y2-y1)*u+zak*4*u*(1-u),bb,h)
    cv2.polylines(C,[np.stack([X,Y],1).astype(np.int32)],False,(38,56,78),4,cv2.LINE_AA)
DOEK=False; ROUTE=len(sys.argv)>3
def vlek(x,y,b,h,k):
    m=np.zeros(C.shape[:2],np.float32); rn=np.random.RandomState(int(x)); 
    for _ in range(9): cv2.ellipse(m,(int(x+rn.randn()*b*.4),int(y+rn.randn()*h*.35)),(int(b*(.15+.3*rn.rand())),int(h*(.2+.35*rn.rand()))),0,0,360,1,-1,cv2.LINE_AA)
    m=cv2.GaussianBlur(m[1200:1400],(0,0),2)[...,None]*.5; C[1200:1400]=C[1200:1400]*(1-m)+C[1200:1400].mean(2,keepdims=True)/150*np.array(k[::-1],np.float32)*m
def kuip(x,y,b,k):
    o=laad(ST+'waterhof/bekken_c.png').copy(); o[...,:3]*=np.array([.72,.86,.98]); v=np.zeros(o.shape[:2],np.uint8); cv2.ellipse(v,(137,70),(98,27),0,0,360,255,-1,cv2.LINE_AA); v=v[...,None]/255.
    o[...,:3]=o[...,:3]*(1-v)+np.array(k[::-1],np.float32)*v; o[...,3:]=np.maximum(o[...,3:],v*255); g=np.zeros(o.shape[:2],np.uint8); cv2.ellipse(g,(120,63),(52,9),0,0,360,255,-1); g=cv2.GaussianBlur(g,(0,0),5)[...,None]/255.; o[...,:3]+=g*22
    h=b*o.shape[0]/o.shape[1]; m=np.zeros(C.shape[:2],np.float32)[1200:1400]; cv2.ellipse(m,(int(x+b/2),int(y+h-1200-3)),(int(b*.55),9),0,0,360,.5,-1); m=cv2.GaussianBlur(m,(0,0),5); C[1200:1400]*=(1-m[...,None]); pz(o,x,y,b,h)
def paal(x,y):                                        # een droogpaal die uit de hof omhoog komt
    o=laad(AK+'doekstok.png'); o=np.rot90(o).copy(); pz(o,x-9,y-30,18,1300-y)
def rand(x1,x2):                                      # borstwering, alleen waar achter de straat de diepte ligt
    x=x1; i=0
    while x<x2:
        o=laad(BU+'brug/brug_borstwering_%s.png'%'ab'[i%2]); b=min(4.8642*S,x2-x); o=o[:,:int(o.shape[1]*b/(4.8642*S))]; pz(o,x,YS-.2284*S-6,b,.2994*S); x+=b; i+=1
def onderhuizen():
    vlek(3330,1296,150,26,(30,60,120)); vlek(1900,1300,120,22,(190,110,40)); vlek(3200,1308,60,11,(30,60,120))
    lijn(2318,700,2602,730,[1,'geel',4],.8); lijn(3140,730,3430,700,['terracotta',6,2],.8)
    dr=laad(AK+'droogrek.png'); pz(dr,3160,1108,178,184); kuip(3335,1220,118,(26,48,104)); kuip(1795,1214,130,(158,100,42))
    pz(np.rot90(laad(AK+'doekstok.png')).copy(),1640,700,16,585); bn=laad(AK+'verfdoek_2.png'); pz(bn,1575,716,66,240)
    slag(int(X0+7.05*S),int(X0+9.7*S)); slag(int(X0+11.4*S),int(X0+14.2*S))
    paal(5560,800); paal(6105,770); lijn(5560,812,6105,790,[1,'geel',4],.95); lijn(6105,790,6735,770,['terracotta',2,6],.95); rand(5512,6735); lijn(7280,620,7612,700,[4,'terracotta',1],.95)
    dr=laad(AK+'droogrek.png'); pz(dr,7345,1108,178,184)
huisdaan=False
for r in rijen:
    if 'borstwering' in str(r.get('herhaal')): continue
    if r['laag']>=12.2 and not huisdaan:
        onderhuizen(); huisdaan=True
    if r['laag'] in (12.2,): continue
    if r['laag']>=20 and not gedaan:
        src=laad(ST+'kraam_doek.png'); hh,ww=src.shape[:2]; k0=1.1765; pol=np.array([[162,62],[350,104],[520,124],[650,129],[830,118],[1000,96],[1124,64],[1150,130],[1207,205],[1207,300],[1100,330],[960,362],[830,388],[650,404],[500,386],[330,350],[200,325],[130,300],[88,285],[90,208],[150,140]],np.float32)/k0
        ms=np.zeros((hh,ww),np.uint8); cv2.fillPoly(ms,[pol.astype(np.int32)],255,cv2.LINE_AA); c8=src[...,:3].clip(0,255).astype(np.uint8); hv=cv2.cvtColor(c8,cv2.COLOR_BGR2HSV)
        yy=np.arange(hh)[:,None]*k0; laag=np.broadcast_to(yy>215,(hh,ww)); hout=laag&((hv[...,1]<118)|(hv[...,2]<62)); hout=cv2.morphologyEx(hout.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        a=ms.astype(np.float32)/255*(1-hout); d=src*a[...,None]; d=d[:350]
        rood=((hv[:350,:,0]<10)|(hv[:350,:,0]>172)).astype(np.float32); rood=cv2.GaussianBlur(cv2.morphologyEx(rood,cv2.MORPH_CLOSE,np.ones((7,7))),(0,0),1.5)[...,None]; gr=d[...,:3].mean(2,keepdims=True)
        d[...,:3]=d[...,:3]*(1-rood)+np.minimum(gr/92*np.array([128,78,42],np.float32),d[...,3:])*rood; d[...,:3]*=np.array([.86,.90,.93])
        kd=.36; d=sch(d,kd); CX=X0+10.86*S; LH=1.17; top=YS+2.148*S-LH*S; dx=CX-ww*kd/2; dy=top-122*kd
        # schaduw op de muur onder de doek
        m=np.zeros(C.shape[:2],np.float32)[1350:1750]; cv2.fillPoly(m,[np.array([[dx+38,dy+50-1350],[dx+ww*kd-38,dy+50-1350],[dx+ww*kd-60,dy+205-1350],[dx+20,dy+205-1350]],np.int32)],.42); m=cv2.GaussianBlur(m,(0,0),9); C[1350:1750]*=(1-m[...,None]*np.array([.85,.95,1.],np.float32))
        def touw(x1,y1,x2,y2,w=4): cv2.line(C,(int(x1),int(y1)),(int(x2),int(y2)),(26,40,58),w+2,cv2.LINE_AA); cv2.line(C,(int(x1),int(y1)),(int(x2),int(y2)),(52,80,112),w-1,cv2.LINE_AA)
        P=lambda x,y:(dx+x/k0*kd,dy+y/k0*kd); by=YS+.50*S
        for s1,(xa,ya),(xb,yb) in ((-1,(162,66),(94,212)),(1,(1124,68),(1204,208))):
            p,r2=P(xa,ya),P(xb,yb); touw(p[0],p[1],p[0]+s1*10,by); touw(r2[0],r2[1],r2[0]+s1*16,by)
        kist=laad(ST+'kooi/kistje.png'); KX=X0+9.13*S; bb=.72*S; kh=bb*kist.shape[0]/kist.shape[1]; sm=np.zeros(C.shape[:2],np.float32)[1600:1800]; cv2.ellipse(sm,(int(KX+4),int(YS+2.17*S-1600)),(int(bb*.52),12),0,0,360,.5,-1); C[1600:1800]*=(1-cv2.GaussianBlur(sm,(0,0),5)[...,None])
        kist[...,:3]*=.88; pz(kist,KX-bb/2,YS+2.175*S-kh,bb,kh)
        if ROUTE:
            ax=CX-42; z=np.zeros((d.shape[0]+16,d.shape[1],4),np.float32)
            for c in range(d.shape[1]): e=int(round(11*np.exp(-((c+dx-ax)/44.)**2))); z[e:e+d.shape[0],c]=d[:,c]
            amir(8.45,2.148,-1); amir((KX-X0)/S,2.148-.40,-1); op(C,z,int(dx),int(dy)); amir((ax-X0)/S,2.148-LH+.10,-1); f2=z.copy(); f2[:int(58*1.0)]=0; op(C,f2,int(dx),int(dy)); amir(11.35,.21,-1)
        else: op(C,d,int(dx),int(dy))
        amir(4.9,.21); amir(2.75,1.268,-1); amir(6.9,2.148,1); amir(15.9,.21,1); gedaan=True
    if r.get('bestand')=='brug/bogen.png': pv=laad(AK+'doekstok.png'); pv=np.rot90(pv).copy(); pz(pv,6096,YS+60,18,262)
    if 'herhaal' in r:
        x=r['x']; i=0
        if 'voorrand' in r['herhaal'][0]:
            nk=np.zeros_like(C); VR=C.copy()
        while x<r['tot']-1e-3:
            o=laad(BU+r['herhaal'][i%len(r['herhaal'])]); b=min(r['b'],r['tot']-x); o=o[:,:int(round(o.shape[1]*b/r['b']))]; zet(o,x,r['y'],b,r['h']); x+=r['b']; i+=1
        if 'voorrand' in r['herhaal'][0]:
            C[:,:int(X0+1.05*S)]=VR[:,:int(X0+1.05*S)]; C[:,int(X0+17.3*S):]=VR[:,int(X0+17.3*S):]
    else: zet(laad(BU+r['bestand']),r['x'],r['y'],r['b'],r['h'])
x3=int(X0+1.02*S); x4=int(X0+17.34*S)
for y in range(int(YS+.30*S),int(YS+2.44*S)):
    v=(y-YS)/S; C[y,x3:x4]*=np.interp(v,[.3,.5,1.3,2.0,2.44],[.95,.80,.86,.84,.60])*np.array([.93,.97,1.],np.float32)
L=70; v=np.linspace(.55,1,L)[None,:,None]; ya,yb=int(YS+.5*S),int(YS+2.5*S); C[ya:yb,x4:x4+L]*=v; C[ya:yb,x3-L:x3]*=v[:,::-1]
C[int(YS+2.42*S):int(YS+2.42*S)+90,x3:x4]*=np.linspace(.45,1,90)[:,None,None]
# de kelder, met zijn eigen licht
Z,m=maak([(6.06,1),(12.75,1,trapy(12.75))]); beweeg(Z,.62); Z=belicht(Z,m,.62,0,0); a=np.zeros((H,W),np.float32); a[py(3.40):py(WV)+VH,px(KL):px(KR)]=1; a[py(2.42):py(3.40),px(XS):px(KR)]=1; a=cv2.GaussianBlur(a,(0,0),2)*255; zet(np.dstack([Z*(a[...,None]/255),a]),0,Y0,W/A,H/A)
cv2.imwrite(O+('doekR.png' if ROUTE else 'doek.png'),C.clip(0,255).astype(np.uint8)); print(C.shape); cv2.imwrite(O+'k.jpg',cv2.resize(C,None,fx=2400/C.shape[1],fy=2400/C.shape[1],interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8))
