import sys, numpy as np
from PIL import Image
from scipy import ndimage
def defringe(path, uit=None):
    a=np.asarray(Image.open(path).convert('RGBA')).astype(float)
    vol=a[...,3]>=250
    d,idx=ndimage.distance_transform_edt(~vol, return_indices=True)
    rand=(a[...,3]>0)&~vol
    for c in range(3):
        a[...,c][rand]=a[...,c][idx[0][rand],idx[1][rand]]
    # 1 px krimp van de halfdoorzichtige rand
    a[...,3][rand & (d>1.5)] = 0
    Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA').save(uit or path)
for p in sys.argv[1:]: defringe(p)
