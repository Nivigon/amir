# De dorpsmuur van The Raid: de wal met trap en poort, de schaduw die hij werpt, de achtermuur en de kar.
# Draaien vanuit design/savanne/wal/:  python3 bron/wal_knip.py [uitmap]
# Bron: Grok d5fcb4e0 (de wal als geheel, op volle grootte, 1936 x 1024) en Grok f562cd32 (de kar).
import numpy as np, sys, os
from PIL import Image
from scipy import ndimage
PX=259
exec(open(os.environ.get('TENT_KNIP','../tent/bron/tent_knip.py')).read().split('src,uit,deur_top')[0])   # key(): wit wegknippen
uit=sys.argv[1] if len(sys.argv)>1 else '.'
rng=np.random.default_rng(11)
def schaal(arr,f):
    h,w=arr.shape[:2]; pm=arr.astype(float).copy(); pm[...,:3]*=pm[...,3:4]/255
    p=np.asarray(Image.fromarray(pm.clip(0,255).astype(np.uint8),'RGBA').resize((round(w*f),round(h*f)),Image.LANCZOS)).astype(float)
    a=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/a,0,255); return p
def bewaar(arr,naam): Image.fromarray(arr.clip(0,255).astype(np.uint8),'RGBA').save(f'{uit}/{naam}')

