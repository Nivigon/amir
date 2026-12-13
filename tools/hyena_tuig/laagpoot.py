import sys, os, numpy as np, cv2
sys.path.insert(0,'scripts')
from poten import potmasker
from tuigkit import K
from PIL import Image
SET=sys.argv[1];N=int(sys.argv[2]);REN=SET=='ren_lijf'
OFF=[12,12,12,14,6,8,0,0,-4,-17,-24,-30]
stats=[]
for i in range(N):
  b=Image.open(f'tuig/v2/{SET}_fix/{SET}_{i:02d}.png').convert('RGBA')
  if REN:
    b.alpha_composite(Image.open('amir/enemies/hyena/ren_kop/ren_kop_00.png').convert('RGBA'),(0,OFF[i]))
  o=np.array(b)
  reg,S,T=potmasker(o)
  lag=np.array(Image.open(f'tuig/v2/{SET}/laag_{i:02d}.png')).astype(np.float32)
  # alleen wegsnijden waar een echte omtrek van de poot over de band loopt
  V=o[...,:3].max(-1);lijn=cv2.dilate(((V<75)&(S>0)).astype(np.uint8),K(2))
  band=(lag[...,3]>20).astype(np.uint8)
  hid=(reg>0)&(band>0)
  n,lab,st,_=cv2.connectedComponentsWithStats(hid.astype(np.uint8))
  zicht=band&(~hid)
  zichtd=cv2.dilate(zicht.astype(np.uint8),K(1))
  goed=np.zeros_like(reg)
  for k in range(1,n):
    c=(lab==k)
    rand=c&(zichtd>0)
    if rand.sum()<4: goed[c]=1;continue
    frac=(rand&(lijn>0)).sum()/rand.sum()
    if frac>=0.75: goed[c]=1
  reg=((reg>0)&~(hid&~(goed>0))).astype(np.uint8)
  # rand van de poot 1 px zacht, zodat de poot er netjes overheen ligt
  pm=cv2.GaussianBlur(reg.astype(np.float32),(0,0),0.6)
  pm=np.clip(pm*1.5,0,1)
  ov=(lag[...,3]>20)&(reg>0)
  stats.append(int(ov.sum()))
  lag[...,3]*=(1-pm)
  Image.fromarray(np.clip(lag,0,255).astype(np.uint8),'RGBA').save(f'tuig/v2/{SET}/laagP_{i:02d}.png')
  Image.fromarray((reg*255).astype(np.uint8)).save(f'tuig/v2/{SET}/poot_{i:02d}.png')
print(SET,'tuig-pixels onder poot per frame:',stats)
