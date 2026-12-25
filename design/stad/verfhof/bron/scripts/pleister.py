import cv2,numpy as np
T0=cv2.imread('leem_a.png').astype(np.float32)
# blokkleur gelijktrekken, strepen uit de rij halen (verschuiven per kolom houdt ze verticaal)
lo=cv2.GaussianBlur(T0,(0,0),60); T0=T0*(lo.mean((0,1))/lo)**.8
H0,W0=T0.shape[:2]; r=np.random.default_rng(8); dv=np.interp(np.arange(W0),np.linspace(0,W0,14),r.uniform(-85,85,14)); yy,xx=np.mgrid[0:H0,0:W0].astype(np.float32)
TX=cv2.remap(T0,xx,yy+cv2.GaussianBlur(dv[None].astype(np.float32),(31,1),0),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def rond(x,c,rr): return c+rr*np.arcsin(np.clip((x-c)/rr,-.985,.985))
def poly(sh,p): m=np.zeros(sh,np.uint8); cv2.fillPoly(m,[np.int32(p)],1); return m>0
def maak(naam,delen,geen,sch,uitnaam,doelL=1.0,knop=(),steenvak=None,fijn=(),Lst=172,verh=.40,sg=7):
    o=cv2.imread(f'los/{naam}_glad.png',-1); H,W=o.shape[:2]; b=o[...,:3]; al=o[...,3]
    if knop:
        km=np.zeros((H,W),np.uint8)
        for x,y in knop: cv2.ellipse(km,(x+4,y+7),(19,24),0,0,360,255,-1)
        b=cv2.inpaint(b,km,5,cv2.INPAINT_TELEA)
    f=b.astype(np.float32)
    lab=cv2.cvtColor(b,cv2.COLOR_BGR2LAB).astype(np.float32); L=lab[...,0]; hv=cv2.cvtColor(b,cv2.COLOR_BGR2HSV)
    A_=cv2.GaussianBlur(lab[...,1]-128,(0,0),2.2); B_=cv2.GaussianBlur(lab[...,2]-128,(0,0),2.2)
    steen=((A_/np.maximum(B_,1)>verh)&(cv2.GaussianBlur(L,(0,0),3)<Lst)&(hv[...,2]>70)).astype(np.uint8); steen=cv2.morphologyEx(cv2.morphologyEx(steen,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),cv2.MORPH_OPEN,np.ones((11,11),np.uint8))
    if steenvak is not None:
        z=np.zeros_like(steen)
        for q in steenvak: z[q[1]:q[3],q[0]:q[2]]=1
        steen*=z
    n,l,st,_=cv2.connectedComponentsWithStats(steen); steen=np.isin(l,[i for i in range(1,n) if st[i,4]>900]).astype(np.uint8)
    hout=((hv[...,2]<128)&((hv[...,1]<118)|(hv[...,2]<70))).astype(np.uint8); hout=cv2.dilate(cv2.morphologyEx(hout,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),np.ones((5,5),np.uint8)); hout[cv2.dilate(steen,np.ones((9,9),np.uint8))>0]=0
    gat=np.zeros((H,W),np.uint8)
    for q in geen: gat[q[1]:q[3],q[0]:q[2]]=1
    if naam=='tempel': gat*=(hv[...,2]<85).astype(np.uint8); gat=cv2.dilate(cv2.morphologyEx(gat,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),np.ones((3,3),np.uint8))
    hout[gat>0]=1; donker=cv2.dilate((hv[...,2]<95).astype(np.uint8),np.ones((13,13),np.uint8)) if naam=='verftoren' else cv2.dilate((hv[...,2]<70).astype(np.uint8),np.ones((9,9),np.uint8))
    # nieuwe leem per bouwdeel
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); U,V=X.copy(),Y.copy(); gezet=np.zeros((H,W),bool); r=np.random.default_rng(3)
    for d in delen:
        m=d['m'](X,Y)&~gezet; gezet|=m; c,rr=d['c'](Y),d['r'](Y); U=np.where(m,rond(X,c,rr)-(c if d.get('vast') else 0)+d['u'],U); V=np.where(m,Y*1.0+d['v'],V)
    q=318/sch; tex=cv2.remap(TX,((U*q)%(2*W0-2)).astype(np.float32),((V*q)%(2*H0-2)).astype(np.float32),cv2.INTER_AREA if q>1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    # licht en schaduw van het origineel, zonder zijn vlekken
    klei=((al>250)&(steen==0)&(hout==0)&(donker==0)).astype(np.float32); Lc=cv2.morphologyEx(L,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); s1=cv2.GaussianBlur(Lc*klei,(0,0),sg)/np.maximum(cv2.GaussianBlur(klei,(0,0),sg),1e-3); s0=cv2.GaussianBlur(L*klei,(0,0),2)/np.maximum(cv2.GaussianBlur(klei,(0,0),2),1e-3)
    ref=np.percentile(s1[klei>0],72); sh=np.clip(s1/ref,.35,1.12)**1.25; rand=np.clip(s0/np.maximum(s1,1),.6,1.0)
    fm=np.zeros((H,W),np.float32)
    for q in fijn: fm[q[1]:q[3],q[0]:q[2]]=1
    fm=cv2.GaussianBlur(fm,(0,0),2.5); sf=np.clip(cv2.GaussianBlur(L,(0,0),.7)/ref,.12,1.15)**1.35; sh=sh*rand*(1-fm)+sf*fm; rand=np.ones_like(sh)
    # eigen druipstrepen (onder ring, raam en balken) terug, donkerder en met harde rand
    med=cv2.medianBlur(b,61 if W<900 else 71); ml=cv2.cvtColor(med,cv2.COLOR_BGR2LAB).astype(np.float32)[...,0]; dr=((ml-cv2.GaussianBlur(L,(0,0),1.5))>7).astype(np.uint8); dr=cv2.morphologyEx(cv2.morphologyEx(dr,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(dr); dr=np.isin(l,[i for i in range(1,n) if st[i,4]>260]).astype(np.uint8)
    nz=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),1.6); nz/=nz.std(); dm=cv2.GaussianBlur(dr.astype(np.float32),(0,0),1.6)+nz*.16; dm=np.clip((dm-.42)/.16,0,1); omr=np.clip(cv2.dilate(dm,np.ones((3,3)))-dm,0,1)
    N=tex*sh[...,None]*rand[...,None]*doelL*(np.array([.95,.985,1.025])+(1-np.clip(sh,0,1))[...,None]*np.array([-.10,-.07,.10]))
    # baksteen: eigen steen, maar met het contrast van de huizen
    bs=f.copy(); g=cv2.GaussianBlur(bs,(0,0),1.3); bs=bs+(bs-g)*.7; g=cv2.GaussianBlur(bs,(0,0),9); bs=g+(bs-g)*1.25; bl=cv2.cvtColor(bs.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); k_=steen>0; mu=np.median(bl[k_],0); z_=bl[...,0]-mu[0]; bl[...,0]=108+np.where(z_>6,6+(z_-6)*.45,z_*1.1); bl[...,1]=142.5+(bl[...,1]-mu[1])*.8; bl[...,2]=158+(bl[...,2]-mu[2])*.8; bs=cv2.cvtColor(bl.clip(0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32)
    sm=cv2.GaussianBlur(cv2.dilate(steen,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.8)+nz*.13; sm=np.clip((sm-.45)/.14,0,1); 
    rs=np.clip(cv2.GaussianBlur(sm,(0,0),2.2)-sm,0,1); N=N*(1-.55*rs[...,None])
    N=N*(1-sm[...,None])+bs*sm[...,None]
    # hout en gaten houden, met iets meer nerf
    hs=f+(f-cv2.GaussianBlur(f,(0,0),1.4))*.9; hm=cv2.GaussianBlur(hout.astype(np.float32),(3,3),0)[...,None]; N=N*(1-hm)+hs*hm
    gm=cv2.GaussianBlur(gat.astype(np.float32),(3,3),0)[...,None]; N=N*(1-gm)+hs*gm
    # balkkoppen met schaduw en druip uit de echte gevel
    for i,(x,y) in enumerate(knop):
        bx,by=[(294,152),(384,152),(574,152),(665,152),(294,556),(574,556),(665,556),(203,556)][i%8]; p=GV[by-34:by+96,bx-34:bx+38]; ks=286/318*.80; p=cv2.resize(p,None,fx=ks,fy=ks,interpolation=cv2.INTER_AREA); h,w=p.shape[:2]; pm=np.zeros((h,w),np.float32); pm[7:-22,8:-8]=1; pm=cv2.GaussianBlur(pm,(0,0),3.6); pm=(pm*np.clip(np.linspace(6,0,h),0,1)[:,None])[...,None]; y0=int(y-34*ks); x0=int(x-w/2+1); s_=np.clip(sh[y0:y0+h,x0:x0+w,None],.7,1.05); N[y0:y0+h,x0:x0+w]=N[y0:y0+h,x0:x0+w]*(1-pm)+p*s_*pm
    # rafelige donkere buitenrand zoals bij de huizen
    a=al.astype(np.float32)/255; d=cv2.distanceTransform((al>127).astype(np.uint8),cv2.DIST_L2,5); N=N*(1-np.clip(1-d/2.6,0,1)*.38)[...,None]
    cv2.imwrite(f'los/{uitnaam}.png',np.dstack([N.clip(0,255),al]).astype(np.uint8))
    P=np.full((H,W,3),(200,150,110.)); a=a[...,None]; Q=(N*a+P*(1-a)).clip(0,255).astype(np.uint8); cv2.imwrite(f'z_{uitnaam}.png',Q); return Q
GV=cv2.imread('g_gewoon.png').astype(np.float32)
# toren
tl=dict(m=lambda X,Y:X<np.interp(Y,[0,280,620,1150,1640],[205,198,211,224,222]),c=lambda Y:np.interp(Y,[0,600,1000,1630],[137,137,133,114]),r=lambda Y:np.interp(Y,[8,50,280,600,1000,1630],[34,50,66,82,96,116]),u=0,v=20)
tr=dict(m=lambda X,Y:X>np.interp(Y,[0,280,620,1150,1640],[640,647,631,618,622]),c=lambda Y:np.interp(Y,[120,600,1000,1630],[697,702,706,722]),r=lambda Y:np.interp(Y,[125,170,280,600,1000,1630],[34,50,60,78,94,110]),u=0,v=40)
wand=dict(m=lambda X,Y:X>-1,c=lambda Y:np.full_like(Y,421),r=lambda Y:np.full_like(Y,5000),u=-150,v=900)
A=maak('verftoren',[tl,tr,wand],[(222,1200,622,1637)],286,'verftoren',fijn=[(112,160,152,234),(684,214,712,258)],knop=[(131,109),(134,274),(135,327),(133,418),(131,491),(129,620),(129,691),(128,805),(699,297),(699,352),(699,416),(700,530),(700,620),(701,692),(702,805)])
# tempel
def P_(p): 
    k={}
    def m(X,Y):
        if 'm' not in k: k['m']=poly(X.shape,p)
        return k['m']
    return m
def cyl(p,c0,c1,r0,r1,u,v): 
    ys=[q[1] for q in p]; return dict(m=P_(p),c=lambda Y:np.interp(Y,[min(ys),1570],[c0,c1]),r=lambda Y:np.interp(Y,[min(ys),1570],[r0,r1]),u=u,v=v)
S=[cyl([(163,936),(238,936),(257,985),(257,1571),(82,1571),(133,1000)],197,170,62,90,600,350),
   cyl([(0,1571),(82,1571),(133,1000),(140,988),(70,985),(40,1040)],110,60,70,75,1000,200),
   cyl([(204,712),(272,706),(294,735),(290,1010),(257,985),(238,936),(163,936),(158,985)],235,225,62,66,850,900),
   cyl([(204,712),(158,988),(90,990),(110,800),(150,712)],165,150,60,70,1150,700),
   cyl([(765,936),(832,936),(862,975),(917,1571),(747,1571),(743,970)],802,832,64,90,-500,300),
   cyl([(862,980),(950,985),(1000,1100),(1028,1571),(917,1571)],910,965,66,76,-700,380),
   cyl([(720,712),(800,706),(828,740),(860,940),(862,975),(832,936),(765,936),(743,970),(720,1010)],775,800,62,70,-350,950),
   cyl([(826,718),(885,718),(925,992),(862,985)],868,895,60,72,350,800),
   dict(m=lambda X,Y:X>-1,c=lambda Y:np.full_like(Y,508),r=lambda Y:np.interp(Y,[0,60,120,205,225,300,400,500,600,700,760,1570],[40,68,90,95,100,190,245,277,297,308,330,420]),u=420,v=150)]
B=maak('tempel',S,[(327,937,671,1570)],324,'tempel',fijn=[(408,98,606,232),(462,706,540,828)],Lst=158,verh=.47,sg=4.5,steenvak=[(545,485,700,604),(0,1240,327,1571),(671,1290,1028,1571)])
h=min(A.shape[0],B.shape[0]); cv2.imwrite('z28.png',np.hstack([A[:h],B[:h]]))
