import sys;sys.path.insert(0,'/tmp/bouw')
from lib import *
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(0)
def een(f):
    O_=cv2.imread(f'/tmp/kand/ba/{f:03d}.png'); F=sleutel(O_,True); h,s,v=hsv(F); a=F[...,3]>40; g=(h>35)&(h<88)&(s>90)&(v>45)&a
    n,L,S,C=cv2.connectedComponentsWithStats(g.astype(np.uint8)); gr=np.zeros_like(g)
    for k in range(1,n):
        if S[k,4]>60: gr|=L==k
    ys,xs=np.where(gr); ex=int(xs.max()); ey=float(ys[xs>ex-30].mean())
    # zwarte rand van de stok hoort bij het gat
    d=cv2.dilate(gr.astype(np.uint8),np.ones((7,7)))>0; gat=gr|(d&(v<75)&(F[...,2]<F[...,0]*1.6+30))|(cv2.dilate(gr.astype(np.uint8),np.ones((3,3)))>0)
    blauw=a&~d&(F[...,0]>F[...,2]*1.15); y0,y1=int(ey)-26,int(ey)+26
    def rand(y): q=np.where(blauw[y,ex-150:ex+60])[0]; return q.min()+ex-150 if len(q) else ex-20
    r0=np.median([rand(y0-k) for k in range(8)]); r1=np.median([rand(y1+k) for k in range(8)]); r1=min(max(r1,r0-25),r0+40) if f>=60 else r1
    U_=np.zeros_like(F); X=np.arange(F.shape[1])[None]; R=np.interp(np.arange(F.shape[0]),[y0,y1],[r0,r1])[:,None]+(2 if f>=60 else 0); m=gat&(X>=R); U_[m]=(58,28,22,255)
    F[gat,3]=0; F[(X<ex-140)&(np.abs(np.arange(F.shape[0])[:,None]-ey)<34)&(F[...,3]<256)&~((F[...,2]>F[...,0]*1.3)&(v>40)),3]=0
    if f>=200:      # in deze clip bleef de zwarte rand van de stok als dunne streep staan, links van zijn handen
        q=(F[...,3]>0).astype(np.uint8); dun=q&(1-cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((9,5)))); dun[:,ex-60:]=0; dun[:int(ey)-40]=0; dun[int(ey)+40:]=0; F[dun>0,3]=0
    n,L,S,C=cv2.connectedComponentsWithStats((F[...,3]>40).astype(np.uint8)); F[~np.isin(L,[k for k in range(1,n) if S[k,4]>150]),3]=0
    cv2.imwrite(f'bk/{f:03d}.png',F.astype(np.uint8)); cv2.imwrite(f'bk/u{f:03d}.png',U_.astype(np.uint8))
    yy=np.where((F[...,3]>120).any(1))[0]; h,s,v=hsv(F); w=(F[...,3]>200)&(v>170)&(s<70); w[230:]=0; n,L,S,C=cv2.connectedComponentsWithStats(cv2.dilate(w.astype(np.uint8),np.ones((3,3)))); o=sorted([[float(q) for q in C[k]]+[int(S[k,4])] for k in range(1,n) if S[k,4]>25],key=lambda q:-q[2])[:4]
    return f,dict(e=[ex,ey],top=int(yy.min()),gr=int(yy.max()),oog=o)
def val(f):
    i=cv2.imread(f'/tmp/spel/enemies/bandiet/dood/dood_{f:02d}.png',-1)
    n,L,S,_=cv2.connectedComponentsWithStats((i[...,3]>30).astype(np.uint8)); K=[k for k in range(1,n) if S[k,4]>5000]
    if f>=30: i[~np.isin(L,K),3]=0
    cv2.imwrite(f'bk/d{f:02d}.png',i); return f,int(np.where((i[...,3]>120).any(1))[0].max()),n
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: o=dict(ex.map(een,[*range(145),*range(200,345)]))      # 200 en verder: de clip met pijn (bandiet_pijn), op de maat van de eerste gelegd; print(list(ex.map(val,range(29,63))))
    json.dump(o,open('bk/info.json','w')); print({k:v for k,v in o.items() if k in(41,55,64,70,78,110)})
    r=[]
    for f in(20,41,56,62,70,110):
        i=cv2.imread(f'bk/{f:03d}.png',-1)[180:420,430:800].astype(float); u=cv2.imread(f'bk/u{f:03d}.png',-1)[180:420,430:800].astype(float); b=np.full(i.shape[:2]+(3,),(150,200,160.))
        for q in(u,i): A=q[...,3:]/255; b=q[...,:3]*A+b*(1-A)
        r.append(b.astype(np.uint8))
    T=np.hstack(r[:3]); T=np.vstack([T,np.hstack(r[3:])])
    def raster(p,x0,y0,w,h,z):
        i=cv2.imread(p,-1).astype(float)[y0:y0+h,x0:x0+w]; A=i[...,3:]/255; b=cv2.resize((i[...,:3]*A+np.array([150,200,160.])*(1-A)).astype(np.uint8),None,fx=z,fy=z)
        for x in range((-x0)%50,w,50): cv2.line(b,(int(x*z),0),(int(x*z),h*z),(255,255,255),1); cv2.putText(b,str(x0+x),(int(x*z)+1,10),0,.35,(0,0,255),1)
        for y in range((-y0)%50,h,50): cv2.line(b,(0,int(y*z)),(w*z,int(y*z)),(255,255,255),1); cv2.putText(b,str(y0+y),(1,int(y*z)+11),0,.35,(0,0,255),1)
        cv2.putText(b,p[-7:-4],(w*z-50,20),0,.6,(0,0,0),2); return cv2.resize(b,(370,370))
    H=[raster(f'bk/{f:03d}.png',600,40,185,185,2) for f in(70,110,130)]; D=[raster(f'bk/d{f:02d}.png',230,0,185,185,2) for f in(30,34,38)]; E=[raster(f'bk/d{f:02d}.png',260,210,200,200,2) for f in(42,46,62)]
    cv2.imwrite('/tmp/v2.png',np.vstack([T]+[np.hstack(q) for q in(H,D,E)]))
