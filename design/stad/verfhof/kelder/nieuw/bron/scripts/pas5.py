import cv2,glob,numpy as np,os
for n in ('tafel','doeken','rat','wortels'):
    s=cv2.imread(glob.glob(f'negen_scherm/{n}_*.jpg')[0]);o=cv2.imread(glob.glob(f'orig/{n}_grok_*.jpg')[0])
    f=cv2.SIFT_create(4000);k1,d1=f.detectAndCompute(cv2.cvtColor(s,6),None);k2,d2=f.detectAndCompute(cv2.cvtColor(o,6),None)
    m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.7*b.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([k2[a.trainIdx].pt for a in m]),np.float32([k1[a.queryIdx].pt for a in m]),ransacReprojThreshold=1.5)
    q=cv2.warpAffine(o,M,(s.shape[1],s.shape[0]),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    g=glob.glob(f'negen_scherm/{n}_*.jpg')[0].split('/')[1]
    if os.path.exists('negen/'+g): os.remove('negen/'+g)
    cv2.imwrite('negen/'+g[:-4]+'.png',q);print(n,s.shape,int(i.sum()),np.round(M,3).tolist(),'verschil',np.abs(q.astype(int)-s).mean().round(2))
