#!/usr/bin/env python3
"""Het icoon van Joyembe's Head (INV_DING.hoofd): zijn hoofd van opzij, met een afgesneden rand.

    python3 tools/joyembe_hoofd.py [A|B|C]      A rechte snede, B gescheurd met ruggengraat, C dichtgebonden met touw

Zonder Grok: uit zijn sterfplaatje (enemies/bandiet_joyembe/dood/dood_06.png) recht gezet, de mantel eraf, het oog en de
rand opnieuw getekend. Hij staat op 34 px in een tasvak, daarom een dikke omtrek, meer licht en een vergrote snede.
Vereist numpy, scipy en Pillow.
"""
import numpy as np, random, math, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
N=8
im=Image.open('enemies/bandiet_joyembe/dood/dood_06.png').convert('RGBA').crop((141,22,271,162))
c=np.array(im).astype(np.float32);r,g,b,a=[c[...,i] for i in range(4)]
h,w=a.shape;Y,X=np.mgrid[:h,:w]
blauw=(b>r+4)&(a>60)
snij=96-(X-52)*(24/50)                      # de snijlijn door de nek
m=(a>90)&(Y<snij+6)&(X<122)&~((X>103)&(Y>58))
# losse blauwe plekjes: doek van ernaast
goed=ndimage.binary_erosion((a>200)&~ndimage.binary_dilation(blauw))
ix=ndimage.distance_transform_edt(~goed,return_distances=False,return_indices=True)
rgb=np.where((blauw|(a<200))[...,None],c[...,:3][ix[0],ix[1]],c[...,:3])
lab,n=ndimage.label(m);m=lab==1+int(np.argmax(ndimage.sum(m,lab,range(1,n+1))));m=ndimage.binary_fill_holes(m)
big=lambda p,f:Image.fromarray(p.astype(np.uint8)).resize((w*N,h*N),f)
R=np.array(big(rgb,Image.LANCZOS)); R=np.dstack([ndimage.median_filter(R[...,i],7) for i in range(3)])
M=ndimage.gaussian_filter(np.array(big(m*255,Image.BICUBIC)).astype(np.float32),N*.9)
M=np.clip((M-127)*.12*8+127,0,255)
hd=Image.fromarray(np.dstack([R,M]).astype(np.uint8),'RGBA')
P=Image.new('RGBA',(1200,1300));P.paste(hd,(40,40))
hoek=-25.6; cen=(40+77*N,40+84*N)
P=P.rotate(hoek,Image.BICUBIC,center=cen)
# ---- opnieuw tekenen ----
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
W,H=1200,1300
src=np.array(P).astype(np.float32)
INK=np.array([30,22,16],np.float32)
def gl(m,s): return ndimage.gaussian_filter(m.astype(np.float32),s)
# --- hoofd: gladde omtrek, vlekkerige rand eruit, een egale inktlijn terug
m=src[...,3]>128
m=ndimage.binary_closing(m,iterations=26)|m
m=gl(gl(m,16)>.5,10)>.5
d=ndimage.distance_transform_edt(m)
ok=(src[...,3]>240)&(d>24)
# oogrand links mag blijven: daar is de huid
ix=ndimage.distance_transform_edt(~ok,return_distances=False,return_indices=True)
rgb=src[...,:3][ix[0],ix[1]]
vz=np.dstack([gl(rgb[...,i],5) for i in range(3)])
t=np.clip((d-24)/14,0,1)[...,None]; rgb=rgb*t+vz*(1-t)
us=np.dstack([gl(rgb[...,i],7) for i in range(3)]); rgb=np.clip(rgb+(rgb-us)*.35,0,255)
# de knoop: rommelige spatjes glad, twee plooien terug
zw=np.clip(1.25-np.hypot((xx-925)/62.,(yy-525)/66.),0,1)[...,None] if 0 else None
# zelfde licht als in het spel: licht van linksboven, donker onder en achter
yy,xx=np.mgrid[:H,:W]
HOOFD=None
def inkt(rgb,m,w=12):
    d=ndimage.distance_transform_edt(m); k=np.clip((w-d)/4+.5,0,1)[...,None]
    return rgb*(1-k)+INK*k
