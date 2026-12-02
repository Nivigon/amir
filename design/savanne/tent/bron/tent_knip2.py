# knipt de dichte en open tent uit op hetzelfde kader: witte achtergrond weg, gezamenlijke uitsnede, ingang 1,25 Amir
import numpy as np, sys
from PIL import Image
exec(open(sys.argv[1]).read().split('src,uit,deur_top')[0])   # key() uit tent_knip.py
DEUR,GROND=598,1046
bron={'dicht':'tent_dicht_grok_ad737a89.jpg','open':'tent_open_grok_42c9059b.jpg'}
ims={}
for n,f in bron.items():
    r=key(np.asarray(Image.open(f).convert('RGB'))); r[...,3][r[...,3]<10]=0
    # losse spikkels weg: alleen de grootste samenhangende vorm plus wat ertegenaan hangt
    from scipy import ndimage
    lab,k=ndimage.label(r[...,3]>0); s=ndimage.sum(np.ones_like(lab),lab,range(1,k+1))
    r[...,3][~np.isin(lab,[i+1 for i,v in enumerate(s) if v>400])]=0
    ims[n]=Image.fromarray(r.astype(np.uint8),'RGBA')
bb=[min(ims[n].getbbox()[0] for n in ims),min(ims[n].getbbox()[1] for n in ims),max(ims[n].getbbox()[2] for n in ims),GROND+1]
s=1.25*PX/(GROND-DEUR)
for n,im in ims.items():
    im=im.crop(bb); pm=np.asarray(im).astype(float); pm[...,:3]*=pm[...,3:4]/255
    p=Image.fromarray(pm.astype(np.uint8),'RGBA').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    p=np.asarray(p).astype(float); al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255)
    Image.fromarray(p.astype(np.uint8),'RGBA').save(f'tent_{n}.png',optimize=True)
    print(n,p.shape[1],'x',p.shape[0],'schaal',round(s,4),'bbox',bb,'midden-x',round((888-bb[0])*s))
