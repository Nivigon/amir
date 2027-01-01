#!/usr/bin/env python3
"""N'dondo: zet zijn achterste voet op de grond in tien beelden (1-1-2027). Aan het eind van de kruishaal (a) en van de wervel (b) hing die tot
0,15 Amir hoog, terwijl zijn verste voet in rust op 0,07 staat. Het beeld verschuiven helpt niet, want dan zakt zijn voorste voet door de grond.
Daarom gaat alleen het been omlaag: achter de jas rekt zijn broek mee, zijn laars schuift in zijn geheel. Leest de beelden zoals ze waren uit
enemies/nando/bron/been/ en schrijft naar enemies/nando/beeld/, dus nog een keer draaien geeft hetzelfde. Vereist Pillow, numpy en scipy.
python3 tools/nando_been.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as N
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'enemies', 'nando')
D = json.load(open(os.path.join(R, 'nando.json'), encoding='utf-8')); S = D['schaal']; A = D['fig'] / 1.5
# beeld: (kolom waar het been onder de jas vandaan komt, kolom waar de laars begint, hoeveel Amir de voet omlaag gaat)
P = {'a84': (392, 482, .115), 'a46': (372, 450, .08), 'a82': (404, 476, .088), 'a86': (348, 430, .084), 'a88': (358, 412, .047),
     'b35': (340, 400, .026), 'b38': (380, 454, .047), 'b94': (366, 472, .069), 'b96': (364, 454, .067), 'b98': (345, 404, .039)}
for k,(xa,xb,am) in P.items():
    im=np.array(Image.open(f'{R}/bron/been/{k}.webp').convert('RGBA')).astype(np.float32);h,w=im.shape[:2]
    r,g,b,al=[im[:,:,i] for i in range(4)];op=al>100
    X,Y=np.meshgrid(np.arange(w),np.arange(h));gebied=(X>=xa)&(Y>h*.5)
    rood=op&(g<.42*r)&(r>55)&(b<.5*r)
    lab,n=N.label(rood);gr=N.sum(rood,lab,range(1,n+1));jas=np.isin(lab,1+np.where(gr>60)[0]);jas=(N.binary_closing(jas,iterations=5)&op&~((g>.5*r)&(r>95)))|jas
    kern=op&~jas&gebied&(g>.5*r)&(r>75)
    kern=N.binary_opening(kern)
    lab,n=N.label(N.binary_dilation(kern|(op&~jas&gebied&(X>xb-12)),iterations=3)&~jas)
    yb,xbv=np.where(op&(X>xb));i=np.argmax(yb);been=(lab==lab[yb[i],xbv[i]])&kern
    dj=N.distance_transform_edt(~jas);db=N.distance_transform_edt(~been)
    been=gebied&(al>0)&~jas&(db<=dj)&(db<14)
    if k=='b35': been&=~((X>420+(Y-230)*.3)&(Y<259))
    if k=='a82': been&=X>=406
    u=np.clip((np.arange(w)-xa)/(xb-xa),0,1);d=am*A*S*np.sin(u*np.pi/2)**1.4
    top=np.full(w,-1);bot=np.full(w,-1);c=np.zeros(w)
    for x in range(w):
        q=np.where(been[:,x])[0]
        if len(q):
            top[x],bot[x]=q[0],q[-1];c[x]=jas[max(0,q[0]-6):q[0],x].any()
    for x in range(w):
        if top[x]>=0 and bot[x]-top[x]<4 and x<xb: been[:,x]=False;top[x]=-1
    v=np.where(top>=0)[0]
    if len(v):
        gl=lambda q:N.gaussian_filter1d(N.median_filter(np.interp(np.arange(w),v,q[v]),9),4)
        gt,gb=gl(top),gl(bot)
    c=N.maximum_filter1d(c,5);c=np.maximum(c,N.gaussian_filter1d(N.maximum_filter1d(c,13),4))
    B=np.zeros_like(im);B[been]=im[been];B[:,:,:3]*=B[:,:,3:]/255
    O=im.copy();O[been]=0;O[:,:,:3]*=O[:,:,3:]/255
    W=np.zeros_like(im)
    for x in range(w):
        if top[x]<0:continue
        t0,b0=gt[x],max(gb[x],gt[x]+4);t1=t0+d[x]*(1-c[x]);b1=b0+d[x]
        ys=np.arange(h);src=t0+(ys-t1)*(b0-t0+1e-6)/(b1-t1+1e-6)
        for i in range(4):W[:,x,i]=np.interp(src,ys,B[:,x,i],left=0,right=0)
        if c[x]>.5:
            q=np.where(W[:,x,3]>200)[0]
            if len(q): W[max(0,q[0]-9):q[0]+1,x]=W[min(h-1,q[0]+2),x]
    C=O+W*(1-O[:,:,3:]/255);ca=np.maximum(C[:,:,3:],1e-3)/255;C[:,:,:3]/=ca
    leeg=C[:,:,3]<60;rand=N.binary_dilation(leeg,iterations=2)&(W[:,:,3]>60)&(O[:,:,3]<60)&(X<xb+6)&(d[None,:]>.5)
    C[:,:,:3][rand]=C[:,:,:3][rand]*.3+np.array([42,28,20])*.7
    Image.fromarray(np.clip(C,0,255).astype(np.uint8)).save(f'{R}/beeld/{k}.webp', quality=90, method=6)
