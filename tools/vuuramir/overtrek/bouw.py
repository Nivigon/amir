'''Grok-beelden (b2/) naar toolbeelden (600x560, grond 501, midden 322): uit/f/<id>.png en uit/deel.json'''
from lijf import *
import json,sys,os
G2=json.load(open('gr2.json')); G3=json.load(open('gr3.json')); R='/home/claude/ag_repo/karakters/amir/beweging/'
F13=1/.62; MID,GR=322,501
sys.path.insert(0,'/home/claude/sl')
def bron(k):
    '''(origineel beeld, matrix bron->G-canvas, matrix bron->tool)'''
    if k[0] in 'snl':
        p=R+(f'sluipen/sluipen_{int(k[1:]):02d}.png' if k[0]=='s' else f'bukken/bukken/bukken_in_{k[1]}.png' if k[0]=='n' else 'bukken/bukken/bukken_hold_1.png')
        w=487 if k[0]=='s' else 530; g=411 if k[0]=='s' else 611
        S=149/113; A=np.float32([[S,0,960-w/2*S],[0,S,900-g*S]]); P=cv2.imread(f'/home/claude/sl/in/P_{k}.png'); G=cv2.imread(f'/home/claude/sl/in/G_{k}.png')
        m=~((P[...,0]>200)&(P[...,2]>200)&(P[...,1]<70)); ys,xs=np.where(m); f=min(1.5,980/(ys.max()-ys.min()),1700/(xs.max()-xs.min()))
        K=cv2.imread(f'/home/claude/sl/in/K_{k}.png'); mk=~((K[...,0]>200)&(K[...,2]>200)&(K[...,1]<70)); ys,xs=np.where(mk); f=min(1.5,980/(ys.max()-ys.min()),1700/(xs.max()-xs.min())); cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2
        B=np.float32([[f,0,960-cx*f],[0,f,540-cy*f]]); M=np.vstack([B,[0,0,1]])@np.vstack([A,[0,0,1]]); s=.45*F13; T=np.array([[s,0,MID-w/2*s],[0,s,GR-g*s],[0,0,1]])
    elif k[0]=='r':
        p=R+f'run/nieuw/ren_ns_{int(k[1:])}.png'; M=np.vstack([G3[k]['M'],[0,0,1]]); s=F13; T=np.array([[s,0,MID-297*s],[0,s,GR-297*s],[0,0,1]])
    elif k[0]=='j': p=G3[k]['bron']; M=np.vstack([G3[k]['M'],[0,0,1]]); s=.45*F13; T=np.array([[s,0,MID-265*s],[0,s,GR-637*s],[0,0,1]])
    else: p=G2[k]['bron']; M=np.vstack([G2[k]['M'],[0,0,1]]); s=F13; T=np.array([[s,0,MID-297*s],[0,s,GR-297*s],[0,0,1]])
    return cv2.imread(p,-1),M,T
def huid(a,m):
    v=a[...,:3].max(2); a[m,:3]=np.array([36,46,80],np.float32)*np.clip(v[m]/190,.25,1.05)[:,None]
def schoon(im,k):
    a=alfa(im); f=im.astype(np.float32); rat=(np.minimum(f[...,0],f[...,2])-f[...,1])/np.maximum(f.max(2),1); a[(rat>.62)]=0
    # kleine gaatjes in het lijf dicht (paars stipje in de wenkbrauw)
    n,l,s,_=cv2.connectedComponentsWithStats((a[...,3]<200).astype(np.uint8))
    for q in range(1,n):
        if s[q,4]<90: m=cv2.dilate((l==q).astype(np.uint8),np.ones((3,3)))>0; a[m]=(16,16,20,255)
    return a
