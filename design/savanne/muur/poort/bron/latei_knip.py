import numpy as np
from PIL import Image
from scipy import ndimage
a=np.asarray(Image.open('bron_374adeed.png').convert('RGB')).astype(float)
S=0.62; X0,X1=360,676; Y0,Y1=198,336
z=a[Y0:Y1,X0:X1].copy()
mn=z.min(2); bg=mn>232
alpha=np.where(bg,0,1.0)
zone=ndimage.binary_dilation(bg,iterations=2)&~bg
w=np.clip((mn-150)/105,0,1); alpha[zone]=np.minimum(alpha[zone],1-w[zone])
al=np.clip(alpha,1e-3,1)[...,None]; z=np.clip((z-(1-al)*255)/al,0,255)
# kleur van de aarde gelijktrekken met de weergang van de muur
muur=np.asarray(Image.open('/home/claude/muur/uit18/muur_midden_b.png')).astype(float)
ref=muur[76:104,20:220]; ref=ref[ref[...,3]>250][:,:3]
er=z[10:62]; m=alpha[10:62]>0.99; e=er[m]
for c in range(3):
    z[:66,:,c]=np.clip((z[:66,:,c]-e[:,c].mean())/e[:,c].std()*ref[:,c].std()+ref[:,c].mean(),0,255)
rgba=np.dstack([z,alpha*255])
pm=rgba.copy(); pm[...,:3]*=pm[...,3:4]/255
H,W=rgba.shape[:2]
im=Image.fromarray(pm.astype(np.uint8),'RGBA').resize((round(W*S),round(H*S)),Image.LANCZOS)
p=np.asarray(im).astype(float); al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255); p[p[...,3]<8]=0
lat=Image.fromarray(p.astype(np.uint8),'RGBA')
# plaats in muurcoördinaten: bovenrand aarde (bron y 205) op y 73
dy=round(73-(205-Y0)*S)
print('latei',lat.size,'dy',dy,'onderkant',dy+lat.height)
lat.save('uit/poort_latei.png')
open('latei_dy.txt','w').write(str(dy))
