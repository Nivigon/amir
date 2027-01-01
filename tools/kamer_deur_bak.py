#!/usr/bin/env python3
"""Bakt de deuropeningen met een doek in de kamers met diepte (design/kamer/deuren.webp): een gat in een dikke lemen muur, zoals in
de oude winkel, in plaats van een plank die op de muur geplakt leek.

    python3 tools/kamer_deur_bak.py

Alles komt uit bestaande platen van Ishmul: de dag (de dikte van de muur) uit design/stad/binnen/deur_recht.png en deur.png, de latei en
het afgebrokkelde leem met baksteen uit design/stad/gevel.png, de doeken uit design/stad/gordijn/. Drukt de rijen voor KAMER_SPUL af
(v: 'deuren', _o is de okeren versie van Kofara). Zie notities/kamers.md. Vereist: pillow, numpy.
"""
import os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/design/'
O=lambda f:Image.open(R+f).convert('RGBA')
A=lambda im:np.asarray(im).astype(float)
def I(a):return Image.fromarray(np.clip(a,0,255).astype('uint8'))
lum=lambda a:a[...,:3]@np.array([.3,.59,.11])
glad=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def rustig(im,r=2):      # de korrel eruit (regel 3 van de stijlsheet): eerst mediaan, dan een klein beetje van het origineel terug
    a=A(im);m=A(im.convert('RGB').filter(ImageFilter.MedianFilter(2*r+1)));a[...,:3]=m*.8+a[...,:3]*.2;return I(a)
def kleur(im,doel,ref,sat=.25):   # de kleur van de muur, het licht en donker van de plaat
    a=A(im);l=lum(a)[...,None];n=l/ref*np.array(doel,float);a[...,:3]=n*(1-sat)+(a[...,:3]/np.array([1.28,.98,.62])*np.array(doel)/np.mean(doel)*np.mean(doel)/ref)*sat;return I(a)
# per muur: de kleur van het leem, van de kale plekken en van het hout
MUUR={'':dict(leem=(196,182,164),vlek=(150,131,114),hout=(150,136,121)),'_o':dict(leem=(206,154,98),vlek=(160,108,64),hout=(132,98,66)),'hut':dict(leem=(174,127,87),vlek=(150,104,66))}
S=2.087                  # gevel.png naar deur_recht.png: 252 px post tot post wordt de 526 px van de dag
X0,Y0,X1,Y1=36,120,736,800
W,H=X1-X0,Y1-Y0
def doek(naam,b,h):      # het doek met zijn stok, zonder de lichte knipranden
    d=O('stad/gordijn/'+naam+'.png');a=A(d);al=d.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6));a[...,3]=np.minimum(A(al),a[...,3])
    wit=(lum(a)>150)&(A(d.getchannel('A').filter(ImageFilter.MinFilter(9)))<200);a[wit,:3]*=.5
    if naam!='adire':a[wit&(np.ptp(a[...,:3],-1)<30),3]=0
    return I(a).resize((b,h),Image.LANCZOS)
def hang(c,d,x,y,gat):   # het doek in het gat: een slagschaduw erachter, donker onder de latei en langs de kanten
    L=Image.new('RGBA',c.size);L.paste(d,(x,y));m=np.minimum(A(L.getchannel('A')),A(gat))/255;l=A(L)
    yy,xx=np.mgrid[0:c.height,0:c.width];b=A(gat)/255
    near=A(gat.filter(ImageFilter.GaussianBlur(26)))/255     # dicht bij de rand van het gat donkerder
    l[...,:3]*=(.42+.5*glad(near,.5,.98))[...,None];l[...,3]=m*255
    sch=np.roll(np.roll(m,10,1),8,0)*b;a=A(c);a[...,:3]*=(1-.6*sch)[...,None];c=I(a);c.alpha_composite(I(l));return c