N=np.asarray(Image.open('bron/wal_grok_d5fcb4e0.jpg').convert('RGB')).astype(float)
H0,W0=N.shape[:2]; yy,xx=np.mgrid[0:H0,0:W0]
mx=N.max(2); mn=N.min(2); sat=mx-mn
# ---------- maten in het Grok-beeld ----------
LOOP=832; VOOR=880; LOOPVLAK=360                       # looplijn (voet van de achtermuur), voorrand, bovenkant van de kap
S=PX*1.9/(LOOP-LOOPVLAK)                               # het loopvlak 1,9 Amir boven de looplijn
POORT=(1140,1248,568)                                  # planken van x tot x, bovenkant van de boog
LATTEN=[(626,656),(798,826)]                           # de twee dwarslatten (y)
# ---------- pijlen en schroeiplek weg: leem van links ernaast eroverheen ----------
pm=((xx>1000)&(xx<1200)&(yy>458)&(yy<566))|((xx>1000)&(xx<1150)&(yy>=566)&(yy<692))
pm=ndimage.gaussian_filter(pm.astype(float),9)[...,None]
N=N*(1-pm)+np.roll(N,222,axis=1)*pm
# ---------- de wal uitknippen: wit, de bleke muur erachter, en alles rechts van de wal (kar, doorns) weg ----------
a=key(N.astype(np.uint8)); a[...,3][a[...,3]<10]=0
mx=N.max(2); sat=N.max(2)-N.min(2)
poortvak=(xx>1118)&(xx<1252)&(yy>530)
bleek=(sat<64)&(mx>140)&(yy>392)&~poortvak&((xx<540)|(xx>1238))
a[...,3][bleek]=0; a[...,3][xx>1262]=0; a[...,3][(xx>1251)&(yy>530)]=0; a[...,3][yy>VOOR+6]=0
lab,n=ndimage.label(a[...,3]>40); gr=ndimage.sum(np.ones_like(lab),lab,range(1,n+1)); a[...,3][lab!=np.argmax(gr)+1]=0
naast=ndimage.binary_dilation(bleek,iterations=2)
binnen=ndimage.binary_erosion(a[...,3]>128,iterations=1)|~naast        # aan de naad met de bleke muur 1 px eraf
a[...,3]=np.where(binnen,a[...,3],0); a[...,3]=ndimage.gaussian_filter(a[...,3],0.6)
idx=ndimage.distance_transform_edt(a[...,3]<200,return_distances=False,return_indices=True)
a[...,:3]=np.where((a[...,3]<200)[...,None],a[...,:3][idx[0],idx[1]],a[...,:3])   # randkleur van de dichtstbijzijnde volle pixel
# ---------- licht: warm strijklicht linksboven, donkerder naar de voet en naar de bandietenkant ----------
vorm=(1.08-0.16*np.clip((yy-213)/671,0,1))*(1.06-0.16*np.clip((xx-445)/813,0,1))
warm=np.clip(1-np.hypot((xx-555)/516,(yy-290)/413),0,1)[...,None]
a[...,:3]=np.clip(a[...,:3]*vorm[...,None]+warm*np.array([26,17,3]),0,255)
# ---------- de poort: schadestanden als grote vormen, erachter de gang ----------
px0,px1,ptop=POORT; GW=px1-px0; GH=VOOR-ptop
boog=568+70*np.clip((1200-xx)/64,0,None)**2                # de bovenkant van de planken: rond links, vlak rechts
grijs=ndimage.binary_dilation((sat<46)&(mx<215),iterations=2)
gat=(xx>=px0)&(xx<=px1)&(yy>=boog)&(yy<=VOOR)&(a[...,3]>128)&grijs
gat=ndimage.binary_closing(gat,iterations=3)&(xx>=px0)&(xx<=px1)&(yy>=boog)
PL=[px0+round(GW*i/4) for i in range(5)]
def plank(i): return (xx>=PL[i])&(xx<PL[i+1])
lat=np.zeros_like(gat)
for l0,l1 in LATTEN: lat|=(yy>=l0)&(yy<=l1)
def zaag(basis,amp=11,per=8): return basis+amp*np.abs(((xx/per+rng.random()*3)%2)-1)*2-amp
def poortmasker(stand):
    m=np.ones((H0,W0))
    if stand=='schade1':                                    # een gat waar licht doorheen valt
        cx,cy=(PL[1]+PL[3])/2+6,ptop+GH*0.55; rr=np.hypot((xx-cx)/36,(yy-cy)/62)
        m[(rr+0.15*np.sin(yy/5.0)+0.12*np.sin(xx/3.0)<1)&~lat]=0
    elif stand=='schade2':                                  # twee planken weg, de latten blijven
        m[(plank(1)|plank(2))&~lat&(yy>zaag(ptop+GH*0.12))&(yy<zaag(ptop+GH*0.88))]=0
    elif stand=='schade3':                                  # alleen de onderste lat, een plank en twee stompen
        m[:]=0; l0,l1=LATTEN[1]; m[(yy>=l0)&(yy<=l1)]=1
        m[plank(0)&(yy>zaag(ptop+GH*0.08))]=1; m[plank(2)&(yy>zaag(ptop+GH*0.66,14,7))]=1; m[plank(3)&(yy>zaag(ptop+GH*0.80,14,6))]=1
    elif stand=='kapot':                                    # lage stompen, de doorgang open
        m[:]=0
        for i,h in enumerate((0.84,0.90,0.86,0.92)): m[plank(i)&(yy>zaag(ptop+GH*h,12,6))]=1
    return ndimage.gaussian_filter(m,0.7)
L=np.clip((yy-ptop)/GH,0,1)**1.4                            # de gang achter de poort, licht van het dorp onderin
gang=np.stack([42+70*L,29+52*L,20+34*L],-1)
def wal(stand):
    o=a.copy()
    if stand!='heel':
        m=poortmasker(stand)*gat+(~gat); m=m[...,None]
        rand=ndimage.binary_dilation(m[...,0]<0.5,iterations=2)&gat&(m[...,0]>0.5)   # splinterrand iets lichter
        o[...,:3]=o[...,:3]*m+gang*(1-m); o[...,:3]*=np.where(rand[...,None],1.18,1.0)
    return o
# ---------- de schaduw die de wal werpt (zon linksboven) en de grondschaduw ----------
A=a[...,3]/255
def schuif(arr,dx,dy):
    b=np.zeros_like(arr); b[dy:,dx:]=arr[:arr.shape[0]-dy,:arr.shape[1]-dx]; return b
