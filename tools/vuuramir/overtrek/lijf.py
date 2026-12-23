'''Los Grok-beeld (hulpkleuren, magenta, groene stok) naar een lijf in spelkleuren met vuistpunt en fakkelhoek.'''
import cv2,numpy as np,math
C=dict(broek=(30,125,205),zoom=(44,42,40),doek=(62,54,54),rand=(38,128,232),sjerp=(50,44,43),cuff=(58,168,218),steen=(35,35,205)); VR=[0,235,240,240,235,180,235,215]
def alfa(im):
    f=im[...,:3].astype(np.float32); m=np.minimum(f[...,0],f[...,2])-f[...,1]; bg=np.median(f[:10].reshape(-1,3),0); al=1-np.clip((m/(min(bg[0],bg[2])-bg[1])-.10)/.72,0,1); al[al<.06]=0
    fg=np.clip((f-(1-al[...,None])*bg)/np.maximum(al[...,None],.06),0,255); return np.dstack([fg,al*255]).astype(np.float32)
def grootste(m,k=1):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8)); o=np.zeros(m.shape,bool)
    for q in (1+np.argsort(-s[1:,4]))[:k]: o|=l==q
    return o
def stok(a):
    '''felgroene stok: lijn, vuistpunt, hoek; en het masker'''
    B,G,R=[a[...,q] for q in range(3)]; g=(a[...,3]>120)&(G>178)&(R<70)&(B<70); g=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0
    n,l,s,_=cv2.connectedComponentsWithStats(g.astype(np.uint8)); hoofd=1+s[1:,4].argmax(); yy,xx=np.where(l==hoofd); p=np.stack([xx,yy],1).astype(np.float32); o=p.mean(0); u=np.linalg.eigh(np.cov((p-o).T))[1][:,1]
    rest=[q for q in range(1,n) if q!=hoofd and s[q,4]>25]   # u wijst van het korte stuk (onder de vuist) naar het lange
    if rest:
        q=max(rest,key=lambda q:s[q,4]); yk,xk=np.where(l==q); d=o-np.array([xk.mean(),yk.mean()]); u=u if d@u>0 else -u
    elif u[1]>0: u=-u
    Y,X=np.mgrid[:a.shape[0],:a.shape[1]]; la=(X-o[0])*u[0]+(Y-o[1])*u[1]; pe=np.abs((X-o[0])*-u[1]+(Y-o[1])*u[0])
    keep=np.isin(l,[q for q in range(1,n) if s[q,4]>25 and np.median(pe[l==q])<9]); lo=la[(l==hoofd)].min(); onder=keep&(la<lo-6)
    mid=(lo+la[onder].max())/2 if onder.sum()>20 else lo-34
    vp=o+u*mid; return keep,la,pe,vp,math.degrees(math.atan2(-u[1],u[0])),lo,(la[onder].min() if onder.sum()>20 else lo-60)
def zones(a):
    h,s,v=[x.astype(int) for x in cv2.split(cv2.cvtColor(a[...,:3].clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV))]; al=a[...,3]>20; z=np.zeros(h.shape,np.uint8); c=al&(s>110)&(v>45)
    z[c&(h>=100)&(h<=125)]=1; z[c&(h>=4)&(h<=17)&(s>195)&(v>115)]=2; z[c&(h>17)&(h<=35)&(v>90)&(s>120)]=3; z[c&(h>38)&(h<=78)]=5; z[c&(h>=78)&(h<100)]=6; z[c&((h<5)|(h>172))&(v>90)&(s>165)]=7
    w=al&(s<75)&(v>115); ny=cv2.dilate((z==3).astype(np.uint8),np.ones((13,13))); n,l,st,_=cv2.connectedComponentsWithStats(w.astype(np.uint8))
    for q in range(1,n):
        m=l==q
        if (ny[m]>0).mean()>.25: z[m]=4
    cy=cv2.dilate(cv2.morphologyEx((z==6).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))),np.ones((9,9))); z[(z==6)&(cy==0)]=0; cyc=cv2.morphologyEx(cy,cv2.MORPH_CLOSE,np.ones((41,41))); z[(z==7)&(cyc==0)]=0
    for k in(1,2,3,5):
        n,l,st,_=cv2.connectedComponentsWithStats((z==k).astype(np.uint8)); z[np.isin(l,[q for q in range(1,n) if st[q,4]<10])&(z==k)]=0
    # donkere schaduw: vul gaatjes in een zone met dezelfde zone
    return z
def kleur(a,z,C=C):
    o=a.copy(); v=a[...,:3].max(2)
    for k,n in enumerate(('broek','zoom','doek','rand','sjerp','cuff','steen'),1):
        m=z==k; o[m,:3]=np.array(C[n],np.float32)*np.clip(v[m]/VR[k],0,1.12)[:,None]
    return o.clip(0,255)
def lees(pad,vooraf=None):
    im=cv2.imread(pad)[...,:3].copy()
    if vooraf: vooraf(im)
    a=alfa(im); keep,la,pe,vp,hoek,lo,ond=stok(a); g=keep
    # stok eruit: groen plus zijn zwarte omlijning; binnen het lijf invullen
    band=(pe<17)&(la>ond-14)&(a[...,3]>0); gr=cv2.dilate(g.astype(np.uint8),np.ones((5,5)))>0; donker=a[...,:3].max(2)<75; bij=cv2.dilate(g.astype(np.uint8),cv2.getStructuringElement(2,(19,19)))>0
    weg=band&(gr|(bij&donker))
    vuist=(la>ond+8 if False else (la<lo+3)&(la>ond+16))       # tussen de twee stukken zitten de vingers: die blijven
    weg&=~(vuist&~gr)
    al=((a[...,3]>90)&~weg); al=grootste(cv2.morphologyEx(al.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0); dicht=cv2.morphologyEx(al.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(29,29)))>0
    vul=weg&dicht; f=cv2.inpaint(a[...,:3].clip(0,255).astype(np.uint8),(cv2.dilate(weg.astype(np.uint8),np.ones((3,3)))>0).astype(np.uint8),5,cv2.INPAINT_TELEA); a[vul,:3]=f[vul]; a[vul,3]=255; a[weg&~dicht]=0
    k=grootste(a[...,3]>60); a[cv2.dilate(k.astype(np.uint8),np.ones((3,3)))==0]=0
    return a,zones(a),vp,hoek
def premul(a): p=a.copy(); p[...,:3]*=p[...,3:]/255; return p
def kopb(m):
    t=np.where(m.any(1))[0].min(); b=(0,0,0)
    H=m.sum(1)
    for y in range(t+30,t+72):
        r=np.where(m[y])[0]; q=max(np.split(r,np.where(np.diff(r)>1)[0]+1),key=len); b=max(b,(len(q),y,q[0]))
    return b,t
