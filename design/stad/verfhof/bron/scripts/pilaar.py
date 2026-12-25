from stof import *
import glob,sys
D='/tmp/claude-tool-results/42f05ff3-9490-5a77-979d-5a835f6da250/mcp-claude-in-chrome-blob-17982230274'; g=lambda k:cv2.imread(glob.glob(D+k+'*')[0])
A=np.full((1008,1792,3),255,np.uint8)
for k,x,y,x0,x1,y0,y1 in(('27-b4dz0f',0,90,0,680,0,600),('27-oq3qsa',0,318,0,680,300,690),('27-mit0vx',560,90,60,670,0,600),('27-gv1o9l',560,318,60,670,300,690),('28-d4td8m',1008,90,200,784,0,600),('28-htbxcs',1008,318,200,784,300,690)): A[y+y0:y+y1,x+x0:x+x1]=g(k)[y0:y1,x0:x1]
for _y in range(90,404): A[_y,int(np.interp(_y,[90,196,205,404],[172,172,168,184])):262]=255
def pil(x0,x1,y0,y1,sx,sy,flip=False):
    im=A[y0:y1,x0:x1].astype(np.float32); mn=im.min(2); m=(mn<222).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m); q=1+np.argmax(s[1:,4]); cs,_=cv2.findContours((l==q).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); h=np.zeros(m.shape,np.uint8); cv2.drawContours(h,[max(cs,key=len)],-1,1,-1)
    h[(cv2.erode((mn>236).astype(np.uint8),np.ones((3,3)))>0)]=0; h=cv2.erode(h,np.ones((3,3),np.uint8)); k=cv2.erode(h,np.ones((3,3),np.uint8)); _,li=cv2.distanceTransformWithLabels((k==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(li.max()+1,np.int64); vv=np.flatnonzero(k.ravel()); idx[li.ravel()[vv]]=vv; im=np.where((k==0)[...,None],im.reshape(-1,3)[idx[li]],im)
    # kleur en korrel van de huizen
    L=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); hv=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2HSV); hout=cv2.GaussianBlur((hv[...,1]<105).astype(np.float32),(0,0),2)[...,None]
    N=L.copy(); N[...,0]=128+(L[...,0]-120)*1.16+KOR[100:100+L.shape[0],200:200+L.shape[1]]*.55; N[...,1]+=.5; N[...,2]+=3.5; N=L*hout+N*(1-hout); im=lab2bgr(N)
    a=h.astype(np.float32); d=cv2.distanceTransform(h,cv2.DIST_L2,5); im=im*(1-np.clip(1-d/3.2,0,1)*.42)[...,None]; o=np.dstack([im*a[...,None],a*255]); o=cv2.resize(o,None,fx=sx,fy=sy,interpolation=cv2.INTER_AREA); return o[:,::-1] if flip else o
