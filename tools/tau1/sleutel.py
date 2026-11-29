import numpy as np
from PIL import Image
import scipy.ndimage as nd
from skimage.transform import warp, AffineTransform
A='/home/claude/amir/karakters/amir/stokken/sluipen/'
def key(f):
    r,g,b=f[...,0],f[...,1],f[...,2]
    mag=np.clip((np.minimum(r,b)-g)/np.maximum(1,np.maximum(r,b)),0,1)
    a=np.clip((0.78-mag)/(0.78-0.40),0,1)
    a=np.where(np.maximum(np.maximum(r,g),b)<110,1.0,a)   # donkere pixels (schaduw met paarse zweem) blijven dicht
    lab,n=nd.label(nd.binary_dilation(a>0.3,iterations=2))
    if n>1:
        sz=nd.sum(np.ones_like(a),lab,range(1,n+1)); a=a*(lab==(np.argmax(sz)+1))
    kern=a>0.97; _,(iy,ix)=nd.distance_transform_edt(~kern,return_indices=True)
    rgb=f.copy(); rand=~kern; rgb[rand]=f[iy[rand],ix[rand]]
    return np.dstack([rgb,a*255])
def fit(K,k):
    o=np.asarray(Image.open(A+'sluipen_%02d.png'%k).convert('RGBA')).astype(float); mo=o[...,3]>128
    mk=K[...,3]>128; yo,xo=np.where(mo); yk,xk=np.where(mk)
    s0=(yo.max()-yo.min())/(yk.max()-yk.min()); best=None
    for ds in np.linspace(0.85,1.15,13):
        S=s0*ds
        for dx in range(-16,17,2):
            for dy in range(-8,9,2):
                T=AffineTransform(scale=S,translation=(xo.mean()-xk.mean()*S+dx,yo.max()-yk.max()*S+dy))
                w=warp(mk.astype(float),T.inverse,output_shape=mo.shape,order=0)>0.5
                v=(w&mo).sum()/(w|mo).sum()
                if best is None or v>best[0]: best=(v,T)
    return best
F=3.0; OX,OY=768-300*F,646-384*F-14+180*F  # spel (x,y) -> canvas (x*F+OX', ...)
def canvas(K,T,uit):
    # spel -> canvas: x_c = (x-150)*F + (768-150*F) ; y_c = (y-180)*F + (646-204*F-14)
    G=AffineTransform(scale=F,translation=(768-300*F/2-150*F+150*F- (0), 0))
    tx=768-(300*F)/2-150*F; ty=646-14-384*F
    G=AffineTransform(scale=F,translation=(tx,ty))
    M=G.params@T.params
    L=K.copy(); L[...,:3]*=L[...,3:]/255
    w=np.dstack([warp(L[...,c],np.linalg.inv(M),output_shape=(646,1536),order=1,preserve_range=True) for c in range(4)])
    a=w[...,3:]/255; rgb=np.where(a>1e-3,w[...,:3]/np.maximum(a,1e-3),0)
    out=rgb*a+np.array([255,0,255])*(1-a)
    Image.fromarray(out.clip(0,255).astype(np.uint8)).save(uit)
for naam,k,uit in [('start_v4_46073b92.png',0,'sleutel_00.png'),('key12_b4d36994.png',12,'sleutel_12.png')]:
    K=key(np.asarray(Image.open(naam).convert('RGB')).astype(float))
    v,T=fit(K,k); print(naam,'IoU',round(v,3),'schaal',round(T.scale[0],3)); canvas(K,T,uit)
