#!/usr/bin/env python3
# De Water Court en de haven als een geheel (Stad 39, verfhof.een): bakt design/stad/haven/ishmul/een/ uit design/stad/haven/ishmul/ (dus eerst tools/haven_ishmul_bak.py).
#   python3 tools/haven_een_bak.py
# pakhuis en molen krijgen het leem van de gewone huizen van Ishmul (tint_wit/gevel*.webp: barsten, lekstrepen), zoals de muren van Port Sikitu; hun bakstenen en die van de
# aanbouw de kleur van de bakstenen in de Water Court. De huizen erachter worden grijzer, de straat is die van de Water Court (tint_wit/plein.webp).
import os, sys, shutil
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import haven_ishmul_bak as B
DS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'design', 'stad', '')
S = DS + 'haven/ishmul/'; O = S + 'een/'
L = lambda p: cv2.imread(p, -1).astype(np.float32)
gw=L(DS + 'tint_wit/gevel_winkel_deur.webp')[...,:3];gv=L(DS + 'tint_wit/gevel.webp')[...,:3]
def over(d,s,x,y,z=26,zt=26,zb=26):          # s zacht over d
    h,w=s.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(d.shape[1],x+w),min(d.shape[0],y+h)
    if x1<=x0 or y1<=y0:return
    fx=np.clip(np.minimum(np.arange(w)+1,w-np.arange(w))/z,0,1);fy=np.ones(h);fy=np.minimum(np.clip((np.arange(h)+1)/zt,0,1),np.clip((h-np.arange(h))/zb,0,1));a=(fx[None]*fy[:,None]).astype(np.float32);a=(a*a*(3-2*a))[y0-y:y1-y,x0-x:x1-x,None]
    d[y0:y1,x0:x1]=d[y0:y1,x0:x1]*(1-a)+s[y0-y:y1-y,x0-x:x1-x]*a
# een verdieping zonder ramen: 840 x 380
V=gw[618:992,58:908].copy()
for a,b,c in((50,222,215),(545,712,372)):over(V,V[:,c:c+(b-a)][:,::-1].copy(),a,0,18,1,1)
vl=gv[1150:1503,52:322];vr=gv[1150:1503,588:912]              # de voet van een gewoon huis, met bakstenen
br=gv[905:1010,60:330]
def veld(w,h,seed=0,voet=True):
    r=np.random.default_rng(seed);F=np.zeros((h+40,w+80,3),np.float32);F[:]=V.reshape(-1,3).mean(0);y=-20
    while y<h+40:
        x=-int(r.integers(0,380))
        while x<w+80:
            v=V[:,::-1] if r.random()<.5 else V;over(F,v,x,y,40,46,46);x+=v.shape[1]-44
        y+=V.shape[0]-50
    F=F[20:20+h,20:20+w].copy()
    if voet:
        over(F,vl,-6,h-vl.shape[0],46,90,1);over(F,vr,w-vr.shape[1]+6,h-vr.shape[0],46,90,1)
    return F
def masker(i,weg=()):
    c=i[...,:3];v=c.max(2);s=(v-c.min(2))/np.maximum(v,1);warm=c[...,2]>=c[...,0]
    m=((v>142)&(s<.45)&warm&(i[...,3]>120)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));k=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))
    hout=((v<118)|((c[...,0]>c[...,2]+8))).astype(np.uint8);hout=cv2.morphologyEx(hout,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));m=k&(1-hout)
    n,l,st,_=cv2.connectedComponentsWithStats(m);g=np.isin(l,[q for q in range(1,n) if st[q,4]>2500]);m=g.astype(np.float32)
    for x0,y0,x1,y1 in weg:m[y0:y1,x0:x1]=0
    return m

