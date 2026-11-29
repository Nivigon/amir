import numpy as np, os
from PIL import Image
import scipy.ndimage as nd
from skimage.transform import warp, AffineTransform
A='/home/claude/amir/karakters/amir/stokken/sluipen/'
KAART={'a':{'L':(50,51,54,55),'R':(52,53,56,57)},'b':{'L':(58,59,62,63),'R':(60,61,64,65)},'c':{'L':(66,67,70,0),'R':(68,69,1,2)}}
def cellen():
    C={}
    for s,d in KAART.items():
        for kant,ks in d.items():
            im=np.asarray(Image.open('hr_%s_%s.png'%(s,kant)).convert('RGB')).astype(float)
            for j,k in enumerate(ks):
                x0=(j%2)*480; y0=(j//2)*404; C[k]=im[y0:y0+404,x0:x0+480]
    return C
def key(f):
    r,g,b=f[...,0],f[...,1],f[...,2]
    mag=np.clip((np.minimum(r,b)-g)/np.maximum(1,np.maximum(r,b)),0,1)
    a=np.clip((0.78-mag)/(0.78-0.40),0,1); a[:26,:44]=0
    kern=a>0.97
    _,(iy,ix)=nd.distance_transform_edt(~kern,return_indices=True)
    rgb=f.copy(); rand=~kern; rgb[rand]=f[iy[rand],ix[rand]]   # randkleur = dichtstbijzijnde binnenkleur
    lab,n=nd.label(nd.binary_dilation(a>0.3,iterations=2))
    if n>1:
        sz=nd.sum(np.ones_like(a),lab,range(1,n+1)); a=a*(lab==(np.argmax(sz)+1))
    a=nd.gaussian_filter(a,0.4)
    return np.dstack([rgb,a*255])
C=cellen(); K={k:key(v) for k,v in C.items()}
o=np.asarray(Image.open(A+'sluipen_00.png').convert('RGBA')).astype(float); mo=o[...,3]>128
mk=K[0][...,3]>128; yo,xo=np.where(mo); yk,xk=np.where(mk)
s0=(yo.max()-yo.min())/(yk.max()-yk.min()); best=None
for ds in np.linspace(0.90,1.10,11):
    S=s0*ds
    for dx in range(-12,13,2):
        for dy in range(-6,7,2):
            T=AffineTransform(scale=S,translation=(xo.mean()-xk.mean()*S+dx,yo.max()-yk.max()*S+dy))
            w=warp(mk.astype(float),T.inverse,output_shape=mo.shape,order=0)>0.5
            v=(w&mo).sum()/(w|mo).sum()
            if best is None or v>best[0]: best=(v,T)
T=best[1]; print('IoU frame0',round(best[0],3),'schaal',round(T.scale[0],3))
def plaats(k):
    L=K[k].copy(); L[...,:3]*=L[...,3:]/255
    w=np.dstack([warp(L[...,c],T.inverse,output_shape=mo.shape,order=1,preserve_range=True) for c in range(4)])
    a=w[...,3:]/255; rgb=np.where(a>1e-3,w[...,:3]/np.maximum(a,1e-3),0)
    return np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8)
lus=list(range(50,71))
os.makedirs('spel',exist_ok=True)
P={k:plaats(k) for k in lus}
for i in range(28): Image.fromarray(P[lus[int(i*len(lus)/28)]]).save('spel/sluipen_%02d.png'%i)
# grootste hoogte buiten canvas?
for k in lus:
    a=P[k][...,3]; ys,xs=np.where(a>30)
    if xs.max()>=510 or ys.max()>=383: print('rand',k,xs.max(),ys.max())
