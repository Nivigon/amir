# Maakt het hoofd van een personage groter (Grok negeert "bigger head"). Pas box (hoofd tot net onder de kin) en piv (de nek) aan per ontwerp.
import sys, numpy as np
from PIL import Image
def groter(bron, s, uit, box, piv, fade=16):
    src=Image.open(bron).convert('RGBA'); W,H=src.size; pad=40
    can=Image.new('RGBA',(W+pad,H+pad),(0,0,0,0)); can.paste(src,(0,pad))
    x0,y0,x1,y1=box; px,py=piv
    kop=np.array(src.crop(box)).astype(float); h=y1-y0
    f=np.ones(h); f[h-fade:]=np.linspace(1,0,fade); kop[...,3]*=f[:,None]
    kop=Image.fromarray(kop.astype('uint8')).resize((round((x1-x0)*s),round(h*s)),Image.LANCZOS)
    can.alpha_composite(kop,(round(px-(px-x0)*s),round(py-(py-y0)*s)+pad))
    can.crop(can.getbbox()).save(uit)
groter('n2_key.png',1.12,'n2_k112.png',(106,0,204,142),(160,138))
