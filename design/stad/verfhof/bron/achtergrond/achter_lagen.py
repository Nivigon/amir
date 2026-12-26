import cv2,numpy as np
R='/home/claude/repo/design/stad/'; AK='/home/claude/buiten/amir_verfhof_buiten/aankleding/'; W,H=10100,1600; YS=1284
C=np.zeros((H,W,4),np.float32)                         # voorvermenigvuldigd, BGRA
import os
UIT='/home/claude/lagen/'; os.makedirs(UIT,exist_ok=True)
def LAAG(n):
    o=C.copy(); a=np.maximum(o[...,3:],1)/255; o[...,:3]/=a; cv2.imwrite(UIT+n+'.png',o.clip(0,255).astype(np.uint8)[:1300]); C[:]=0
_c={}
def laad(p):
    if p not in _c:
        o=cv2.imread(p if p[0]=='/' else R+p+'.png',-1).astype(np.float32); o[...,:3]*=o[...,3:]/255; _c[p]=o
    return _c[p].copy()
def sch(o,b,h): return cv2.resize(o,(max(1,int(round(b))),max(1,int(round(h)))),interpolation=cv2.INTER_AREA)
def op(Z,o,x,y):
    x,y=int(round(x)),int(round(y)); x0,y0=max(0,x),max(0,y); x1,y1=min(Z.shape[1],x+o.shape[1]),min(Z.shape[0],y+o.shape[0])
    if x1<=x0 or y1<=y0: return
    q=o[y0-y:y1-y,x0-x:x1-x]; Z[y0:y1,x0:x1]=q+Z[y0:y1,x0:x1]*(1-q[...,3:]/255)
def nevel(o,n,N,donker=1.,zat=1.):
    o=o.copy(); a=o[...,3:]/255; g=o[...,:3].mean(2,keepdims=True); c=(g+(o[...,:3]-g)*zat)*donker; o[...,:3]=np.clip(c*(1-n)+np.array(N[::-1],np.float32)*a*n,0,255*a); return o
def verf(o,rgb): o=o.copy(); o[...,:3]=np.clip(o[...,:3]*np.array(rgb[::-1],np.float32),0,o[...,3:]); return o
S={'plain':('gevel',(0,177),[(177,580),(580,997)],(997,1505)),'koopman':('gevel_koopman',(0,190),[(190,607),(607,1024)],(1024,1532)),'relief':('gevel_relief',(0,235),[(235,652),(652,1069)],(1069,1577)),
 'pilaren':('gevel_pilaren',(0,210),[(210,627),(627,1044)],(1044,1552)),'vervallen':('gevel_vervallen',(0,205),[(205,622),(622,1039)],(1039,1547)),'toren':('gevel_toren',(0,528),[(528,945),(945,1362)],(1362,1870)),'winkel':('gevel_winkel',(0,205),[(205,622),(622,1039)],(1039,1547))}
OK=(1,1,1); TER=(1.02,.86,.76); ZAND=(1.10,1.12,1.18); ROOD=(.98,.80,.70); GRIJS=(.90,.93,.98); GEEL=(1.06,1.0,.86)
def huis(t,n,kl,raam=None,doek=None,plint=None):
    f,dak,ver,bod=S[t]; im=laad(f); D=[im[dak[0]:dak[1]]]
    for j in range(n-(t=='winkel')): D.append(im[slice(*ver[j%2])])
    if t=='winkel': D.append(im[slice(*bod)])
    o=np.vstack(D); o=verf(o,kl); y0=dak[1]
    if raam and t in('plain','winkel'):
        for j in range(n-(t=='winkel')):
            r=raam[j%len(raam)]
            if r: q=verf(sch(laad('raam_'+r),250,320),kl); op(o,q,350 if t=='plain' else 352,y0+j*410+20)
    if plint:                                          # geverfde plint, zoals een ververswijk
        h=plint[1]; m=np.zeros(o.shape[:2],np.float32); rn=np.random.RandomState(int(plint[0][2]*99)+n); e=cv2.resize(rn.rand(1,24).astype(np.float32),(970,1),interpolation=cv2.INTER_CUBIC)[0]*16
        yy=np.arange(o.shape[0])[:,None]; m=np.clip((yy-(o.shape[0]-h+e[None,:]))/7,0,1)*.5; g=o[...,:3].mean(2,keepdims=True)/150; o[...,:3]=o[...,:3]*(1-m[...,None])+np.clip(g*np.array(plint[0][::-1],np.float32),0,o[...,3:])*m[...,None]
    if doek:
        for k,x,j,b in doek: q=laad('gordijn/'+k)[34:]; q=sch(q,b,b*q.shape[0]/q.shape[1]*.8); op(o,q,x,y0+j*410-20)
    return o
