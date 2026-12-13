import sys, numpy as np, cv2
sys.path.insert(0,'scripts')
from tuigkit import *
from PIL import Image
SET=sys.argv[1];N=int(sys.argv[2])
def ld(s,i): return np.array(Image.open(f'amir/enemies/hyena/{s}/{s}_{i:02d}.png').convert('RGBA'))
def gr(o): 
  g=cv2.cvtColor(o[...,:3],cv2.COLOR_RGB2GRAY);g[o[...,3]<128]=0;return g
ring,l1,l2,b1,b2=delen()
o0=ld('loop',0);g0=gr(o0)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_ULTRAFAST)
dis.setFinestScale(0);dis.setGradientDescentIterations(25);dis.setPatchSize(12);dis.setPatchStride(4)
# gebied onder elke band, iets verbreed (vacht naast de band)
reg={nm:cv2.dilate(m.astype(np.uint8),K(14))>0 for nm,m in (('b1',b1),('b2',b2))}
res=[]
for i in range(N):
  gi=gr(ld(SET,i))
  f=dis.calc(g0,gi,None)
  row=[]
  for nm in ('b1','b2'):
    m=reg[nm]&(o0[...,3]>128);ys,xs=np.nonzero(m)
    P=np.column_stack([xs,ys]).astype(np.float32);Q=P+f[ys,xs]
    M,inl=cv2.estimateAffinePartial2D(P,Q,method=cv2.RANSAC,ransacReprojThreshold=3)
    row.append(M)
  res.append(row)
res=np.array(res)  # N,2,2,3
np.save(f'tuig/v2/flow_{SET}.npy',res)
for i in range(N):
  s=[ (res[i,k][:,:2]@np.array(c)+res[i,k][:,2]).round(1) for k,c in ((0,(384,183)),(1,(550,220)))]
  print(i,s[0],s[1],np.degrees(np.arctan2(res[i,0][1,0],res[i,0][0,0])).round(1))
