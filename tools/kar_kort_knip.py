# Gebruik: python3 tools/kar_kort_knip.py in.png uit.png 490:880 1350:1760  (de lege kar 0e5a5fda: platform en dissel)
# Korter onderstel: knipt een verticale strook uit platform en dissel (beide horizontaal hout), met een zachte naad.
import cv2,numpy as np,sys
def knip(im,a,b,k=8):
    L=im[:,:a+k].astype(np.float32);R=im[:,b-k:].astype(np.float32)
    w=np.linspace(1,0,2*k)[None,:,None]
    mid=L[:,a-k:a+k]*w+R[:,:2*k]*(1-w)
    return np.concatenate([L[:,:a-k],mid,R[:,2*k:]],1).astype(np.uint8)
im=cv2.imread(sys.argv[1],cv2.IMREAD_UNCHANGED)
for a,b in sorted([tuple(map(int,s.split(':'))) for s in sys.argv[3:]],reverse=True): im=knip(im,a,b)
cv2.imwrite(sys.argv[2],im);print(im.shape)
