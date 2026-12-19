# Het winkelkleed van Bibi Shani: de mantel van Kivuli (design/kivuli/mantel.png) omgekleurd naar haar bruine jurk,
# de rand met het patroon in het saffraan van haar tulband. Zelfde maat en zelfde zes kaartjes, dus dezelfde haken.
# Gebruik: python3 tools/shani_kleed.py  (schrijft design/shani/kleed.png)
import sys
from PIL import Image
import numpy as np
src = sys.argv[1] if len(sys.argv) > 1 else 'design/kivuli/mantel.png'
dst = sys.argv[2] if len(sys.argv) > 2 else 'design/shani/kleed.png'
a = np.asarray(Image.open(src).convert('RGBA')).astype(float)
r,g,b,al = a[...,0],a[...,1],a[...,2],a[...,3]
L = (0.299*r+0.587*g+0.114*b)
H,W = L.shape
yy,xx = np.mgrid[0:H,0:W]

blauw = (b > r+4) | (((r-b) < 12) & (L < 75) & ((xx < 345) | ((yy < 172) & (xx < 425))))   # de stof: petrol, paarsblauw en grijze plooien bij de arm
tags = (xx>=250)&(xx<=420)&(yy>=150)&(yy<=560)
kaart = (((xx>=255)&(xx<=322))|((xx>=345)&(xx<=415)))&(yy>=152)&(yy<=558) & ~((xx>=396)&(yy<166))
blauw = blauw & ~(kaart & ~(b > r+4))
arm = (yy<130)&(xx<340)&(xx>180)
warm = (~blauw)&(~tags)&(~arm)&(xx>300)              # de rand met het patroon
out = a.copy()
# stof: luminantie naar haar bruine jurk
jurk = np.array([150,88,50.])
ref = np.median(L[blauw & (al>200)])
t = np.clip(L/ref, 0, 3.2)[...,None]
f = np.where(t<1, t, 1+(t-1)*0.55)                   # hooglichten wat zachter
stof = np.clip(jurk*f*0.62 + 6, 0, 255)
# de buitenkant (paarsblauw) iets donkerder
pb = blauw & (r>b-22)
stof[pb] *= 0.85
out[...,:3][blauw] = stof[blauw]
# rand: licht naar saffraan, donker naar diep bruin
lo, hi = np.array([46,24,12.]), np.array([228,160,46.])
s = np.clip((L-25)/(95-25),0,1)[...,None]
rand = lo*(1-s)+hi*s
rand = np.where((al<235)[...,None], stof*0.9, rand)   # de rafelrand naar wit: geen gele halo
out[...,:3][warm] = rand[warm]
Image.fromarray(out.astype(np.uint8),'RGBA').save(dst)
