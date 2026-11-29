# Sluipen uit een video waarin hij echt reist (ronde 9, Grok 870e18d1): een cyclus van 62 videobeelden (0..62, IoU 0,83,
# reis D px) wordt 14 spelbeelden, twee keer = 28. Elk beeld schuift v = S*D/14 px per spelbeeld naar rechts, zodat de
# staande voet met de wereld meeschuift en het lijf op zijn plek blijft. Gebruik: python3 video_bakB.py <keymap> <uitmap>
import numpy as np, os, sys
from PIL import Image
from skimage.transform import warp, AffineTransform
KEY, UIT = sys.argv[1], sys.argv[2]
A='/home/claude/amir/karakters/amir/stokken/sluipen/'
L, D, N = 62, 420, 14
def ld(i): return np.asarray(Image.open(KEY+'/k_%03d.png'%i).convert('RGBA')).astype(float)
o=np.asarray(Image.open(A+'sluipen_00.png').convert('RGBA')).astype(float); mo=o[...,3]>128
k0=ld(0); mk=k0[...,3]>128; yo,xo=np.where(mo); yk,xk=np.where(mk)
s0=(yo.max()-yo.min())/(yk.max()-yk.min()); best=None
for ds in np.linspace(0.92,1.08,9):
    S=s0*ds
    for dx in range(-16,17,2):
        T=AffineTransform(scale=S,translation=(xo.mean()-xk.mean()*S+dx,yo.max()-yk.max()*S))
        w=warp(mk.astype(float),T.inverse,output_shape=mo.shape,order=0)>0.5
        v=(w&mo).sum()/(w|mo).sum()
        if best is None or v>best[0]: best=(v,T,S)
iou,T,S=best; v=S*D/N; print('IoU',round(iou,3),'S',round(S,3),'v',round(v,1))
def plaats(L_,extra):
    L_=L_.copy(); L_[...,:3]*=L_[...,3:]/255
    T2=AffineTransform(scale=S,translation=(T.translation[0]+extra,T.translation[1]))
    w=np.dstack([warp(L_[...,c],T2.inverse,output_shape=mo.shape,order=1,preserve_range=True) for c in range(4)])
    a=w[...,3:]/255; rgb=np.where(a>1e-3,w[...,:3]/np.maximum(a,1e-3),0)
    return np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8)
os.makedirs(UIT,exist_ok=True)
for k in range(N):
    f=int(round(k*L/N)); im=plaats(ld(f),v*k)
    a=im[...,3]; ys,xs=np.where(a>30)
    if xs.min()<=0 or xs.max()>=mo.shape[1]-1 or ys.max()>=mo.shape[0]-1: print('rand',k,f)
    for kk in (k,k+N): Image.fromarray(im).save(UIT+'/sluipen_%02d.png'%kk)
print('klaar')