slag=np.clip(ndimage.gaussian_filter(schuif(A,78,30),12)*0.62,0,0.62)*(1-A)
grond=np.zeros_like(A); voet=(A[LOOP-180:VOOR].max(0)>0.5).astype(float)
grond[LOOP-6:LOOP+60]=ndimage.gaussian_filter1d(voet,8)[None,:]
grond=ndimage.gaussian_filter(schuif(grond,56,0),(8,22))*0.45
# ---------- naar 259 px per Amir, op een kader ----------
X0,Y0,X1,Y1=410,190,1420,905                          # alles van de wal plus de schaduw rechts
def kader(arr): return schaal(arr[Y0:Y1,X0:X1],S)
for st in ['heel','schade1','schade2','schade3','kapot']: bewaar(kader(wal(st)),f'wal_{st}.png')
zw=np.zeros((H0,W0,4)); zw[...,:3]=np.array([40,26,22]); zw[...,3]=slag*255; bewaar(kader(zw),'wal_schaduw.png')
zw[...,3]=grond*255; bewaar(kader(zw),'wal_grondschaduw.png')
def k(v,o): return round((v-o)*S)
print('WAL kader',round((X1-X0)*S),round((Y1-Y0)*S),'| looplijn y',k(LOOP,Y0),'| voorrand y',k(VOOR,Y0),'| loopvlak y',k(LOOPVLAK,Y0),
      '| wal x',k(452,X0),k(1255,X0),'| poort x',k(px0,X0),k(px1,X0),'top y',k(ptop,Y0),'| doorgang x',k(650,X0),k(720,X0),'top y',k(545,Y0),
      '| borstwering x',k(1045,X0),k(1238,X0),'top y',k(352,Y0),'| staken top y',k(250,Y0),'| trap x',k(452,X0),k(655,X0),'| verhoging top y',k(208,Y0))