IND=((44,96,150),235); OKR=((196,120,50),230)
def zet(o,k,x,voet,n,N,d=1.,z=1.):
    q=nevel(sch(o,o.shape[1]*k,o.shape[0]*k),n,N,d,z); op(C,q,x-44*k,voet-q.shape[0]); return q.shape
N0=(198,210,230); N1=(206,206,212); N2=(214,200,184)
def lijn(x1,y1,x2,y2,w,h,n,N):
    t=np.linspace(0,1,50); zak=16; P=np.stack([x1+(x2-x1)*t,y1+(y2-y1)*t+zak*4*t*(1-t)],1)
    for i,k in enumerate(w):
        u=(i+.7)/(len(w)+.4); q=laad(AK+'verfdoek_%d.png'%k) if isinstance(k,int) else laad('gordijn/'+k)[34:]
        hh=h*(1 if i%2 else .85); q=nevel(sch(q,hh*q.shape[1]/q.shape[0]*1.2,hh),n,N,.95,.8); op(C,q,x1+(x2-x1)*u-q.shape[1]/2,y1+(y2-y1)*u+zak*4*u*(1-u))
    a=C[...,3].copy(); L=np.zeros((H,W),np.uint8); cv2.polylines(L,[P.astype(np.int32)],False,255,3,cv2.LINE_AA); m=L[...,None].astype(np.float32)/255; C[:]=C*(1-m)+np.array([92,104,122,255],np.float32)*m
# ---- laag 0: de verte
def ver(p,k,x,voet,n=.55): q=laad('verte/'+p); q=nevel(sch(q,q.shape[1]*k,q.shape[0]*k),n,N0,.97); op(C,q,x,voet-q.shape[0])
V0=1040
C[V0-6:]=np.array([*N0[::-1],255],np.float32)
for x,p,k in [(-100,'daken_03',1.05),(330,'daken_01',1.1),(960,'daken_02',.95),(1230,'daken_01',1.0),(1850,'daken_03',1.0),(2330,'daken_02',1.0),(2640,'daken_01',1.1),(3230,'daken_03',1.05),(3700,'daken_01',.9),(4900,'daken_04',1.1),(5200,'daken_01',1.1),(5640,'daken_03',1.1),(6100,'daken_01',1.),(6560,'daken_02',1.05),(6860,'daken_01',1.05),(7330,'daken_03',1.05),(7800,'daken_01',1.1),(8300,'daken_02',1.0),(8570,'daken_04',1.1),(8820,'daken_01',1.1),(9500,'daken_03',1.)]: ver(p,k,x,V0+10)
ver('moskee',.92,4270,V0+10,.45)
for x,p in [(820,1),(2200,3),(3120,2),(4140,1),(4870,4),(6500,3),(7700,1),(8800,2)]: ver('palm_0%d'%p,.62,x,V0+16,.5)
# de grond loopt in nevel op naar de straat
gr=np.linspace(0,1,H-V0)[:,None]; C[V0+8:,:,:3]=(np.array(N0[::-1])*(1-gr)+np.array([150,178,205])*gr)[8:,None,:]*1.; C[V0+8:,:,3]=255
LAAG('1_ver')
# ---- laag 1: het midden
K1=.33; V1=1205
L1=[(700,'relief',2,OK),(1080,'plain',1,TER),(1400,'toren',1,OK),(1790,'plain',2,GRIJS),(2260,'koopman',2,OK),(2570,'plain',1,GEEL),(3010,'pilaren',2,OK),(3330,'plain',2,ZAND),(3690,'winkel',2,TER),(4030,'plain',1,OK),(4720,'relief',2,OK),(7000,'koopman',2,OK),(7200,'plain',1,ZAND),(7520,'pilaren',2,OK),(7860,'plain',1,TER),(8240,'relief',1,OK),(8560,'plain',2,OK),(8880,'winkel',2,GRIJS)]
for i,(x,t,n,kl) in enumerate(L1): zet(huis(t,n,kl,[['luiken','doek'],['spitsboog',None],['pot','tralie']][i%3]),K1,x,V1,.46,N1,.95,.95)
for x,k in [(1000,.3),(4420,.42),(4640,.36),(8160,.36)]: q=laad('waterhof/boom_%s'%'ab'[int(k*100)%2]); q=nevel(sch(q,q.shape[1]*k*1.5,q.shape[0]*k*1.5),.42,N1,1.,.65); op(C,q,x,V1+20-q.shape[0])
LAAG('2_midden')
# ---- laag 2: de huizen achter de straat, met stegen ertussen
K2=.46; V2=YS; Z=C.shape
gr=np.linspace(0,1,YS-V1+4)[:,None]; C[V1-2:YS+2,:,:3]=(np.array([176,192,208])*(1-gr)+np.array([128,158,190])*gr)[:,None,:]; C[V1-2:,:,3]=255; C[YS:,:,:3]=(128,158,190)
def arcade(x,k=.56): o=laad('pleinwand'); q=nevel(sch(o,o.shape[1]*k,o.shape[0]*k),.30,N2,1.,.95); op(C,q,x,V2-q.shape[0])
def boom(x,k,p='waterhof/boom_b'): q=laad(p); q=nevel(sch(q,q.shape[1]*k,q.shape[0]*k),.38,N2,.98,.65); op(C,q,x,V2-q.shape[0]+4)
def palm(x,k,p=1): boom(x,k,'verte/palm_0%d'%p)
boom(4350,.95); boom(8380,.85); palm(1440,1.0,1); palm(3180,.95,3); palm(7360,1.05,2); pass
arcade(4185); arcade(8300)
L2=[(560,'koopman',2,OK,None,None,None),(985,'winkel',2,GEEL,['luiken'],[('indigo_streep',120,0,150)],None),(1610,'pilaren',3,OK,None,None,None),(2015,'plain',1,ZAND,['doek'],None,IND),(2625,'plain',3,TER,['pot','luiken','tralie'],None,None),(3375,'relief',2,OK,None,None,None),(3785,'plain',1,GEEL,['luiken'],[('rood_oker',130,0,170),('indigo_streep',650,0,170)],None),
 (6845,'toren',2,OK,None,None,None),(7480,'relief',1,OK,None,None,IND),(7880,'winkel',2,TER,['tralie'],None,None),(8860,'plain',2,OK,['luiken','doek'],None,OKR),(9270,'pilaren',2,OK,None,None,None),(9700,'plain',1,TER,['luiken'],None,None)]
