# de middelste boog en de natte vloer (Grok 3fc337b3) in de ongelichte plaat zetten. Geeft ruw2.npy (rgb, gat) en nat.npy (waar water op de vloer ligt)
import numpy as np, scipy.ndimage as nd
from PIL import Image
S=216;X=lambda a:(a-1.0463)*S;Y=lambda b:(b-.83)*S;OX,OY=373,505
R=np.load('ruw.npy').astype(np.float32);E=np.clip(np.load('eig.npy')/.94,0,1)
im=Image.open('grok3/boog_grok_3fc337b3-b216-4946-8e5c-99c9b4bd0c1b.jpg').convert('RGB');k=2176/1670
G=np.asarray(im.transform((1670,702),Image.AFFINE,(1.0028*k,0,1.7*k,0,k,.5*k),Image.BICUBIC)).astype(np.float32)/.95
H,W=R.shape[:2];yy,xx=np.mgrid[0:702,0:1670].astype(np.float32)
# het gat: het donkere water achter de boog
r,g,b=[nd.gaussian_filter(G[...,i],1.0) for i in range(3)]
kl=(b>r*1.02)&(yy<484)&(xx>720)&(xx<990)&(yy>90);l,n=nd.label(kl);gat=l==l[300,860];gat=nd.binary_fill_holes(nd.binary_opening(gat,iterations=2));gat=nd.binary_dilation(gat,iterations=1)
dk=(G.mean(2)<62)&(yy>425)&(yy<484)&(xx>742)&(xx<970);gat=nd.binary_closing(gat|(nd.binary_opening(dk,iterations=1)&nd.binary_dilation(gat,iterations=14)),iterations=5)
gat=nd.binary_opening(gat,iterations=5);gat=nd.gaussian_filter(gat.astype(np.float32),.8);print('gat x',np.where(gat[300]>.5)[0][[0,-1]],'y',np.where(gat[:,860]>.5)[0][[0,-1]])
# hoe ver de nieuwe plaat meedoet: boven de vloer alleen het middenstuk, op de vloer de hele breedte
lo=lambda v,a,b_:np.clip((v-a)/(b_-a),0,1)
mid=lo(xx,455,505)*lo(-xx,-1180,-1135);mid=mid*(1-.0*yy)
boven=mid*lo(yy,2,30)
vl=lo(xx,90,300)*lo(-xx,-1500,-1330)*lo(-yy,-699,-668)
sm=lambda v:v*v*(3-2*v);w=np.where(yy<556,sm(boven),sm(vl));t=lo(yy,545,566);w=(1-t)*sm(boven)+t*sm(vl)
# mos en voet van de zijbogen horen bij de nieuwe plaat
mos=(g>r*1.03)&(g>b*1.35)&(yy>470);mos=nd.gaussian_filter(nd.binary_dilation(mos,iterations=3).astype(np.float32),2);w=np.maximum(w,np.clip(mos*1.2,0,1)*sm(lo(xx,90,300)*lo(-xx,-1500,-1330)))
Q=R[...,:3].copy();s=(slice(OY,OY+702),slice(OX,OX+1670));Q[s]=Q[s]*(1-w[...,None])+G*w[...,None]
E2=E.copy();m2=(xx>690)&(xx<1000);E2[s]=np.where(m2,0,E2[s]);E2[s]=np.maximum(E2[s],gat)
bak=(b>r*1.02)&(yy>=480)&(yy<503)&(xx>725)&(xx<985);l,n=nd.label(nd.binary_closing(bak,iterations=3));bak=np.isin(l,[i for i in range(1,n+1) if (l==i).sum()>300])
EB=np.zeros((H,W),np.float32);EB[s]=nd.gaussian_filter(nd.binary_dilation(bak,iterations=1).astype(np.float32),1);np.save('bak.npy',EB*(1-E2));print('bak',bak.sum())
np.save('ruw2.npy',np.dstack([Q,E2]))
# water op de vloer: koel en/of glanzend
br=G.mean(2);nat=((b>r*.98)|((b>r*.80)&(br>95)))&(yy>556)&(yy<690);nat=nd.binary_opening(nat,iterations=1);N=np.zeros((H,W),np.float32);N[s]=np.clip(nd.gaussian_filter(nat.astype(np.float32),2.2)*1.15,0,1)*sm(vl)
mo=(g>r*1.0)&(g>b*1.35);N[s]*=1-nd.gaussian_filter(mo.astype(np.float32),2);np.save('nat.npy',N)
o=Q*.95*(1-E2[...,None]);Image.fromarray(np.clip(o[440:1260,300:2150],0,255).astype('uint8')).save('out/p1.jpg');Image.fromarray((N[440:1260,300:2150]*255).astype('uint8')).save('out/p2.jpg')
