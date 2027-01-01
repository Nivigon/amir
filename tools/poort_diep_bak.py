#!/usr/bin/env python3
"""Bakt de drie lagen van de diepe stadspoort van de Water Court (POORT_DIEP) uit de Grok-platen in design/stad/poort_diep/bron/:
voor.webp (torens, muur en balkon, de boog open), gang.webp (het gewelf achter de boog, het verre gat open) en straat.webp
(de straat achter de poort). Daarna gen-offline-manifest.py. De maten in POORT_DIEP zijn pixels van deze lagen.
Nodig: numpy en pillow. Met --proef map komt er een samengesteld beeld om na te kijken."""
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
import os
U=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'design/stad/poort_diep/')
PROEF=sys.argv[sys.argv.index('--proef')+1] if '--proef' in sys.argv else None
im0=Image.open(U+'bron/poort_grok_4be2a977-ea4c-40f0-b6ed-b72d498df860.jpg').convert('RGB'); im=im0.crop((480,0,1700,912)).filter(ImageFilter.UnsharpMask(1.2,45,2))
W,H=im.size

# kleur: licht leem naar de huizen van Ishmul
a=np.asarray(im).astype(float)/255
def kleur(a,g,gain): return np.clip((np.clip(a,0,1)**g)*np.array(gain),0,1)
lit=a[600:700,105:200].reshape(-1,3); print('leem bron',np.median(lit,0)*255)
GAIN=(1.01,1.03,1.06); k=kleur(a,0.95,GAIN); print('leem nieuw',np.median(k[600:700,105:200].reshape(-1,3),0)*255)
kim=Image.fromarray((k*255).astype(np.uint8))
# silhouet: wit vanaf de rand weg
t=im.copy(); 
for p in [(0,0),(W-1,0),(0,H-1),(W-1,H-1),(610,5),(610,900)]: ImageDraw.floodfill(t,p,(0,255,0),thresh=42)
ta=np.asarray(t); m=~((ta[...,0]==0)&(ta[...,1]==255)&(ta[...,2]==0)); m[878:]=False; m[866:,294:934]=False
M=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
# de boogopening (buitenste rand van de gang)
SS=4
def boog(x0,x1,top,bot):
    b=Image.new('L',(W*SS,H*SS),0);d=ImageDraw.Draw(b);r=(x1-x0)/2
    d.ellipse([x0*SS,top*SS,x1*SS,(top+2*r)*SS],fill=255);d.rectangle([x0*SS,(top+r)*SS,x1*SS,bot*SS],fill=255)
    return b.resize((W,H),Image.LANCZOS)
VO=(489,742,517,900)
gat=boog(*VO)
# de voet van de gang: onder de plint is niets
voor=kim.convert('RGBA'); al=np.asarray(M).astype(float)*(1-np.asarray(gat)/255.); voor.putalpha(Image.fromarray(al.astype(np.uint8)))
# torens los, iets groter en lager: ze staan echt voor de muur
def toren(poly,cx):
    p=Image.new('L',(W,H),0);ImageDraw.Draw(p).polygon(poly,fill=255);p=p.filter(ImageFilter.GaussianBlur(0.7))
    L=voor.copy();L.putalpha(Image.fromarray((np.asarray(L.getchannel('A'))/255.*np.asarray(p)).astype(np.uint8)))
    s=1.035;n=L.resize((round(W*s),round(H*s)),Image.LANCZOS);return n,round(cx-cx*s),round(877+18-877*s)