W=1732; T=36; H=T+392; PIT=401; PC=[138+PIT*k for k in range(5)]; Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def boogwand(sp,hb,top,uit):
    """wand boven de pilaren met bogen; sp: hoogte waarop de boog landt"""
    O=np.zeros((H,W),np.uint8); I=O.copy(); r=ruis(H,W,30,4)*.5
    def op_(cx,hb,top): 
        d=np.clip(np.abs(X+r-cx)/hb,0,1); R=(hb*hb+(sp-top)**2)/(2*hb) if sp-top>hb else None
        k=.62; b=sp-(sp-top)*((1-d**2)**k*.90+.10*np.clip(1-d,0,1)); return ((np.abs(X+r-cx)<hb)&(Y>b)&(Y<sp+1)).astype(np.uint8)
    CX=[c+PIT/2 for c in PC[:4]]
    for c in CX: O|=op_(c,hb,top); I|=op_(c+5,hb-10,top+10)
    F=leem(H,W,60,20); F*=(1+.03*ruis(H,W,120,7))[...,None]; n=cv2.distanceTransform(1-O,cv2.DIST_L2,5); ring=np.zeros((H,W),np.float32); Rk=np.zeros((H,W,3),np.float32); RB=27
    for i,c in enumerate(CX):
        st=metsel(900,60,bw=62,bh=16,seed=20+i,kleur=(113,142.5,158),spr=(7,.9,1.6),voeg=1.6); ang=np.arctan2((X-c)/hb,(sp+6-Y)/max(sp-top,1)); s=ang*(hb+sp-top)*.62+450; m=(np.abs(X-c)<hb+RB+3)&(Y<=sp); rr=cv2.remap(st,np.where(m,n+12,0).astype(np.float32),np.where(m,s,0).astype(np.float32),cv2.INTER_LINEAR); Rk=np.where(m[...,None],rr,Rk); ring=np.maximum(ring,(m&(n<RB+ruis(H,W,14,40+i)*1.1)).astype(np.float32))
    sm=np.clip((cv2.GaussianBlur(ring,(0,0),.9)-.4)/.2,0,1); dk=np.clip(cv2.GaussianBlur(np.roll(sm,3,0),(0,0),2.6)-sm,0,1); F=F*(1-.62*dk[...,None]); Fr=F*(1-sm[...,None])+Rk*1.03*sm[...,None]
    for i,x in enumerate([c+q for c in PC for q in(-62,0,62)]):
        bx,by=[(294,152),(384,152),(574,152),(665,152),(294,556),(574,556),(665,556),(203,556)][i*3%8]; p=GV[by-34:by+96,bx-34:bx+38]*np.array([.97,.99,1.01]); p=cv2.resize(p,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA); h,w=p.shape[:2]; pm=np.zeros((h,w),np.float32); pm[6:-18,7:-7]=1; pm=cv2.GaussianBlur(pm,(0,0),3)[...,None]; y0=T-10; x0=int(x-w//2)
        if x0<0 or x0+w>W: continue
        pm=pm*(1-sm[y0:y0+h,x0:x0+w,None]); Fr[y0:y0+h,x0:x0+w]=Fr[y0:y0+h,x0:x0+w]*(1-pm)+p*pm
    sh=.50+.50*np.clip((Y-T+4)/60,0,1)**.8; Fr=Fr*sh[...,None]*np.array([.95,.985,1.02]); Fr*=(1-.45*np.clip(1-n/1.8,0,1))[...,None]
    S=metsel(H,W,bw=46,bh=17,seed=8,kleur=(104,142,157),spr=(6,.8,1.4),voeg=1.6)*.42; aO=cv2.GaussianBlur(O.astype(np.float32),(3,3),0)[...,None]; C=Fr*(1-aO)+S*aO
    a=((Y<sp)&(I==0)).astype(np.float32); a=cv2.GaussianBlur(a,(3,3),0); return np.dstack([C*a[...,None],a*255])
def bouw(k):
    if k==0: p=[pil(24,232,164,867,.62,.500,f) for f in(False,True)]; sp=T+196; hw=.62*70; top=T+62
    if k==1: p=[pil(996,1174,400,867,.72,.565,f) for f in(False,True)]; sp=H-p[0].shape[0]+4; hw=.72*52; top=T+54
    if k==2: p=[pil(1578,1760,400,867,.72,.565,f) for f in(False,True)]; sp=H-p[0].shape[0]+3; hw=.72*52; top=T+54
    B=boogwand(sp,PIT/2-hw,top,None); print(k,p[0].shape,'boog op',sp-T,'opening',2*(PIT/2-hw))
    M=np.zeros_like(B)
    if k==0:                # smalle wand achter de ronde pilaren, van boog tot grond
        pass
    op(M,B,0,0)
    for i,c in enumerate(PC):
        q=p[0]; h,w=q.shape[:2]; m_=np.zeros((H,W),np.float32); x=int(c-w/2+(6 if k==0 else 0)); 
        a=np.zeros((H,W),np.float32); xa,xb=max(0,x),min(W,x+w); a[H-h:,xa:xb]=q[:,xa-x:xb-x,3]/255; s=cv2.GaussianBlur(np.roll(a,(5,7),(0,1)),(0,0),5)*.42*(M[...,3]/255); M[...,:3]*=(1-s)[...,None]; op(M,q,x,H-h)
    return M
if __name__=='__main__':
    G=laad('sp/design_stad_galerij.png'); f=324/450; dek=sch_(np.hstack([G[:,890:1093]]*13),f)[:,:W]; R=[]
    for k in range(3):
        M=bouw(k); bew(f'los/tmp_bogen_{k}.png',M); Z=np.zeros((H+112,W,4),np.float32); Z[...,:3]=np.array([215,160,110.]); Z[...,3]=255
        op(Z,laad('los/brug/achterhof.png'),0,112); op(Z,M,0,112); op(Z,dek,0,112+T-int(205*f)); Z=np.ascontiguousarray(Z.clip(0,255).astype(np.uint8)); cv2.circle(Z,(46,150+T+8),30,(40,34,30,255),-1,cv2.LINE_AA); cv2.putText(Z,'ABC'[k],(32,150+T+22),cv2.FONT_HERSHEY_SIMPLEX,1.3,(255,255,255,255),4,cv2.LINE_AA); R+=[Z[...,:3],np.full((14,W,3),255.)]
    cv2.imwrite('los/pilaren_keuze.png',np.vstack(R[:-1]).clip(0,255).astype(np.uint8))
