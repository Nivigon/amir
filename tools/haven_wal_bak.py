# De muur met de luifel, het deurblad en de rode kist van de haven (wal.webp, deur.webp, kist_rood.webp), geknipt uit de Grok-plaat in design/stad/haven/bron/:
#   python3 tools/haven_wal_bak.py design/stad/haven/bron/wal_grok_<id>.jpg <uitmap>
# 314.7 px per Amir, linksboven = (8.7, -0.65)
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
import scipy.ndimage as nd
S=314.7; im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H,W=im.shape[:2]; uit=sys.argv[2]
def vorm(P,z=0.8):
    m=Image.new('L',(W*4,H*4)); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in P],fill=255); m=np.asarray(m.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    return nd.gaussian_filter(m,z)
rug=vorm([(0,322),(540,322),(612,212),(841,206),(841,428),(1224,432),(1224,463),(1160,524),(1122,526),(1108,628),(1060,618),(1000,600),(944,590),(940,526),(931,526),(841,622),(841,880),(888,928),(886,944),(864,985),(842,1056),(0,1056)])
# waar de luifel en het doek aan het water grenzen: water is blauwgroen, hout en leem niet
r,g,b=im[...,0],im[...,1],im[...,2]; water=(g-r>6)&(b-r>4); yy,xx=np.mgrid[:H,:W]; doek=vorm([(944,527),(962,531),(990,535),(1030,537),(1075,535),(1105,528),(1122,526),(1108,628),(1060,618),(1000,600),(946,590)],0)>.5
weg=water&(xx>843)&(yy<770)&~doek; weg=nd.binary_opening(weg,iterations=1); a=rug*(1-np.clip(nd.gaussian_filter(weg.astype(np.float32),.8)*1.3,0,1))
# de bovenrand van de straat loopt zacht over
a[:,:]=a; a[:330,:540]*=np.clip((yy[:330,:540]-318)/12,0,1)
# naar beneden en naar links verlengd (gespiegeld), met een afgebrokkelde rand waar het pleister ophoudt
L=int(1.75*S); O=int(0.75*S)
# links aangevuld met een ander stuk van dezelfde muur (niet gespiegeld), op de maat van de balkkoppen; de naad loopt over 40 px in elkaar over
C=561; la0=np.clip((yy[:330,:1]-318)/12,0,1); nz=np.linspace(0,1,40)[None]; im=im.copy(); a=a.copy(); lk,la=im[:,C-L:C+40].copy(),a[:,C-L:C+40].copy(); la[:330]*=la0
im[:,:40]=lk[:,L:]*(1-nz[...,None])+im[:,:40]*nz[...,None]; a[:,:40]=la[:,L:]*(1-nz)+a[:,:40]*nz
rgb=np.concatenate([lk[:,:L],im],1); al=np.concatenate([la[:,:L],a],1)
# een plek blote baksteen is genoeg: links ervan loopt het leem van erboven door
kop,dik=797,170; vul=rgb.copy()
for y in range(kop,H): k=(y-kop)%(2*dik); vul[y]=rgb[kop-1-(k if k<dik else 2*dik-1-k)]
vm=np.zeros((H,rgb.shape[1]),np.float32); vm[kop:,:L+292]=1; vm=nd.gaussian_filter(vm,(14,12))[...,None]; rgb=rgb*(1-vm)+vul*vm
# een tralievenster van de stad: er zit een ruimte achter. De rand van leem krijgt de kleur van deze muur
v=Image.open('design/stad/raam_tralie.png').convert('RGBA'); v=v.resize((int(v.width*.74),int(v.height*.74)),Image.LANCZOS); v=np.asarray(v).astype(np.float32); vx,vy=L-62,int(1.55*S)-20
doel=rgb[vy:vy+v.shape[0],vx:vx+v.shape[1]]; rd=(v[...,3]>200); rd[24:-24,24:-24]=False; v[...,:3]*=doel[rd].mean(0)/v[...,:3][rd].mean(0); va=v[...,3:]/255; rgb[vy:vy+v.shape[0],vx:vx+v.shape[1]]=doel*(1-va)+v[...,:3]*va
rgb=np.concatenate([rgb,rgb[::-1][1:O+1]],0); al=np.concatenate([al,np.repeat(al[-1:],O,0)],0); h,w=al.shape
# onder de drempel gewone baksteen in plaats van een gespiegelde deur
B=im[880:1056,330:578]; B=np.concatenate([B,B[::-1]],0)[:O]; bx=L+614; rgb[H:H+O,bx:bx+248]=B[:O]*np.linspace(.42,.12,O)[:,None,None]; al[H:H+O,bx+248:]=0; al[H:H+O,bx:bx+248]=1; al[H:H+O,bx+214:]=0; q=np.linspace(0,1,70)[:,None]; rgb[H-70:H,bx:bx+300]*=1-.58*q[...,None]
rng=np.random.default_rng(4); n=sum(nd.gaussian_filter(rng.standard_normal((h,w)),s)*s*k for s,k in((60,1),(22,.8),(7,.45),(2.5,.25))); n/=n.std()
X=np.arange(w)[None]/S; m=np.clip(((X-0.62)*2.6+n*.33)*14,0,1); rand=np.clip(((X-0.62)*2.6+n*.33)*3.2,0,1)
al=al*m; rgb=rgb*(0.62+0.38*rand)[...,None]
# de zijmuur onder de luifel gaat OP px omhoog (de bovenkant van de deur verdwijnt achter de luifel): zo ligt de drempel op de looplijn van Amir en niet op de
# voorste rand van de steiger. De luifel, het doek en de voorkant van de muur blijven staan
OP,T0=60,527; x0=L+615; R=np.zeros((h,w),np.float32); R[T0:,x0:]=1; R[:H]*=1-np.concatenate([np.zeros((H,L)),vorm([(941,515),(1130,515),(1130,640),(1100,640),(941,600)],0)],1); R=nd.gaussian_filter(R,.7)[...,None]
op=lambda q: np.concatenate([q[OP:],q[-OP:][::-1]],0)
sch=np.ones((h,w,1),np.float32); sch[T0:T0+70,x0:]=1-.38*np.linspace(1,0,70)[:,None,None]*np.clip((np.arange(w-x0)-22)/14,0,1)[None,:,None]
rgb=rgb*(1-R)+op(rgb)*sch*R; al=al*(1-R[...,0])+op(al)*R[...,0]
Y=np.arange(h)[:,None]/S-0.65; rgb*=(1-0.80*np.clip((Y-1.75)/1.35,0,1)**1.25*np.clip(1-(X-(L+560)/S)/0.9,0.35,1))[...,None]
def bewaar(rgb,al,n): Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8)).save(n,quality=90,method=6)
y0=int(.50*S); rgb,al=rgb[y0:,:L+1240].copy(),al[y0:,:L+1240].copy()
# de deur in twee standen. In de plaat van de muur staat hij open: het donkere stuk met de lamp over de hele breedte. Het blad is een eigen plaat (deur.webp), dicht;
# het spel draait het om zijn scharnier links. X1 is de linker deurpost, X2 de rechter, XK de kier in de bron
X1,XK,X2,Y1=1237,1285,1307,366; bron=rgb.copy(); hell=lambda y: .37+np.clip((y-427)/303,-.3,1.1)*.42; voet=lambda x: 749-.79*(x-X1)
xx,yb=np.meshgrid(np.arange(X1,X2),np.arange(Y1,770)); xs=X1+(xx-X1)*(XK-1.5-X1)/(X2-1-X1); ys=yb+hell(yb)*(xx-xs)
blad=np.dstack([nd.map_coordinates(bron[...,c],[ys,xs],order=1) for c in range(3)]); ba=np.clip(voet(xx)-yb,0,1)
blad*=(1-.45*np.clip((xx-(X2-5))/5,0,1))[...,None]
# de knop stak uit over de kier: terug op zijn plek, tegen de deurpost aan
ky,kx=np.mgrid[508:532,1276:1296]; km=np.clip(1.6-np.hypot((kx-1286)/7,(ky-520)/8)*1.35,0,1)*(bron[508:532,1276:1296].mean(-1)>34); km=nd.gaussian_filter(km,.6)
oy,ox=508-Y1-14,1276-X1+7; blad[oy:oy+24,ox:ox+20]=blad[oy:oy+24,ox:ox+20]*(1-km[...,None])+bron[508:532,1276:1296]*km[...,None]
gat=bron[:,XK+1:X2-1].copy(); gat[498:542]=np.linspace(gat[495:498].mean(0),gat[542:545].mean(0),44); sp=np.concatenate([gat,gat[:,::-1]],1); rest=X2-X1-sp.shape[1]; l=rest//2; binn=np.concatenate([np.repeat(gat[:,1:2],l,1),sp,np.repeat(gat[:,1:2],rest-l,1)],1); binn=nd.gaussian_filter(binn,(0,1.0,0))
ond=695; yy2=np.arange(Y1,770)[:,None]; u=np.clip((yy2-560)/(voet(np.arange(X1,X2))[None]-560),0,1); yq=np.where(yy2<560,yy2,560+u*(ond-562-1)); bi=np.dstack([nd.map_coordinates(binn[...,c],[yq,np.broadcast_to(np.arange(X2-X1)[None],yq.shape)],order=1) for c in range(3)])
bi*=np.clip(np.minimum((xx-X1+3)/12,1),0,1)[...,None]; m3=ba[...,None]; rgb[Y1:770,X1:X2]=rgb[Y1:770,X1:X2]*(1-m3)+bi*m3
bewaar(rgb,al,uit+'/wal.webp'); print('wal: x',8.7-L/S,'y',-0.65+y0/S,'b',(L+1240)/S,'h',(h-y0)/S)
bewaar(blad,ba,uit+'/deur.webp'); print('deur: x',8.7-L/S+X1/S,'y',-0.65+y0/S+Y1/S,'b',(X2-X1)/S,'h',(770-Y1)/S)
# de kist die als opstap dient: die van de haven, met een rode band in plaats van een blauwe
k=np.asarray(Image.open('design/stad/haven/kist.webp').convert('RGBA')).astype(np.float32); c=k[...,:3]; bl=np.clip((c[...,2]-c[...,0]+16)/18,0,1)[...,None]; g=c.mean(-1,keepdims=True); k[...,:3]=c*(1-bl)+np.clip(g*[1.42,.80,.66],0,255)*bl
Image.fromarray(k.clip(0,255).astype(np.uint8)).save(uit+'/kist_rood.webp',quality=92,method=6)
