import sys, os, numpy as np, cv2
sys.path.insert(0,'scripts')
from tuigkit import K, romp
from PIL import Image
SET=sys.argv[1];N=int(sys.argv[2]);REN=SET=='ren_lijf'
def ld(s,i): return np.array(Image.open(f'amir/enemies/hyena/{s}/{s}_{i:02d}.png').convert('RGBA'))
def vlek(o):
  o=o.astype(int);R,G,B=o[...,0],o[...,1],o[...,2]
  m=((B>R)&(B>G)&(o[...,3]>128)&(B>50)).astype(np.uint8)
  n,lab,st,_=cv2.connectedComponentsWithStats(m)
  if n<2: return m
  k=1+np.argmax(st[1:,4]);m=(lab==k).astype(np.uint8)
  # gaten (lijntjes in de plek) dicht
  return cv2.morphologyEx(m,cv2.MORPH_CLOSE,K(4))
o0=ld('loop',0);v0=vlek(o0)
FL=np.load(f'tuig/v2/flow_{SET}.npy')[:,0]           # N,2,3 (band-1 gebied)
# gladde periodieke versie van de 6 parameters
X=FL.reshape(N,6);ph=np.arange(N)/N*2*np.pi
B=np.column_stack([np.ones(N)]+[f(k*ph) for k in (1,2,3) for f in (np.cos,np.sin)])
w=np.ones(N)
for it in range(4):
  F=B@np.linalg.lstsq(B*w[:,None],X*w[:,None],rcond=None)[0]
  r=np.abs((X-F)[:,[2,5]]).max(1);w=1/(1+(r/3)**2)
F=F.reshape(N,2,3).astype(np.float32)
np.save(f'tuig/v2/vlek_{SET}.npy',F)
os.makedirs(f'tuig/v2/{SET}_fix',exist_ok=True)
P0=cv2.dilate(v0,K(6))   # plek + gescheurde rand
for i in range(N):
  oi=ld(SET,i);W=F[i]
  S,T=romp(oi[...,3])
  src=cv2.warpAffine(o0,W,(940,470),flags=cv2.INTER_LINEAR)
  Pn=cv2.warpAffine(P0,W,(940,470),flags=cv2.INTER_NEAREST)
  vi=vlek(oi);old=cv2.dilate(vi,K(8))
  gat=((old>0)&~(Pn>0)&(S>0)).astype(np.uint8)
  out=oi.astype(np.float32).copy()
  # oud gebied vullen met vacht uit frame 0 (zelfde verplaatsing), zachte rand
  m=((old>0)&(S>0)).astype(np.float32)
  mf=np.clip(cv2.GaussianBlur(cv2.dilate(m,K(2)),(0,0),2.0)*1.5,0,1)*(src[...,3]/255.)
  mf=mf[...,None];out[...,:3]=out[...,:3]*(1-mf)+src[...,:3].astype(np.float32)*mf
  a=cv2.GaussianBlur(Pn.astype(np.float32),(0,0),1.0)[...,None]*(src[...,3:4]/255.)
  out[...,:3]=out[...,:3]*(1-a)+src[...,:3].astype(np.float32)*a
  Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA').save(f'tuig/v2/{SET}_fix/{SET}_{i:02d}.png')
