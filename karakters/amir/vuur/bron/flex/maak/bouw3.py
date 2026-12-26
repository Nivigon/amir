import sys,json,math,numpy as np,cv2
sys.path.insert(0,'/home/claude/amir/tools/vuuramir/overtrek'); from lijf import *
R='/home/claude/amir/karakters/amir/vuur/'; J=json.load(open(R+'vuur.json')); Z=1.9; S=.583*Z
H={'c006':(362,416,101.6),'c008':(353,352,80),'c010':(371,292,56.3),'c012':(393,258,37),'c014':(408,243,25.7),'c018':(408,239,16.5),'c022':(374,238,7.3),'c024':(340,232,5),'c026':(325,228,20),'c028':(362,207,44),'c030':(396,222,46),'c032':(420,218,34),'c060':(428,218,30),'c080':(427,215,28.4),'c083':(417,212,21),'c085':(397,208,11.5),'c086':(375,204,5),'c088':(302,210,9.3),'c090':(200,255,51.4),'c091':(152,305,90.8),'c092':(138,358,138),'c093':(132,412,175),'c094':(138,443,-158.5),'c095':(138,460,-146.2),'c096':(138,466,-143.5),'c098':(138,466,-143.6),'c120':(137,466,-144),
'd012':(146,452,-148),'d016':(166,440,-150.3),'d020':(196,425,-151.8),'d023':(216,407,-154.3),'d026':(232,393,-156.4),'d029':(246,384,-158.6),'d032':(256,374,-161.6),'d035':(270,374,-166.3),'d038':(292,382,-173.4),'d041':(314,388,175.8),'d044':(330,402,161.3),'d046':(336,410,148.7),'d049':(341,424,132.5),'d052':(348,435,122.3)}
ACH={'c010','c012','c014','c018','c022','c024','c026','c028','c030','c032','c060','c080','c083','c085','c086','c088'}   # de fakkel achter zijn hoofd langs
GD={'c080':(412,402),'c022':(486,398),'c032':(412,402),'c083':(412,405),'c091':(396,430),'c094':(394,440),'c095':(396,440)}
PAARS=('c022','c024','c085','c086','c090','c093','c094')
# (beeld, ms, fakkelsoort)
SEQ=[(i,n/30,k) for i,n,k in [('c000',15,2),('c002',1,2),('c004',2,2),('c006',1,1),('c008',2,0),('c010',1,0),('c012',2,0),('c014',2,0),('c018',2,0),('c022',2,0),('c024',2,0),('c026',1,0),('c028',1,0),('c030',2,0),('c032',2,0),('c060',14,0),('c080',2,0),('c083',2,0),('c085',2,0),('c086',1,0),('c088',1,0),('c090',1,0),('c091',1,0),('c092',1,0),('c093',1,0),('c094',1,0),('c095',1,0),('c096',2,0),('c120',28,0),
('d012',3,0),('d016',2,0),('d020',2,0),('d023',2,0),('d026',2,0),('d029',2,0),('d032',2,0),('d035',2,0),('d038',2,0),('d041',2,0),('d044',2,0),('d046',2,0),('d049',2,0),('d052',2,1),('d056',3,2),('d060',3,2),('d068',26,2)]]
def lijf(id,src=None,hh=None):
    a=alfa(cv2.imread(f'f/{id}.png') if src is None else src); f=a[...,:3]; Y,X=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32)
    if hh: x,y,h=hh
    elif id in H: x,y,h=H[id]
    else: _,_,_,vp,h,_,_=stok(a); x,y=vp
    u=(math.cos(math.radians(h)),-math.sin(math.radians(h))); la=(X-x)*u[0]+(Y-y)*u[1]; pe=np.abs(-(X-x)*u[1]+(Y-y)*u[0])
    vuist=(abs(la)<21); groen=(f[...,1]>1.25*np.maximum(f[...,0],f[...,2]))&(f[...,1]>85)
    # spookkleur op de huid terug naar bruin
    hs=cv2.cvtColor(f.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int)
    gr2=cv2.dilate((groen&(pe<11)&(la>-52)&(la<135)&(a[...,3]>0)).astype(np.uint8),cv2.getStructuringElement(2,(11,11)))>0; strook=(pe<14)&(la>(20 if id in('b047','b048','b050','b051','a099') else -52))&(la<135)&(gr2 if id in ACH else (gr2|(la>21))); weg=strook&(~vuist|(groen&(pe<10)))&(a[...,3]>0)
    rest=(a[...,3]>90)&~weg; rest=grootste(cv2.morphologyEx(rest.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0)
    dicht=cv2.morphologyEx(rest.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(41,41)))>0
    vul=weg&dicht; q=cv2.inpaint(f.clip(0,255).astype(np.uint8),(cv2.dilate(weg.astype(np.uint8),np.ones((3,3)))).astype(np.uint8),4,cv2.INPAINT_TELEA)
    a[vul,:3]=q[vul]; a[vul,3]=255; a[weg&~dicht]=0
    k=grootste(a[...,3]>60); a[cv2.dilate(k.astype(np.uint8),np.ones((3,3)))==0]=0
    z=zones(a); hs=cv2.cvtColor(a[...,:3].clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int)
    fout=(z==0)&(a[...,3]>60)&(hs[...,2]>38)&(hs[...,2]<140)&(hs[...,1]>(30 if id in('c093','c010','c091') else 70))&(hs[...,0]>12)&(hs[...,0]<(178 if id in PAARS else 168)); v=hs[...,2]
    z[(z==5)&(np.hypot(X-x,Y-y)<34)&(hs[...,2]<110)&(id in('a094','a095','b047','b048','b050'))]=0
    fout|=(z==0)&(np.hypot(X-x,Y-y)<30)&(hs[...,0]>14)&(hs[...,0]<168)&(v>38); a[fout,:3]=np.array([44,46,82],np.float32)*(np.clip(v[fout]/82,.3,1.3)[:,None])
    huid=(z==0)&(a[...,3]>60)&(v>38)&(v<150); 
    b=(z==5); ys=np.where(b.sum(1)>25)[0]; t=ys[0]; band=b.copy(); band[t+45:]=0; band=grootste(band); xr=np.where(band.any(0))[0].max(); yr=np.where(band[:,max(0,xr-22):xr+1])[0].mean()
    if id in GD: xr,yr=GD[id]
    nz=cv2.dilate((z==2).astype(np.uint8),np.ones((7,7)))>0; rd=(z==0)&nz&(a[...,3]>0)&(hs[...,1]>140)&(v>85)
    if id=='c026': m_=(X>345)&(Y>285)&(Y<398)&(z!=6)&(z!=7)&(a[...,3]>40)&(a[...,:3].max(2)>100)&~((X<400)&(Y>335)&(Y<385)); a[m_,:3]=(38,40,70); z[m_]=0
    if id in('c028','c085','c086','c088'): z[z==4]=3
    col=kleur(a,z); col[rd,:3]=(30,28,27); vin=(abs(la)<20)&(pe<24)&(a[...,3]>0)
    return dict(z=z,im=col,vin=vin,huid=huid,x=x,y=y,h=h,gord=(xr,yr))
