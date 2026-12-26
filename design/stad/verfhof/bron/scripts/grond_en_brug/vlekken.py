"""Vage verfvlekken in de grond rond de vijf putten: donkerder en gekleurd, met de korrel van de straat er nog in."""
import cv2,numpy as np
from stof import *
PA=324; V=np.hstack([laad(f'grond/hof_vloer_{i}.png') for i in(1,2,3)]); H,W=V.shape[:2]; Y,X=np.mgrid[0:H,0:W].astype(np.float32); r=np.random.default_rng(12)
PUT=[(3.6274,(92,52,28)),(4.802,(140,66,26)),(5.9773,(196,140,58)),(9.8081,(46,128,186)),(11.0198,(160,74,20))]
n1=ruis(H,W,26,70); n2=ruis(H,W,8,71); C=V[...,:3].copy()
for x,k in PUT:
    cx=(x+.5556-1.0648)*PA; cy=(1.875-1.6914)*PA; m=np.zeros((H,W),np.float32)
    d=np.sqrt(((X-cx)/190)**2+((Y-cy)/76)**2); m=np.maximum(m,np.clip(1.22-d+n1*.10+n2*.05,0,.5)*1.1)          # gemorst langs de rand
    for _ in range(7):                                                                                        # losse spatten naar voren
        a=r.uniform(.12,.88)*np.pi; f=r.uniform(1.04,1.5); px,py=cx+np.cos(a)*190*f,cy+np.sin(a)*78*f; b=r.uniform(9,30); e=np.sqrt(((X-px)/b)**2+((Y-py)/(b*.36))**2); m=np.maximum(m,np.clip((1.15-e+n2*.22)*2.2,0,1)*r.uniform(.3,.55))
    m*=np.clip((H-16-Y)/60,0,1)*np.clip((Y+30)/40,0,1); L=C.mean(2,keepdims=True)/150.; doel=np.array(k,np.float32)*(.35+.75*L); C=C*(1-m[...,None])+doel*m[...,None]
V[...,:3]=C; g=np.linspace(0,W,4).astype(int)
for i in range(3):
    o=V[:,g[i]:g[i+1]]; bew(f'grond/vloer_vlek_{i+1}.png',o); cv2.imwrite(f'wt/design/stad/verfhof/hof/hof_vloer_{i+1}.webp',cv2.imread(f'grond/vloer_vlek_{i+1}.png',-1),[cv2.IMWRITE_WEBP_QUALITY,92])
