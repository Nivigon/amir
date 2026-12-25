import cv2,numpy as np
src=open('/home/claude/pleister.py').read(); exec(src[:src.index('def rond')])
GV=cv2.imread('/home/claude/g_gewoon.png').astype(np.float32); GA=cv2.imread('/home/claude/g_gewoon.png',-1)
def ruis(h,w,s,seed): 
    n=cv2.GaussianBlur(np.random.default_rng(seed).normal(0,1,(h//max(1,int(s/2))+8,w//max(1,int(s/2))+8)).astype(np.float32),(0,0),2); n=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); return n/n.std()
def leem(h,w,u=0,v=0,sch=324): 
    q=318/sch; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); return cv2.remap(TX,((X+u)*q)%(2*W0-2),((Y+v)*q)%(2*H0-2),cv2.INTER_AREA if q>1.2 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
_kor=(lambda t:(cv2.cvtColor(t.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)[...,0]))(TX[:900,:1450]); KOR=_kor-cv2.GaussianBlur(_kor,(0,0),3)
def lab2bgr(L): return cv2.cvtColor(L.clip(0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32)
def metsel(h,w,bw=50,bh=22,seed=1,kleur=(116,143,158),spr=(9,2.2,3),voeg=2.6,half=True):
    r=np.random.default_rng(seed); wx=ruis(h,w,22,seed+1)*1.5; wy=ruis(h,w,26,seed+2)*1.3; Y,X=np.mgrid[0:h,0:w].astype(np.float32); X=X+wx; Y=Y+wy
    rij=np.floor(Y/bh).astype(int); nr=rij.max()-rij.min()+1; r0=rij.min(); E=np.zeros((h,w),np.float32)+99; kl=np.zeros((h,w,3),np.float32)
    for k in range(nr):
        m=rij==k+r0; 
        if not m.any(): continue
        g=np.cumsum(r.uniform(.72,1.3,int(w/bw*1.6)+6)*bw)-bw*(1+.5*(k%2)*half); xs=X[m]; i=np.clip(np.searchsorted(g,xs),1,len(g)-1); E[m]=np.minimum(np.minimum(xs-g[i-1],g[i]-xs),np.minimum(Y[m]-(k+r0)*bh,(k+r0+1)*bh-Y[m]))
        kk=r.normal(0,1,(len(g),3))*np.array(spr); kl[m]=kk[i]
    L=np.array(kleur,np.float32)+kl; kr=np.tile(KOR,(h//KOR.shape[0]+1,w//KOR.shape[1]+1))[:h,:w]
    L[...,0]+=kr*.75+ruis(h,w,7,seed+3)*2.6; vg=np.clip((voeg-E)/1.4,0,1); rd=np.clip((voeg+3.2-E)/3,0,1)*(1-vg); onder=np.roll(vg,-3,0)*(1-vg); boven=np.roll(vg,3,0)*(1-vg)
    L[...,0]+=boven*9-onder*13-rd*5; L[...,0]=L[...,0]*(1-vg)+(58+ruis(h,w,5,seed+4)*5)*vg; L[...,1]=L[...,1]*(1-vg)+137*vg; L[...,2]=L[...,2]*(1-vg)+148*vg; return lab2bgr(L)
def op(B,o,x,y,f=1.):
    x,y=int(round(x)),int(round(y)); h,w=o.shape[:2]; y0,x0=max(0,-y),max(0,-x); y1,x1=min(h,B.shape[0]-y),min(w,B.shape[1]-x); o=o[y0:y1,x0:x1]; a=o[...,3:]/255*f; r=B[y+y0:y+y1,x+x0:x+x1]; r[...,:3]=r[...,:3]*(1-a)+o[...,:3]*f; 
    if r.shape[2]==4: r[...,3:]=r[...,3:]*(1-a)+255*a
def laad(p): o=cv2.imread(p,-1).astype(np.float32); o[...,:3]*=o[...,3:]/255; return o
def sch_(o,f): return cv2.resize(o,None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC)
def bew(p,o): c=np.where(o[...,3:]>0,o[...,:3]*255/np.maximum(o[...,3:],1),0); cv2.imwrite(p,np.dstack([c,o[...,3]]).round().clip(0,255).astype(np.uint8))