PAD=40;TOP=30;C=(W,H+PAD)
uit=Image.new('RGBA',C,(0,0,0,0));
# schaduw van de muur aan de voet en naast de rechtertoren
kaal=voor.copy(); q=Image.new('L',(W,H),255); dq=ImageDraw.Draw(q); dq.polygon([(0,0),(240,0),(262,150),(276,850),(276,912),(0,912)],fill=0); dq.polygon([(1220,0),(990,0),(968,150),(954,850),(954,912),(1220,912)],fill=0)
kaal.putalpha(Image.fromarray((np.asarray(voor.getchannel('A'))/255.*np.asarray(q)).astype(np.uint8))); uit.alpha_composite(kaal)
tl=toren([(0,0),(248,0),(250,118),(271,132),(275,155),(284,850),(294,852),(294,912),(0,912)],172)
tr=toren([(1220,0),(983,0),(981,118),(957,130),(956,160),(945,850),(934,852),(934,912),(1220,912)],1056)
for n,x,y in (tl,tr):
    sch=Image.new('RGBA',C,(0,0,0,0)); S=Image.new('RGBA',n.size,(38,24,16,0)); S.putalpha(n.getchannel('A').point(lambda v:int(v*.55)))
    sch.paste(S,(x+16,y+4)); sch=sch.filter(ImageFilter.GaussianBlur(9))
    wa=np.asarray(uit.getchannel('A')).astype(float)/255; sa=np.asarray(sch.getchannel('A'))*wa; sch.putalpha(Image.fromarray(sa.astype(np.uint8))); uit.alpha_composite(sch)
    tmp=Image.new('RGBA',C,(0,0,0,0)); tmp.paste(n,(x,y)); uit.alpha_composite(tmp)
uit.save(U+'voor.webp',quality=94,method=4)
# de gang: alles binnen de boog, het verre gat open
ma=(a[...,0]-a[...,1]>.35)&(a[...,2]-a[...,1]>.2)
mi=Image.fromarray((ma*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
g=kleur(a,0.8,(1.05,1.06,1.08)); g=np.where((a[...,:1]-a[...,1:2]>.12)&(a[...,2:]-a[...,1:2]>.08),g[...,1:2]*np.array([1.1,1,.9]),g)
gang=Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).convert('RGBA')
gr=Image.new('L',(W,H),255)
# buiten de boog: het gewelf doortrekken (straal), zodat er bij schuiven geen gat of baksteen van de voorkant verschijnt
G=np.asarray(gang).copy(); R=(VO[1]-VO[0])/2-3; cxx=(VO[0]+VO[1])/2; cyy=VO[2]+(VO[1]-VO[0])/2
yy,xx=np.mgrid[0:H,0:W]; dx=xx-cxx; dy=np.minimum(yy-cyy,0); r=np.hypot(dx,dy)+1e-6; o=r>R
sx=np.where(o,cxx+dx/r*R,xx).round().astype(int); sy=np.where(o&(yy<cyy),cyy+dy/r*R,yy).round().astype(int)
gang=Image.fromarray(G[np.clip(sy,0,H-1),np.clip(sx,0,W-1)])
gang.putalpha(Image.fromarray((np.asarray(gr)*(1-np.asarray(mi)/255.)).astype(np.uint8)))
ys,xs=np.where(ma[:,560:690]);print('ver gat',xs.min()+560,xs.max()+560,ys.min(),ys.max())
gang.crop((480,500,752,880)).save(U+'gang.webp',quality=94,method=4)
# de straat erachter: Ishmul-kleur, waas
s=Image.open(U+'bron/straat_grok_d6b21c52-004d-4447-b927-ba57e25f6518.jpg').convert('RGB').crop((960,150,1560,770)).filter(ImageFilter.MedianFilter(3))
b=np.asarray(s).astype(float)/255; lum=b.mean(2,keepdims=True); b=lum+(b-lum)*.62; b=b*np.array([1.03,1.04,1.07]); b=b*.93+np.array([.82,.84,.86])*.07
Image.fromarray((np.clip(b,0,1)*255).astype(np.uint8)).save(U+'straat.webp',quality=92); 
v=Image.new('RGBA',C,(90,130,190,255)); v.alpha_composite(gang); v.alpha_composite(uit); 
if PROEF: v.convert('RGB').save(os.path.join(PROEF,'poort_diep.jpg'))
A=np.asarray(uit.getchannel('A'))>128
print([(int(np.argmax(A[y])),y) for y in range(10,905,60)], [int(W-np.argmax(A[y][::-1])) for y in range(10,905,60)], np.where(A.any(1))[0][[0,-1]])