it={n:cv2.imread(R+f'items/{n}.png',-1) for n in('fakkel_0','fakkel_1','fakkel_2','kalebas_dicht')}
vl=cv2.imread(R+'vlammen/vlam.webp',-1)
def cel(i): i%=23; return vl[i//8*260:i//8*260+260,i%8*155:i%8*155+155]
def leg(C,im,M,op=1.,add=False):
    W=C.shape[1],C.shape[0]; p=im.astype(np.float32); al=p[...,3:]/255; p=np.dstack([p[...,:3]*al,al]); 
    s=math.hypot(M[0,0],M[1,0]); 
    if s<.6: q=max(s*1.6,.25); p=cv2.resize(p,None,fx=q,fy=q,interpolation=cv2.INTER_AREA); M=M.copy(); fx=p.shape[1]/im.shape[1]; fy=p.shape[0]/im.shape[0]; M[:,0]/=fx; M[:,1]/=fy
    p=cv2.warpAffine(p,M.astype(np.float32),W,flags=cv2.INTER_LINEAR)*op
    C[:]=C*(1-p[...,3:]*(0 if add else 1))+p[...,:3]
def mat(x,y,rot,s,gx,gy,sy=None):
    c,q=math.cos(math.radians(rot)),math.sin(math.radians(rot)); sy=sy or s; return np.array([[c*s,-q*sy,x-(c*s*gx-q*sy*gy)],[q*s,c*sy,y-(q*s*gx+c*sy*gy)]])
FW,FH=960,960; OX,OY=560-560*S,868-701*S
def tek(C,L,fk,kal,vlam,ach=False):
    P=lambda x,y:(OX+x*S,OY+y*S)
    im=L['im']; B=np.array([[S,0,OX],[0,S,OY]]); fx,fy=P(L['x'],L['y']); I=J['items'][f'fakkel_{fk}']; k=it[('fakkel_' if vlam>0 else 'uit_')+str(fk)]; f=k.shape[1]/I['w']; rot=90-L['h']; Mf=mat(fx,fy,rot,Z/f,I['g'][0]*f,I['g'][1]*f); kf=k; kop=I['kop']*Z
    if ach: leg(C,kf,Mf)
    leg(C,im,B)
    I=J['items']['kalebas_dicht']; k=it['kalebas_dicht']; f=k.shape[1]/I['w']; kx,ky=P(*kal[:2]); laag=np.zeros_like(C); 
    leg(C,k,mat(kx,ky,kal[2],Z/f,(71)*I['s']*f,(70)*I['s']*f))
    arm=im.copy(); X=np.arange(im.shape[1])[None]; m=L['huid']&(X>kal[0]-60)&(np.arange(im.shape[0])[:,None]>330)&(np.arange(im.shape[0])[:,None]<600); m=cv2.dilate(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))),np.ones((7,7)))>0; 
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8)); 
    for q in range(1,n):
        if s[q,4]<700: m[l==q]=0
    m&=~((im[...,2]>115)&(im[...,1]<.7*im[...,2])); arm[~m]=0; leg(C,arm,B)
    if not ach: leg(C,kf,Mf)
    if not ach: v=im.copy(); v[~L['vin']]=0; leg(C,v,B)
    r=math.radians(rot); hx,hy=fx+math.sin(r)*kop,fy-math.cos(r)*kop
    return hx,hy

def uit_(im):
    o=im.copy(); h=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(int); H_=im.shape[0]
    m=(h[...,0]<34)&(h[...,1]>125)&(h[...,2]>105); v=h[...,2].astype(np.float32); g=(26+v*.20)[...,None]*np.array([1.04,1.0,1.02],np.float32); 
    kool=np.clip((v-215)/40,0,1)[...,None]*0
    q=np.where(m[...,None],g,o[...,:3]); o[...,:3]=q.clip(0,255); return o
for n in(0,1,2): it[f'uit_{n}']=uit_(it[f'fakkel_{n}'])
