import cv2,glob,numpy as np,os,json,math
L=["A%d"%i for i in [0,3,4]+list(range(5,21))+[22,24,26,28,30,34,40,50]+list(range(62,85))+[88,94,100,110,120]]+["B%d"%i for i in [34,36,38,42,50,60,80]]
S={k:cv2.imread(f'orig/{k:02d}.png')[:702] for k in range(21)}; P={}
for i,n in enumerate(L):
    q=S[i//3][:,(i%3)*512:(i%3)*512+512].copy()
    P[n]=q
def mg(q): q=q.astype(int); return (q[...,1]<110)&(q[...,2]>150)&(q[...,0]>150)
def groen(q): q=q.astype(int); return (q[...,1]>150)&(q[...,1]>1.35*np.maximum(q[...,0],q[...,2]))
def vak(p): m=np.zeros((702,512),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],1); return m>0
# de hand gaat achter zijn lijf langs: vuist en stok weg in 76 en 77
for n,p in (('A76',[(290,452),(334,452),(341,470),(341,525),(290,525)]),('A77',[(340,478),(370,478),(370,525),(340,525)])):
    q=P[n]; m=(cv2.dilate((groen(q)).astype(np.uint8),np.ones((9,9)))>0)|vak(p); q[m]=P['A75'][m]
q=P['A77']; q[vak([(363,444),(354,458),(355,481),(398,481),(398,444)])]=(255,0,255); q=P['A73']; q[vak([(114,392),(124,389),(134,392),(150,436),(136,446)])]=(255,0,255); q=P['A69']; q[vak([(144,140),(188,139),(190,158),(144,160)])]=(255,0,255)
q=P['A75']; m=(cv2.dilate(groen(q).astype(np.uint8),np.ones((7,7)))>0)&(np.arange(512)[None]<247); q[m]=(255,0,255)
def zacht(p,op=False,w=0):     # masker met zachte rand, in de maten van het beeld
    m=np.zeros((702*4,512*4),np.uint8); a=(np.array(p,float)*4*4).round().astype(np.int32)
    if op: cv2.polylines(m,[a],False,255,int(w*4),cv2.LINE_AA,2)
    else: cv2.fillPoly(m,[a],255,cv2.LINE_AA,2)
    return cv2.resize(m,(512,702),interpolation=cv2.INTER_AREA)[...,None]/255.
O=lambda p:[(x-260,y-39) for x,y in p]
EL=[(623.9,358),(625.3,367),(628.2,378),(631.6,389),(635.6,398),(637,405),(636.6,412),(633.6,420),(628.4,427)]; ON=[(629.2,430),(634.6,436),(639.6,443),(644.4,450.5),(648.6,458),(651.4,464),(654.6,470.5)]
for n,q in P.items():
    if n[0]!='A' or int(n[1:])<80: continue
    f=q.astype(float); z=lambda m,k:f.__setitem__(slice(None),f*(1-m)+np.array(k,float)*m)
    z(zacht(O([(508,360),(522.6,360),(523.4,385),(525,402),(527,417),(508,421)])),(255,0,255))
    z(zacht(O(EL+ON+[(676,470.5),(676,358),(623.9,358)])),(255,0,255))
    z(zacht(O([(633,467),(653,467),(656.6,477),(633.5,477)])),(46,51,86)); z(zacht(O(EL),1,2.2),(20,16,20)); z(zacht(O(ON+[(657.6,477)]),1,2.2),(20,16,20)); z(zacht(O([(631.5,466),(632.5,472),(631,478)]),1,2),(20,16,20))
    d=cv2.GaussianBlur(f,(1,15),4); z2=zacht(O([(635.5,464),(650,464),(653.5,482),(636,482)])); z2=cv2.GaussianBlur(z2,(5,5),1.2)[...,None]; f=f*(1-z2)+d*z2
    q[:]=f.round().clip(0,255).astype(np.uint8)
q=P['A78']; ST78=q.copy()
for n,q in P.items():
    o=np.full((760,900,3),(255,0,255),np.uint8); o[39:39+702,260:260+512]=q; o[:39]=(255,0,255); cv2.imwrite(f'm6/{n}.png',o)
R={}; pv=129.
for n in L:
    q=cv2.imread(f'm6/{n}.png').astype(int); b,g,r=q[...,0],q[...,1],q[...,2]
    if n in('A75','A76','A77'): continue
    if n=='B34': pv=129.
    if n=='A78': pv=-95.
    m=((g>125)&(g>1.25*r)&(g>1.02*b)&(b<175)).astype(np.uint8); m[:, 505:660]&=~((np.arange(760)[:,None]>400)&(np.arange(760)[:,None]<520)&(g[:,505:660]<175)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); N,l,s,c=cv2.connectedComponentsWithStats(m); k=1+s[1:,4].argmax(); y,x=np.where(l==k); W=np.stack([x,y],1).astype(float); o=W.mean(0); u=np.linalg.eigh(np.cov((W-o).T))[1][:,1]; a=math.radians(pv); u=u if u@np.array([math.cos(a),-math.sin(a)])>0 else -u; K=[W]
    for j in range(1,N):
        if j!=k and s[j,4]>14:
            w=c[j]-o
            if abs(u[0]*w[1]-u[1]*w[0])<11 and abs(w@u)<190: K.append(np.stack(np.where(l==j)[::-1],1).astype(float))
    A=np.concatenate(K); la=(A-o)@u; e=o+u*la.min(); lt=la.max()-la.min(); nr=np.array([-u[1],u[0]]); pr=[]
    for t in range(-34,92):
        z=[]
        for p in list(range(-18,-8))+list(range(9,19)): X=(e+u*t+nr*p).round().astype(int); z.append(max(q[X[1],X[0]])<112 and not q[X[1],X[0],0]>q[X[1],X[0],2]+25)
        pr.append(np.mean(z))
    pr=np.convolve(pr,np.ones(29)/29,'same'); t=pr.argmax()-34; v=e+u*t; pv=math.degrees(math.atan2(-u[1],u[0])); R[n]=[float(v[0]),float(v[1]),pv,float(lt),int(t),float(pr.max())]
R['A75']=[515.9,520.2,-142.7,0.,0,0.]; a,b=R['A75'],R['A78']; 
R['A76']=[a[0]*.62+b[0]*.38,a[1]*.62+b[1]*.38+16,-118.,0,0,0]; R['A77']=[a[0]*.28+b[0]*.72,a[1]*.28+b[1]*.72+12,-101.,0,0,0]
for n in L: print(n,[round(x,1) for x in R[n]])
q=cv2.imread('m6/A78.png'); m=np.zeros(q.shape[:2],np.uint8); cv2.line(m,(260+376,39+482),(260+382,39+644),1,23); m=m>0; m&=~((np.arange(760)[:,None]<39+588)&(np.arange(900)[None]<260+371)); q[m]=(255,0,255); cv2.imwrite('m6/A78.png',q)
json.dump(R,open('stok6.json','w'))
