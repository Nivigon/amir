# Schilderstijl van Ishmul op een Grok-plaat (kar en varianten): Grok tekent hout altijd met fijne nerf en een
# edit verandert dat niet. Een Kuwahara-filter maakt er rustige geschilderde vlakken van (de nerf weg, de randen
# scherp), en een lichte bleking trekt het hout naar de zongebleekte deuren van Ishmul.
#   python3 tools/kar_stijlfilter.py in.png uit.png [--r 4] [--bleek 1] [--doek tint]
# --doek: kleur licht ongeverfd linnen (huif) om, bijvoorbeeld 'oker' of 'indigo', voor contrast met de leem.
import sys,argparse,cv2,numpy as np
def kuwahara(img,r):
    f=img.astype(np.float32);k=r+1
    m=cv2.blur(f,(k,k));v=(cv2.blur(f*f,(k,k))-m*m).sum(2)
    best=np.full(v.shape,1e9,np.float32);out=np.zeros_like(f);h=r//2
    for dy in (-h,h):
        for dx in (-h,h):
            M=np.roll(m,(dy,dx),(0,1));V=np.roll(v,(dy,dx),(0,1))
            s=V<best;best[s]=V[s];out[s]=M[s]
    return np.clip(out,0,255).astype(np.uint8)
DOEK={'oker':(18,150,200),'indigo':(112,120,150),'rood':(4,140,170)}   # HSV-doel (cv2: H 0..180)
p=argparse.ArgumentParser();p.add_argument('inp');p.add_argument('uit')
p.add_argument('--r',type=int,default=4);p.add_argument('--bleek',type=float,default=0);p.add_argument('--doek')
a=p.parse_args()
im=cv2.imread(a.inp,cv2.IMREAD_UNCHANGED);rgb,al=im[:,:,:3],im[:,:,3]
if a.doek:
    hsv=cv2.cvtColor(rgb,cv2.COLOR_BGR2HSV).astype(np.float32)
    linnen=(hsv[:,:,1]<70)&(hsv[:,:,2]>150)&(al>200)
    linnen=cv2.morphologyEx(linnen.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)).astype(bool)
    h,s,v=DOEK[a.doek];hsv[linnen,0]=h;hsv[linnen,1]=np.maximum(hsv[linnen,1]*1.5,s);hsv[linnen,2]*=v/230
    rgb=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
k=kuwahara(rgb,a.r)
if a.bleek:
    hsv=cv2.cvtColor(k,cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[:,:,1]*=1-0.22*a.bleek;hsv[:,:,2]=np.clip(hsv[:,:,2]*(1+0.10*a.bleek)+10*a.bleek,0,255)
    k=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR)
cv2.imwrite(a.uit,np.dstack([k,al]))
