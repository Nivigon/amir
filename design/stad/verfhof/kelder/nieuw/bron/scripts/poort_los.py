import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
D='/home/user/amir2/design/stad/verfhof/kelder/'
S=4275/13.1944;BX,BY=1.0463,.83;X=lambda a:round((a-BX)*S);Y=lambda a:round((a-BY)*S);PK=.68
A=np.asarray(Image.open(D+'nieuw/achter.webp').convert('RGBA')).astype(np.float32)
g=Image.open(D+'valhek.webp').convert('RGBA').resize((round(1.2593*PK*S),round(1.9537*PK*S)),Image.LANCZOS);g=np.asarray(g).astype(np.float32)
r0,r1=round(.36*S*PK),round(.36*S*PK)+round(2*.249*S*PK);g=np.concatenate([g[:r1],g[r0:]],0)
# beste plek zoeken rond de verwachte plek
gx,gy=X(8.42-.63*PK),Y(5.80)-g.shape[0];h,w=g.shape[:2]
def score(dx,dy):
    q=A[gy+dy:gy+dy+h,gx+dx:gx+dx+w,:3].mean(2);m=g[...,3]>200;e=~nd.binary_dilation(g[...,3]>20,iterations=2);return q[m].mean()-q[e].mean()
b=max((score(dx,dy),dx,dy) for dx in range(-10,11) for dy in range(-10,11));print(b,gx,gy,w,h);gx+=b[1];gy+=b[2]
a=g[...,3]/255
# het hek zelf uit de plaat, dus met precies zijn kleur en licht
hek=np.dstack([A[gy:gy+h,gx:gx+w,:3],g[...,3]])
Image.fromarray(np.clip(hek,0,255).astype(np.uint8)).save('/tmp/k/hek_los.png')
# de opening zonder hek
pad=30;x0,y0,x1,y1=gx-pad,gy-pad-20,gx+w+pad,gy+h+pad
P=A[y0:y1,x0:x1,:3].clip(0,255).astype(np.uint8);m=np.zeros(P.shape[:2],np.uint8);m[pad+20:pad+20+h,pad:pad+w]=(g[...,3]>8)*255;m=cv2.dilate(m,np.ones((7,7),np.uint8));
m[Y(5.785)-y0:]=0
R=cv2.inpaint(P[...,::-1].copy(),m,7,cv2.INPAINT_TELEA)[...,::-1]
Image.fromarray(R).save('/tmp/k/leeg0.png')
print('plek hek',BX+gx/S,BY+gy/S,w/S,h/S,'plek leeg',BX+x0/S,BY+y0/S,(x1-x0)/S,(y1-y0)/S)
c=Image.new('RGB',(R.shape[1]*2+w,R.shape[0]),(200,0,200));c.paste(Image.fromarray(P),(0,0));c.paste(Image.fromarray(R),(R.shape[1],0));hh=Image.open('/tmp/k/hek_los.png');c.paste(hh,(R.shape[1]*2,0),hh);c=c.resize((c.width*2,c.height*2));c.save('/tmp/k/p.png')
# --- de lege opening opnieuw opgebouwd: voorrand (boog), dagkant links in schaduw, daarachter het donker
Hh,Ww=P.shape[:2];yy,xx=np.mgrid[:Hh,:Ww].astype(np.float32);xx=xx*2;yy=yy*2   # maten in het dubbele beeld
def boog(cx,cy,rx,ry,l,r): return np.where(yy<cy,((xx-cx)/rx)**2+((yy-cy)/ry)**2<1,(xx>l)&(xx<r))
bodem=yy<1166
voor=boog(340,372,277,292,63,617)&bodem
blok=((yy>370)&(yy<432)&((xx<79)|(xx>600)))|((yy>1044)&((xx<78+(yy-1044)*.06)|(xx>604-(yy-1044)*.12)))
voor&=~blok
diep=boog(424,400,277,300,147,701)&voor&~((yy>400)&(yy<465)&(xx<158))&~((yy>1044)&(xx<150+(yy-1044)*.15))
Pf=P.astype(np.float32);F=Pf.copy()
# dagkant: de zuil ernaast, gespiegeld en donkerder; bovenin de boog naar binnen geschoven
spieg=np.empty_like(Pf);kol=np.clip(62-(np.abs(xx-63)*.68),2,60)/2
spieg=np.stack([nd.map_coordinates(Pf[...,i],[np.clip(yy/2-0,0,Hh-1),kol],order=1) for i in range(3)],-1)
sy=np.where(yy<372,yy/2-22,yy/2);sx=np.where(yy<372,xx/2-22,kol)
boven=np.stack([nd.map_coordinates(Pf[...,i],[np.clip(sy,0,Hh-1),np.clip(sx,0,Ww-1)],order=1) for i in range(3)],-1)
dag=np.where((yy<372)[...,None],nd.gaussian_filter(Pf[60:110,20:30].mean((0,1)),0)*np.array([1,1,1]),spieg)
r=np.sqrt(((xx-424)/277)**2+((yy-400)/300)**2);
voeg=1-.35*np.exp(-((np.mod(np.arctan2(yy-372,xx-340)*7,1)-.5)/.035)**2)
dag=np.where((yy<372)[...,None],dag*voeg[...,None],dag)
val=.42*np.clip(1.05-(xx-63)/260,.45,1);dag=dag*val[...,None]
donker=np.zeros_like(Pf)+np.array([12,9,8]);donker*=(1+.35*np.clip((yy-900)/266,0,1))[...,None]
def z(m,s=.8): return nd.gaussian_filter(m.astype(np.float32),s)[...,None]
F=F*(1-z(voor))+dag*z(voor);dz=z(diep,1.6);F=F*(1-dz)+donker*dz
sch=nd.gaussian_filter((~voor).astype(np.float32),5)[...,None]*voor[...,None];F=F*(1-.55*sch)
ruw=np.random.RandomState(4).randn(Hh,Ww);F+=nd.gaussian_filter(ruw,.7)[...,None]*2.2*voor[...,None]
Fi=np.clip(F,0,255).astype(np.uint8)
al=np.clip(nd.gaussian_filter(nd.binary_dilation(voor|(m>0)&bodem&(yy>=372),iterations=2).astype(np.float32),1.2)*1.3,0,1)
# alleen de opening en wat het hek raakte; de steen eromheen blijft die van de muur
raak=(m>0)&~voor&bodem&(yy>=372)                        # hek over de steen: daar de omliggende steen
FF=cv2.inpaint(Fi[...,::-1].copy(),(raak&~nd.binary_dilation(voor,iterations=1)).astype(np.uint8)*255,4,cv2.INPAINT_TELEA)[...,::-1]
alleen=(np.abs(FF.astype(int)-P.astype(int)).max(2)>3);
leeg=np.dstack([FF,(al*255).astype(np.uint8)]);
Image.fromarray(leeg).save('/tmp/k/poort_leeg.png')
# het hek: de bovenste stukken die achter de boog zaten krijgen de kleur van de staven eronder
hk=hek.copy();bov=nd.zoom(voor.astype(np.float32),1)[pad+20:pad+20+h,pad:pad+w]<.5;rij=round(110/2)
for y in range(hk.shape[0]):
    for_=bov[y]&(hk[y,:,3]>0)
    if y<100: src=hk[min(y+rij*(1 if y>=45 else 2),h-1)] ; hk[y,for_,:3]=src[for_,:3]*1.0
bron=hek[rij*2:rij*4]                          # twee vakken herhalen zich
for y in range(0,rij*2): hk[y,:,:3]=np.where((bov[y]|True)[:,None],hek[y+rij*2,:,:3],hk[y,:,:3])
hk[...,3]=g[...,3]
Image.fromarray(np.clip(hk,0,255).astype(np.uint8)).save('/tmp/k/poort_hek.png')
c=Image.new('RGB',(Ww*2+w,Hh),(200,0,200));base=Image.fromarray(P);c.paste(base,(0,0));b2=base.copy();q=Image.fromarray(leeg);b2.paste(q,(0,0),q);c.paste(b2,(Ww,0));hh=Image.open('/tmp/k/poort_hek.png');c.paste(hh,(Ww*2,0),hh);c.resize((c.width*2,c.height*2)).save('/tmp/k/p.png')