def verwerk(k):
    im=cv2.imread(f'b2/{k}.png')[...,:3].copy(); dood=k[0]=='d'
    LN={'k3':[(408,272,424,298)],'r02':[(322,115,338,137)],'r03':[(338,112,352,138)],'r08':[(312,120,328,149)],'r09':[(332,128,346,160)],'r10':[(382,88,415,127)],'r11':[(314,110,332,143)],'r12':[(260,138,276,173)]}
    for x0,y0,x1,y1 in LN.get(k,[]):
        q=im[y0:y1,x0:x1]; m=np.zeros(im.shape[:2],np.uint8); m[y0:y1,x0:x1]=((q.max(2)<62)|(q[...,0]>q[...,2]+8)).astype(np.uint8); im=cv2.inpaint(im,cv2.dilate(m,np.ones((3,3))),5,cv2.INPAINT_TELEA)
    if k=='r12':   # fakkelarm minder ver gestrekt: de onderarm draait om de elleboog en schuift naar het lijf
        mg=im[5,5].astype(float); m=np.zeros(im.shape[:2],np.uint8); m[195:392,20:236]=255; ar=im.copy(); ar[m==0]=mg; M=cv2.getRotationMatrix2D((240,344),9,1); M[0,2]+=42; M[1,2]-=10
        w=cv2.warpAffine(ar,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_CUBIC,borderValue=tuple(mg)); d=np.abs(w.astype(int)-mg).sum(2)>90; im[195:392,20:236]=mg
        X_=np.mgrid[:im.shape[0],:im.shape[1]][1]; d&=(X_<276); im[d]=w[d]
    a=schoon(im,k); vp=hoek=None
    if not dood:
        import lijf as Lf
        a2=a.copy(); al0=Lf.alfa; Lf.alfa=lambda x:a2; a,z,vp,hoek=lees(f'b2/{k}.png'); Lf.alfa=al0
    else:
        g=grootste(a[...,3]>60); a[cv2.dilate(g.astype(np.uint8),np.ones((3,3)))==0]=0; z=zones(a)
    Y,X=np.mgrid[:a.shape[0],:a.shape[1]]
    # armband op de verre arm (zonder steen) weg
    n,l,s,c=cv2.connectedComponentsWithStats(cv2.dilate(np.isin(z,(6,7)).astype(np.uint8),np.ones((9,9))))
    for q in range(1,n):
        m=l==q
        if (z[m]==7).sum()<25 and s[q,4]>150: mm=m&(np.isin(z,(6,7))|((a[...,:3].max(2)>95)&(a[...,3]>60)&((a[...,:3].max(2)-a[...,:3].min(2))<a[...,:3].max(2)*.45))); huid(a,mm); z[mm]=0
    if k in('r05','k1'): y5=385 if k=='r05' else 484; m=np.isin(z,(3,4))&(Y>y5)&(X>430); a[m,:3]=np.array([232,112,0.])*(a[m,:3].max(1)/255*.75)[:,None]; z[m]=1; m=np.isin(z,(3,4))&(Y>y5+10); z[m]=1
    if k in('r09','r12','k3'):  # lichte puntjes van de sjerp
        m=((z==4)|(z==3)|((z==0)&(a[...,:3].min(2)>110)))&(Y>480)&(a[...,3]>60); z[m]=5; a[m,:3]*=.55
    # de doek: een vaste oranje rand langs beide kanten, in elk beeld gelijk
    kop0=kopb(a[...,3]>120)[0][0] if not dood else 135
    w=(np.isin(z,(3,4)))|((a[...,3]>200)&(a[...,:3].min(2)>150)&(cv2.dilate((z==3).astype(np.uint8),np.ones((27,27)))>0)&(Y>np.where((a[...,3]>60).any(1))[0].min()+kop0*.95))
    w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9))); w=grootste(w>0,3); vast=np.isin(z,(5,6,7)); w&=~vast; r=max(5,int(round(kop0*.047))); kern=cv2.erode(cv2.copyMakeBorder(w.astype(np.uint8),1,1,1,1,0),cv2.getStructuringElement(2,(2*r+1,2*r+1)))[1:-1,1:-1]>0
    if k in('r05','k1'):
        y5=385 if k=='r05' else 484; w&=Y<y5; m=(Y>y5)&(X>430)&(Y<y5+115)&(a[...,3]>60)&(a[...,:3].min(2)>120); z[m]=1; a[m,:3]=np.array([150,75,0.])
    lijnen=a[...,:3].max(2)<70; z[w&~lijnen]=4; z[w&kern&~lijnen]=3; v_=a[...,:3].max(2); m=w&~lijnen; a[m,:3]=np.minimum(235,np.maximum(v_[m],150))[:,None]*np.array([1,1,1.])
    col=kleur(a,z)
    bk,sc=dict(fo=('n1',.72),k1=('r05',.78),k2=('r07',.78),k3=('r09',.78)).get(k,(k,1.)); org,M,T=bron(bk); f=im.shape[0]/1080; W=im.shape[1]; H=np.array([[1/f,0,960-W/2/f],[0,1/f,0],[0,0,1]])   # beeld -> G-canvas
    if sc<1: H=np.array([[1/sc,0,-(960-960*sc+60)/sc],[0,1/sc,-(1080-1080*sc-20)/sc],[0,0,1]])@H
    N=T@np.linalg.inv(M)@H
    o=cv2.warpAffine((org[...,3]>100).astype(np.float32),T[:2].astype(np.float32),(600,560)); body=(a[...,3]>120).astype(np.float32); nw=cv2.warpAffine(body,N[:2].astype(np.float32),(600,560),flags=cv2.INTER_AREA)
    kb,kt=kopb(cv2.resize((nw>.5).astype(np.uint8),None,fx=2,fy=2)>0); kw=kb[0]/2
    if k in DM: hoofd=DM[k]
    elif dood:
        hoofd=1.; bb=-1; ob_=np.where((o>.5).any(1))[0].max()
        for h in np.arange(.72,1.05,.02):
            Zt=np.array([[h,0,MID*(1-h)],[0,h,GR*(1-h)],[0,0,1]])@N; qn=cv2.warpAffine(body,Zt[:2].astype(np.float32),(600,560),flags=cv2.INTER_AREA); yb=np.where((qn>.5).any(1))[0].max()
            for dx in range(-24,25,3):
                qq=np.roll(np.roll(qn,dx,1),int(ob_-yb),0); i=np.minimum(qq,o).sum()/np.maximum(qq,o).sum()
                if i>bb: bb,hoofd=i,h
    else: hoofd=KW/kw
    Z=np.array([[hoofd,0,MID*(1-hoofd)],[0,hoofd,GR*(1-hoofd)],[0,0,1]]); N=Z@N; nw=cv2.warpAffine(body,N[:2].astype(np.float32),(600,560),flags=cv2.INTER_AREA)
    ob=np.where((o>.5).any(1))[0].max(); nb=np.where((nw>.5).any(1))[0].max(); dy=ob-nb
    best=(-1,0)
    for dx in range(-24,25):
        q=np.roll(np.roll(nw,dx,1),int(dy),0); i=np.minimum(q,o).sum()/np.maximum(q,o).sum(); best=max(best,(i,dx))
    N=np.array([[1,0,best[1]],[0,1,dy],[0,0,1]])@N
    p=premul(np.dstack([col[...,:3],a[...,3]]).astype(np.float32)); t=cv2.warpAffine(p,N[:2].astype(np.float32),(600,560),flags=cv2.INTER_AREA).clip(0,255); zt=cv2.warpAffine((z*30).astype(np.uint8),N[:2].astype(np.float32),(600,560),flags=cv2.INTER_NEAREST)//30
    u=t.copy(); u[...,:3]=(u[...,:3]/np.maximum(u[...,3:],1)*255).clip(0,255); return dict(k=k,im=u,z=zt,fist=None if vp is None else (N@np.array([*vp,1]))[:2],a=hoek,iou=best[0],dx=best[1],dy=int(dy),hoofd=hoofd,raak=max(t[0,:,3].max(),t[-1,:,3].max(),t[:,0,3].max(),t[:,-1,3].max()),o=o)
