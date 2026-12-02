import numpy as np, sys
from PIL import Image
from scipy import ndimage
PX=259
def key(rgb):
    a=rgb.astype(float); mn=a.min(2)
    wit=mn>232
    lab,n=ndimage.label(wit)
    rand=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(rand))
    binnen=wit&~bg; lab2,n2=ndimage.label(binnen)
    if n2:
        m=ndimage.sum(np.ones_like(lab2),lab2,range(1,n2+1))
        bg|=np.isin(lab2,[i+1 for i,v in enumerate(m) if v>60])
    alpha=np.ones(mn.shape); alpha[bg]=0
    zone=ndimage.binary_dilation(bg,iterations=3)&~bg
    w=np.clip((mn-150)/(255-150),0,1)
    alpha[zone]=np.minimum(alpha[zone],1-w[zone])
    al=np.clip(alpha,1e-3,1)[...,None]
    kleur=np.clip((a-(1-al)*255)/al,0,255)
    return np.dstack([kleur,alpha*255])
src,uit,deur_top,grond=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
rgba=key(np.asarray(Image.open(src).convert('RGB')))
rgba[...,3][rgba[...,3]<10]=0
s=1.25*PX/(grond-deur_top)
im=Image.fromarray(rgba.astype(np.uint8),'RGBA')
bb=im.getbbox(); im=im.crop((bb[0],bb[1],bb[2],grond+1))
pm=np.asarray(im).astype(float); pm[...,:3]*=pm[...,3:4]/255
p=Image.fromarray(pm.astype(np.uint8),'RGBA').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
p=np.asarray(p).astype(float); al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255)
Image.fromarray(p.astype(np.uint8),'RGBA').save(uit,optimize=True)
print(uit,'schaal',round(s,4),'maat',p.shape[1],'x',p.shape[0],'bron-bbox',bb,'grondlijn y',p.shape[0]-1,'deur top y',round((deur_top-bb[1])*s))
