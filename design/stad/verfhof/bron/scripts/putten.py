from stof import *
import glob
D='/tmp/claude-tool-results/42f05ff3-9490-5a77-979d-5a835f6da250/mcp-claude-in-chrome-blob-*-'; g=lambda k:cv2.imread(glob.glob(D+k+'*')[0])
A=np.full((1568,1264,3),255,np.uint8)
for k,x,y in(('dzk2vu',0,100),('qhga7r',480,100),('941n1c',0,760),('drut04',480,760)): i=g(k); a=60 if x else 0; A[y+(20 if y==760 else 0):y+(640 if y==100 else 690),x+a:x+(784 if x else 770)]=i[(20 if y==760 else 0):(640 if y==100 else 690),a:(784 if x else 770)]
def key(im):
    m=(im.min(2)<215).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(m); q=1+np.argmax(st[1:,4]); cs,_=cv2.findContours((l==q).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); h=np.zeros(m.shape,np.uint8); cv2.drawContours(h,[max(cs,key=len)],-1,1,-1); return cv2.erode(h,np.ones((5,5),np.uint8)),cv2.boundingRect(max(cs,key=len))
h1,b1=key(A[100:740]); h2,b2=key(A[770:1460]); print(b1,b2)
x,y,w,h=b2; P2=A[770+y:770+y+h,x:x+w]; M2=h2[y:y+h,x:x+w]; x1,y1,w1,h1_=b1; P1=cv2.resize(A[100+y1:100+y1+h1_,x1:x1+w1],(w,h),interpolation=cv2.INTER_CUBIC)
# verf: alles binnen de rand in put 1
hv=cv2.cvtColor(P1,cv2.COLOR_BGR2HSV); bl=((hv[...,0]>95)&(hv[...,0]<130)&(hv[...,1]>90)).astype(np.uint8); bl=cv2.morphologyEx(bl,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); bl=cv2.morphologyEx(bl,cv2.MORPH_OPEN,np.ones((61,61),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(bl); q=1+np.argmax(st[1:,4]); vl=cv2.convexHull(np.argwhere(l==q)[:,::-1].astype(np.int32)); V=np.zeros((h,w),np.uint8); cv2.fillConvexPoly(V,vl,1); print('verf',cv2.boundingRect(vl))
F=.62; VH=.74          # kleiner en platter: 1,05 Amir breed is 340 px, hier 2x zo groot
def klaar(im,m,naam):
    a=cv2.GaussianBlur(m.astype(np.float32),(3,3),0); o=np.dstack([im.astype(np.float32)*a[...,None],a*255]); o=cv2.resize(o,(int(w*F),int(h*F*VH)),interpolation=cv2.INTER_AREA); bew(f'los/putten/{naam}.png',o); return o
def kleur(im,m,h_,s_,v_,ho=None):       # blauw naar een andere verf
    q=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32); c=q.copy(); c[...,0]=h_ if ho is None else c[...,0]+ho; c[...,1]*=s_; c[...,2]=c[...,2]*v_[0]+v_[1]; c=cv2.cvtColor(c.clip(0,[179,255,255]).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32); m=m.astype(np.float32)[...,None]; return im*(1-m)+c*m
blauw=lambda im:cv2.GaussianBlur((((lambda q:(q[...,0]>92)&(q[...,0]<135)&(q[...,1]>70))(cv2.cvtColor(im,cv2.COLOR_BGR2HSV)))).astype(np.float32),(0,0),1.2)
klaar(P2,M2,'put_rand'); klaar(kleur(P2,blauw(P2),15,.95,(1.15,28)),M2,'put_rand_oker')
for n_,a in dict(nacht=(110,1.0,(.45,0),0),indigo=(0,1.0,(1.0,0),0),kobalt=(0,1.0,(1.25,18),-3),licht=(0,.72,(1.35,62),-7)).items(): klaar(kleur(P1,V,a[0],a[1],a[2],a[3]),V,'put_verf_'+n_)
klaar(kleur(P1,V,17,.92,(1.25,68)),V,'put_verf_oker')
B=np.full((560,1500,3),(140,170,190.)); 
for i,(r,v) in enumerate((('put_rand','nacht'),('put_rand','indigo'),('put_rand','kobalt'),('put_rand','licht'),('put_rand_oker','oker'),('put_rand',None))):
    for z in [r]+(['put_verf_'+v] if v else []): op(B,sch_(laad(f'los/putten/{z}.png'),.7),10+(i%3)*490,10+(i//3)*270)
cv2.imwrite('z33.png',B.clip(0,255).astype(np.uint8))
cv2.imwrite('z34.png',np.vstack([metsel(200,900),metsel(200,900,bw=130,bh=64,kleur=(150,137,158),spr=(8,1.2,2.5),voeg=3.5,seed=9),leem(200,900,100,100)]).astype(np.uint8))
