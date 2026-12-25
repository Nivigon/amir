import cv2,glob,numpy as np
D='/tmp/claude-tool-results/42f05ff3-9490-5a77-979d-5a835f6da250/mcp-claude-in-chrome-blob-*-'
g=lambda k:cv2.imread(glob.glob(D+k+'*')[0])
def vel(t):
    A=np.full((1512,2688,3),255,np.uint8)
    for k,x,y,x0,x1,y0,y1 in t: A[y+y0:y+y1,x+x0:x+x1]=g(k)[y0:y1,x0:x1]
    return A
A=vel([('3mv37f',0,0,0,1300,0,680),('ayfyem',0,660,0,1300,15,690),('3c0pk0',0,810,0,1300,30,690),('lmg80s',1152,0,140,1530,0,680),('3k79v5',1152,660,140,1530,15,690),('251n9c',1152,810,140,1530,30,690)])
P=vel([('l7fo31',0,250,0,1500,0,680),('mhlrif',0,560,0,1500,15,690),('a4jhav',1152,250,340,1530,0,680),('4u1xax',1152,560,340,1530,15,690)])
# misdruk in doek 4
A[765:842,1441:1680]=A[912:989,1441:1680]
def knip(im,naam,sc=1/1.5,krimp=3):
    f=im.astype(np.float32); mn=f.min(2); al=np.clip((240-mn)/70,0,1); al[mn>226]=0
    n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8)); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>400]).astype(np.uint8); al*=cv2.dilate(keep,np.ones((3,3),np.uint8))
    al=np.where(al>.6,1,al/.6).astype(np.float32); al=cv2.erode(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(krimp,krimp)))
    k=cv2.erode((al>=.97).astype(np.uint8),np.ones((3,3),np.uint8)); _,li=cv2.distanceTransformWithLabels((k==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(li.max()+1,np.int64); vv=np.flatnonzero(k.ravel()); idx[li.ravel()[vv]]=vv; c=np.where((k==0)[...,None],f.reshape(-1,3)[idx[li]],f)
    ys,xs=np.where(al>.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; c,al=c[y0:y1,x0:x1],al[y0:y1,x0:x1]
    w,h=round((x1-x0)*sc),round((y1-y0)*sc); a1=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA); c1=cv2.resize(c*al[...,None],(w,h),interpolation=cv2.INTER_AREA)/np.maximum(a1[...,None],1e-3)
    c1*=(a1>0)[...,None]; o=np.pad(np.dstack([c1,a1*255]).clip(0,255).astype(np.uint8),((2,2),(2,2),(0,0))); cv2.imwrite(f'los/aankleding/{naam}.png',o); print(naam,o.shape); return o
R={}
gr=[(120,440),(560,865),(985,1285),(1415,1705),(1825,2130),(2260,2570)]
for i,(a,b) in enumerate(gr): R[f'verfdoek_{i+1}']=knip(A[40:1490,a:b],f'verfdoek_{i+1}')
rek=P[290:1170,100:960].copy(); R['droogrek']=knip(rek,'droogrek')
# leeg rek en losse rekdoeken: lat achter de doeken uit de onderste lat
hv=cv2.cvtColor(rek,cv2.COLOR_BGR2HSV); bl=((hv[...,0]>95)&(hv[...,0]<125)&(hv[...,1]>70)).astype(np.uint8); bl=cv2.morphologyEx(bl,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); n,l,st,ce=cv2.connectedComponentsWithStats(bl); g2=sorted([i for i in range(1,n) if st[i,4]>8000],key=lambda i:ce[i][0]); print('doeken',len(g2))
leeg=rek.copy(); by=560+432-290; ty=250+138-290
for i,q in enumerate(g2):
    m=cv2.dilate((l==q).astype(np.uint8),np.ones((5,5),np.uint8)); d=rek.copy(); d[m==0]=255; R[f'rekdoek_{i+1}']=knip(d,f'rekdoek_{i+1}'); leeg[cv2.dilate(m,np.ones((9,9),np.uint8))>0]=255
x0,x1=128,726; strook=leeg[by-3:by+50,x0:x1].copy(); y=ty-3; oud=leeg[y:y+53,x0:x1]; mm=np.ones(oud.shape[:2],np.float32); mm[:,:6]=np.linspace(0,1,6); mm[:,-6:]=np.linspace(1,0,6); mm=mm[...,None]
leeg[y:y+53,x0:x1]=(strook*mm+oud*(1-mm)).astype(np.uint8); R['droogrek_leeg']=knip(leeg,'droogrek_leeg')
# losse stok voor de grote doeken: onderste lat met zijn eigen kopse einden, touwkruisen eruit
lat=P[985:1045,112:945].copy(); L=np.full((60,1500,3),255,np.uint8); mid=lat[:,125:700]; L[:,10:40]=lat[:,8:38]; X=np.hstack([mid,mid[:,::-1],mid])[:,:1420]; L[:,40:1460]=X; L[:,1460:1490]=lat[:,797:827]
for q in(40,1460): b=cv2.GaussianBlur(L[:,q-6:q+6],(9,1),0); L[:,q-3:q+3]=b[:,3:9]
R['doekstok']=knip(L,'doekstok')
R['tempel_zon']=knip(P[285:1165,1010:1815],'tempel_zon')
v=P[560+60:560+590,1152+770:1152+1440].copy(); H,W=v.shape[:2]; yy,xx=np.mgrid[0:H,0:W]
hs=cv2.cvtColor(v,cv2.COLOR_BGR2HSV).astype(np.float32); so=((yy>300)&(hs[...,1]>30)).astype(np.float32); bak=np.zeros((H,W),np.uint8); cv2.ellipse(bak,(332,118),(322,243),0,0,360,1,-1); so*=(1-bak); so=cv2.GaussianBlur(so,(3,3),0)[...,None]
hs[...,0]+=3.6; hs[...,1]*=.90; hs[...,2]*=1.12; n2=cv2.cvtColor(hs.clip(0,[179,255,255]).astype(np.uint8),cv2.COLOR_HSV2BGR); v=(n2*so+v*(1-so)).astype(np.uint8)
t=(yy-310)/205.; v[(yy>440)&((xx<88-44*t)|(xx>582+38*t))]=255; v[yy>505]=255
R['vuurschaal']=knip(v,'vuurschaal')
B=np.full((1050,2700,3),(170,130,175.)); x=20
for n in R:
    o=R[n].astype(np.float32); s=min(1,470/o.shape[0]) if n not in('doekstok',) else .5; o=cv2.resize(np.dstack([o[...,:3]*o[...,3:]/255,o[...,3]]),None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=o.shape[:2]
    if x+w>2680: x=20
    y=20 if n.startswith('verf') or n=='droogrek' else 540; 
    if n=='rekdoek_1': x=20
    B[y:y+h,x:x+w]=B[y:y+h,x:x+w]*(1-o[...,3:]/255)+o[...,:3]; x+=w+30
cv2.imwrite('z22.png',B.clip(0,255).astype(np.uint8)[:,:2400])
