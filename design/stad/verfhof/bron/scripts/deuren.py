import cv2,glob,numpy as np,os
D='/tmp/claude-tool-results/42f05ff3-9490-5a77-979d-5a835f6da250/mcp-claude-in-chrome-blob-*-'
g=lambda k:cv2.imread(glob.glob(D+k+'*')[0])
A=np.full((1512,2688,3),255,np.uint8)
def zet(k,x,y,x0,x1,y0,y1): A[y+y0:y+y1,x+x0:x+x1]=g(k)[y0:y1,x0:x1]
zet('3kneli',0,160,0,1300,0,680); zet('tukjvb',0,760,0,1300,60,690); zet('ovjdmc',1152,160,100,1530,0,680); zet('1t1j1i',1152,760,100,1530,60,690)
os.makedirs('los/deuren',exist_ok=True)
CW,CH,BX,BW,BH=456,750,6,444,742     # kader, buitenmaat kozijn; voet op de onderrand
S=2                                   # rekenen op dubbele maat
DEUR={'zon':dict(o=(185,190,850,1304),i=(262,267,776,1304),naad=519),'legende':dict(o=(1038,195,1681,1304),i=(1112,263,1609,1280),naad=None),'oog':dict(o=(1884,195,2518,1304),i=(1949,264,2456,1304),naad=2198)}
def boog(sh,x0,y0,x1,y1,r=None):
    m=np.zeros(sh,np.uint8); c=(x0+x1)/2; rx=(x1-x0)/2; ry=r or rx; q=lambda v:int(round(v*16)); cv2.ellipse(m,(q(c),q(y0+ry)),(q(rx),q(ry)),0,0,360,255,-1,cv2.LINE_AA,4)
    m[int(round(y0+ry)):int(round(y1)),int(round(x0)):int(round(x1))]=255; return m.astype(np.float32)/255
def uit(im,a,naam):
    a=cv2.resize(a.astype(np.float32),(CW,CH),interpolation=cv2.INTER_AREA) if a.shape!=(CH,CW) else a
    im=im if im.shape[:2]==(CH,CW) else cv2.resize(im,(CW,CH),interpolation=cv2.INTER_AREA)
    im=im*(cv2.dilate((a>0).astype(np.uint8),np.ones((5,5),np.uint8))>0)[...,None]; o=np.dstack([im.clip(0,255),a*255]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'los/deuren/tempeldeur_{naam}.png',o); return o
