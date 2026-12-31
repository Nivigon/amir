import sys;sys.path.insert(0,'/tmp/bouw')
from lib import *
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(0); Zk=VU7['zones']
VR={}; N_=('g5','g6','g7','g8')
def basis(m,f):
    im=cv2.imread(f'/tmp/kand/{m}/{f:03d}.png'); F=sleutel(im); h,s,v=hsv(F)
    if m in N_: b_=im.astype(float); pp=(np.minimum(b_[...,0],b_[...,2])-b_[...,1]>45)&(np.arange(F.shape[0])[:,None]>585); pp=cv2.dilate(pp.astype(np.uint8),np.ones((3,3)))>0; F[...,3]=np.where(pp,0,F[...,3])
    a=F[...,3]>40; Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]
    ys,xs=np.where(a); top=ys.min(); bot=ys.max(); H=520.  # figuurmaat
    groen=a&(h>42)&(h<84)&(s>85)&(v>32)
    broek=a&(h>=99)&(h<125)&(s>110)&(v>40); band=a&(h>=84)&(h<104)&(s>90)&(v>120)&(cv2.dilate((a&(h<14)&(s>60)).astype(np.uint8),np.ones((25,25)))>0)
    # sjerp ligt tegen de broek of gele doek; stok is recht en smal en buiten
    n,L,S,C=cv2.connectedComponentsWithStats(cv2.dilate(groen.astype(np.uint8),np.ones((3,3)))); stok=np.zeros(a.shape,bool); info=None; best=0
    for k in range(1,n):
        if S[k,4]<60: continue
        yy,xx=np.where((L==k)&groen); 
        if len(yy)<40: continue
        (cx,cy),(w,hh),_=cv2.minAreaRect(np.column_stack([xx,yy]).astype(np.float32)); l,b=max(w,hh),min(w,hh)
        if b<28 and l>28 and l>2.4*b and abs((h[(L==k)&groen]).mean()-60)<14:
            stok|=(L==k)&groen
            if l>best: best=l; p=np.column_stack([xx,yy]).astype(float); mu=p.mean(0); d=np.linalg.svd(p-mu,full_matrices=False)[2][0]; t=(p-mu)@d; info=[*(mu+d*t.min()),*(mu+d*t.max())]
    return F,h,s,v,a,groen,broek,band,stok,info,Y,top,bot
