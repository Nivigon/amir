# rekt het bovenvlak van de weergang (muurrijen 74..94) op tot 65 rijen (0,25 Amir); alles eronder schuift 45 omlaag
import sys, numpy as np
from PIL import Image
A,B,NIEUW=74,94,65
def rek(im, off=0):
    """im: RGBA; off: muur-y van rij 0 van dit plaatje"""
    a=np.asarray(im).astype(float); H,W=a.shape[:2]
    a0,b0=A-off,B-off
    if b0<=0 or a0>=H: return im
    a0=max(a0,0)
    boven=a[:a0]; mid=a[a0:b0]; onder=a[b0:]
    nh=round((b0-a0)*NIEUW/(B-A))
    pm=mid.copy(); pm[...,:3]*=pm[...,3:4]/255
    r=np.asarray(Image.fromarray(pm.clip(0,255).astype(np.uint8),'RGBA').resize((W,nh),Image.BICUBIC)).astype(float)
    al=np.clip(r[...,3:4],1,255)/255; r[...,:3]=np.clip(r[...,:3]/al,0,255)
    out=np.concatenate([boven,r,onder],0)
    return Image.fromarray(out.clip(0,255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    import os
    src,dst=sys.argv[1],sys.argv[2]; os.makedirs(dst,exist_ok=True)
    for f in sorted(os.listdir(src)):
        if not f.endswith('.png'): continue
        im=Image.open(os.path.join(src,f)).convert('RGBA')
        if f.endswith('_vlak.png') or f.endswith('_voet.png'): out=im
        else: out=rek(im)
        out.save(os.path.join(dst,f),optimize=True); print(f, im.size,'->',out.size)
