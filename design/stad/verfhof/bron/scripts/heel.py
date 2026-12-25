import pilaar as PL
from brugdek import *
PA=324; mk=324/107.                       # mock naar 324 px per Amir
# ---- brug 1 met diepe vloer
PV=laad('sp/plein.png'); PV=PV[47:131]    # bovenvlak van de bestrating uit het spel
VD,VOET=122,54                            # diepte van de vloer, en waar de voeten staan (onder de borstwering)
def brugdeel(w,seed=0):
    d=dek(0); bor=d[:108-0-0+2]; # borstwering: tot y 148 in het Grok-beeld
    bor=d[:88]; rand=d[100:188]   # stenen rand en balkkoppen
    n=int(np.ceil(w/d.shape[1]))+1; t=lambda q:np.hstack([q,q[:,::-1]]*n)[:,seed%700:seed%700+w].copy()
    bor,rand=t(bor),t(rand); vl=np.hstack([PV]*2*n)[:,seed%900:seed%900+w]; vl=cv2.resize(vl,(w,VD),interpolation=cv2.INTER_CUBIC); L=cv2.cvtColor(vl[...,:3].clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); L[...,1]-=1.5; L[...,0]+=3; vl[...,:3]=lab2bgr(L); vl[...,3]=255
    H_=bor.shape[0]+VD+rand.shape[0]; o=np.zeros((H_,w,4),np.float32); yv=bor.shape[0]-4; op(o,vl,0,yv); g=np.exp(-np.arange(VD)/9.)*.5; o[yv:yv+VD,:,:3]*=(1-g)[:,None,None]; op(o,bor,0,0); op(o,rand,0,yv+VD-4); return o,yv
if __name__=='__main__':
    o,yv=brugdeel(1732); print(o.shape,yv); B=np.zeros(o.shape,np.float32); B[...,:3]=(205,150,100); op(B,o,0,0); cv2.imwrite('z38.png',B[...,:3].clip(0,255).astype(np.uint8))
    c=[laad(p) for p in('ref/k_dicht.png','nw/design__deur__deur_00.png','ref/k_wig.png','ref/k_luik.png','nw/design__stad__paleis.png')]; print([q.shape for q in c]); R=np.zeros((420,2600,4),np.float32); R[...,:3]=(170,130,175); x=0
    for q in c: q=sch_(q,400/q.shape[0]); op(R,q,x,5); x+=q.shape[1]+15
    cv2.imwrite('z39.png',R[...,:3].clip(0,255).astype(np.uint8))