KW=81.; DM=dict(fo=.87,k1=1.05,d12=.93,d13=.95,d15=.80,d24=.98,d33=.88,d42=.96,d45=.84,d54=.88)
def strepen(m):
    out=[];TW,TH=600,560
    for y in range(0,TH,3):
        r=np.where(m[y])[0]
        if len(r)<2: continue
        for g in np.split(r,np.where(np.diff(r)>2)[0]+1):
            if len(g)<3: continue
            a,b=g[0]+1.5,g[-1]-1.5; out.append({'t':'voor','s':round(3.6/TW,4),'p':[[round(a/TW,4),round((y+.5)/TH,4)]]+([[round(b/TW,4),round((y+.5)/TH,4)]] if b>a+1 else [])})
    return out
def kalebas(z,plat=False):
    m=(z==5).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); ys,xs=np.where(m); 
    if len(xs)<20: return None
    top=ys<np.percentile(ys,60); x1=np.percentile(xs[top],78); yy=np.median(ys[top&(np.abs(xs-x1)<8)]) if (top&(np.abs(xs-x1)<8)).any() else ys.min()+8
    return dict(p=[float(x1),float(yy)+2],r=-6. if not plat else 0.,g=[71,70],a='dicht',achter=False)
if __name__=='__main__':
    KS=sys.argv[1:] or ['s%02d'%i for i in range(14)]+['laag','n1','n2','n3','n4','n8']+['r%02d'%i for i in range(1,13)]+['j%d'%i for i in range(1,7)]+['fo','k1','k2','k3','d00','d03','d08','d10','d12','d13','d15','d24','d33','d42','d45','d54']
    V=[];J={}
    for k in KS:
        q=verwerk(k); im,z=q['im'],q['z']; print(k,'IoU %.2f dx %d dy %d hoofd %.2f rand %d'%(q['iou'],q['dx'],q['dy'],q['hoofd'],q['raak']),'vuist',None if q['fist'] is None else [round(v) for v in q['fist']],'hoek',None if q['a'] is None else round(q['a']))
        cv2.imwrite(f'uit/f/{k}.png',im.astype(np.uint8)); cv2.imwrite(f'uit/z_{k}.png',z*30)
        voor=[]
        if q['fist'] is not None: 
            Y,X=np.mgrid[:560,:600]; x,y=q['fist']; vm=(np.hypot(X-x,Y-y)<19)&(z==0)&(im[...,3]>100)
            cf=np.isin(z,(6,7))&(im[...,3]>100)
            if cf.sum()>60:
                cy,cx=[v.mean() for v in np.where(cf)]; hs=cv2.cvtColor(im[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int); hd=(z==0)&(im[...,3]>100)&((hs[...,0]<12)|(hs[...,0]>170))&(hs[...,2]>45)&(hs[...,2]<125)&(np.hypot(X-cx,Y-cy)<46); hd=cv2.morphologyEx(hd.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
                vm|=grootste(cv2.dilate((cf|(hd>0)).astype(np.uint8),np.ones((3,3)))>0)&(im[...,3]>100)
            voor=strepen(vm)
        J[k]=dict(id=k,orig=0,fist=None if q['fist'] is None else [float(v) for v in q['fist']],a=q['a'] and float(q['a']),k=2,achter=False,kal=kalebas(z,k[0]=='d'),voor=voor)
        al=im[...,3:]/255; g=im[...,:3]*al+np.array([150,130,120.])*(1-al); e=cv2.morphologyEx((q['o']>.5).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((2,2)))>0; g[e]=(0,0,255); cv2.line(g,(0,501),(600,501),(255,255,255),1); V.append(cv2.putText(g.astype(np.uint8)[20:530,40:].copy(),k,(8,30),0,1,(255,255,255),2))
    old=json.load(open('uit/deel.json')) if os.path.exists('uit/deel.json') and sys.argv[1:] else {}; old.update(J); json.dump(old,open('uit/deel.json','w'))
    n=8
    while len(V)%n: V.append(V[0]*0)
    cv2.imwrite('uit/vel.jpg',cv2.resize(np.vstack([np.hstack(V[i:i+n]) for i in range(0,len(V),n)]),None,fx=.5,fy=.5,interpolation=3))
