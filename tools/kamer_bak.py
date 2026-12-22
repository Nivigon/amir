#!/usr/bin/env python3
"""Bakt de platen van de kamers met diepte (KAMER in amir-king-of-africa.html) uit de Grok-bronnen.

    python3 tools/kamer_bak.py <map met de bronnen>

De bronnen (1792x1008): wand, balk, raam, deur, hang, koepel, rond, snede_koepel, snede_rond, plus muur (het voorste stuk
muur, 720x592) en kleurref (de vorige achterwand, voor de kleur). Welke Grok-ID bij welke bron hoort staat in
notities/kamers.md. Schrijft design/kamer/*.webp en drukt de lijst KAMER_SPUL af (maten in de atlas spul.webp).
Vereist: pillow, numpy, scipy.
"""
import sys,os,json,tempfile
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
B=sys.argv[1].rstrip('/')+'/';TMP=tempfile.mkdtemp()+'/'
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';UIT=R+'design/kamer/';os.makedirs(UIT,exist_ok=True)
BI=R+'design/stad/binnen/';W0=R+'design/shani/werkplek/spel/'
L=lambda n:np.asarray(Image.open(n).convert('RGB')).astype(float)
clip=lambda a:np.clip(a,0,255).astype('uint8')
# 1 lege wand, op de kleur van de vorige plaat
w=L(B+'wand.png');o=L(B+'kleurref.png')
g=np.median(o[330:765].reshape(-1,3),0)/np.median(w[330:765].reshape(-1,3),0)
f=np.median(o[790:870].reshape(-1,3),0)/np.median(w[790:870].reshape(-1,3),0)
t=np.clip((np.arange(1008)-768)/8,0,1)[:,None,None]
w=w*(g*(1-t)+f*t)
# strepen iets rustiger en minder groen
zg=nd.gaussian_filter(w[318:772],(60,60,0));w[318:772]=zg+(w[318:772]-zg)*.8
lum=w[318:772].mean(-1,keepdims=True);w[318:772]=lum+(w[318:772]-lum)*np.array([1,1,1]);
Image.fromarray(clip(w)).save(TMP+'wand5.png')
def key(a,kr=1.2,kb=.92,zone=5,lap=None):
    r,gg,b=a[...,0],a[...,1],a[...,2];m=np.minimum(r,b)-gg           # magenta-gehalte
    al=1-np.clip((m-10)/185,0,1)
    vol=(m<10)&nd.binary_erosion(m<60);idx=nd.distance_transform_edt(~vol,return_distances=False,return_indices=True)
    out=np.where(vol[...,None],a,a[idx[0],idx[1]])
    rand=nd.binary_dilation(m>60,iterations=zone);G=out[...,1]
    KR=np.full(G.shape,kr)
    if lap:KR[:,lap[0]:lap[1]]=3.6
    out[...,0]=np.where(rand,np.minimum(out[...,0],G*KR+8),out[...,0]);out[...,2]=np.where(rand,np.minimum(out[...,2],G*kb+4),out[...,2])
    return np.dstack([out,al*255])
def snij(R,x0,y0,x1,y1,veer=0):
    s=R[y0:y1,x0:x1].copy()
    if veer:
        h,wd=s.shape[:2];y,x=np.mgrid[:h,:wd];d=np.minimum(np.minimum(x,wd-1-x),np.minimum(y,h-1-y));s[...,3]*=np.clip((d+.5)/veer,0,1)
    a=s[...,3]>25;ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0]
    return Image.fromarray(clip(s[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]))
