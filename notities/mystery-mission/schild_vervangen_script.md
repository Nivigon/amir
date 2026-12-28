# Script: nieuw schild op alle standen van de schildbandiet (28-12-2026)

D is het Grok-vel (schilden op magenta), B de map lagen/schild uit de repo. Paden zijn van de sessie: aanpassen. Gebruik voor het echte werk het originele Grok-bestand in plaats van een schermbeeld. Zie overdracht.md.

```python
import json,glob,os
from PIL import Image
import numpy as np,cv2
from scipy.optimize import minimize
D='/tmp/claude-tool-results/1841396d-cd97-54b4-9353-4dd0b98e44fe/mcp-claude-in-chrome-blob-1798420363863-2d7df3-dd7fdba1.jpg'
B='/tmp/sch/enemies/schildbandiet/lagen/schild/'
g=np.array(Image.open(D).convert('RGB'))[:,:1520]
f=g.astype(int); mg=np.minimum(f[...,0],f[...,2])-f[...,1]
m=(mg<120).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
k,l,s,_=cv2.connectedComponentsWithStats(m)
ids=[i for i in range(1,k) if s[i,4]>50000]; ids.sort(key=lambda i:s[i,0]); print([s[i].tolist() for i in ids])
W,H=320,650; T=[]
for i in ids:
    x,y,w,h=s[i,:4]; mk=(l==i).astype('uint8'); cs,_=cv2.findContours(mk,0,1); mk[:]=0; cv2.drawContours(mk,cs,-1,1,-1)
    tex=g.copy(); inn=cv2.erode(mk,np.ones((5,5)))
    tex=cv2.inpaint(tex[y-20:y+h+20,x-20:x+w+20],(1-inn[y-20:y+h+20,x-20:x+w+20]),3,cv2.INPAINT_TELEA) if y>=20 and x>=20 else None
    T.append((tex,mk[y-20:y+h+20,x-20:x+w+20]))
def norm(i):
    t,mk=T[i]; h,w=mk.shape
    M=np.float32([[W/(w-40),0,40-20*W/(w-40)],[0,H/(h-40),40-20*H/(h-40)]])
    return cv2.warpAffine(t,M,(W+80,H+80),borderMode=cv2.BORDER_REPLICATE,flags=cv2.INTER_AREA),cv2.warpAffine(mk,M,(W+80,H+80))
N=[norm(i) for i in range(3)]
src=np.float32([[40,40],[W+40,40],[W+40,H+40],[40,H+40]]); base=N[1][1].astype('float32')
out={}; iou=[]
for n in range(0,81,3):
    a=np.array(Image.open(B+f'schild_{n:03d}.png').convert('RGBA')); h,w=a.shape[:2]; P=30
    al=np.pad((a[...,3]>128).astype('float32'),P)
    r=cv2.minAreaRect(np.argwhere(al>0)[:,::-1].astype('float32')); q=cv2.boxPoints(r)
    q=q[np.argsort(q[:,1])]; top=q[:2][np.argsort(q[:2,0])]; bot=q[2:][np.argsort(q[2:,0])]
    q0=np.float32([top[0],top[1],bot[1],bot[0]])
    sm=cv2.GaussianBlur(al,(5,5),0)
    def cost(p):
        M=cv2.getPerspectiveTransform(src,p.reshape(4,2).astype('float32')); z=cv2.warpPerspective(base,M,(al.shape[1],al.shape[0]))
        return np.abs(cv2.GaussianBlur(z,(5,5),0)-sm).sum()/al.sum()
    best=None
    x0=q0.ravel().astype(float)
    for it in range(4):
        S=np.vstack([x0,x0+np.eye(8)*(14/(it+1))]); R=minimize(cost,x0,method='Nelder-Mead',options=dict(initial_simplex=S,maxiter=900,xatol=.1,fatol=1e-4)); x0=R.x
    M=cv2.getPerspectiveTransform(src,x0.reshape(4,2).astype('float32'))
    z=cv2.warpPerspective(base,M,(al.shape[1],al.shape[0]))>.5; iou.append((n,round(float((z&(al>0)).sum()/(z|(al>0)).sum()),3))); out[n]=M
print(iou)
# helderheid: verhouding tot het rechte schild
def lum(a): v=a[a[...,3]>200][:,:3]; return np.median(v.sum(1))
L0=lum(np.array(Image.open(B+'schild_057.png').convert('RGBA')))
for v,naam in enumerate(['1_ijzer','2_rood','3_huid']):
    os.makedirs(f'/tmp/sch/nieuw/{naam}',exist_ok=True)
    for n in range(0,81,3):
        fa=np.array(Image.open(B+f'schild_{n:03d}.png').convert('RGBA')); r=lum(fa)/L0
        for d in range(3):
            a=np.array(Image.open(B+f'schild_{n+d:03d}.png').convert('RGBA')); h,w=a.shape[:2]
            t=cv2.warpPerspective(N[v][0],out[n],(w+60,h+60),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)[30:30+h,30:30+w].astype(float)*r
            al=a[...,3]; dist=cv2.distanceTransform(np.pad((al>128).astype('uint8'),1),cv2.DIST_L2,5)[1:-1,1:-1]
            e=np.clip((3.2-dist)/1.4,0,1)[...,None]; t=t*(1-e)+np.array([24,18,18])*e
            Image.fromarray(np.dstack([t.clip(0,255).astype('uint8'),al]),'RGBA').save(f'/tmp/sch/nieuw/{naam}/schild_{n+d:03d}.png')
S=Image.new('RGB',(12*110,3*3*150),(200,180,150))
for v,naam in enumerate(['1_ijzer','2_rood','3_huid']):
    for j,n in enumerate([57,58,59,0,1,2,15,16,17,24,30,72,39,45,54,60,63,69,75,78,18,21,27,33,46,47,40,41,3,4,5,9,10,11,12,13]):
        a=Image.open(f'/tmp/sch/nieuw/{naam}/schild_{n:03d}.png'); a.thumbnail((105,145)); S.paste(a,(j%12*110,(v*3+j//12)*150),a)
S.save('/tmp/sch/check.png')
```
