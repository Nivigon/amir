# Zet het fijnste detail van het Grok-origineel terug in een plaat die uit een schermopname kwam.
# Vorm, rand (alfa) en kleur van de plaat blijven; alleen wat fijner is dan ongeveer 2 px komt uit het origineel.
import cv2,glob,numpy as np,os,sys
O={os.path.basename(p).split('_grok')[0]:cv2.imread(p) for p in glob.glob('/home/claude/orig/*/*.jpg')}
S=cv2.SIFT_create(6000,contrastThreshold=.015); K={n:S.detectAndCompute(cv2.cvtColor(o,6),None) for n,o in O.items() if n in('tempeldeuren','verfdoeken','droogrek_zon_vuurschaal','verfput')}
def blur(i,a,s): return cv2.GaussianBlur(i*a[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(a,(0,0),s),1e-3)[...,None]
os.makedirs('/home/claude/det/nieuw',exist_ok=True)
for p in sorted(glob.glob('/home/claude/det/oud/*.png')):
    n=os.path.basename(p); q=cv2.imread(p,-1)
    if q is None or q.shape[-1]!=4: continue
    a=q[...,3]/255.; g=(cv2.cvtColor(q[...,:3],6)*a+255*(1-a)).astype(np.uint8); k,d=S.detectAndCompute(g,None); best=None
    if d is None or len(k)<12: print(n,'-'); continue
    for on,(ok,od) in K.items():
        m=[u for u,v in cv2.BFMatcher().knnMatch(d,od,k=2) if u.distance<.75*v.distance]
        if len(m)<10: continue
        A,i=cv2.estimateAffine2D(np.float32([k[u.queryIdx].pt for u in m]),np.float32([ok[u.trainIdx].pt for u in m]),ransacReprojThreshold=1.2,maxIters=8000)
        if A is not None and (best is None or i.sum()>best[0]): best=(int(i.sum()),on,A)
    if not best or best[0]<14: print(n.ljust(40),'geen match',best and best[:2]); continue
    c,on,A=best; h,w=a.shape; sx=np.hypot(A[0,0],A[1,0]); sy=np.hypot(A[0,1],A[1,1]); src=O[on].astype(np.float32)
    if max(sx,sy)>1.05: src=cv2.GaussianBlur(src,(0,0),sigmaX=max(.01,.45*np.sqrt(max(sx*sx-1,1e-4))),sigmaY=max(.01,.45*np.sqrt(max(sy*sy-1,1e-4))))
    o=cv2.warpAffine(src,A,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderValue=(255,255,255)); P=q[...,:3].astype(np.float32)
    # fijn bijstellen: kleine verschuiving
    vol=(a>.98).astype(np.uint8); kern=cv2.erode(vol,np.ones((5,5),np.uint8),borderValue=0).astype(np.float32)
    if kern.sum()<400: print(n,'te klein'); continue
    G=lambda i,s1,s2:blur(i,kern,s1)-blur(i,kern,s2)
    b1,b2=G(P,1.6,5),G(o,1.6,5); M=kern>0; cor=np.corrcoef(b1[M].ravel(),b2[M].ravel())[0,1]
    gain=np.array([np.clip((b1[...,c_][M]*b2[...,c_][M]).sum()/max((b2[...,c_][M]**2).sum(),1),0,1.6) for c_ in range(3)])
    if cor<.8: print(n.ljust(40),on,c,'cor %.2f, overgeslagen'%cor); continue
    zacht=cv2.GaussianBlur(cv2.erode(vol,np.ones((7,7),np.uint8),borderValue=0).astype(np.float32),(0,0),1)[...,None]
    if cor<.95:                                      # stukken die na Grok zijn bijgewerkt: alleen waar het beeld nog gelijk is
        ver=np.abs(blur(P,kern,3)-blur(o,kern,3)).max(2); zacht=zacht*cv2.GaussianBlur((ver<14).astype(np.float32),(0,0),3)[...,None]
    N=P+((o-blur(o,kern,1.6))*gain-(P-blur(P,kern,1.6)))*zacht
    L=lambda i:cv2.Laplacian(cv2.cvtColor(i.clip(0,255).astype(np.uint8),6).astype(np.float32),5)[M].std()
    r=q.copy(); r[...,:3]=N.clip(0,255).round(); cv2.imwrite('/home/claude/det/nieuw/'+n,r)
    print(n.ljust(40),on,c,'maat %.2f/%.2f'%(sx,sy),'cor %.2f'%cor,'gain',gain.round(2),'detail +%.0f%%'%(100*(L(N)/L(P)-1)))