# 2 balk: 142 hoog, warmer en iets donkerder want binnen
b=key(L(B+'balk.png'),1.03,.97,4);b=b[428:578];ys=np.where((b[...,3]>30).any(1))[0];b=b[ys[0]+3:ys[-1]+1];b[...,:3]*=[.80,.735,.665]
ba=np.pad(b[...,3],8,mode='edge');ba=nd.gaussian_filter(ba,3.2)[8:-8,8:-8];b[...,3]=np.clip((ba-150)*5,0,255);b[:70,:,3]=255
b=b[:,10:1712];Image.fromarray(clip(b)).resize((1276,round(b.shape[0]*.75)),Image.LANCZOS).save(TMP+'balk5.png');print('balk',b.shape)
# plafondstrook boven de balk
p=L(B+'wand.png')[14:98]*.92;Image.fromarray(clip(p)).save(TMP+'plaf5.png')
# 3 deur open: terug naar 720x592
d=Image.open(B+'deur.png').crop((320,30,320+1152,30+947)).resize((720,592),Image.LANCZOS)
D=np.asarray(d).astype(float);M=L(B+'muur.png')
M2=Image.open(B+'muur.png').convert('RGB');M2.paste(d.crop((276,262,464,592)),(276,262));M2.save(TMP+'deur5.png')
# 1b ramen en nis los
r=key(L(B+'raam.png'))
def raam(n,x0,y0,x1,y1,v,opening):
    s=snij(r,x0,y0,x1,y1,v);s.save(TMP+'los_%s.png'%n)
    A=np.asarray(s).astype(float).copy()
    if opening:
        ox0,oy0,ox1,oy1=[int(k) for k in(opening[0]-x0,opening[1]-y0,opening[2]-x0,opening[3]-y0)]
        S=A[oy0:oy1,ox0:ox1];lu=S[...,:3].mean(-1);m=np.clip((lu-(196 if n=='boog' else 160 if n=='luiken' else 172))/26,0,1)[...,None]
        if n=='boog':  # alleen binnen de boog
            k0=nd.binary_dilation(nd.binary_opening(nd.grey_erosion(lu,3)>205,iterations=2),iterations=2);m=nd.gaussian_filter(k0.astype(float),.8)[...,None]
        yy=np.linspace(0,1,S.shape[0])[:,None,None];nacht=np.array([38,46,78])*(1-yy)+np.array([58,62,92])*yy
        S[...,:3]=S[...,:3]*(1-m)+nacht*m;Image.fromarray(clip(A)).save(TMP+'los_%s_nacht.png'%n)
    print(n,s.size)
raam('rooster',134,306,394,636,3,(166,340,366,609))
raam('luiken',525,290,935,650,0,(636,322,826,620))
raam('boog',1068,314,1243,642,4,(1090,340,1218,624))
raam('nis',1435,314,1664,646,4,None)
# 6 hangende dingen
h=key(L(B+'hang.png'),1.32,.66,9,(575,1135))
for n,x0,x1 in(('hanglamp',150,450),('lap',580,1130),('touw',1225,1700)):
    s=snij(h,x0,0,x1,1008);s.save(TMP+'los_%s.png'%n);print(n,s.size)
    bl=8;W=Image.new('RGBA',(s.width+4*bl,s.height+2*bl));W.paste(s,(2*bl,0))
    a=np.asarray(W).astype(float);al=a[...,3:]/255;pm=a[...,:3]*al*[.36,.30,.27]+al*[9,6,4]
    sg=2.6;pm=nd.gaussian_filter(np.pad(pm,((20,0),(0,0),(0,0)),mode='edge'),(sg,sg,0))[20:];al=nd.gaussian_filter(np.pad(al,((20,0),(0,0),(0,0)),mode='edge'),(sg,sg,0))[20:]
    Image.fromarray(clip(np.dstack([pm/np.maximum(al,1e-3),al*255]))).save(TMP+'los_%s_v.png'%n)
