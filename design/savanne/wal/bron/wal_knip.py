# de ronde wal (Grok 5fc97d6b): uitknippen, midden inkorten tot 3,3 Amir, halve poort rechts en halve opening links
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
PX=259
exec(open('../tent/bron/tent_knip.py').read().split('src,uit,deur_top')[0])
def schaal(im,s):
    pm=np.asarray(im).astype(float); pm[...,:3]*=pm[...,3:4]/255
    p=Image.fromarray(pm.astype(np.uint8),'RGBA').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    p=np.asarray(p).astype(float); al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255)
    return Image.fromarray(p.astype(np.uint8),'RGBA')
r=key(np.asarray(Image.open('bron/wal_grok_5fc97d6b.jpg').convert('RGB'))); r[...,3][r[...,3]<10]=0
lab,k=ndimage.label(r[...,3]>0); s=ndimage.sum(np.ones_like(lab),lab,range(1,k+1)); r[...,3][lab!=(np.argmax(s)+1)]=0
im=Image.fromarray(r.astype(np.uint8),'RGBA'); im=im.crop(im.getbbox()); print('bron',im.size)
HOOG=round(2.1*PX); im=schaal(im,HOOG/im.height); print('geschaald',im.size)
a=np.asarray(im).astype(float); W=a.shape[1]; DOEL=round(3.3*PX); weg=W-DOEL; K=60
A=int(sys.argv[1]) if len(sys.argv)>1 else 200; B=A+weg
t=np.linspace(0,1,K)[None,:,None]
a=np.concatenate([a[:,:A],a[:,A:A+K]*(1-t)+a[:,B:B+K]*t,a[:,B+K:]],1); H,W=a.shape[:2]; print('wal',W,H)
VOOR=50   # zoveel loopt de wal onder de looplijn door, tot de voorrand van de vloer
onder=Image.fromarray(a[H-180:H-12].clip(0,255).astype(np.uint8),'RGBA')
pm=np.asarray(onder).astype(float); pm[...,:3]*=pm[...,3:4]/255
rk=np.asarray(Image.fromarray(pm.astype(np.uint8),'RGBA').resize((W,168+VOOR),Image.BICUBIC)).astype(float)
al=np.clip(rk[...,3:4],1,255)/255; rk[...,:3]=np.clip(rk[...,:3]/al,0,255)
a=np.concatenate([a[:H-180],rk,a[H-12:]],0); H=a.shape[0]
wal=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA'); wal.save('wal_kaal.png')
alpha=np.asarray(wal)[...,3].astype(float)/255
LOOP=H-1-VOOR-10   # looplijn
GROND=H-1-10      # onderkant van poort en opening: de voorrand van de vloer
# --- halve opening links ---
BH=round(1.4*PX)+VOOR; BW=96
XL=np.where(alpha[GROND-150]>0.5)[0].min()-6
yy,xx=np.mgrid[0:H,0:W]
top=GROND-BH; rr=BW
boog=((xx<XL+BW)&(yy>=top+rr)&(yy<=GROND+10))|((((xx-XL)**2)/(BW**2)+((yy-(top+rr))**2)/(rr**2)<=1)&(yy<top+rr))
rand=ndimage.binary_dilation(boog,iterations=16)&~boog
o=np.asarray(wal).astype(float)
zacht=ndimage.gaussian_filter(rand.astype(float),3)
o[...,:3]=o[...,:3]*(1+0.10*zacht[...,None])                      # lichte leemrand
binnen=ndimage.gaussian_filter(boog.astype(float),1.2)
diep=np.clip((XL+BW-xx)/BW,0,1)                                      # naar de buitenrand toe iets lichter (daglicht)
kleur=np.stack([30+26*diep,22+20*diep,16+15*diep],-1)
o[...,:3]=o[...,:3]*(1-binnen[...,None])+kleur*binnen[...,None]
schad=ndimage.gaussian_filter(boog.astype(float),7)*(~boog)        # schaduwrandje in het leem
o[...,:3]*=(1-0.35*schad[...,None])
wal2=Image.fromarray(o.clip(0,255).astype(np.uint8),'RGBA')
# --- halve poort rechts ---
def met_poort(wal2,stand):
    g=Image.open(f'poort/poort_{stand}.png').convert('RGBA')
    half=g.crop((14,0,150,450))                    # de helft aan onze kant: balkkoppen plus twee en een halve plank
    GW=112; half=schaal(half,1).resize((GW,450),Image.LANCZOS)
    ga=np.asarray(half).astype(float); x=np.arange(GW)[None,:,None]; ga[...,:3]*=(1-0.30*(x/GW)**1.5)   # draait weg: donkerder naar de rand
    half=Image.fromarray(ga.astype(np.uint8),'RGBA')
    uit=wal2.copy(); o=np.asarray(uit).astype(float)
    # donkere nis achter de poort, zodat gaten in een kapotte poort donker zijn
    gy=GROND+8-449
    rij=np.where(alpha[GROND-150]>0.5)[0]; xr=rij.max()
    gx=xr-GW+10
    # de poort zit in een ronde nis, net als de opening links: een halve boog die om de ronding verdwijnt
    top=gy+38; rr=GW+14; cx=gx+GW+14
    vorm=((xx>=cx-rr)&(xx<=cx+30)&(yy>=top+rr)&(yy<=GROND+10))|((((xx-cx)**2)/(rr**2)+((yy-(top+rr))**2)/(rr**2)<=1)&(yy<top+rr))
    vorm&=(alpha>0.5)
    rand=ndimage.gaussian_filter((ndimage.binary_dilation(vorm,iterations=14)&~vorm).astype(float),3)
    o[...,:3]*=(1+0.10*rand[...,None])
    nz=ndimage.gaussian_filter(vorm.astype(float),1.2)[...,None]; o[...,:3]=o[...,:3]*(1-nz)+np.array([34,25,18])*nz
    sch=ndimage.gaussian_filter(vorm.astype(float),7)*(~vorm); o[...,:3]*=(1-0.35*sch[...,None])
    uit=Image.fromarray(o.clip(0,255).astype(np.uint8),'RGBA')
    laag=Image.new('RGBA',(W,H)); laag.alpha_composite(half,(gx+8,gy))
    la=np.asarray(laag).astype(float)
    binnen=ndimage.binary_erosion(vorm,iterations=5).astype(float)       # de planken passen in de boog, met een smalle donkere kier
    balk=(yy>top+rr)&(alpha>0.5)                                          # de dwarsbalken mogen links over de rand steken
    la[...,3]*=np.clip(ndimage.gaussian_filter(np.maximum(binnen,balk*(la[...,3]>0)),1)*1.2,0,1)
    uit.alpha_composite(Image.fromarray(la.astype(np.uint8),'RGBA'))
    return uit,(gx,gy)
for st in ['heel','schade1','schade2','schade3','kapot']:
    u,pos=met_poort(wal2,st); u.save(f'wal_{st}.png')

print('poort op',pos,'looplijn',LOOP,'voorrand',GROND,'maat',W,H)