for x,t,n,kl,r,dk,pl in L2: zet(huis(t,n,kl,r,dk,pl),K2,x,V2,.36,N2,.97,.88)
# leven op en tussen de daken
def daklijn(x,y,b,w):
    for u in (x,x+b): cv2.line(C,(u,y),(u,y-82),(98,112,132,255),5,cv2.LINE_AA)
    lijn(x,y-78,x+b,y-78,w,58,.38,N2)
daklijn(3850,1018,280,[1,'geel',4,'terracotta'])
lijn(1395,905,1610,860,[1,'geel',4],80,.38,N2); lijn(3038,960,3375,930,[4,'terracotta',1,'geel'],85,.38,N2)
LAAG('3_voor')
# ---- de open hof achter de straat: de overkant, met zijn eigen huizen, en de achterwand van de hof eronder
XA,XB=5440,6800; OV=1188; bew=C.copy()
C[V0+8:,XA:XB]=0; gr=np.linspace(0,1,1300-V0)[:,None]
C[V0+8:1300,XA:XB,:3]=(np.array(N0[::-1])*(1-gr)+np.array([150,178,205])*gr)[8:,None,:]; C[V0+8:1300,XA:XB,3]=255
for x,t,n,kl,r,pl in [(5400,'winkel',2,ZAND,['doek'],None),(5735,'plain',1,TER,['pot'],None),(6075,'relief',2,OK,None,None),(6420,'plain',2,GEEL,['luiken','spitsboog'],IND)]:
    zet(huis(t,n,kl,r,None,pl),.38,x,OV,.42,N1,.97,.92)
