# web.webp en web_zacht.webp: het net van licht dat rimpels maken (caustieken), een naadloze tegel van 256 px, helemaal uitgerekend
import numpy as np, scipy.ndimage as nd
from PIL import Image
N=256;r=np.random.RandomState(4);P=r.rand(22,2)*N;y,x=np.mgrid[:N,:N].astype(float)
w=lambda k,f:6*np.sin(2*np.pi*(k*x+f*y)/N+k)+4*np.sin(2*np.pi*(f*x-k*y)/N+2*f)
X=x+w(1,2);Y=y+w(2,1);D=np.stack([np.hypot((X-p[0]+N/2)%N-N/2,(Y-p[1]+N/2)%N-N/2) for p in P]);D.sort(0)
e=D[1]-D[0];c=nd.gaussian_filter(np.exp(-e/3.2)+.35*np.exp(-e/10),1.1,mode='wrap');c=np.clip(c/c.max()*1.15,0,1)**1.2
q=np.zeros((N,N,4),np.uint8);q[...,:3]=[170,232,226];q[...,3]=c*255;Image.fromarray(q).save('web.webp',quality=82)
z=nd.gaussian_filter(q[...,3].astype(float),5,mode='wrap');q[...,:3]=[150,220,216];q[...,3]=(z-z.min())/(z.max()-z.min())*255;Image.fromarray(q).save('web_zacht.webp',quality=80)
