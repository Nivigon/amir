import sys, os, numpy as np, cv2
sys.path.insert(0,'scripts')
from tuigkit import *
from PIL import Image
SET=sys.argv[1]; N=int(sys.argv[2])
REN=SET=='ren_lijf'
OFF=[12,12,12,14,6,8,0,0,-4,-17,-24,-30]
def frame(i):
  o=Image.open(f'tuig/v2/{SET}_fix/{SET}_{i:02d}.png').convert('RGBA')
  if REN:
    k=Image.open('amir/enemies/hyena/ren_kop/ren_kop_00.png').convert('RGBA')
    o.alpha_composite(k,(0,OFF[i]))
  return np.array(o)
o0=np.array(Image.open('amir/enemies/hyena/loop/loop_00.png').convert('RGBA'))
S0,T0=romp(o0[...,3])
ring,l1,l2,b1,b2=delen()
ax={}
for nm,m in (('b1',b1),('b2',b2)):
  c,d=as_(m);ax[nm]=(c,d,uitgang(T0,c,-d),uitgang(T0,c,d))
# 1. stijve volg (romp-silhouet) per frame, glad periodiek
gray=lambda o:cv2.GaussianBlur((o[...,3]>128).astype(np.float32)*255,(0,0),3)
g0=gray(o0);mask=np.zeros((470,940),np.uint8);mask[40:280,(380 if REN else 330):620]=1
Rs=[];W=np.eye(2,3,dtype=np.float32)
for i in range(N):
  try: cc,W=cv2.findTransformECC(g0,gray(frame(i)),W.copy(),cv2.MOTION_EUCLIDEAN,(3,400,1e-7),mask,5)
  except cv2.error: pass
  Rs.append(W.copy())
Rs=np.array(Rs)
FL=np.load(f'tuig/v2/flow_{SET}.npy') if os.path.exists(f'tuig/v2/flow_{SET}.npy') else None
# 2. ankers per frame: as door romp, uitgangen op de rompcontour
raw={k:[] for k in ('b1','b2')};Ts=[];Ss=[]
for i in range(N):
  o=frame(i);S,T=romp(o[...,3]);Ts.append(T);Ss.append(S)
  for nm in raw:
    c0,d0,_,_=ax[nm];Wm=FL[i,0 if nm=='b1' else 1] if FL is not None else Rs[i]
    c=Wm[:,:2]@c0+Wm[:,2];d=Wm[:,:2]@d0;d/=np.linalg.norm(d)
    raw[nm].append(np.concatenate([uitgang(T,c,-d),uitgang(T,c,d)]))
# 3. glad in de tijd: periodieke Fourier (3 harmonischen), geen herprojectie (randen via knippen)
def fourier(X,h=3):
  X=np.array(X,float);n=len(X);ph=np.arange(n)/n*2*np.pi
  B=np.column_stack([np.ones(n)]+[f(k*ph) for k in range(1,h+1) for f in (np.cos,np.sin)])
  w=np.ones(n)
  for it in range(4):
    F=B@np.linalg.lstsq(B*w[:,None],X*w[:,None],rcond=None)[0]
    r=np.linalg.norm(X-F,axis=1);w=1/(1+(r/3)**2)
  return F
anker={}
for nm in raw:
  G=fourier(raw[nm]);anker[nm]=[(G[i,:2],G[i,2:]) for i in range(N)]
# ring: rugcontour op de x van band-1-top, glad
A0=ax['b1'][2];top0=T0[:,int(round(A0[0]))].argmax()
rp=[]
for i in range(N):
  x=int(round(anker['b1'][i][0][0]));rp.append([anker['b1'][i][0][0],Ts[i][:,x].argmax()])
RP=fourier(rp)
def band_affien(A0,B0,A,B,over=4):
  # A0->A, B0->B; breedte blijft gelijk; 'over' px voorbij beide uiteinden
  u0=(B0-A0);L0=np.linalg.norm(u0);u0/=L0;n0=np.array([-u0[1],u0[0]])
  u=(B-A);L=np.linalg.norm(u);u/=L;n=np.array([-u[1],u[0]])
  k=(L+2*over)/L0
  M=np.column_stack([u,n])@np.diag([k,1])@np.column_stack([u0,n0]).T
  t=(A-over*u)-M@A0
  return np.hstack([M,t[:,None]]).astype(np.float32)
strip=np.load('tuig/strip.npy')
def verbind(P1,P2,bw=0.7):
  L=int(np.linalg.norm(P2-P1))+4
  tile=np.concatenate([strip,strip[::-1]],0)
  while tile.shape[0]<L: tile=np.concatenate([tile,tile],0)
  v=cv2.resize(tile[:L],(int(round(strip.shape[1]*bw)),L),interpolation=cv2.INTER_AREA)
  h=np.rot90(v,1).copy();H=h.shape[0]
  ang=np.degrees(np.arctan2(P2[1]-P1[1],P2[0]-P1[0]))
  M=cv2.getRotationMatrix2D((0,H/2),-ang,1.0);M[:,2]+=P1-np.array([0,H/2])
  return cv2.warpAffine(h,M,(940,470),flags=cv2.INTER_LINEAR)