def recht(g,muur):
    M=MUUR[muur];src=rustig(O('stad/binnen/deur_recht.png')).crop((X0,Y0,X1,Y1));ox,oy=X0,Y0
    a=A(src);yy,xx=np.mgrid[0:H,0:W];gx,gy=xx+ox,yy+oy
    # de dag: van de rand van het leem tot het donker, met een rafelige buitenkant
    rng=np.random.RandomState(7);ruis=np.cumsum(rng.randn(H+40)*1.1);ruis-=np.convolve(ruis,np.ones(41)/41,'same');ruis=ruis[20:20+H][:,None]
    links=glad(gx,120+ruis,126+ruis);rechts=1-glad(gx,642+ruis[::-1],648+ruis[::-1]);dag=links*rechts*(gy>=216)
    leem=A(kleur(src,M['leem'],150));donker=((gx>=156)&(gx<=611)&(gy>=216))
    vlak=np.zeros((H,W,4));vlak[...,:3]=leem[...,:3]*.86;vlak[...,3]=dag*255
    gat=Image.fromarray((donker*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2));gd=A(gat)[...,None]/255
    diep=a[...,:3]*.5+np.array([20,13,9])*.5;vlak[...,:3]=vlak[...,:3]*(1-gd)+diep*gd
    c=Image.new('RGBA',(W,H))
    # het afgebrokkelde leem en de baksteen van de gevel, alleen de donkere stukken: het lichte leem is de muur van de kamer zelf
    gv=O('stad/gevel.png');boven=gv.crop((300,1030,650,1230));onder=gv.crop((300,1349,650,1505));n=int(Y1/S);q=Image.new('RGBA',(350,200+156-22));q.paste(boven,(0,0))
    mk=Image.new('L',onder.size,255);ImageDraw.Draw(mk).rectangle((0,0,350,0),fill=0);ma=A(mk);ma[:22]=np.linspace(0,255,22)[:,None];q.paste(onder,(0,178),I(ma))
    q=q.resize((round(350*S),round(334*S)),Image.LANCZOS);qx,qy=round(122-(348-300)*S)-ox,Y1-oy-q.height;lat_y=222-oy-round(28*S)
    # boven de latei hoort bij de bovenkant van de gevel: apart, op de hoogte van de latei
    top=gv.crop((300,1034,650,1150)).resize((round(350*S),round(116*S)),Image.LANCZOS);V=Image.new('RGBA',(W,H));V.paste(q,(qx,qy));ty=lat_y-round((1058-1034)*S);V.paste(top,(qx,ty))
    v=A(V);l=lum(v);lg=A(I(l).filter(ImageFilter.GaussianBlur(1.5)));k=1-glad(lg,104,142);afst=np.maximum(np.maximum(124-gx,gx-646),0);d2=np.maximum(0,(lat_y+oy-4)-gy);ver=np.hypot(afst,d2*1.6)
    rand=np.cumsum(rng.randn(H)*1.4);rand-=np.convolve(rand,np.ones(61)/61,'same');vlek=A(I(rng.rand(H//14+2,W//14+2)*255).resize((W,H),Image.BICUBIC))/255;k*=1-glad(ver+rand[:,None]*.6+(vlek-.5)*34,40,47)   # een brokkelige buitenrand, geen vage
    bak=A(kleur(I(np.concatenate([v[...,:3]*np.minimum(1,126/np.maximum(l,1))[...,None],v[...,3:]],2)),M['vlek'],118,.45));bak[...,3]=k*235;c.alpha_composite(I(bak))
    sh=Image.new('L',(W,H));q2=ImageDraw.Draw(sh);q2.rectangle((118-ox,216-oy,650-ox,H),fill=120);sh=A(sh.filter(ImageFilter.GaussianBlur(9)))   # zacht donker om de rand: de muur rondt naar binnen
    z=np.zeros((H,W,4));z[...,:3]=(40,26,16);z[...,3]=sh*(1-dag)*.8;c.alpha_composite(I(z));c.alpha_composite(I(vlak))
    c=hang(c,doek(g,478,int(H-(222-oy)-8)),144-ox,226-oy,Image.fromarray(((gx>=151)&(gx<=617)&(gy>=222)).astype('uint8')*255))
    # de latei, in de muur gemetseld, met zijn schaduw eronder
    lt=gv.crop((337,1058,612,1086)).resize((574,round(28*S)+4),Image.LANCZOS);lx=384-287-ox
    z=np.zeros((H,W,4));t=gy-(lat_y+oy+lt.height);z[...,:3]=(18,11,7);z[...,3]=np.where((t>=-3)&(t<46)&(gx>128)&(gx<642),170*(1-np.clip(t,0,46)/46)**1.6,0);c.alpha_composite(I(z))
    c.alpha_composite(kleur(rustig(lt,1),M['hout'],96,.3),(lx,lat_y));return c
def boog(g):             # de ronde deur van de koepel: dezelfde gladde rand als om de houten deur daar, met de dikte van de muur erachter
    M=MUUR['hut'];src=rustig(O('stad/binnen/deur.png')).crop((80,40,692,800));w,h=src.size;s=2;yy,xx=np.mgrid[0:h,0:w]
    def vorm(d):         # een boog, d px binnen de buitenrand
        m=Image.new('L',(w*s,h*s));q=ImageDraw.Draw(m);r=(w/2-d)*s;q.ellipse((d*s,(d+2)*s,w*s-d*s-1,(d+2)*s+2*r),fill=255);q.rectangle((d*s,(d+2)*s+r,w*s-d*s-1,h*s),fill=255);return m.resize((w,h),Image.LANCZOS)
    bu,da,ga=vorm(8),vorm(42),vorm(74);B,D,G=[A(v)[...,None]/255 for v in(bu,da,ga)]
    leem=A(kleur(src,M['leem'],150))[...,:3];tegel=A(kleur(rustig(O('stad/binnen/deur.png').crop((10,20,110,120))),M['leem'],150).resize((200,200)))[...,:3]
    t=np.tile(np.concatenate([np.concatenate([tegel,tegel[:,::-1]],1),np.concatenate([tegel[::-1],tegel[::-1,::-1]],1)],0),(2,2,1))[:h,:w]
    bol=A(bu.filter(ImageFilter.GaussianBlur(10)))-A(Image.fromarray(np.roll(np.asarray(bu),(9,7),(0,1))).filter(ImageFilter.GaussianBlur(10)))
    rim=t*(.97+bol[...,None]/255*.5);zij=(xx/w)[...,None];dag=t*(.44+.3*zij)*(.8+.2*(yy/h)[...,None])
    kant=A(da.filter(ImageFilter.GaussianBlur(5)))[...,None]/255;rim*=1-.35*glad(kant,.1,.9)
    c=rim*(1-D)+dag*D;diep=np.ones((h,w,3))*np.array([24,15,10]);c=c*(1-G)+diep*G
    sh=A(bu.filter(ImageFilter.GaussianBlur(7)))*.45;z=np.zeros((h,w,4));z[...,:3]=(44,26,14);z[...,3]=sh;im=I(z);im.alpha_composite(I(np.concatenate([c,B*255],2)))
    d=doek(g,w-126,h-44);im=hang(im,d,63,36,ga.filter(ImageFilter.MaxFilter(5)));return im
E_={}
for g,n in(('adire','deur_adire'),('olijf','deur_olijf')):
    for m in('','_o'):E_[n+m]=(recht(g,m),1.66)
E_['boog_rood']=(boog('rood_oker'),1.3);E_['boog_olijf']=(boog('olijf'),1.3)
B=2120;x=y=rij=0;uit=Image.new('RGBA',(B,2400));regels=[]
for k,(im,h) in E_.items():
    if x+im.width>B:x=0;y+=rij+4;rij=0
    uit.paste(im,(x,y));regels.append("  { k: '%s', v: 'deuren', h: %s, s: 'wand', b: 0, x: %d, y: %d, w: %d, u: %d },"%(k,h,x,y,im.width,im.height));x+=im.width+4;rij=max(rij,im.height)
uit.crop((0,0,B,y+rij)).save(R+'kamer/deuren.webp',quality=88,method=6);print('\n'.join(regels))
