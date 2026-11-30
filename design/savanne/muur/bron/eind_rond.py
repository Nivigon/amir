# rond eindstuk: de muur buigt aan het eind als een halve cilinder naar achteren weg
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
TOP,RAND=74,139   # plat bovenvlak, achterrand en voorrand
def kap(T, R):
    """T: textuurstrook (H, w, 4), u=0 sluit aan op het rechte deel; R: breedte op het scherm"""
    H,w=T.shape[:2]; out=np.zeros((H,R,4))
    for x in range(R):
        s=(x+.5)/R; th=np.arcsin(min(s,1)); u=th/(np.pi/2)*(w-1)
        i=int(u); f=u-i; j=min(i+1,w-1)
        col=T[:,i]*(1-f)+T[:,j]*f
        # licht: voorkant licht, naar de zijkant donkerder en iets koeler
        k=np.cos(th)
        sh=0.5+0.5*k**0.8
        c=col.copy(); c[:,:3]*=sh; c[:,2]*=1+0.06*(1-k); c[:,0]*=1-0.03*(1-k)
        # bovenvlak: de achterrand zakt naar de voorrand, als de bovenkant van een cilinder van iets bovenaf
        d=np.sqrt(max(0,1-s*s))
        achter=RAND-(RAND-TOP)*d
        ys=np.arange(H)
        a=np.clip(ys-achter+1,0,1)
        # bovenvlak minder donker (krijgt licht van boven)
        top=(ys>=achter)&(ys<RAND)
        c[top,:3]=col[top,:3]*(0.85+0.15*k)
        c[:,3]=col[:,3]*a
        out[:,x]=c
    # zachte schaduwlijn op de naad van bovenvlak en zijkant
    return out
def maak(kant):
    mb=np.asarray(Image.open('uit18k/muur_midden_b.png').convert('RGBA')).astype(float)
    if kant=='l': mb=mb[:,::-1]
    recht=mb[:,:150]; T=mb[:,150:]
    k=kap(T,58)
    # het bultje en wat boven de achterrand uitsteekt telt niet: niets boven TOP in de kap
    stuk=np.concatenate([recht,k],1)
    # voet: lichte contactschaduw onder de ronding
    if kant=='l': stuk=stuk[:,::-1]
    return Image.fromarray(stuk.clip(0,255).astype(np.uint8),'RGBA')
for kant in 'lr': maak(kant).save(f'uit18k/muur_eind_rond_{kant}.png')
print(Image.open('uit18k/muur_eind_rond_r.png').size)