def leem(n, px, seed, weg, kr=.9, rest=.35):         # px: hoe breed een stuk muur van 330 px hier wordt; weg: vakken die geen muur zijn (deuren, luiken, de sierband)
    i = L(S + n + '.webp'); h, w = i.shape[:2]; s = px / 330; F = veld(int(w / s) + 2, int(h / s) + 2, seed, False); F = cv2.resize(F, (w, h), interpolation=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA)
    m = masker(i, weg); mz = cv2.GaussianBlur(m, (0, 0), 1.2)
    lum = i[..., :3].mean(2); b = 12 * s; laagd = cv2.GaussianBlur(lum * m, (0, 0), b) / np.maximum(cv2.GaussianBlur(m, (0, 0), b), .02); med = np.median(lum[m > 0]); sch = np.clip(laagd / med, .62, 1.10)
    fijn = np.clip(lum / np.maximum(laagd, 1), .75, 1.15) ** rest          # de oude reliefrandjes blijven een beetje staan
    k = F * (sch * fijn)[..., None]; a = (mz * kr)[..., None]; i[..., :3] = i[..., :3] * (1 - a) + k * a
    return Image.fromarray(i.clip(0, 255).astype(np.uint8)[..., [2, 1, 0, 3]])
def steen(im, weg):                                  # de bakstenen in de kleur van de Water Court
    p = np.asarray(im).astype(float); c = p[..., :3]; l = c @ [.3, .59, .11]; k = B.glad((c[..., 0] - c[..., 2]) / l.clip(1), .34, .5) * B.glad(l, 60, 80) * (1 - B.glad(l, 165, 185))
    for x0, y0, x1, y1 in weg: k[y0:y1, x0:x1] = 0
    p[..., :3] = c * (1 - k[..., None]) + l[..., None] * np.array([1.13, .97, .87]) * 1.05 * k[..., None]; return B.beeld(p)
def bewaar(im, n): im.convert('RGBA').save(O + n + '.webp', quality=88, method=6)
if __name__ == '__main__':
    os.makedirs(O, exist_ok=True)
    WEG = {'pakhuis': [(390, 640, 750, 1059), (330, 120, 810, 520), (0, 520, 1137, 660)], 'molen': [(80, 950, 330, 1538), (0, 190, 883, 330)]}
    bewaar(steen(leem('pakhuis', 292.5, 14, WEG['pakhuis']), WEG['pakhuis']), 'pakhuis'); bewaar(steen(leem('molen', 317, 5, WEG['molen']), WEG['molen']), 'molen')
    bewaar(steen(Image.open(S + 'aanbouw.webp').convert('RGBA'), []), 'aanbouw')
    for n in ('huizen_l', 'huizen_r'):               # grijzer, behalve het groen
        p = np.asarray(Image.open(S + n + '.webp').convert('RGBA')).astype(float); c = p[..., :3]; l = c @ [.3, .59, .11]; k = (1 - B.glad(c[..., 1] - c[..., 0], -10, 4)) * .62
        p[..., :3] = c * (1 - k[..., None]) + (l[..., None] * np.array([1.03, .995, .96]) * 1.1 + 4) * k[..., None]
        p[..., :3] *= 1 - (k / .62)[..., None] * np.array([.14, .135, .135]); bewaar(B.beeld(p), n)      # even licht als de tweede rij in de Water Court (gemeten)
    pl = Image.open(DS + 'tint_wit/plein.webp').convert('RGBA'); a = np.asarray(pl).copy(); y = np.arange(a.shape[0])
    a[..., 3] = (a[..., 3] * np.clip((232 - y) / 40, 0, 1)[:, None]).astype('uint8'); bewaar(Image.fromarray(a), 'straat')      # alleen het loopvlak en de rand: de aarde eronder tekent het spel
    bewaar(pl.crop((0, 47, 1572, 190)).resize(Image.open(S + 'brug_straat.webp').size, Image.LANCZOS), 'brug_straat')   # de plaat is boven rij 47 leeg: neem je die mee, dan zie je water tussen de kade en de molen
    shutil.copy(DS + 'waterhof/palm_a.webp', O + 'palm.webp')
