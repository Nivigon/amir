# de ronde wal (Grok 5fc97d6b), 2,5 Amir breed en 1,6 hoog: heel en rond, met zware poort, doorgang, dikke staken; plus de stelling.
# Draaien vanuit design/savanne/wal/:  python3 bron/wal_knip.py [uitmap]
import numpy as np, sys, os
from PIL import Image, ImageDraw
from scipy import ndimage
PX=259
TENT=os.environ.get('TENT_KNIP','../tent/bron/tent_knip.py'); POORT=os.environ.get('POORT','poort/poort_heel.png')
BRON=os.environ.get('BRON','bron/wal_grok_5fc97d6b.jpg'); STAAK=os.environ.get('STAAK','bron/staken_grok_b058b6a3.jpg'); STEL=os.environ.get('STEL','bron/stelling_grok_2a5ffea9.jpg')
exec(open(TENT).read().split('src,uit,deur_top')[0])
def schaal(arr,w,h):
    pm=arr.astype(float).copy(); pm[...,:3]*=pm[...,3:4]/255
    p=np.asarray(Image.fromarray(pm.clip(0,255).astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS)).astype(float)
    al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255); return p
def over(o,laag,x,y):
    h,w=laag.shape[:2]; y0,x0=max(0,y),max(0,x); y1,x1=min(o.shape[0],y+h),min(o.shape[1],x+w)
    if y1<=y0 or x1<=x0: return
    q=laag[y0-y:y1-y,x0-x:x1-x]; a=q[...,3:4]/255; reg=o[y0:y1,x0:x1]
    reg[...,:3]=reg[...,:3]*(1-a)+q[...,:3]*a; reg[...,3:4]=np.maximum(reg[...,3:4],q[...,3:4])
rng=np.random.default_rng(7)
uitmap=sys.argv[1] if len(sys.argv)>1 else '.'
b0=key(np.asarray(Image.open(STAAK).convert('RGB'))); b0[...,3][b0[...,3]<10]=0
staken_bron=b0[118:224,330:1180].copy(); wit=staken_bron[...,:3].min(2); staken_bron[...,3]*=np.clip((158-wit)/36,0,1)   # ook het ingesloten wit tussen de takken weg                        # een rij staken uit de lange wal (Grok b058b6a3)
steen_bron=b0[258:330,262:340,:3].copy()                       # leemsteen voor de rand om de poort
r=key(np.asarray(Image.open(BRON).convert('RGB'))); r[...,3][r[...,3]<10]=0
lab,n=ndimage.label(r[...,3]>0); gr=ndimage.sum(np.ones_like(lab),lab,range(1,n+1)); r[...,3][lab!=(np.argmax(gr)+1)]=0
ys=np.where(r[...,3].max(1)>0)[0]; xs=np.where(r[...,3].max(0)>0)[0]; r=r[ys.min():ys.max()+1,xs.min():xs.max()+1]
KAP0,KAP1,BASE=3,150,680                                        # kap van rij 3 tot 150, de voet op rij 680 (na het bijsnijden)
# ---------- plattere kap: de laag aarde 0,6 keer zo dik ----------
kap=schaal(r[:KAP1],r.shape[1],round(KAP1*0.6)); r=np.concatenate([kap,r[KAP1:]],0); BASE-=KAP1-kap.shape[0]; KAP1=kap.shape[0]
WALK=9
# ---------- midden inkorten tot 2,5 Amir ----------
S=1.6*PX/(BASE-WALK)
W0=r.shape[1]; weg=W0-round(2.62*PX/S); A=int(os.environ.get('SNEDE',420)); B=A+weg; K=60; t=np.linspace(0,1,K)[None,:,None]
r=np.concatenate([r[:,:A],r[:,A:A+K]*(1-t)+r[:,B:B+K]*t,r[:,B+K:]],1)
# ---------- rechtere zijwanden: de schuinte van de uiteinden gehalveerd, rond blijft rond ----------
def recht(arr,f=0.5,Z=None):
    out=arr.copy(); Wd=arr.shape[1]; Z=Wd//2; pm=arr.copy(); pm[...,:3]*=pm[...,3:4]/255
    al=arr[...,3]>128; e=np.array([np.where(row)[0].min() if row.any() else 0 for row in al]).astype(float)
    e=ndimage.uniform_filter1d(e,9); emin=np.percentile(e[KAP1+20:BASE-40],5)
    schouder=(1-f)*(e[KAP1+10]-emin)                             # zoveel schuift de schouder naar buiten; de kap schuift mee
    x=np.arange(Z)
    for y in range(arr.shape[0]):
        if not al[y].any(): continue
        if y<KAP1+10: e2=e[y]-schouder
        elif e[y]>emin: e2=emin+f*(e[y]-emin)
        else: e2=emin                                            # de uitlopende voet recht afgesneden
        bx=e[y]+(x-e2)*(Z-e[y])/(Z-e2) if e[y]>emin or y<KAP1+10 else x.astype(float)
        for c in range(4): out[y,:Z,c]=np.interp(bx,np.arange(Wd),pm[y,:,c],left=0)
        if e[y]<=emin and y>=KAP1+10: out[y,:int(emin),:]=0
        a_=np.clip(out[y,:Z,3:4],1,255)/255; out[y,:Z,:3]=np.clip(out[y,:Z,:3]/a_,0,255)
    return out
