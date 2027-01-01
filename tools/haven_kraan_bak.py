# knipt de kraan van Stad 36: eerst de hele kraan van Grok met een langere balk, daaruit kraan2_balk en kraan2_mast, en loopkat en hijsblok
from PIL import Image, ImageFilter
import numpy as np, glob, math
from scipy import ndimage as nd
B='design/stad/haven/bron/'; UIT='design/stad/haven/'
def key(im, klein=200):
    a=np.asarray(im.convert('RGB')).astype(float); d=255-a.min(2)
    leeg=d<26; l,c=nd.label(leeg); s=nd.sum(leeg,l,range(1,c+1)); weg=np.isin(l,[i+1 for i,v in enumerate(s) if v>klein])
    vol=~weg; al=np.clip((d-14)/46,0,1); rand=nd.binary_dilation(weg,iterations=3)&vol
    A=np.where(nd.binary_dilation(weg),0,np.where(rand,al,1)); dicht=nd.binary_erosion(vol,iterations=4)
    ix=nd.distance_transform_edt(~dicht,return_distances=False,return_indices=True); rgb=a.copy()
    m=(rand|weg); rgb[m]=a[ix[0][m],ix[1][m]]
    return Image.fromarray(np.dstack([rgb,A*255]).round().astype('uint8'),'RGBA')
k=key(Image.open(glob.glob(B+'kraan2_grok*')[0])); W,H=k.size
P=64.7; N=6; L=round(P*N)                                   # zes zigzags langer
uit=Image.new('RGBA',(W+L,H)); a=np.asarray(k).copy()
touw=k.copy(); # het schuine touw links eruit
mas=Image.new('L',k.size,0); from PIL import ImageDraw
d=ImageDraw.Draw(mas); d.polygon([(246,262),(246,312),(868,166),(868,108)],fill=255)
M=np.asarray(mas)>0; b=a.copy(); b[M]=0
# de baan van het touw los, per kolom recht getrokken
p0,p1=np.array([250.,290.]),np.array([866.,138.]); hoek=math.degrees(math.atan2(p1[1]-p0[1],p1[0]-p0[0])); lang=np.hypot(*(p1-p0))
t=Image.fromarray(np.where(M[...,None],a,0).astype('uint8'),'RGBA').rotate(hoek,center=tuple(p0),resample=Image.BICUBIC).crop((int(p0[0]),int(p0[1]-16),int(p0[0]+lang),int(p0[1]+16)))
ta=np.asarray(t).copy(); tt=np.zeros_like(ta)
for i in range(ta.shape[1]):
    r=np.where(ta[:,i,3]>128)[0]
    if len(r): tt[:,i]=np.roll(ta[:,i],16-int(round(r.mean())),axis=0)
t=Image.fromarray(tt,'RGBA')
b=Image.fromarray(b,'RGBA'); S=90+232                       # snede net rechts van de band bij de zigzag
links=b.crop((0,0,S,H)); rechts=b.crop((S,0,W,H)); baan=b.crop((S,320,S+round(P*6),H)); baan=baan.crop((0,0,L,560-320))
uit.paste(links,(0,0)); uit.paste(rechts,(S+L,0)); uit.paste(baan,(S,320))
# het nieuwe touw: dezelfde baan, langer en minder steil
p0=p0-np.array([14,-3]); q0,q1=p0,p1+np.array([L+16,-3]); h2=math.degrees(math.atan2(q1[1]-q0[1],q1[0]-q0[0])); l2=np.hypot(*(q1-q0))
st=Image.new('RGBA',uit.size); x=0; tw=t.crop((40,0,int(40+ (lang-80)),32)); 
while x<l2: 
    st.alpha_composite(tw.crop((0,0,int(min(tw.width,l2-x)),32)),(int(p0[0]+x),int(p0[1]-16))); x+=tw.width-1
