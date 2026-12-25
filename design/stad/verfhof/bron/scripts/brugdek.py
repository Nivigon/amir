from pilaar import *
D2='/tmp/claude-tool-results/42f05ff3-9490-5a77-979d-5a835f6da250/mcp-claude-in-chrome-blob-17982233493'; g2=lambda k:cv2.imread(glob.glob(D2+k+'*')[0])
S=np.full((1008,1792,3),255,np.uint8)
for k,x,y,x0,x1,y0,y1 in(('97-j53n76',0,40,0,660,0,600),('97-xf1xjl',0,318,0,660,330,690),('97-z98hgs',520,40,60,640,0,600),('97-ylz3ne',520,318,60,640,330,690),('97-yjq1h0',1008,40,60,784,0,600),('98-45vzox',1008,318,60,775,330,690)): S[y+y0:y+y1,x+x0:x+x1]=g2(k)[y0:y1,x0:x1]
STR=[(60,300),(374,620),(708,930)]; LOOP=[158,488,804]      # looplijn (y in het Grok-beeld)
def dek(k,xa=112,xb=1688):
    y0,y1=STR[k]; im=S[y0:y1,xa:xb].astype(np.float32); mn=im.min(2); a=(mn<224).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
    dicht=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); a=np.where(mn>236,a,dicht); a=cv2.erode(a,np.ones((3,3),np.uint8)); kk=cv2.erode(a,np.ones((3,3),np.uint8),borderValue=1); _,li=cv2.distanceTransformWithLabels((kk==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(li.max()+1,np.int64); vv=np.flatnonzero(kk.ravel()); idx[li.ravel()[vv]]=vv; im=np.where((kk==0)[...,None],im.reshape(-1,3)[idx[li]],im)
    L=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); hv=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2HSV); hout=cv2.GaussianBlur(((hv[...,1]<112)&(hv[...,2]<150)).astype(np.float32),(0,0),2)[...,None]; ro=np.clip((L[...,1]/np.maximum(1,1)-128)/np.maximum(L[...,2]-128,1)-.52,0,1)*6; ro=np.clip(ro,0,1)[...,None]
    N=L.copy(); N[...,0]=134+(L[...,0]-120)*1.14+np.tile(KOR,(1,2))[300:300+L.shape[0],:L.shape[1]]*.5; N[...,1]+=.5; N[...,2]+=3; w=1-np.maximum(hout,ro); N=L*(1-w)+N*w; im=lab2bgr(N); af=a.astype(np.float32); o=np.dstack([im*af[...,None],af*255]); return o
sp='nw/karakters__amir__mkuki_spel__beweging__jump__jumpspeer__amirjumpspear0staand.png'
if __name__=='__main__':
    am=laad(sp.replace('jumpspeer__amirjumpspear0','jump__amirjump0')); ys,xs=np.where(am[...,3]>40); am=am[ys.min():ys.max()+1,xs.min():xs.max()+1]; print('amir',am.shape)
    lijf=laad(sp.replace('jumpspeer__amirjumpspear0','jump__amirjump0')); yl=np.where(lijf[...,3]>40)[0]; hl=yl.max()-yl.min()+1; am=sch_(am,324/am.shape[0])
    M=bouw(2); R=[]; UP=560
    for k in range(3):
        d=dek(k); d=cv2.resize(d,(W+20,d.shape[0]),interpolation=cv2.INTER_CUBIC)[:,10:10+W]; hh=d.shape[0]
        Z=np.zeros((H+UP-T,W,4),np.float32); vg=np.linspace(0,1,Z.shape[0])[:,None,None]; Z[...,:3]=np.array([205,140,85.])*(1-vg)+np.array([235,205,170.])*vg; Z[...,3]=255; yb=UP-T
        op(Z,laad('los/brug/achterhof.png'),0,yb); op(Z,M,0,yb)
        # schaduw van het dek op de bogen
        s=np.zeros(Z.shape[:2],np.float32); s[UP+6:UP+26]=.45; s=cv2.GaussianBlur(s,(0,0),7); s[:UP+4]=0; Z[...,:3]*=(1-s)[...,None]
        yd=UP+8-hh; loop=yd+LOOP[k]-STR[k][0]; op(Z,d,0,yd)
        t=laad('los/tmp_toren_kleed.png'); t=sch_(t,1.2*324/343); y=loop+2-t.shape[0]; op(Z,t,900,y); s=np.zeros(Z.shape[:2],np.float32); s[loop:loop+7,910:900+t.shape[1]-14]=.5; Z[...,:3]*=(1-cv2.GaussianBlur(s,(0,0),4))[...,None]
        s=np.zeros(Z.shape[:2],np.float32); cv2.ellipse(s,(430,loop+12),(80,8),0,0,360,.5,-1); Z[...,:3]*=(1-cv2.GaussianBlur(s,(0,0),4))[...,None]; op(Z,am,430-am.shape[1]/2,loop+13-am.shape[0])
        Z=np.ascontiguousarray(Z[...,:3].clip(0,255).astype(np.uint8)); cv2.circle(Z,(52,52),32,(40,34,30),-1,cv2.LINE_AA); cv2.putText(Z,'123'[k],(38,68),cv2.FONT_HERSHEY_SIMPLEX,1.4,(255,255,255),4,cv2.LINE_AA); R+=[Z,np.full((14,W,3),255,np.uint8)]
    cv2.imwrite('los/brug_keuze.png',np.vstack(R[:-1]))