# lichtvlek per raam: het verschil tussen dag en avond
for n in('rooster','luiken','boog'):
    a=np.asarray(Image.open(TMP+'los_%s.png'%n)).astype(float);b2=np.asarray(Image.open(TMP+'los_%s_nacht.png'%n)).astype(float)
    m=np.clip(np.abs(a[...,:3]-b2[...,:3]).sum(-1)/300,0,1);m=nd.gaussian_filter(np.pad(m,24),5)
    im=np.dstack([np.full(m.shape,255.),np.full(m.shape,224.),np.full(m.shape,168.),m*255]);Image.fromarray(clip(im)).resize((m.shape[1]//2,m.shape[0]//2)).save(TMP+'los_%s_licht.png'%n)
LOS=TMP+'los_'
# key: (bestand, naam, hoogte in Amir, soort)  soort: vloer, klein (kan op een tafel), wand, paal; blad = bovenkant tafelblad (deel van de hoogte)
I=[('tafel',W0+'werktafel_c.png','Werktafel',.60,'vloer',.95),
('toonbank',BI+'toonbank.png','Toonbank',.62,'vloer',.95),
('leembank',BI+'toonbank_leem.png','Lemen bank',.55,'vloer',.95),
('rek',R+'design/stad/wapenrek/wapenrek.png','Wapenrek',1.15,'vloer',0),
('paal',BI+'paal_1.png','Paal',2.35,'paal',0),
('pot',BI+'kruik_groot.png','Grote kruik',.62,'vloer',0),
('manden',BI+'manden.png','Manden',.62,'vloer',0),
('zak',BI+'zak_dicht.png','Zak',.50,'vloer',0),
('graan',BI+'zak_open.png','Zak graan',.48,'vloer',0),
('kookpot',W0+'kookpot_a.png','Kookpot',.42,'vloer',0),
('kist',BI+'spul_kist.png','Kist',.40,'klein',0),
('trommel',BI+'spul_trommel.png','Trommel',.42,'klein',0),
('kist2',R+'design/kist_reinier/kist_reinier.png','Reiniers kist',.50,'vloer',0),
('mand',BI+'spul_mand_deksel.png','Mand',.30,'klein',0),
('wortels',W0+'mand_wortels.png','Wortels',.26,'klein',0),
('kruik',BI+'spul_kruik.png','Kruik',.34,'klein',0),
('kan',BI+'spul_kan.png','Koperen kan',.30,'klein',0),
('schaal',BI+'spul_schaal.png','Schaal',.17,'klein',0),
('dadels',BI+'spul_dadels.png','Dadels',.19,'klein',0),
('stof',BI+'spul_stof.png','Stoffen',.20,'klein',0),
('rollen',BI+'spul_rollen.png','Rollen',.16,'klein',0),
('lamp',BI+'spul_lamp.png','Olielamp',.11,'klein',0),
('vijzel',W0+'vijzel_c.png','Vijzel',.21,'klein',0),
('potje',W0+'potje_kurk.png','Potje',.20,'klein',0),
('fles',W0+'potje_doek.png','Fles',.23,'klein',0),
('plank',BI+'plank.png','Plank',.20,'wand',.93),
('plank2',BI+'plank_touw.png','Plank met touw',.36,'wand',.93),
('mat',BI+'wand_mat.png','Wandmat',.75,'wand',0),
('rooster',LOS+'rooster.png','Raam met rooster',.98,'wand',0),
('luiken',LOS+'luiken.png','Raam met luiken',1.0,'wand',0),
('boog',LOS+'boog.png','Boograam',.98,'wand',0),
('nis',LOS+'nis.png','Nis',1.0,'wand',.07),
('hanglamp',LOS+'hanglamp.png','Hanglamp',.98,'hang',0),
('lamp_v',LOS+'hanglamp_v.png','Lamp vooraan',1.18,'hangv',0),
('lap_v',LOS+'lap_v.png','Lap vooraan',.95,'hangv',0),
('touw_v',LOS+'touw_v.png','Kruiden vooraan',.95,'hangv',0),
('rooster_n',LOS+'rooster_nacht.png','',.98,'x',0),('luiken_n',LOS+'luiken_nacht.png','',1.0,'x',0),('boog_n',LOS+'boog_nacht.png','',.98,'x',0),
('rooster_l',LOS+'rooster_licht.png','',.6,'x',0),('luiken_l',LOS+'luiken_licht.png','',.6,'x',0),('boog_l',LOS+'boog_licht.png','',.6,'x',0),
('kruiden',W0+'kruidenbos_oker.png','Kruiden',.45,'wand',0),
('kruiden2',W0+'kruidenbos_groen.png','Groene kruiden',.45,'wand',0),
('doek',R+'design/stad/gordijn/adire.png','Blauw doek',1.75,'wand',0),
('doek2',R+'design/stad/gordijn/terracotta.png','Rood doek',1.75,'wand',0),
('duka',R+'karakters/duka/idle/idle_00.png','Duka',1.45,'mens',0),
('shani',R+'karakters/shani/idle/idle_00.png','Bibi Shani',1.30,'mens',0)]
MAX=224*1.45  # px per Amir op de voorgrond
rects=[];ims=[]
for k,p,n,h,s,b in I:
    im=Image.open(p).convert('RGBA');im=im if p.startswith(LOS) else im.crop(im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox())
    d=MAX*(1 if p.startswith(LOS) else .55 if s=='wand' else 1)*h
    if k=='paal': d=im.height
    if im.height>d: im=im.resize((max(1,round(im.width*d/im.height)),round(d)),Image.LANCZOS)
    if s!='mens' and not p.startswith(LOS):
        al=im.getchannel('A').filter(ImageFilter.MinFilter(3));im.putalpha(al)
    if k in('toonbank','leembank'):
        T=np.asarray(im).astype(float).copy();g=T[...,:3].mean(-1,keepdims=True);T[...,:3]=np.clip((g+(T[...,:3]-g)*.55)*1.2,0,255);im=Image.fromarray(T.astype('uint8'))
    if k in('zak','graan','manden','pot'):
        A0=np.asarray(im).copy();n=int(A0.shape[0]*.93);d2=A0[n:];d2[...,3][d2[...,:3].min(-1)>105]=0;im=Image.fromarray(A0)
    ims.append(im)
def rij(ims,B=2000):
    o=sorted(range(len(ims)),key=lambda i:-ims[i].height);x=y=rh=0;pos={}
    for i in o:
        w,h=ims[i].size
        if x+w+4>B:x=0;y+=rh+4;rh=0
        pos[i]=(x,y);x+=w+4;rh=max(rh,h)
    A=Image.new('RGBA',(B,y+rh))
    for i,(a,b) in pos.items():A.paste(ims[i],(a,b))
    return A,pos
A,pos=rij(ims)
spul=[dict(k=I[i][0],n=I[i][2],h=I[i][3],s=I[i][4],b=I[i][5],x=pos[i][0],y=pos[i][1],w=ims[i].width,u=ims[i].height) for i in range(len(I))]

A.save(UIT+'spul.webp',quality=88,method=6)
print('const KAMER_SPUL = [');
for s in spul:print('  '+json.dumps(s,separators=(',',':'))+',')
print('];')
def sla(im,n,q=88):im.save(UIT+n+'.webp',quality=q,method=6);print(n,im.size,os.path.getsize(UIT+n+'.webp')//1024,'KB')
sla(Image.open(TMP+'balk5.png'),'balk');sla(Image.open(TMP+'plaf5.png'),'plafond');sla(Image.open(B+'muur.png').convert('RGB'),'muur');sla(Image.open(TMP+'deur5.png'),'muur_open')
# de brede achterwand van een stadskamer: x van -579 tot 579 (eenheden), gespiegeld buiten de plaat, met de waas van Ishmul
P=np.asarray(Image.open(TMP+'wand5.png').convert('RGB')).astype(float)/255
BR,ZW=2440,2.107;x=(np.arange(BR)-BR/2)/ZW;yy=np.arange(1008.)
X=np.abs(x)-487;sp=np.mod(np.abs(944+X*ZW),3582);sp=np.where(sp>1791,3582-sp,sp)
oy=np.clip(np.where(yy<322,644-yy,yy),318,1007)
pak=lambda sx:P[np.round(oy).astype(int)[:,None],np.clip(np.round(sx),0,1791).astype(int)[None]]
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
m=(ss(-190,-130,x)*(1-ss(-55,0,x)))[None,:,None];c=pak(sp)*(1-m)+pak(20+(x+190)*1.9)*m
l=ss(.80,.93,c.mean(-1,keepdims=True));w=(c*(1-.27*(1-l))+np.array([.74,.70,.69])*.27*(1-l))*(.92+.10*l)
c=np.where((yy<772)[:,None,None],w,c*.95);sla(Image.fromarray(clip(c*255)),'stad_wand')
BO=200   # KAMER.boven: zoveel rijen staan er boven y 0, want op de zoom van buiten kijk je hoger dan de Grok-plaat
def boven(a,n):
    """Vult de plaat bovenaan aan: de ringen van de koepel herhalen zich rond het rookgat, de rieten banen en balken naar de punt van het dak."""
    W0=a.shape[1];cx,cy,q,b=(1024,145,.72,14) if n=='koepel' else (1000,-324,1.21,24);top=0
    while top>-BO:                                   # per keer een ring erbij, met een zachte naad
        hoog=max(-BO,int(np.ceil(cy+(top-cy)/q)));y,x=np.mgrid[hoog:top+b,:W0].astype(float);X=np.clip(cx+(x-cx)*q,0,W0-1);Y=cy+(y-cy)*q-top
        t=np.dstack([nd.map_coordinates(a[...,i],[np.clip(Y,0,None),X],order=1) for i in range(3)])
        f=np.linspace(0,1,b)[:,None,None];t[-b:]=t[-b:]*(1-f)+a[:b]*f;a=np.concatenate([t,a[b:]]);top=hoog
    return a
# de savannehutten: iets lichter, een beetje waas, en het oranje randje van de doorgangen rustiger
yy,xx=np.mgrid[:1008,:1792].astype(float)
for n,gain in(('koepel',1.17),('rond',1.12)):
    a=L(B+n+'.png');v=np.zeros((1008,1792))
    for cx in(202,1686):
        r=np.hypot((xx-cx)/98,(np.minimum(yy,608)-608)/98);r2=np.hypot((xx-cx)/78,(np.minimum(yy,608)-608)/78);v=np.maximum(v,((r<1)&(r2>1)&(yy<801)).astype(float))
    v=nd.gaussian_filter(v,1.5)[...,None];a=a*(1-v)+(a*[.74,.76,.80])*v
    mu=(yy<772)[...,None];g=a*gain;a=np.where(mu,g*.91+np.array([176,150,128])*.09,a*1.05);
    fl=777+26*np.clip(np.abs(np.arange(1792)-944)/800,0,1.1)**2.4;bron=fl[None]+(yy-772)*(885-fl[None])/(885-772)   # de vloer begint overal op 772: de strook vloer van het spel schuift per rij
    z=np.dstack([nd.map_coordinates(a[...,i],[np.clip(bron,0,1007),xx],order=1) for i in range(3)]);a=np.where(((yy>=772)&(yy<885))[...,None],z,a)
    a=np.concatenate([a,a[:,:96][:,::-1]],1);z=np.linspace(0,1,14)[None,:,None];a[:,1785:1799]=a[:,1785:1786]*(1-z)+a[:,1799:1800]*z   # rechts aanvullen tot het midden op 944 ligt
    a=np.concatenate([a[:,1:81][:,::-1]*.8,a,a[:,-81:-1][:,::-1]*.8],1)   # en aan beide kanten een stuk wand achter de voorrand
    a=boven(a,n);sla(Image.fromarray(clip(a)),n)
# de doorgesneden voorrand: alles erbuiten donker, erbinnen open
for n,voet,kr in(('koepel',970,1.75),('rond',977,1.75)):
    K=key(L(B+'snede_'+n+'.png'),1.42,.62,10);K=K[:voet];K[...,3]=np.where(K[...,3]>250,255,K[...,3])
    lab,_=nd.label(K[...,3]<250);bu=np.zeros(lab.shape,bool)
    for q in{lab[2,2],lab[2,-3],lab[-2,2],lab[-2,-3]}-{0}:bu|=lab==q
    af=nd.distance_transform_edt(bu);d=np.dstack([np.full(bu.shape,29.),np.full(bu.shape,21.),np.full(bu.shape,16.)])
    al=K[...,3:]/255;rgb=np.where(bu[...,None],K[...,:3]*al+d*(1-al),K[...,:3]);K=np.dstack([rgb,np.where(bu,255,K[...,3])])
    K[...,:3]*=np.where(bu,1,.80)[...,None]   # vlak voor de camera: iets donkerder
    sla(Image.fromarray(clip(K)),n+'_snede')

# de hoge koepelhut: beneden (hoog_onder) en boven (hoog_boven), elk een eigen plaat. Rijen op de maten van het spel gelegd (vloer vanaf 772,
# voorrand op 885), en de vloerrijen vast teruggerekend op hun diepte, zodat de ladder en het luik in het spel recht blijven
def hoog(n,dst,src,gain):
    a=L(B+n+'.png')
    if n=='hoog_onder':                              # de top van de ladder verdwijnt in het donker van het luik
        f=np.clip((yy-300)/66,0,1);m=((xx>500)&(xx<640)&(yy>250)&(yy<366)&(a.mean(-1)>28))*1.;m=nd.binary_dilation(m>0,iterations=2)*(1-f)*np.where(yy<322,1,(xx>524+(yy-283)*.24)&(xx<622+(yy-283)*.24));a=a*(1-m[...,None])+np.array([14,9,7])*m[...,None]
    else:                                            # Grok liet de ladder weg: de top van de ladder uit het spel, zijn voet in het donkere luik
        l=Image.open(BI+'ladder_1.png').convert('RGBA');l=l.resize((round(l.width*.60),round(l.height*.60)),Image.LANCZOS);D=np.asarray(l).astype(float);h=228;D=D[:h]
        x0,y0=470,808-h;al=D[...,3:]/255*np.clip((h-np.arange(h))/46+.12,0,1)[:,None,None]**.8;K=D[...,:3]*np.array([.92,.84,.76]);z=a[y0:y0+h,x0:x0+D.shape[1]]
        sch=nd.gaussian_filter(np.pad(D[...,3]/255,20),7)[20:-20,20:-20][...,None]*.30;z*=1-sch*(np.arange(h)<150)[:,None,None];z[:]=z*(1-al)+K*al
    yb=np.interp(np.arange(1008.),dst,src);sc=np.where(np.arange(1008)<772,1,np.where(np.arange(1008)>=885,3.03,(np.arange(1008)//3*3+.5-515)/122)/2.107)
    X=(np.arange(2048)-1024)[None]*sc[:,None]+944;X=np.where(X<0,-X,X);X=np.where(X>1791,3582-X,X);Y=np.broadcast_to(yb[:,None],X.shape)
    o=np.dstack([nd.map_coordinates(a[...,i],[Y,np.clip(X,0,1791)],order=1) for i in range(3)])*gain
    mu=(np.arange(1008)<772)[:,None,None];o=np.where(mu,o*.94+np.array([176,150,128])*.05,o)
    if n=='hoog_boven':o=boven(o,'koepel')
    else:o=np.concatenate([np.repeat(o[:1],BO,0),o])
    sla(Image.fromarray(clip(o)),n)
hoog('hoog_onder',[0,330,772,885,985,1007],[0,340,802,917,1007,990],1.12)
hoog('hoog_boven',[0,772,786,822,885,1007],[0,729,752,822,869,1000],1.10)
K=key(L(B+'snede_hoog_onder.png'),1.75,.62,10);K[...,3]=np.where(K[...,3]>250,255,K[...,3]);K=K[205:936]     # de muren iets korter, zodat de vloer erboven op de balkhoogte van een stadskamer ligt
m=np.asarray(Image.fromarray(clip(K[160:])).resize((1792,round((936-365)*.87)),Image.LANCZOS)).astype(float);K=np.concatenate([K[:160],m])
lab,_=nd.label(K[...,3]<250);bu=np.zeros(lab.shape,bool)
for q in{lab[1,2],lab[1,-3],lab[-2,2],lab[-2,-3]}-{0}:bu|=lab==q
al=K[...,3:]/255;rgb=np.where(bu[...,None],K[...,:3]*al+np.array([29,21,16])*(1-al),K[...,:3]*.86);sla(Image.fromarray(clip(np.dstack([rgb,np.where(bu,255,K[...,3])]))),'hoog_onder_snede')

# het doorgesneden dak van een stadskamer: de kruin van de koepelrand recht uitgerold, in de grijze leem van Ishmul
K=key(L(B+'snede_koepel.png'),1.42,.62,10);A=K[...,3]>200;DB,DH=560,150;uit=np.zeros((DH,DB,3))
hk=np.radians(np.linspace(-27,29,DB));o=(899,640);r=np.arange(150,760.)
lijn=[]
for t in hk:
    v=nd.map_coordinates(A.astype(float),[o[1]-r*np.cos(t),o[0]+r*np.sin(t)],order=0)>.5;w=np.where(v)[0];lijn.append((r[w[0]]+3,r[w[-1]]-4))
lijn=nd.gaussian_filter1d(np.array(lijn),14,axis=0)
for i,t in enumerate(hk):
    rr=np.linspace(lijn[i,1],lijn[i,0],DH)
    for c in range(3):uit[:,i,c]=nd.map_coordinates(K[...,c],[o[1]-rr*np.cos(t),o[0]+rr*np.sin(t)],order=1)
# op de maat van de bakstenen in de muren (Tom 22-12-2026: ze waren langer dan Amir): twee dunne lagen, verspringend, en rustig van kleur
k=np.asarray(Image.fromarray(clip(uit)).resize((224,60),Image.LANCZOS)).astype(float);k=np.concatenate([k,k[:,::-1]],1);k=np.concatenate([k]*3,1)
laag=lambda y0,y1,dx:np.roll(k,dx,1)[y0:y1];d=[laag(0,52,0),laag(20,52,131),laag(20,60,-83)]
uit=d[0]
for q in d[1:]:
    n=6;f=np.linspace(0,1,n)[:,None,None];uit=np.concatenate([uit[:-n],uit[-n:]*(1-f)+q[:n]*f,q[n:]])
g=uit.mean(-1,keepdims=True);uit=(g+(uit-g)*.42);lo=nd.gaussian_filter(uit,(12,12,0));uit=(lo+(uit-lo)*.7)*np.array([.93,.92,.95])*.74
sla(Image.fromarray(clip(uit)),'dak_snede')
