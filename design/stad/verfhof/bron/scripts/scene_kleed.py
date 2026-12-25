import cv2,numpy as np
def L(p):
    o=cv2.imread(p,-1).astype(np.float32); o[...,:3]*=o[...,3:]/255; return o
def S(o,f): return cv2.resize(o,None,fx=f,fy=f,interpolation=cv2.INTER_AREA)
def op(B,o,x,y,sch=0):
    x,y=int(round(x)),int(round(y)); h,w=o.shape[:2]
    if sch:
        m=np.zeros(B.shape[:2],np.float32); xx,yy=x+7,y+7; hh=min(h,B.shape[0]-yy); m[yy:yy+hh,xx:xx+w]=o[:hh,:,3]/255*sch; m=cv2.GaussianBlur(m,(0,0),5); B[...,:3]*=(1-m*(B[...,3]>250))[...,None]
    a=o[...,3:]/255; B[y:y+h,x:x+w]=B[y:y+h,x:x+w]*(1-a)+o
K='los/aankleding/'
# toren: 343 px per Amir, in het spel 1,2 keer; dus 286 px per Amir in de plaat
T=L('los/verftoren.png'); pa=343/1.2
stok=S(L(K+'doekstok.png'),440/985); py=622; op(T,stok,421-220,py)
b=.30*pa; xs=np.linspace(213+24,630-24-b,4)
for x,i in zip(xs,(1,2,4,6)):
    d=L(K+f'verfdoek_{i}.png'); d=S(d,b/d.shape[1]); op(T,d,x,py+2)
r=L(K+'droogrek.png'); r=S(r,.92*pa/r.shape[0]); op(T,r,421-r.shape[1]/2,T.shape[0]-r.shape[0]-14,.35)
cv2.imwrite('los/tmp_toren_kleed.png',np.dstack([np.where(T[...,3:]>0,T[...,:3]*255/np.maximum(T[...,3:],1),0),T[...,3]]).clip(0,255).astype(np.uint8))
# tempel: 324,3 px per Amir, met ruimte erboven voor de zon
P=L('los/tmp_zon_dicht.png'); a=P[...,3:]; pa=324.3; UP=230; Q=np.zeros((P.shape[0]+UP,P.shape[1],4),np.float32); Q[UP:]=L('los/tmp_zon_dicht.png')
z=L(K+'tempel_zon.png'); z=S(z,.62*pa/z.shape[0]); op(Q,z,508-z.shape[1]/2,UP+14-z.shape[0]+4)
v=L(K+'vuurschaal.png'); v=S(v,.62*pa/v.shape[1])
for cx in(205,792): op(Q,v,cx-v.shape[1]/2,Q.shape[0]-v.shape[0],.4)
f=L('nw/design__fakkel__frame_01.png'); print('fakkel',f.shape)
cv2.imwrite('los/tmp_tempel_kleed.png',np.dstack([np.where(Q[...,3:]>0,Q[...,:3]*255/np.maximum(Q[...,3:],1),0),Q[...,3]]).clip(0,255).astype(np.uint8)); print(Q.shape,T.shape)
