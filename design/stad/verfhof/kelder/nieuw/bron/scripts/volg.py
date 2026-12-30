import cv2,glob,numpy as np
F=sorted(glob.glob('bron/*.png'),key=lambda p:p.split('blob-')[1].split('-')[0]);R=[]
for p in F:
    s=cv2.imread(p)
    for i in range(12):
        x,y=(i%6)*256,(i//6)*360;R.append(s[y:y+360,x:x+256])
V=[cv2.imread(f'v/{i:03d}.png') for i in range(1,146)]
f=cv2.SIFT_create(4000);k1,d1=f.detectAndCompute(R[0],None);best=(0,)
for j in (0,1,2):
    k2,d2=f.detectAndCompute(V[j],None);m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.7*b.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([k2[a.trainIdx].pt for a in m]),np.float32([k1[a.queryIdx].pt for a in m]));print(j,int(i.sum()),np.round(M,4).tolist())
    if i.sum()>best[0]:best=(i.sum(),M)
M=best[1];W=[cv2.warpAffine(v,M,(256,360),flags=cv2.INTER_AREA).astype(int) for v in V]
o=[];e=[]
for r in R: d=[np.abs(w-r).mean() for w in W];o.append(int(np.argmin(d)));e.append(round(min(d),1))
print(o,max(e));np.save('volg.npy',o);np.save('M.npy',M)
