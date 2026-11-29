import numpy as np, os
from PIL import Image
from skimage.transform import warp, AffineTransform
A='/home/claude/amir/karakters/amir/stokken/sluipen/'
def cel(f,j):
    im=np.asarray(Image.open(f).convert('RGB')).astype(float)[:425]
    c=im[:,j*480:(j+1)*480].copy(); return c
def key(f):
    r,g,b=f[...,0],f[...,1],f[...,2]
    mag=np.clip((np.minimum(r,b)-g)/np.maximum(1,np.maximum(r,b)),0,1)
    a=np.clip((0.80-mag)/(0.80-0.45),0,1); a[:24,:40]=0
    spill=np.clip(np.minimum(r,b)-g-15,0,None)*(1-a)
    rgb=f.copy(); rgb[...,0]-=spill; rgb[...,2]-=spill
    return np.dstack([np.clip(rgb,0,255),a*255])
bron={0:('hr_00_01.png',0),29:('hr_29_31.png',0),31:('hr_29_31.png',1),33:('hr_33_35.png',0),35:('hr_33_35.png',1),
      37:('hr_37_39.png',0),39:('hr_37_39.png',1),41:('hr_41_43.png',0),43:('hr_41_43.png',1),45:('hr_45_47.png',0),47:('hr_45_47.png',1)}
K={k:key(cel(*v)) for k,v in bron.items()}
o=np.asarray(Image.open(A+'sluipen_00.png').convert('RGBA')).astype(float); mo=o[...,3]>128
mk=K[0][...,3]>128; yo,xo=np.where(mo); yk,xk=np.where(mk)
s0=(yo.max()-yo.min())/(yk.max()-yk.min()); best=None
for ds in np.linspace(0.90,1.10,11):
    S=s0*ds
    for dx in range(-10,11,2):
        for dy in range(-6,7,2):
            T=AffineTransform(scale=S,translation=(xo.mean()-xk.mean()*S+dx,yo.max()-yk.max()*S+dy))
            w=warp(mk.astype(float),T.inverse,output_shape=mo.shape,order=0)>0.5
            v=(w&mo).sum()/(w|mo).sum()
            if best is None or v>best[0]: best=(v,T)
print('IoU frame0',round(best[0],3),'schaal',round(best[1].scale[0],3))
T=best[1]
def plaats(k):
    L=K[k].copy(); L[...,:3]*=L[...,3:]/255
    w=np.dstack([warp(L[...,c],T.inverse,output_shape=mo.shape,order=1,preserve_range=True) for c in range(4)])
    a=w[...,3:]/255; rgb=np.where(a>1e-3,w[...,:3]/np.maximum(a,1e-3),0)
    return np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8)
lus=[29,31,33,35,37,39,41,43,45,47]
os.makedirs('spel',exist_ok=True)
P={k:plaats(k) for k in lus}
for i in range(28):
    Image.fromarray(P[lus[int(i*len(lus)/28)]]).save('spel/sluipen_%02d.png'%i)
Image.fromarray(plaats(0)).save('spel_f0.png')