st=st.rotate(-h2,center=tuple(p0),resample=Image.BICUBIC); n=Image.new('RGBA',uit.size); n.alpha_composite(st); 
# achter het stijltje en de touwwikkeling langs
n.alpha_composite(uit); uit=n
# de voet smaller
cx=933+L; y0=1066; v=uit.crop((cx-180,y0,cx+180,H)); nv=v.resize((int(360*.68),H-y0),Image.LANCZOS); g=Image.new('RGBA',(360,H-y0)); g.paste(nv,((360-nv.width)//2,0))
paal=uit.crop((cx-62,y0,cx+62,1086)); uit.paste(Image.new('RGBA',(360,H-y0)),(cx-180,y0)); uit.alpha_composite(g,(cx-180,y0)); uit.alpha_composite(paal,(cx-62,y0))
# de voet lager: het steen op 0.72 van zijn hoogte, de paal even veel langer
vt=uit.crop((cx-180,1070,cx+180,1322)); lh=int(252*.72); stuk=uit.crop((cx-70,960,cx+70,1070)); uit.paste(Image.new('RGBA',(360,H-1070)),(cx-180,1070))
uit.alpha_composite(stuk,(cx-70,1068)); uit.alpha_composite(vt.resize((360,lh),Image.LANCZOS),(cx-180,1322-lh)); bb=uit.getbbox(); uit=uit.crop((0,60,W+L-90,1330)); k2=uit
dl=key(Image.open(glob.glob(B+'kraan2_delen*')[0]))
for naam,(x,y,w,h) in {'loopkat':(1010,25,484,499),'hijsblok':(1130,580,239,383)}.items():
    i=dl.crop((x,y,x+w,y+h)); i.save(UIT+naam+'.webp',quality=90); print(naam,i.size)
# ---- de balk en de top van de mast, slank en zonder verf, met bouten over de naden ----
k=k2; S=347; L=round(6.1*S); Y0,Y1=190,450
uit=Image.new('RGBA',(L,Y1-Y0)); x=0
def leg(a,b,spiegel=False,y0=Y0,y1=Y1):
    global x
    s=k.crop((a,y0,b,y1)); s=s.transpose(Image.FLIP_LEFT_RIGHT) if spiegel else s
    uit.paste(s,(x,y0-Y0)); x+=b-a
band=lambda: leg(1204,1237,y0=296,y1=432)
leg(118,312); leg(312,312+round(64.7*4)); band()
i=0
while x<L:
    leg(1446,1612,i%2==1,308,424); leg(1446,1612,i%2==0,308,424); band(); i+=1
a=np.asarray(uit).astype(float)
# het touw van de tip weg (tekent het spel), en donkerder waar hij achter de toren verdwijnt
t=a[:296-Y0]; t[:, 246-118:]=0
r=np.clip((np.arange(L)/S-(5.65-.55))/.5,0,1); a[...,:3]*=(1-.5*r**1.6)[None,:,None]
uit=Image.fromarray(a.round().astype('uint8'),'RGBA').resize((round(L*.8),round((Y1-Y0)*.8)),Image.LANCZOS); uit.save(UIT+'kraan2_balk.webp',quality=90)
# de hele mast: dezelfde wikkelingen en voet, het hout ertussen gespiegeld herhaald zodat er geen naad te zien is
X0,X1=1205,1440; W=X1-X0
def st(a,b,f=False):
    s=k.crop((X0,a,X1,b)); q=np.asarray(s).copy()
    if b<=1080: q[:,:1252-X0]=0; q[:,1392-X0:]=0
    if 490<=a<=600 or a>=500 and b<=780: q[:,1384-X0:]=0
    s=Image.fromarray(q); return s.transpose(Image.FLIP_TOP_BOTTOM) if f else s
plain=(600,778)
S=300                                            # px per Amir: mast 0.40 dik
top=[st(8,110),st(125,235),st(125,235,True),st(125,308)]     # tot de balk
t=sum(s.height for s in top)
# onder de balk: wikkeling, hout, wikkeling, voet
bal=Image.new('RGBA',(W,round(.36*S)));  w=st(*plain).crop((0,0,W,bal.height)); bal.paste(w,(0,0))
onder=[st(424,494)]; doel=round((3.97+.05)*S); eind=[st(778,1260)]
while sum(s.height for s in onder+eind)<doel: 
    r=doel-sum(s.height for s in onder+eind); f=len(onder)%2==0; s=st(*plain,f); onder.append(s if r>=s.height else s.crop((0,s.height-r,W,s.height)))
al=top+[bal]+onder+eind; H=sum(s.height for s in al); u=Image.new('RGBA',(W,H)); y=0
for s in al: u.paste(s,(0,y)); y+=s.height
u.save(UIT+'kraan2_mast.webp',quality=90); print('mast',u.size,'balk op',t)
