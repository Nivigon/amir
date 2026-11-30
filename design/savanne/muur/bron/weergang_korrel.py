# geeft het opgerekte bovenvlak (rijen 74..139) weer korrel: laagdoorlaat van de rek plus de fijne korrel van het muurvlak
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
A,N=74,65
bron=np.asarray(Image.open('uit18/muur_midden_vlak.png').convert('RGB')).astype(float)
det=bron-gaussian_filter(bron,(2.5,2.5,0))
sd=det.std(); det=np.clip(det,-2.5*sd,2.5*sd)
ruw=gaussian_filter(np.abs(det).mean(2),5)
def doe(naam):
    rek=np.asarray(Image.open('uit18m/'+naam).convert('RGBA')).astype(float)
    W=rek.shape[1]; rng=np.random.default_rng(sum(map(ord,naam)))
    best=None
    for _ in range(300):
        y=rng.integers(0,det.shape[0]-N); x=rng.integers(0,det.shape[1])
        sc=np.roll(ruw[y:y+N],-x,axis=1)[:,:min(W,ruw.shape[1])].max()
        if best is None or sc<best[0]: best=(sc,y,x)
    _,y0,x0=best
    veld=np.roll(det[y0:y0+N],-x0,axis=1)
    while veld.shape[1]<W: veld=np.concatenate([veld,veld],1)
    veld=veld[:,:W]*0.9
    reg=rek[A:A+N,:,:3]; lo=gaussian_filter(reg,(3,1.5,0)); m=rek[A:A+N,:,3:4]/255
    rek[A:A+N,:,:3]=reg*(1-m)+np.clip(lo+veld,0,255)*m
    return Image.fromarray(rek.clip(0,255).astype(np.uint8),'RGBA')
os.makedirs('uit18k',exist_ok=True)
for st in ['midden','midden_b','poort_l','poort_r','eind_l','eind_r']:
    f=f'muur_{st}.png'; im=doe(f); im.save('uit18k/'+f)
    if os.path.exists(f'uit18m/muur_{st}_boven.png'):
        b=Image.open(f'uit18m/muur_{st}_boven.png'); im.crop((0,0,b.width,b.height)).save(f'uit18k/muur_{st}_boven.png')
        for d in ['vlak','voet']: Image.open(f'uit18m/muur_{st}_{d}.png').save(f'uit18k/muur_{st}_{d}.png')
print('ok')