q=laad('waterhof/boom_b'); q=nevel(sch(q,q.shape[1]*.62,q.shape[0]*.62),.38,N1,1.,.65); op(C,q,5640,OV+4-q.shape[0])
C[OV-2:1206,XA:XB,:3]=np.array([150,182,212]); 
w=cv2.imread('/home/claude/buiten/amir_verfhof_buiten/hof/hof_muur_rechts.png',-1).astype(np.float32)[60:300]; w=sch(w,w.shape[1]*.5,w.shape[0]*.5); m=np.hstack([w,w[:,::-1]]*4)[:92,:XB-XA]
m[...,3]=255; m=nevel(m,.20,N1,.92); m[...,:3]*=np.linspace(1,.72,92)[:,None,None]; C[1206:1298,XA:XB]=m
C[1200:1210,XA:XB,:3]=np.array([168,200,226]); C[1210:1215,XA:XB,:3]*=.72
C[:,:5440]=bew[:,:5440]; C[:,6800:]=bew[:,6800:]
def kraam(p,x,k): q=laad(p); q=nevel(sch(q,q.shape[1]*k,q.shape[0]*k),.42,N2,.97,.8); op(C,q,x,V2-q.shape[0]+3)
pass
LAAG('4_overkant_hof')
# ---- de tussenlaag: twee huizen van achteren, tussen de speelrij en de achtergrond
N3=(216,190,160)
def achterkant(x,n,kl,raam,dk,pl=None):
    o=huis('plain',n,kl,raam,dk,pl); q=nevel(sch(o,o.shape[1]*.53,o.shape[0]*.53),.15,N3,.93,.92); xx=int(x-44*.53)
    sh=np.linspace(0,.30,60)[None,:,None]; C[YS-8:YS+6,int(x):int(x)+466,:3]*=.8
    op(C,q,xx,YS-q.shape[0])
achterkant(4505,2,(.96,.95,.97),['tralie','dicht'],[('indigo_streep',110,0,165)])
ab=laad('aanbouw/aanbouw_b'); ab=verf(ab,(1.0,.88,.72)); ab=nevel(sch(ab,300,300*ab.shape[0]/ab.shape[1]*.78),.15,N3,.93); op(C,ab,4915,YS-ab.shape[0])
achterkant(4980+190,1,(1.03,.90,.80),['luiken'],None) if False else None
o=huis('pilaren',2,(1,1,1)); q=nevel(sch(o,o.shape[1]*.50,o.shape[0]*.50),.17,N3,.95,.9); op(C,q[:,:],5010-22,YS-q.shape[0])
LAAG('5_tussenlaag')
# ---- links van de stad: savanne met de granieten rotsreuzen, zoals bij Ishmul
XL=2050; C[:,:XL]=0
r=laad('verte/rotsreuzen'); k=460/r.shape[0]; r=nevel(sch(r,r.shape[1]*k,460),.22,N0,.98); hy=int(1236-460*.676)
for x in (-900,XL-1504-60): op(C,r,x,hy)
bot=C[hy+440,600,:3].copy(); 
for y in range(hy+440,YS+30): C[y,:XL,:3]=bot; C[y,:XL,3]=255
kol=C[1236:YS+30,XL-70].copy(); C[1236:YS+30,XL-70:XL]=kol[:,None,:]
q=laad('/home/claude/pano/acacia_hoog.png'); 
for x,h in ((1330,250),(1660,170),(1120,140)): b=h*q.shape[1]/q.shape[0]; op(C,nevel(sch(q,b,h),.34,N1,1.,.8),x,1262-h)
LAAG('6_savanne_links')
import json
A=lambda x:round((x-5330)/200,3)
def rij(L): return [dict(x=A(q[0]),soort=q[1],hoog=q[2],kleur=q[3],ramen=(q[4] if len(q)>4 else None),doeken=(q[5] if len(q)>5 else None),plint=(q[6] if len(q)>6 else None)) for q in L]
json.dump(dict(uitleg='x in Amir vanaf x 0 van de hof (plaatsing.json), linkerkant van de muur. kleur: vermenigvuldiger r,g,b. ramen: per verdieping van boven naar beneden (raam_*.png). doeken: gordijn, x en breedte in bronpixels van de gevel. plint: rgb en hoogte in bronpixels. maat: hoe groot een gevel (970 px breed) is ten opzichte van 324 px per Amir is maat*324/200.',
 midden=dict(maat=K1,nevel=.46,huizen=rij(L1)),voor=dict(maat=K2,nevel=.36,huizen=rij(L2)),tussenlaag=dict(maat=.53,nevel=.15,huizen=[dict(x=A(4505),soort='plain',hoog=2,ramen=['tralie','dicht']),dict(x=A(5010),soort='pilaren',hoog=2,maat=.50)])),open(UIT+'achtergrond.json','w'),indent=1,ensure_ascii=False)
