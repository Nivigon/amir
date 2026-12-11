# Keyt een Grok-uitsnede op de gemeten achtergrondkleur (niet altijd zuiver magenta), met despill. Gebruik: python3 key_gemeten.py naam  (leest naam_raw.png, schrijft naam_key.png)
import sys, numpy as np
from PIL import Image
for n in sys.argv[1:]:
    a=np.array(Image.open(n+'_raw.png').convert('RGB')).astype(float)
    bg=np.median(np.concatenate([a[:20,:20].reshape(-1,3),a[:20,-20:].reshape(-1,3)]),0)
    d=np.sqrt(((a-bg)**2).sum(2)); al=np.clip((d-40)/50,0,1)
    # despill: verminder magenta op de rand
    m=np.minimum(a[...,0],a[...,2])-a[...,1]; sp=(al<1)&(m>0)
    a[...,0]=np.where(sp,a[...,0]-m*(1-al)*0.8,a[...,0]); a[...,2]=np.where(sp,a[...,2]-m*(1-al)*0.8,a[...,2])
    out=np.dstack([np.clip(a,0,255),al*255]).astype('uint8')
    im=Image.fromarray(out,'RGBA'); im=im.crop(im.getbbox())
    im.save(n+'_key.png'); print(n,bg,im.size)
