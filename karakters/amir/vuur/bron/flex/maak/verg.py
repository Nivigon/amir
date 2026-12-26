import cv2,numpy as np,json
import v6
from bouw3 import J
R='/home/claude/flexbouw/karakters/amir/vuur/'; vel=cv2.imread(R+'rust.png',-1); e=J['sets']['rust']['b'][0]
def cv(L,dx=0,s=.583,dy=0):
    M=np.float32([[s,0,224+dx-560*s],[0,s,350+dy-701*s]]); a=L['im'].astype(np.float32); p=np.dstack([a[...,:3]*a[...,3:]/255,a[...,3:]]); p=cv2.GaussianBlur(p,(0,0),.45); return cv2.warpAffine(p,M,(440,370),flags=cv2.INTER_CUBIC)
def op(C,p): return C*(1-p[...,3:]/255)+p[...,:3]
C=np.full((370,440,3),120.,np.float32); b=np.zeros((370,440,4),np.float32); x,y,w,h,X,Y=e['l']; X,Y=round(X),round(Y); q=vel[y:y+h,x:x+w].astype(np.float32); b[Y:Y+h,X:X+w]=np.dstack([q[...,:3]*q[...,3:]/255,q[...,3:]])
if __name__=='__main__':
    A=cv(v6.B('A0')); Bq=cv(v6.B('B80')); ov=op(C,b)*.5+op(C,A)*.5
    r=np.hstack([z[60:,120:340] for z in(op(C,b),op(C,A),op(C,Bq),ov)]); cv2.imwrite('/tmp/v.png',cv2.resize(r,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
    for n,p in(('rust',b),('A0',A),('B80',Bq)):
        m=p[...,3]>120; ys=np.where(m.any(1))[0]; xs=np.where(m[ys[0]+30])[0]; print(n,ys.min(),ys.max(),np.where(m.any(0))[0][[0,-1]],'hoofd',np.ptp(xs))