def doe(m,f,uit=True):
    F,h,s,v,a,groen,broek,band,stok,info,Y,top,bot=basis(m,f)
    sjerp=groen&~stok
    geel=a&(h>=17)&(h<36)&(s>95)&(v>95)&(Y<top+330); geel|=a&(h>=12)&(h<36)&(s>120)&(v>55)&(cv2.dilate(groot(geel,60).astype(np.uint8),np.ones((9,9)))>0)&(Y<top+330)
    geel=groot(geel,60); wit=a&(s<75)&(v>120)&(cv2.dilate(geel.astype(np.uint8),np.ones((13,13)))>0)&(Y>top+100)
    zoom=a&(h>=4)&(h<17)&(s>165)&(v>120)&(Y>top+250); zoom|=(m=='g7')&a&(h>=3)&(h<22)&(s>140)&(v>125)&(Y>top+170)&(np.mgrid[0:a.shape[0],0:a.shape[1]][1]>640); band=groot(band,60)&(Y>top+(8 if m in N_ else 90))
    # band los van broek: lichter blauw
    band&=(v>150)|(h<101)
    Z=np.zeros(a.shape,np.uint8)
    if m=='g7': oranje=a&(h>=5)&(h<19)&(s>150)&(v>120)&(Y<top+215); oranje=cv2.morphologyEx(oranje.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0; oranje=cv2.dilate(oranje.astype(np.uint8),np.ones((3,3)))>0; oranje&=a&(h<20)&(v>70); wit|=oranje; geel&=~oranje
    for k,mm in ((1,groot(broek,40)),(2,geel),(3,sjerp|zoom),(4,wit),(5,band)): Z[mm]=k
    hd=(h<15)&(v<150)&(Z==0); F[...,1]=np.where(hd,F[...,1]*1.12,F[...,1]); F[...,0]=np.where(hd,F[...,0]*1.03,F[...,0])
    if m in N_:
        rz=(h>136)&(h<174)&(v>105)&a&(Z==0)|(h>136)&(h<174)&(v>105)&(Z==4); g_=F[...,:3].min(2); F[rz,:3]=(F[rz,:3].max(1)*.93)[:,None]
    R=F.copy(); mx=F[...,:3].max(2)
    for k in range(1,6):
        mm=Z==k
        if mm.sum()<30: continue
        vr=VR.get(k) or np.percentile(mx[mm],60)
        if not uit: VR[k]=float(vr)
        R[mm,:3]=np.minimum(255,np.array(Zk[k-1][::-1],np.float32)*np.clip(mx[mm]/vr,.12,1.4)[:,None])
    if m!='g1':
        hd2=((h<16)|(h>174))&(Z==0)&a; R[...,1]=np.where(hd2,R[...,1]*1.13,R[...,1])
    if stok.any():
        d=cv2.dilate(stok.astype(np.uint8),np.ones((9,9)))>0; huid=groot((h<14)&(s>60)&(v>45)&(v<150)&a,400); weg=d&~(cv2.dilate(huid.astype(np.uint8),np.ones((3,3)))>0)&(Z!=1); weg|=stok; R[weg,3]=0
        q=(R[...,3]>60).astype(np.uint8); n,L,S,_=cv2.connectedComponentsWithStats(q); k=1+S[1:,4].argmax(); R[...,3]*=cv2.dilate((L==k).astype(np.uint8),np.ones((3,3)))
    ys,xs=np.where(sjerp&(Y<top+330)); hb=np.where((R[...,3]>100))[0].max()
    kop=(h<16)&a&(Y<top+90); xh=np.where(kop)[1]
    return R,dict(stok=info,sj=[float(np.median(xs)),float(np.median(ys))] if len(xs) else None,gr=int(hb),top=int(top),kop=[float(xh.min()),float(xh.max())])
def werk(q):
    m,f=q; R,i=doe(m,f); cv2.imwrite(f'/tmp/bouw/a{m}/{f:03d}.png',R.astype(np.uint8)); return m,f,i
if __name__=='__main__':
    doe('g1',0,False); print(VR); A=[q for q in sys.argv[1:]] or ['g1','g2']; J_=[(m,f) for m in A for f in range(145)]; out={m:{} for m in A}
    with ProcessPoolExecutor(4) as ex:
        for m,f,i in ex.map(werk,J_,chunksize=8): out[m][f]=i
    for m in A: json.dump(out[m],open(f'/tmp/bouw/a{m}/info.json','w'))
    r=[]
    FR={'g1':(0,28,44,60,76,84,92,98,104,108),'g2':(0,16,24,28,34,38,46,56,70,88,96,103,109,115)}
    for m in A:
        for f in FR.get(m,range(0,145,8)):
            i=cv2.imread(f'/tmp/bouw/a{m}/{f:03d}.png',-1).astype(np.float32); A_=i[...,3:]/255; b=(i[...,:3]*A_+np.array([150,200,160])*(1-A_)).astype(np.uint8)
            I=out[m][f]
            if I['stok']: e=I['stok']; cv2.line(b,(int(e[0]),int(e[1])),(int(e[2]),int(e[3])),(0,0,255),2)
            b=cv2.resize(b[100:680,150:1230],None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA); cv2.putText(b,m+' '+str(f),(4,20),0,.6,(0,0,0),2); r.append(b)
    while len(r)%4: r.append(r[0]*0)
    cv2.imwrite('/tmp/v.png',np.vstack([np.hstack(r[k:k+4]) for k in range(0,len(r),4)]))
