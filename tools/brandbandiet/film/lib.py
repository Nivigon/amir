import cv2,numpy as np,json,re
G='/tmp/spel/karakters/amir/vuur/'; J=json.load(open(G+'vuur.json'))
O=json.loads(re.search(r'const VUUR_OUTFIT = (\{.*?\n\});',open('/tmp/spel/index.html',encoding='utf-8').read(),re.S)[1])
VU7=[k for k in O['lijst'] if k['id']=='vu7'][0]
def sleutel(im,rood=False):
    im=im.astype(np.float32); b,g,r=im[...,0],im[...,1],im[...,2]; m=np.minimum(r,b)-g
    M=np.median(im[:40].reshape(-1,3),0); top=min(M[0],M[2])-M[1]
    a=1-np.clip((m-8)/(top-30),0,1); a[a<.06]=0
    if rood: a[(r>b*1.45)&(r>40)]=1
    F=(im-(1-a[...,None])*M)/np.maximum(a[...,None],.05); F=np.clip(F,0,255)
    # restje roze op de rand weg
    rz=np.minimum(F[...,2],F[...,0])-F[...,1]; rand=cv2.erode(a,np.ones((5,5)))<.98; w=rand&(rz>6)
    if rood: w&=~(F[...,2]>F[...,0]*1.45)
    for c in (0,2): F[...,c]=np.where(w,np.minimum(F[...,c],F[...,1]+6),F[...,c])
    n,L,S,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); keep=np.isin(L,[k for k in range(1,n) if S[k,4]>150]).astype(np.uint8)
    a*=cv2.dilate(keep,np.ones((5,5),np.uint8)); return np.dstack([F,a*255])
def hsv(F):
    h=cv2.cvtColor(F[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int); return h[...,0],h[...,1],h[...,2]
def groot(m,n):
    k,L,S,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8); return (S[:,4]>=n)[L]&m