def pts(p,n=18,dicht=True):
    p=np.array(p,float);N=len(p);o=[]
    for i in range(N if dicht else N-1):
        g=lambda j:p[j%N] if dicht else p[min(max(j,0),N-1)]
        a,b,c,e=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False):
            o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3)))
    if not dicht:o.append(tuple(p[-1]))
    return o
def vorm(p,glad=True):
    i=Image.new('L',(W*2,H*2));q=pts(p) if glad else p
    ImageDraw.Draw(i).polygon([(x*2,y*2) for x,y in q],fill=255)
    return np.array(i.resize((W,H),Image.LANCZOS))>127
def streek(lijnen,br,zacht=1.5):
    i=Image.new('L',(W,H));dr=ImageDraw.Draw(i)
    for l in lijnen:
        q=pts(l,24,False);n=len(q)
        for k,(x,y) in enumerate(q):
            r=br*(np.sin(np.pi*(k+.6)/(n+.2))**.7)/2+.6;dr.ellipse([x-r,y-r,x+r,y+r],fill=255)
    return gl(np.array(i)/255.,zacht)
rng=np.random.default_rng(4)
kor=sum(ndimage.zoom(rng.standard_normal((H//s+2,W//s+2)),s,order=1)[:H,:W]*g for s,g in((60,5),(18,2.5)))
def gezicht(rgb):
    b=np.clip((rgb[...,2]-rgb[...,1]+3)/8,0,1)[...,None];rgb=rgb*(1-b)+np.minimum(rgb,INK)*b
    k=np.clip((1.15-np.hypot((xx-930)/60.,(yy-530)/72.))*4,0,1)[...,None]
    br=np.dstack([gl(rgb[...,i],30) for i in range(3)]);rgb=rgb*(1-k)+br*k
    for l,b,kl in(([(928,470),(962,540),(1030,610)],12,(44,37,24)),([(916,480),(918,560),(906,640)],14,(40,33,22)),([(960,480),(1000,540),(1046,600)],9,(128,119,82))):
        q=(streek([l],b,2)*.8)[...,None];rgb=rgb*(1-q)+np.array(kl)*q
    # oogspleet opnieuw: huid in schaduw, gesloten lid, wenkbrauw
    sp=vorm([(380,402),(440,392),(520,376),(600,386),(680,418),(752,444),(680,470),(600,488),(510,496),(430,492),(380,490)])
    huid=vlak((140,86,58),(66,36,26),np.clip((430-yy)/50,0,1)*.9+np.clip((xx-590)/130,0,1)*.8+np.clip((yy-474)/25,0,1)*.5)
    a=gl(sp,1.5)[...,None];rgb=rgb*(1-a)+huid*a
    def s(l,b,kl,o=1.):
        nonlocal rgb;q=(streek([l],b,1.3)*o*sp)[...,None];rgb=rgb*(1-q)+np.array(kl)*q
    s([(420,408),(470,416),(540,410),(618,422)],22,(34,22,16))
    s([(470,436),(520,428),(570,434)],13,(166,108,74),.7)
    s([(456,452),(500,463),(556,461),(614,442)],13,(28,16,12))
    s([(486,478),(540,482),(596,466)],9,(78,42,30),.8)
    q=(np.clip(1-np.abs(gl(sp,4)-.5)*3.2,0,1))[...,None]*.95*(xx>405)[...,None];rgb=rgb*(1-q)+INK*q
    return rgb
class Doek:
    def __init__(s): s.c=np.zeros((H,W,3),np.float32);s.a=np.zeros((H,W),np.float32)
    def leg(s,rgb,m,ink=12):
        rgb=inkt(rgb,m,ink) if ink else rgb
        a=gl(m,1.1)[...,None]; A=s.a[...,None]
        uit=a+A*(1-a); s.c=np.where(uit>0,(rgb*a+s.c*A*(1-a))/np.maximum(uit,1e-4),0); s.a=uit[...,0]
    def verf(s,kl,k): k=(k*(s.a>.02))[...,None]; s.c=s.c*(1-k)+np.array(kl,np.float32)*k
    def uit(s): return Image.fromarray(np.dstack([np.clip(s.c,0,255),s.a*255]).astype(np.uint8),'RGBA')
def vlak(licht,donker,f): f=np.clip(f,0,1)[...,None];return np.array(licht,np.float32)*(1-f)+np.array(donker,np.float32)*f+kor[...,None]
HOOFD=(gezicht(rgb),m)
OL,OD=(128,118,80),(62,54,36)
BL,BD,BH=(112,20,16),(58,8,8),(176,44,32)
def druppel(x,y,l,r): return [(x-r*.45,y),(x-r*.35,y+l*.5),(x-r,y+l*.82),(x,y+l),(x+r,y+l*.82),(x+r*.35,y+l*.5),(x+r*.45,y)]
def ell(cx,cy,rx,ry,wob=0,n=26):
    return [(cx+np.cos(a)*rx*(1+wob*rng.uniform(-1,1)),cy+np.sin(a)*ry*(1+wob*rng.uniform(-1,1))) for a in np.linspace(0,2*np.pi,n,endpoint=False)]

def A():
    d=Doek(); rgb,m=HOOFD
    # hals steekt onder de doek uit, schuin doorgesneden: je kijkt op het snijvlak
    hals=vorm([(500,690),(512,790),(505,880),(560,945),(690,965),(815,930),(860,860),(850,780),(862,690)])
    f=(xx-500)/380*.75+np.clip((800-yy)/90,0,1)*.8
    d.leg(vlak((134,84,56),(66,36,26),f),hals)
    d.verf((84,46,32),streek([[(590,780),(600,830),(594,880)],[(770,770),(776,820),(768,860)]],14,3)*.7)
    cx,cy,rx,ry=683,880,168,66
    hoekE=lambda a,b,w=0:vorm([(x,y-(x-cx)*.10) for x,y in ell(cx,cy,a,b,w)])
    d.leg(vlak((150,96,66),(120,70,48),(xx-540)/300),hoekE(rx+6,ry+6),9)
    d.leg(vlak((196,140,92),(160,104,66),(xx-540)/300),hoekE(rx-10,ry-8,.015),0)
    d.leg(vlak((158,36,28),(92,14,14),(xx-540)/320+ (yy-880)/200),hoekE(rx-24,ry-17,.03),5)
    d.verf((206,74,54),streek([[(560,880),(590,860),(640,848)],[(735,905),(780,890),(806,868)],[(600,912),(640,922),(690,922)]],12,2)*.8)
    d.verf((60,8,10),streek([[(575,895),(610,900),(635,890)],[(740,848),(780,846),(800,852)]],12,2)*.8)
    lucht=vorm(ell(610,884,24,15)); d.leg(vlak((52,10,12),(30,5,8),0*xx),lucht,5)
    bot=vorm(ell(694,874,44,27,.05)); d.leg(vlak((236,218,176),(176,146,102),(xx-650)/100),bot,7)
    d.verf((150,104,70),streek([[(680,868),(690,864)],[(700,880),(712,877)],[(686,886),(694,884)]],6,1)*.8)
    d.leg(vlak((226,204,160),(160,128,88),(xx-745)/60),vorm([(744,850),(766,842),(792,848),(778,862),(790,876),(764,880),(750,868)]),6)
    for x,y,l,r in((610,930,86,13),(700,945,130,17),(786,920,60,11)):
        k=vorm(druppel(x,y,l,r)); d.leg(vlak(BL,BD,(xx-x+r)/(2*r)),k,6); d.verf(BH,streek([[(x-r*.3,y+l*.7),(x-r*.4,y+l*.86)]],6,1)*.9)
    d.leg(rgb,m)
    # bloedrand in de zoom van de doek
    z=np.clip((yy-(716+10*np.sin(xx/23.)+8*np.sin(xx/9.)))/16,0,1)*m
    d.verf((84,18,14),z*.78*(ndimage.distance_transform_edt(m)>9))
    return d.uit()

def B():
    d=Doek(); rgb,m=HOOFD
    # donkere binnenkant met vlees en wervel
    bi=vorm([(440,720),(470,830),(560,880),(700,890),(820,850),(870,730)])
    d.leg(vlak((100,18,16),(44,6,8),(yy-740)/150),bi)
    d.leg(vlak(BL,BD,(yy-820)/160),vorm([(662,800),(660,900),(666,1000),(694,1000),(704,900),(706,800)]),7)
    for cx,cy,b,h,sch in((674,1006,44,25,7),(686,950,52,28,-6),(678,890,56,29,4),(684,832,58,30,-3)):
        g=lambda x,y:(cx+x*b/42.,cy+y*h/25.+x*sch/42.)
        d.leg(vlak((228,208,166),(128,92,62),(xx-cx+b)/(2.6*b)),vorm([g(-30,-24),g(-34,-14),g(-56,-14),g(-62,2),g(-54,15),g(-34,12),g(-30,24),g(0,20),g(30,24),g(34,12),g(54,13),g(61,0),g(54,-15),g(34,-14),g(30,-24),g(0,-19)]),7)
        d.verf(BL,streek([[g(-24,17),g(0,13),g(24,17)]],9,2)*.8)
    # gescheurde doek: lange ongelijke slierten
    rand=[(440,690),(406,765),(416,850),(440,905),(462,850),(486,812),(512,870),(534,960),(560,1010),(572,940),(580,850),(612,812),(640,835),(662,800),(700,812),(736,842),(752,900),(770,956),(796,890),(812,838),(836,880),(862,1000),(892,1082),(906,1000),(900,880),(912,780),(900,690),(880,640),(430,640)]
    k=vorm(rand)&(yy>725); m2=m|k; m2=np.where(yy<800,gl(m2,9)>.5,m2)
    f=(xx-430)/480*.45+np.clip((yy-760)/260,0,1)*.45
    stof=vlak(OL,OD,f)
    t=np.clip((yy-700)/50,0,1)[...,None]; mix=rgb*(1-t)+stof*t
    mix=np.where((m&(yy<750))[...,None],mix,stof)
    d.leg(mix,m2)
    d.verf((44,36,24),streek([[(440,770),(446,820),(440,870)],[(530,760),(540,850),(552,940)],[(610,750),(606,790),(590,830)],[(745,760),(760,830),(770,900)],[(850,750),(862,860),(884,980)],[(690,745),(692,775),(700,800)]],11,1.5)*.85)
    d.verf((156,146,104),streek([[(505,770),(520,850),(540,920)],[(828,770),(846,850),(864,930)]],9,2)*.6)
    dd=ndimage.distance_transform_edt(m2)
    b=np.clip((yy-(800+26*np.sin(xx/31.)+12*np.sin(xx/11.)))/30,0,1)*m2*(dd>8)
    d.verf((96,16,14),b*.86); d.verf((52,8,8),np.clip((yy-900)/120,0,1)*b*.6)
    d.verf(BH,streek([[(548,900),(556,950),(560,980)],[(868,930),(880,990),(888,1030)]],8,1.5)*.7)
    for x,y,r in((560,1060,13),(674,1078,14),(893,1130,12)):
        q=vorm([(x,y-r*2.1),(x-r*.8,y-r*.2),(x-r*.7,y+r*.8),(x,y+r*1.1),(x+r*.7,y+r*.8),(x+r*.8,y-r*.2)]);d.leg(vlak(BL,BD,(xx-x+r)/(2*r)),q,5)
    return d.uit()

def C():
    d=Doek(); rgb,m=HOOFD
    # de doek is onder de kin dichtgesnoerd; onder het touw waaiert hij uit, doorweekt
    waaier=vorm([(600,880),(560,950),(486,1020),(452,1092),(520,1082),(560,1122),(612,1086),(668,1150),(712,1092),(772,1126),(800,1078),(872,1084),(842,1010),(782,950),(752,880)])
    d.leg(vlak((112,24,18),(50,8,8),(yy-900)/260+(xx-500)/900),waaier)
    d.verf((34,5,6),streek([[(640,905),(600,990),(552,1080)],[(668,905),(660,1000),(664,1110)],[(700,905),(722,1000),(740,1090)],[(722,905),(776,980),(822,1050)],[(620,905),(560,980),(500,1060)]],15,1.5)*.9)
    d.verf(BH,streek([[(610,950),(570,1020),(545,1060)],[(690,950),(696,1020),(700,1070)],[(742,950),(782,1010),(806,1040)]],10,2)*.7)
    k=vorm([(452,670),(428,760),(458,826),(530,862),(596,900),(756,900),(812,850),(872,790),(902,680),(860,640),(440,640)])
    k&=yy>725; m2=m|k; m2=np.where(yy<800,gl(m2,9)>.5,m2)
    stof=vlak(OL,OD,(xx-430)/480*.5+np.clip((yy-740)/170,0,1)*.45)
    t=np.clip((yy-690)/50,0,1)[...,None]; mix=np.where((m&(yy<745))[...,None],rgb*(1-t)+stof*t,stof)
    d.leg(mix,m2)
    d.verf((42,34,22),streek([[(450,770),(540,830),(630,885)],[(540,745),(610,820),(650,885)],[(640,740),(668,810),(672,885)],[(750,740),(722,810),(700,885)],[(850,735),(780,820),(724,885)]],13,1.5)*.85)
    d.verf((158,148,106),streek([[(500,765),(570,825),(620,862)],[(590,750),(638,815),(655,860)],[(800,750),(752,815),(722,860)]],9,2)*.6)
    dd=ndimage.distance_transform_edt(m2)
    d.verf((92,18,14),np.clip((yy-(830+20*np.sin(xx/27.)))/34,0,1)*m2*(dd>8)*.85)
    # touw, drie slagen en een los eind
    eind=vorm([(764,886),(812,900),(840,950),(834,1020),(852,1070),(828,1078),(806,1024),(812,960),(790,924),(758,914)])
    d.leg(vlak((186,148,92),(112,78,44),(xx-760)/110),eind,8)
    for y in(866,896,926):
        s=vorm([(584,y-4),(600,y-20),(680,y-12),(758,y-22),(776,y-4),(758,y+14),(680,y+22),(600,y+14)])
        d.leg(vlak((200,162,102),(118,82,46),(xx-590)/190*.7+(yy-y)/50),s,8)
        d.verf((84,56,30),streek([[(x,y-10),(x+9,y+2),(x+14,y+14)] for x in range(612,760,26)],6,1)*.8*s)
    kn=vorm(ell(764,898,30,34));d.leg(vlak((204,166,106),(120,84,48),(xx-740)/60),kn,8)
    d.verf((84,56,30),streek([[(746,884),(764,898),(776,918)],[(764,874),(780,890),(786,908)]],6,1)*.8)
    for x,y,l,r in((560,1108,70,12),(668,1136,96,15)):
        q=vorm(druppel(x,y,l,r)); d.leg(vlak(BL,BD,(xx-x+r)/(2*r)),q,6)
    return d.uit()

import sys
def snij(i):
    a=np.array(i)[...,3]>20; y,x=np.where(a); return i.crop((x.min(),y.min(),x.max()+1,y.max()+1))
# --- icoon: 34 px in een vak van 52. Dus dikke omtrek, meer licht, een grotere snede en geen losse druppels
def icoon(i,rek,onder,hoek):
    a=np.array(i); lab,n=ndimage.label(a[...,3]>40); g=ndimage.sum(a[...,3]>40,lab,range(1,n+1)); a[lab!=1+int(np.argmax(g))]=0
    i=Image.fromarray(a); kop=i.crop((0,0,W,756)); nek=i.crop((0,756,W,onder))
    nek=nek.resize((W,int((onder-756)*rek)),Image.LANCZOS)
    b=Image.new('RGBA',(W,1400)); b.paste(kop,(0,0)); b.paste(nek,(0,756)); b=b.rotate(hoek,Image.BICUBIC,center=(680,560))
    b=np.array(b).astype(np.float32); c=b[...,:3]; A=b[...,3]/255
    l=c.mean(2,keepdims=True); c=l+(c-l)*1.25; c=np.clip((c-60)*1.3+92,0,255)
    c=np.where((b[...,:3].max(2)<52)[...,None],b[...,:3],c)
    uit=np.clip(18-ndimage.distance_transform_edt(A<.5),0,1)
    m=A>.5; buiten=np.clip((20-ndimage.distance_transform_edt(~m))/2,0,1); A2=np.maximum(A,buiten)
    c=c*A[...,None]+INK*(1-A[...,None])
    return snij(Image.fromarray(np.dstack([c,A2*255]).astype(np.uint8),'RGBA'))
KEUS=sys.argv[1] if len(sys.argv)>1 else 'A'
f,rek,onder={'A':(A,1.5,962),'B':(B,1.0,1150),'C':(C,.95,1160)}[KEUS]
i=icoon(f(),rek,onder,0); i.thumbnail((256,256),Image.LANCZOS); i.save('items/missie/hoofd_joyembe.webp',quality=92,method=6); print(KEUS,i.size)
