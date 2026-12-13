import numpy as np, cv2
from PIL import Image
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def romp(alpha,r=42):
  S=(alpha>128).astype(np.uint8)
  return S,cv2.morphologyEx(S,cv2.MORPH_OPEN,K(r))
def delen():
  t=np.array(Image.open('tuig/tuig00.png'))
  a=t[...,3]>20
  yy,xx=np.mgrid[:470,:940]
  ring=((xx-410)**2+(yy-70)**2<26**2)&(yy<93)
  b1=a&(xx<470)&~ring; b2=a&(xx>=470)
  def laag(m):
    u=t.copy();u[...,3]=(u[...,3]*m).astype(np.uint8);return u
  return laag(ring),laag(b1),laag(b2),b1,b2
def as_(m):
  ys,xs=np.nonzero(m);P=np.column_stack([xs,ys]).astype(float);c=P.mean(0)
  w,v=np.linalg.eigh(np.cov((P-c).T));d=v[:,1]
  if d[1]<0:d=-d   # wijst omlaag
  return c,d
def uitgang(T,c,d,maxl=400):
  # loop vanaf c langs d tot buiten T; subpixel via laatste binnen
  p=c.copy();last=None
  for s in np.arange(0,maxl,0.5):
    q=c+s*d;x,y=int(round(q[0])),int(round(q[1]))
    if x<0 or y<0 or x>=T.shape[1] or y>=T.shape[0] or not T[y,x]: return q
  return c+maxl*d