r=r[:BASE+3]; r=recht(r); r=recht(r[:,::-1])[:,::-1]
r=schaal(r,round(r.shape[1]*S),round(r.shape[0]*S)); H,W=r.shape[:2]
base=round(BASE*S); loopvlak0=round(WALK*S)
VOOR=50; a0,a1=base-190,base-2
r=np.concatenate([r[:a0],schaal(r[a0:a1],W,a1-a0+VOOR+8),r[a1:]],0); H=r.shape[0]
# ---------- kader: ruimte boven voor de staken, rechts voor de balk ----------
BOVEN=200; M=90
canvas=np.zeros((H+BOVEN,W+2*M,4)); canvas[BOVEN:,M:M+W]=r; r=canvas; H,W=r.shape[:2]
LOOP=base+BOVEN; GROND=LOOP+VOOR; LOOPVLAK=loopvlak0+BOVEN; KAPTOP=LOOPVLAK-round(WALK*S)
alpha=r[...,3]/255; yy,xx=np.mgrid[0:H,0:W]
r[...,3][yy>GROND+6]=0; alpha=r[...,3]/255
rij=np.where(alpha[LOOP-200]>0.5)[0]; XL,XR=rij.min(),rij.max()
kr=np.where(alpha[KAPTOP+10]>0.5)[0]; KL,KR=kr.min(),kr.max()
# ---------- weinig, dikke, scherpe staken: achter het loopvlak ----------
ST=1.55*1.075
st=schaal(staken_bron,round(staken_bron.shape[1]*ST),round(staken_bron.shape[0]*ST)); sh=st.shape[0]
breed=KR-KL-20; x0=120
kol=ndimage.uniform_filter1d((st[:int(sh*0.58),:,3]>40).sum(0).astype(float),7)   # hoeveel staak er in een kolom staat, boven de dwarstak
x0=120+int(np.argmin(kol[120:210])); x1=x0+breed-90+int(np.argmin(kol[x0+breed-90:x0+breed]))  # snijden waar het minst staat
stuk=st[:,x0:x1].copy(); stuk[...,3][stuk[...,3]<110]=0; f=np.clip(np.minimum(np.arange(x1-x0),(x1-x0-1)-np.arange(x1-x0))/40,0,1); stuk[sh*2//5:,:,3]*=f[None,:]; stuk[:sh*2//5,:,3]*=np.clip(f*40/10,0,1)[None,:]
stuk[...,3][stuk[...,3]<110]=0
onder=r.copy(); r[:]=0; over(r,stuk,KL+10+(breed-(x1-x0))//2,KAPTOP+10-sh); over(r,onder,0,0)   # de staken achter de kap
STAAK_TOP=KAPTOP+10-sh
alpha=np.maximum(alpha,0)*1.0; alpha=(onder[...,3]/255)
# ---------- leemsteen als tegel ----------
tegel=schaal(np.dstack([steen_bron,np.full(steen_bron.shape[:2],255.)]),round(steen_bron.shape[1]*S),round(steen_bron.shape[0]*S))[...,:3]
def steenveld():
    th,tw=tegel.shape[:2]; v=np.tile(np.concatenate([tegel,tegel[:,::-1]],1),(H//th+1,W//(2*tw)+1,1))[:H,:W]; return v
STEEN=steenveld()
def boog(cx,rr,top,links):
    if links: v=((xx>=cx-60)&(xx<=cx+rr)&(yy>=top+rr)&(yy<=GROND+4))|((((xx-cx)**2+(yy-(top+rr))**2)<=rr*rr)&(yy<top+rr)&(xx>=cx-60))
    else:     v=((xx<=cx+60)&(xx>=cx-rr)&(yy>=top+rr)&(yy<=GROND+4))|((((xx-cx)**2+(yy-(top+rr))**2)<=rr*rr)&(yy<top+rr)&(xx<=cx+60))
    return v
def doorkijk(o,vorm,cx,rr,licht_links):
    # binnen: boven donker, naar het licht toe warm; het licht komt van het dorp (links)
    d=np.clip((cx+rr-xx)/(1.5*rr),0,1) if licht_links else np.clip(0.35+(xx-(cx-rr))/(2.0*rr),0,1)
    h=np.clip((yy-(GROND-360))/360,0,1)
    L=(d**1.6)*(0.25+0.75*h**1.5) if licht_links else (0.10+0.90*d)*(0.45+0.55*h)*1.25
    kleur=np.stack([30+105*L,22+82*L,16+56*L],-1) if licht_links else np.stack([34+112*L,25+86*L,17+56*L],-1)
    nz=ndimage.gaussian_filter(vorm.astype(float),1.0)[...,None]; o[...,:3]=o[...,:3]*(1-nz)+kleur*nz
def steenrand(o,vorm,dik,dekking=1.0,gaten=0.0):
    ring=ndimage.binary_dilation(vorm,iterations=dik)&~vorm&(alpha>0.5)&(yy<GROND+2)
    if gaten>0:                                                   # alleen hier en daar een steen
        ruis=ndimage.gaussian_filter(rng.random((H,W)),9); ring&=ruis>np.quantile(ruis[ring],1-gaten) if ring.any() else ring
    z=ndimage.gaussian_filter(ring.astype(float),1.2)[...,None]*dekking
    o[...,:3]=o[...,:3]*(1-z)+STEEN*0.92*z
    sch=ndimage.gaussian_filter(vorm.astype(float),6)*(~vorm); o[...,:3]*=(1-0.30*sch[...,None])
    return ring
# ---------- de doorgang links: binnenrand van leem die de dikte laat zien ----------
RR=96; OTOP=GROND-(round(1.3*PX)+VOOR)
def opening(o):
    v=boog(XL-4,RR,OTOP,True)&(alpha>0.5)
    doorkijk(o,v,XL-4,RR,True)
    # de dagkant: een band leem langs de binnenkant van de boog (de dikte van de muur), van het licht af donkerder
    binnen=v&~ndimage.binary_erosion(v,iterations=20)&(xx>XL+18)
    dag=ndimage.gaussian_filter(binnen.astype(float),1.2)[...,None]
    leem=np.roll(basis0[...,:3],-40,axis=1)*np.clip(0.50+0.30*((yy-OTOP)/360),0.45,0.85)[...,None]
    o[...,:3]=o[...,:3]*(1-dag)+leem*dag
    lijn=ndimage.binary_dilation(binnen,iterations=2)&v&~binnen; o[...,:3]*=(1-0.35*ndimage.gaussian_filter(lijn.astype(float),1)[...,None])
    sch=ndimage.gaussian_filter(v.astype(float),6)*(~v); o[...,:3]*=(1-0.30*sch[...,None])
    return v
# ---------- de poort rechts ----------
g=np.asarray(Image.open(POORT).convert('RGBA')).astype(float)[45:450,14:162]
GS=350/405; GW=round(g.shape[1]*GS); GH=350
g=schaal(g,GW,GH); gxl=np.arange(GW)[None,:,None]; g[...,:3]*=(1-0.22*(gxl/GW)**1.5)
PL=[round((32-14+41.5*i)*GS) for i in range(4)]                 # plankgrenzen in de poort
B1=(round((121-45)*GS),round((191-45)*GS)); B2=(round((343-45)*GS),round((375-45)*GS))
gy_,gx_=np.mgrid[0:GH,0:GW]
def zaag(basis,amp=11,per=9): return basis+amp*np.abs(((gx_/per+rng.random()*3)%2)-1)*2-amp+rng.normal(0,2.0,(GH,GW)).cumsum(1)*0.15
def poortmasker(stand):
    m=np.ones((GH,GW)); balk=((gy_>=B1[0])&(gy_<=B1[1]))|((gy_>=B2[0])&(gy_<=B2[1]))
    def plank(i): return (gx_>=PL[i])&(gx_<PL[i+1]) if i<3 else (gx_>=PL[3])
    if stand=='schade1':                                           # een gat waar licht doorheen valt
        cx,cy=(PL[1]+PL[2])/2+4,GH*0.56; rr=np.hypot((gx_-cx)/34,(gy_-cy)/58)
        m[(rr+0.16*np.sin(gy_/5.0)+0.12*np.sin(gx_/3.0)<1)&~balk]=0
    elif stand=='schade2':                                         # twee planken weg, de balken blijven
        weg=(plank(1)|plank(2))&~balk
        m[weg&(gy_>zaag(GH*0.10))&(gy_<zaag(GH*0.86))]=0
    elif stand=='schade3':                                         # alleen de onderste dwarsbalk en een paar planken
        m[:]=0; m[(gy_>=B2[0])&(gy_<=B2[1])]=1
        m[plank(0)&(gy_>zaag(GH*0.06))]=1
        m[plank(1)&(gy_>zaag(GH*0.62,14,7))]=1; m[plank(2)&(gy_>zaag(GH*0.78,14,6))]=1
    elif stand=='kapot':                                           # stompen, open doorgang
        m[:]=0
        for i,hh in enumerate((0.80,0.86,0.83)): m[plank(i)&(gy_>zaag(GH*hh,12,6))]=1
    return ndimage.gaussian_filter(m,0.7)
balk_bron=None
def latei(lengte,dikte):
    s=np.asarray(Image.open(STEL).convert('RGB'))[266:328,420:980].astype(float)
    return schaal(np.dstack([s,np.full(s.shape[:2],255.)]),lengte,dikte)
def poort(o,stand):
    cx=XR+4; rr=GW+10; top=GROND+6-GH-6
    v=boog(cx,rr,top,False)&(alpha>0.5)
    doorkijk(o,v,cx,rr,False)
    steenrand(o,v,24,1.0,0.0)                                      # een volle rand leemsteen om de boog
    if stand:
        laag=np.zeros_like(o); gy=GROND+6-GH; gx=XR-GW-4
        gg=g.copy(); gg[...,3]*=poortmasker(stand); laag[gy:gy+GH,gx:gx+GW]=gg[:H-gy]
        binnen=ndimage.binary_erosion(v,iterations=4).astype(float)
        balk=(yy>top+rr)&(alpha>0.5)&(xx<gx+PL[0]+4)
        la=laag[...,3:4]/255*np.clip(ndimage.gaussian_filter(np.maximum(binnen,balk*(laag[...,3]>0)),1)*1.2,0,1)[...,None]
        o[...,:3]=o[...,:3]*(1-la)+laag[...,:3]*la
    # de dikke balk boven de boog, steekt rechts uit de muur
    L=latei(rr+86,46); lx=cx-rr-34; ly=top-40
    L[...,:3]*=0.92; sch=np.zeros((H,W)); sch[ly+46:ly+58,lx+6:lx+L.shape[1]-40]=1
    o[...,:3]*=(1-0.32*ndimage.gaussian_filter(sch,4)*(alpha>0.5))[...,None]
    over(o,L,lx,ly)
    return v,(lx,ly,L.shape[1])
basis0=r.copy()
def maak(stand,open_=True):
    o=r.copy()
    if open_: opening(o)
    if stand is not False: info=poort(o,stand)
    return Image.fromarray(o.clip(0,255).astype(np.uint8),'RGBA')
for st in ['heel','schade1','schade2','schade3','kapot']: maak(st).save(f'{uitmap}/wal_{st}.png')
maak(False,False).save(f'{uitmap}/wal_kaal.png')
o=r.copy(); v,(lx,ly,ll)=poort(o,'heel')
print('WAL maat',W,H,'| looplijn',LOOP,'voorrand',GROND,'| loopvlak y',LOOPVLAK,'x',KL,KR,'| staken top y',STAAK_TOP,'| wal x',XL,XR,'=',round((XR-XL)/PX,2),'Amir | hoogte',round((LOOP-LOOPVLAK)/PX,2))
print('opening x',XL-4,XL-4+RR,'top y',OTOP,'| poort boog x',XR+4-(GW+10),'top y',GROND+6-GH-6,'planken vanaf x',XR-GW-4+PL[0],'| latei x',lx,lx+ll,'y',ly,ly+46,'| gang',XL-4+RR,XR+4-(GW+10))
# ---------- de stelling ----------
s=key(np.asarray(Image.open(STEL).convert('RGB'))); s[...,3][s[...,3]<10]=0
lab,n=ndimage.label(s[...,3]>0); gr=ndimage.sum(np.ones_like(lab),lab,range(1,n+1)); s[...,3][~np.isin(lab,[i+1 for i,vv in enumerate(gr) if vv>400])]=0
ys=np.where(s[...,3].max(1)>0)[0]; xs=np.where(s[...,3].max(0)>0)[0]; s=s[ys.min():ys.max()+1,xs.min():xs.max()+1]
STA=232-ys.min(); ONDER=s.shape[0]-1
SS=(LOOP-LOOPVLAK)/(ONDER-STA)
s=schaal(s,round(s.shape[1]*SS),round(s.shape[0]*SS))
Image.fromarray(s.clip(0,255).astype(np.uint8),'RGBA').save(f'{uitmap}/stelling.png')
print('STELLING maat',s.shape[1],s.shape[0],'| planken (sta-lijn) y',round(STA*SS),'| grond y',s.shape[0]-1,'| lang',round(s.shape[1]/PX,2),'Amir')