# ---------- de achtermuur: het leem van de wal, een los stuk met een rond eind links ----------
T=N[420:LOOP,745:995]; T=np.concatenate([T,T[:,::-1]],1)
T=np.asarray(Image.fromarray(T.astype(np.uint8)).resize((T.shape[1],LOOP-405))).astype(float)
gem=T.reshape(-1,3).mean(0); T=gem*1.04+(T-gem)*0.45                       # rustiger en een fractie lichter: hij staat verder weg
T=ndimage.gaussian_filter(T,(1.3,1.3,0))
h,w=T.shape[:2]; ty,tx=np.mgrid[0:h,0:w]
top=10+7*np.sin(tx/w*2*np.pi*1.5+0.6)+4*np.sin(tx/37.0)
R=62; m=(ty>=top)&~((tx<R)&(ty<R+14)&(((tx-R)**2+(ty-(R+14))**2)>R*R))
T*=(1.06-0.14*np.clip(ty/h,0,1))[...,None]
am=np.dstack([T,ndimage.gaussian_filter(m.astype(float),0.8)*255]); am=schaal(am,S)
bewaar(am,'achtermuur.png'); print('ACHTERMUUR',am.shape[1],am.shape[0],'| voet y',am.shape[0]-1,'| top y',round(10*S),'| hoog',round((am.shape[0]-10*S)/PX,2),'Amir')
# ---------- de kar: een los voorwerp ----------
t=np.asarray(Image.open('bron/kar_grok_f562cd32.jpg').convert('RGB')).astype(np.uint8)
c=t[70:575,866:1500].copy(); c[:,:6]=255
q=key(c); q[...,3][q[...,3]<10]=0
w_=q[...,:3].min(2); q[...,3]*=np.clip((236-w_)/30,0,1)               # het wit tussen de spaken weg
q=np.concatenate([q[:60],q[125:]],0)                                   # de kisten 65 px lager: de treden kloppen
q[...,3]*=np.clip((205-q[...,:3].min(2))/25,0,1)
ys,xs=np.where(q[...,3]>40); q=q[ys.min():ys.max()+1,xs.min():xs.max()+1]
kar=schaal(q,1/1.145); bewaar(kar,'kar.png')
ka=kar[...,3]>128; rij=ka.sum(1); kh=kar.shape[0]
bed=int(np.argmax(rij>kar.shape[1]*0.7)); kist=int(np.argmax(rij>0))
print('KAR',kar.shape[1],kh,'| grond y',kh-1,'| kisten y',kist,'(',round((kh-1-kist)/PX,2),'Amir) | karbodem y',bed,'(',round((kh-1-bed)/PX,2),'Amir)')
ks=np.zeros((kh+30,kar.shape[1]+60,4)); ks[...,:3]=np.array([40,26,22]); sy,sx=np.mgrid[0:kh+30,0:kar.shape[1]+60]
ks[...,3]=np.clip(1-np.hypot((sx-(kar.shape[1]/2+40))/(kar.shape[1]*0.52),(sy-(kh-4))/16),0,1)**1.3*120
bewaar(ks,'kar_schaduw.png')
# ---------- de tunnelgang: een venster in de voorkant, en wat je daarachter ziet (zelfde kader als de wal) ----------
w=np.asarray(Image.open(f'{uit}/wal_heel.png')).astype(float); Hk,Wk=w.shape[:2]; gy,gx=np.mgrid[0:Hk,0:Wk]
LL,VR=k(LOOP,Y0),k(VOOR,Y0)
G0,G1,GT,R=262,872,LL-round(1.32*PX),70                           # de gang: van de doorgang tot de poort, 1,32 Amir hoog
binnen=(gx>=G0)&(gx<=G1)&(gy>=GT)&(gy<=LL)
hoekL=(gx<G0+R)&(gy<GT+R)&(np.hypot(gx-(G0+R),gy-(GT+R))>R); hoekR=(gx>G1-R)&(gy<GT+R)&(np.hypot(gx-(G1-R),gy-(GT+R))>R)
binnen&=~hoekL&~hoekR
raam=ndimage.binary_dilation(binnen,iterations=16)&(w[...,3]>128)&(gy<=VR)  # het venster: de gang plus de dikte van de muur eromheen
bron=w[250:640,330:740,:3]; gem=bron.reshape(-1,3).mean(0); bron=gem+(bron-gem)*0.5
bron=np.concatenate([bron,bron[::-1]],0)
tex=np.tile(np.concatenate([bron,bron[:,::-1]],1),(Hk//bron.shape[0]+1,Wk//(2*bron.shape[1])+1,1))[:Hk,:Wk]
o=np.zeros((Hk,Wk,4))
o[...,:3]=tex*0.46*np.array([1.0,0.94,0.88])                      # de doorsnede van de muur, in de schaduw
licht=0.60+0.58*np.clip(1-(gx-G0)/340,0,1)**1.5+0.10*np.clip(1-(G1-gx)/160,0,1)   # daglicht door de doorgang links
licht*=0.80+0.20*np.clip((gy-GT)/(LL-GT),0,1)
wand=tex*0.98*licht[...,None]*np.array([1.0,0.95,0.88])
vloer=(gy>LL-24)&(gy<=LL)
wand[vloer]=(gem*0.5+np.array([126,98,70])*0.5)*licht[vloer][:,None]*1.08
wand[(gy>LL-32)&(gy<=LL-24)]*=0.8
pl=ndimage.gaussian_filter(binnen.astype(float),1.0)[...,None]
o[...,:3]=o[...,:3]*(1-pl)+wand*pl
o[...,:3]*=(1-0.35*np.clip(1-(gy-GT)/46,0,1)*binnen)[...,None]   # donker onder het plafond
for bx in np.linspace(G0+R+10,G1-R-10,5):                         # balken in het plafond, in doorsnede
    d=np.hypot(gx-bx,gy-(GT-3)); kop=d<12
    o[...,:3]=np.where(kop[...,None],np.array([92,68,46])*np.clip(1.15-d/13,0.6,1.1)[...,None],o[...,:3])
o[...,3]=ndimage.gaussian_filter(raam.astype(float),1.0)*255
bewaar(o,'wal_gang.png')
v=np.zeros((Hk,Wk,4)); v[...,3]=ndimage.gaussian_filter(raam.astype(float),5)*255; bewaar(v,'wal_gang_venster.png')
print('GANG x',G0,G1,'| plafond y',GT,'(',round((LL-GT)/PX,2),'Amir) | vloer y',LL)
