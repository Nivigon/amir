"""De beelden van de quests (design/quests/, notities/quests.md): Shani's gezicht, de kralenring, haar venster met bruin leer en het boek van het questlog.

    python3 tools/quest_bak.py <ernst.png> <lach.png> <map>

ernst en lach zijn twee beeldjes op magenta uit karakters/shani/bron/praat_*.mp4. Het boek komt uit design/quests/bron/boek_los.webp: dat is het
Grok-boek uit dezelfde map, losgeknipt van zijn achtergrond. De tand (tand.webp) is een hoektand uit de schedel van het Kill Book.
"""
import sys,os,math
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','');rng=np.random.default_rng(3)
if len(sys.argv)<4: sys.exit(__doc__)
ERNST,LACH,UIT=sys.argv[1:4]
def key(f):
    a=cv2.cvtColor(cv2.imread(f),cv2.COLOR_BGR2RGB).astype(float)
    k=np.minimum(a[...,0],a[...,2])-a[...,1]; al=np.clip(1-(k-40)/70,0,1)
    l,n=N.label(al>.5);s=N.sum(al>.5,l,range(1,n+1));al*=N.binary_dilation(l==1+np.argmax(s),iterations=2)
    solid=al>.97; idx=N.distance_transform_edt(~solid,return_distances=False,return_indices=True)
    a=np.where((al<.97)[...,None],a[idx[0],idx[1]],a)
    return np.dstack([a,al*255]).astype(np.uint8)
def shani(f,n):
    a=key(f);ys,xs=np.where(a[...,3]>40);y0=ys.min();im=Image.fromarray(a)
    h=np.where(a[y0:y0+150,:,3].max(0)>40)[0];cx=(h.min()+h.max())//2
    im=im.crop((cx-175,y0-14,cx+175,y0+336));im.save(n);return im
shani(ERNST,UIT+'/shani_ernst.webp');shani(LACH,UIT+'/shani_lach.webp')
# ring van kralen
S=1136;c=Image.new('RGBA',(S,S));d=ImageDraw.Draw(c);n=30;rad=S*.43
d.ellipse([S*.5-rad-14,S*.5-rad-14,S*.5+rad+14,S*.5+rad+14],outline=(42,24,14,255),width=30)
kl=[(158,82,40),(122,58,28),(158,82,40),(205,160,98),(158,82,40),(62,52,54)]
for i in range(n):
    t=i/n*2*math.pi-math.pi/2;x,y=S/2+rad*math.cos(t),S/2+rad*math.sin(t);groot=i%15==0;r=62 if groot else 49+3*math.sin(i*5.3);k=(224,152,38) if groot else kl[i%6]
    b=Image.new('RGBA',(S,S));e=ImageDraw.Draw(b);e.ellipse([x-r,y-r,x+r,y+r],fill=(34,19,12,255));q=r-7
    e.ellipse([x-q,y-q,x+q,y+q],fill=tuple(int(v*.66) for v in k)+(255,));e.ellipse([x-q,y-q-2,x+q*.72,y+q*.62],fill=k+(255,))
    e.ellipse([x-q*.58,y-q*.68,x+q*.02,y-q*.18],fill=tuple(min(255,int(v*1.28+18)) for v in k)+(255,));c.alpha_composite(b)
c.resize((568,568),Image.LANCZOS).save(UIT+'/kralen.webp')
# venster met bruin leer
v=Image.open(R+'design/missie/venster.webp').convert('RGBA');a=np.asarray(v).astype(float)
m=Image.new('L',v.size);e=ImageDraw.Draw(m);e.polygon([(300,192),(1060,192),(1060,332),(300,332)],fill=255);e.polygon([(176,1148),(980,1148),(1072,1486),(76,1486)],fill=255);m=np.asarray(m.filter(ImageFilter.GaussianBlur(2)))/255
rgb=a[...,:3];mx,mn=rgb.max(2),rgb.min(2);sat=(mx-mn)/np.maximum(mx,1);w=m*np.clip((.42-sat)/.15+ (mx<34)*1.,0,1)*np.clip((95-mx)/30,0,1)
L=(rgb@[.3,.59,.11])[...,None];nw=np.array([1.0,.55,.31])*(L*2.05+14);rgb=rgb*(1-w[...,None])+nw*w[...,None]
Image.fromarray(np.dstack([np.clip(rgb,0,255),a[...,3]]).astype(np.uint8)).save(UIT+'/venster_shani.webp',quality=93)
# boek: perkament van het venster, rustiger lint
b=Image.open(R+'design/quests/bron/boek_los.webp').convert('RGBA');a=np.asarray(b).astype(float);rgb=a[...,:3]
rood=np.clip((rgb[...,0]-1.75*rgb[...,1])/22,0,1)*(rgb[...,0]>50);W=b.width;xx=np.arange(W)[None]/W;rood=cv2.GaussianBlur(rood*((xx>.465)&(xx<.535)),(0,0),1)[...,None]
pap=rgb*np.array([.93,.865,.74]);lint=rgb*.72+np.array([6,4,3]);rgb=pap*(1-rood)+lint*rood
Image.fromarray(np.dstack([rgb,a[...,3]]).astype(np.uint8)).save(UIT+'/boek.webp',quality=94)
a=np.asarray(Image.open(UIT+'/boek.webp').convert('RGBA')).astype(float);rgb=a[...,:3];H,W=a.shape[:2];yy,xx=np.mgrid[:H,:W]
L_=rgb@[.3,.59,.11];pap=np.clip((L_-120)/40,0,1)*np.clip(1-((rgb[...,0]-1.75*rgb[...,1])/22),0,1);pap=cv2.GaussianBlur(pap,(0,0),1.2)
def vlek(s,a):
    n=cv2.GaussianBlur(rng.normal(size=(H,W)),(0,0),s);return n/abs(n).max()*a
ed=np.ones((H,W))
for x0,x1 in((.055,.487),(.513,.945)):
    u=np.clip((xx/W-x0)/(x1-x0),0,1);v=np.clip((yy/H-.035)/(.90-.035),0,1);d=np.minimum(np.minimum(u,1-u)*1.45,np.minimum(v,1-v));inn=(xx/W>=x0)&(xx/W<=x1);ed=np.where(inn,1-.26*np.exp(-(d/.085)),ed)
t=(1+vlek(70,.05)+vlek(14,.04)+vlek(2.2,.045)+vlek(.9,.05))
# zelfde papierkleur als het Kill Book, randen warm verdonkerd
doel=rgb*np.array([.915,.895,.895])*t[...,None];e=ed[...,None];doel=doel*np.concatenate([e**.85,e**1.05,e**1.25],2)
rgb=rgb*(1-pap[...,None])+doel*pap[...,None]
Image.fromarray(np.dstack([np.clip(rgb,0,255),a[...,3]]).astype(np.uint8)).save(UIT+'/boek.webp',quality=95)