R={}
for n,d in DEUR.items():
    x0,y0,x1,y1=d['o']; sx,sy=BW*S/(x1-x0),BH*S/(y1-y0); M=np.float32([[sx,0,BX*S-x0*sx],[0,sy,(CH-BH)*S-y0*sy]])
    im=cv2.warpAffine(A,M,(CW*S,CH*S),flags=cv2.INTER_AREA if sx<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); sh=im.shape[:2]
    T=lambda x,y:(x*sx+M[0,2],y*sy+M[1,2])
    # buitenrand: geverifieerd met het wit; randkleur van binnenuit
    vol=(im.min(2)<205).astype(np.uint8); nn,lab,st,_=cv2.connectedComponentsWithStats(vol); k=1+np.argmax(st[1:,4]); h=np.zeros(sh,np.uint8); cs,_=cv2.findContours((lab==k).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(h,[max(cs,key=len)],-1,1,-1)
    h=cv2.morphologyEx(h,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); ke=cv2.erode(h,np.ones((7,7),np.uint8)); buiten=cv2.GaussianBlur(cv2.erode(h,np.ones((3,3),np.uint8)).astype(np.float32),(3,3),0)
    _,li=cv2.distanceTransformWithLabels((ke==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(li.max()+1,np.int64); vv=np.flatnonzero(ke.ravel()); idx[li.ravel()[vv]]=vv; im=np.where((ke==0)[...,None],im.reshape(-1,3)[idx[li]],im)
    a,b=T(*d['i'][:2]); c,e=T(*d['i'][2:]); e=sh[0] if d['i'][3]==1304 else e
    gat=boog(sh,a,b,c,e); blad=cv2.dilate(gat,np.ones((7,7),np.uint8)); 
    if d['i'][3]!=1304: blad[int(e)+3:]=0
    koz=uit(im,buiten*(1-gat),n+'_kozijn'); P={'kozijn':koz}
    if d['naad']:
        s,_=T(d['naad'],0); xx=np.arange(sh[1])[None]
        for kant,mm in(('links',(xx<s)),('rechts',(xx>=s))): P[kant]=uit(im,blad*buiten*mm,n+'_'+kant)
    else: P['plaat']=uit(im,blad*buiten,n+'_plaat')
    # gloed
    q=cv2.resize(im,(CW,CH),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); hv=cv2.cvtColor(q,cv2.COLOR_BGR2HSV).astype(np.float32); G=cv2.resize(gat,(CW,CH),interpolation=cv2.INTER_AREA); yy,xx=np.mgrid[0:CH,0:CW]
    if n=='zon':
        cx=s/S; cy=T(0,574+160)[1]/S; cy=T(0,(160+383+760+172)/2)[1]/S; d_=np.hypot(xx-cx,yy-cy); br=np.clip((hv[...,1]-95)/50,0,1)*np.clip((hv[...,2]-92)/45,0,1)*(hv[...,0]<26); br=br*np.where(d_<123,.45,np.clip(1.15-(d_-123)/330,0,1)); br=np.maximum(br,np.exp(-((xx-cx)/2.6)**2)*1.0); kl=np.array([70,175,255.])
    elif n=='legende':
        br=np.clip((hv[...,1]-120)/50,0,1)*((hv[...,0]>92)&(hv[...,0]<120)); br=cv2.morphologyEx(br.astype(np.float32),cv2.MORPH_CLOSE,np.ones((5,5))); X,Y=T(1360,390); ds=np.hypot(xx-X/S,yy-Y/S); L=q.mean(2); dn=np.clip((cv2.GaussianBlur(L,(0,0),7)-L)/26,0,1)*(ds<82)*.75*(cv2.erode(G,np.ones((43,43),np.uint8))>.5); br=np.maximum(br,dn); kl=np.array([255,190,70.])
    else:
        X,Y=T(2199,750); ds=np.hypot(xx-X/S,yy-Y/S); br=np.clip((hv[...,1]-95)/50,0,1)*np.clip((hv[...,2]-85)/45,0,1)*(hv[...,0]<28); ov=(np.hypot((xx-X/S)/153.,(yy-Y/S)/(112.))<1.0); br=np.where(ds<34,1.,br*ov*.7); kl=np.array([95,200,255.])
    br=(br*G).astype(np.float32); al=np.clip(br*.95+cv2.GaussianBlur(br,(0,0),3)*.6+cv2.GaussianBlur(br,(0,0),13)*.7,0,1)*(cv2.resize(buiten,(CW,CH),interpolation=cv2.INTER_AREA)>.5)
    wit=np.clip(br-.35,0,1)[...,None]*.45; P['gloed']=uit(kl*(1-wit)+255*wit,al,n+'_gloed'); R[n]=P
# blad ter controle
def op(B,o,f=1.): a=o[...,3:]/255.*f; return B*(1-a)+o[...,:3]*a
rij=[]
for n,P in R.items():
    t=[]
    for v in range(4):
        B=np.full((CH,CW,3),(190,120,190.)) if v in(0,3) else np.full((CH,CW,3),(28,38,52.))
        if v in(1,2):
            for k in('links','rechts','plaat'):
                if k in P: B=op(B,P[k])
        if v==3:
            for k,dx in(('links',-30),('rechts',30),('plaat',0)):
                if k in P: B=op(B,np.roll(P[k],dx,1))
        else: B=op(B,P['kozijn'])
        if v==2: a=P['gloed'][...,3:]/255.; B=B*.8; B=255-(255-B)*(255-P['gloed'][...,:3]*a)/255
        t.append(B)
    rij.append(np.hstack(t))
cv2.imwrite('z21.png',cv2.resize(np.vstack(rij).clip(0,255).astype(np.uint8),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