# verbindingspunten in band-coordinaten van frame 0
P1_0=np.array([384.,170.]);P2_0=np.array([552.,224.])
def lokaal(P,A,B):
  u=(B-A);L=np.linalg.norm(u);u/=L;n=np.array([-u[1],u[0]]);return np.array([(P-A)@u/L,(P-A)@n])
def wereld(q,A,B):
  u=(B-A);L=np.linalg.norm(u);u/=L;n=np.array([-u[1],u[0]]);return A+q[0]*L*u+q[1]*n
q1=lokaal(P1_0,*ax['b1'][2:]);q2=lokaal(P2_0,*ax['b2'][2:])
os.makedirs(f'tuig/v2/{SET}',exist_ok=True)
info=[]
def over(dst,src):
  a=src[...,3:4]/255.;dst[...,:3]=dst[...,:3]*(1-a)+src[...,:3]*a;dst[...,3:4]=dst[...,3:4]+(255-dst[...,3:4])*a
for i in range(N):
  o=frame(i);S=Ss[i];T=Ts[i]
  lag=np.zeros((470,940,4),np.float32)
  (A1,B1),(A2,B2)=anker['b1'][i],anker['b2'][i]
  M1=band_affien(ax['b1'][2],ax['b1'][3],A1,B1,over=10);M2=band_affien(ax['b2'][2],ax['b2'][3],A2,B2,over=10)
  st=verbind(wereld(q1,A1,B1),wereld(q2,A2,B2)).astype(np.float32)
  w1=cv2.warpAffine(l1,M1,(940,470)).astype(np.float32);w2=cv2.warpAffine(l2,M2,(940,470)).astype(np.float32)
  for L_ in (st,w1,w2): over(lag,L_)
  # alleen op het lijf, en niet boven de rugcontour (daar komen de manen)
  clip=(S>0)&(T>0) if not REN else (S>0)&(T>0)
  # onderkant mag tot de silhouetrand, bovenkant tot de rompcontour
  yy=np.arange(470)[:,None]
  topT=np.where(T.any(0),T.argmax(0),470)[None,:]
  clip=(S>0)&(yy>=topT)&(cv2.dilate(T,K(2))>0)
  lag[...,3]*=clip
  # ring: zelfde stand als band 1 bovenaan
  Mr=band_affien(ax['b1'][2],ax['b1'][3],A1,B1,over=0)
  # ring niet uitrekken: alleen verschuiven en draaien rond A
  u0=ax['b1'][3]-ax['b1'][2];u0/=np.linalg.norm(u0);u=B1-A1;u/=np.linalg.norm(u)
  th=np.arctan2(u[1],u[0])-np.arctan2(u0[1],u0[0]);R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]])
  Pr=np.array([RP[i,0],RP[i,1]-(top0-A0[1])])
  Mr=np.hstack([R,(Pr-R@A0)[:,None]]).astype(np.float32)
  rg=cv2.warpAffine(ring,Mr,(940,470)).astype(np.float32)
  # manen terug over de bandtoppen: silhouetpixels boven de rompcontour
  manen=o.astype(np.float32).copy();manen[...,3]*=((S>0)&(yy<topT))
  over(lag,manen*(lag[...,3:4]>0)) if False else None
  laag=lag.copy();mb=manen.copy();mb[...,3]*=(cv2.dilate((lag[...,3]>10).astype(np.uint8),K(3))>0);over(laag,mb);over(laag,rg)
  Image.fromarray(np.clip(laag,0,255).astype(np.uint8),'RGBA').save(f'tuig/v2/{SET}/laag_{i:02d}.png')
  img=o.astype(np.float32).copy()
  over(img,lag);over(img,manen);over(img,rg)
  Image.fromarray(np.clip(lag,0,255).astype(np.uint8),'RGBA').save(f'tuig/v2/{SET}/banden_{i:02d}.png')
  Image.fromarray(np.clip(rg,0,255).astype(np.uint8),'RGBA').save(f'tuig/v2/{SET}/ring_{i:02d}.png')
  Image.fromarray(np.clip(img,0,255).astype(np.uint8),'RGBA').save(f'tuig/v2/{SET}/samen_{i:02d}.png')
  info.append([*A1,*B1,*A2,*B2])
np.save(f'tuig/v2/{SET}/ankers.npy',np.array(info))
I=np.array(info);d=np.linalg.norm(np.diff(np.vstack([I,I[:1]]),axis=0).reshape(N,4,2),axis=2)
print(SET,'max ankerstap per frame (px):',d.max(1).round(1))
