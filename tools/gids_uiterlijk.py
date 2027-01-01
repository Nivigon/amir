#!/usr/bin/env python3
"""Het uiterlijk van de gids (Tom, 29-12-2026), over de vellen van gids_bouw.py heen:
1. schoon: in de snelle beelden van de sprong liet Grok zijn hoofd uitlopen (blauw haar, geel op zijn gezicht); daar komt het hoofd van
   een schoon beeld op. De blauwwitte spikkels op de schacht en de schim van de speer gaan weg.
2. hoofd: 13% groter, geschaald vanaf de hals (naast Amir was het te klein).
3. licht: zacht licht en schaduw. De zon staat in The First Hunt rechts en het spel spiegelt de gids. Staand kijkt hij bijna altijd naar
   rechts (licht van voren, VOOR), in beweging naar links (licht op zijn rug).

    python3 tools/gids_uiterlijk.py [animatie ...]

Eén keer draaien na gids_bouw.py, gids_glad.py en gids_timing.py: gids.json krijgt "uiterlijk" per animatie, en die slaat hij dan over.
Alleen de vakken in het vel veranderen; zijn voeten en anker blijven op hun plek. Duurt ongeveer vier minuten."""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from gids_bouw import ROOT, inpak, opslaan, verklein, BLAD_B

def delen1(p):
    h=np.asarray(Image.fromarray(p[...,:3]).convert('HSV')).astype(int);H,S,W=h[...,0],h[...,1],h[...,2];A=p[...,3]>110
    geel=A&(H>22)&(H<42)&(S>150)&(W>75);geel=ndi.binary_closing(geel,iterations=1)&A
    l,n=ndi.label(geel,np.ones((3,3)));t=np.bincount(l.ravel());t[0]=0;geel=(t>70)[l]
    blauw=A&(H>145)&(H<185)&(S>70)
    return A,geel,blauw,H,S,W
def kop(p,a='',vorig=None):
    A,geel,blauw,H,S,W=delen1(p)
    haar=ndi.binary_opening(A&((W<52)&~blauw&(S<150)|(a=='sprong')&(W<66)&(S<190)),np.ones((3,3)),iterations=2)
    l,n=ndi.label(haar);best=None
    for i in range(1,n+1):
        m=l==i;c=m.sum()
        if c<120:continue
        cy,cx=ndi.center_of_mass(m)
        d=ndi.binary_dilation(m,iterations=9)&A
        huid=(d&(H<14)&(S>90)&(W>60)&(W<150)).sum()                       # huid ernaast
        rood=(ndi.binary_dilation(m,iterations=26)&A&((H<9)|(H>248))&(S>185)&(W>120)).sum()   # de streep
        sc=min(c,900)+1.2*min(huid,300)+6*min(rood,60)
        if a!='rol':sc-=4*(cy-20)
        if vorig is not None:sc-=9*np.hypot(cx-vorig[0],cy-vorig[1])
        if best is None or sc>best[0]:best=(sc,m,cx,cy)
    if best is None:return None
    _,m,hx,hy=best
    los=A&~ndi.binary_dilation(geel)&(~blauw|m)
    # het gezicht: huid dicht bij het haar; het midden schuift naar het gezicht
    rr=np.hypot(*(np.mgrid[0:A.shape[0],0:A.shape[1]]-np.array([hy,hx])[:,None,None]))
    g=los&(rr<30);l2,_=ndi.label(g|m);k=(l2==np.bincount(l2[m]).argmax());cy,cx=ndi.center_of_mass(k)
    return m,hx,hy,cx,cy,los,geel,A

Z, GROOT, STERK, M = 4, 1.13, .85, 28
VOOR = {'idle', 'verteller', 'gebaar', 'knik', 'lach'}                              # licht van voren; de rest van achteren
RUG = .4                                                                            # met de zon in de rug viel zijn hele voorkant weg: minder schaduw (Tom, 31-12-2026)
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def hoofd_groter(im, r):
    m,hx,hy,cx,cy,los,geel,A=r; yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]
    v=np.array([cx-hx,cy-hy]); v/=np.hypot(*v)+1e-6
    cir=np.hypot(xx-cx,yy-cy)<37
    k=(los|m)&cir; l,_=ndi.label(k); k=l==np.bincount(l[m&k]).argmax(); k|=m&cir
    con=ndi.binary_dilation(k,iterations=3)&geel&(np.hypot(xx-cx,yy-cy)<40)
    if con.sum()>15: ny,nx=ndi.center_of_mass(con)
    else: nx,ny=cx+v[0]*24,cy+v[1]*24
    # het masker zacht maken en iets ruimer, zodat de omlijning meegaat
    kk=ndi.binary_dilation(k,iterations=2)&~geel&cir; p=np.asarray(im).copy(); p[~kk]=0
    s=GROOT; h=Image.fromarray(p).convert('RGBa').transform(im.size,Image.AFFINE,(1/s,0,nx-nx/s,0,1/s,ny-ny/s),Image.BICUBIC).convert('RGBA')
    u=im.copy(); u.alpha_composite(h)
    q=np.asarray(im).copy(); sj=ndi.binary_dilation(geel)&(np.hypot(xx-nx,yy-ny)<30)&((xx-cx)*(nx-cx)+(yy-cy)*(ny-cy)>0)&~k; q[~sj]=0
    u.alpha_composite(Image.fromarray(q)); return u,(nx,ny)
def licht(im, schaduw=1):
    """im op ware grootte, licht van rechtsboven; geeft het belichte plaatje. schaduw: hoe zwaar de schaduw telt (RUG)"""
    w,h=im.size; a1=np.asarray(im).astype(float); pr=a1.copy(); pr[...,:3]*=pr[...,3:]/255
    q=np.stack([np.asarray(Image.fromarray(pr[...,i].astype('f')).resize((w*Z,h*Z),3)) for i in range(4)],-1)
    al=np.clip(q[...,3],0,255)/255; rgb=np.clip(q[...,:3]/np.clip(q[...,3:],8,255),0,1)
    big=np.dstack([rgb*255,al*255]).astype('uint8'); hs=np.asarray(Image.fromarray(big[...,:3]).convert('HSV')).astype(int); H,S,V=hs[...,0],hs[...,1],hs[...,2]
    A=al>.43
    geel=ndi.binary_closing(A&(H>22)&(H<42)&(S>150)&(V>75),iterations=3)&A; blauw=ndi.binary_closing(A&(H>150)&(H<182)&(S>70),iterations=5)&A&~geel
    for m in (geel,blauw):
        l,n=ndi.label(m); t=np.bincount(l.ravel()); m&=(t>90*Z*Z)[l]
    kern=ndi.distance_transform_edt(A)>4.6*Z; dik=ndi.distance_transform_edt(~kern)<6*Z; dun=A&~dik; lijf=A&dik
    L=np.array((.72,-.5,.42)); L/=np.linalg.norm(L)
    def bol(m,r):
        d=np.minimum(ndi.distance_transform_edt(m),r)/r; z=ndi.gaussian_filter(np.sqrt(np.clip(1-(1-d)**2,0,1))*r,r*.16); gy,gx=np.gradient(z)
        return (-gx*L[0]-gy*L[1]+.75*L[2])/np.sqrt(gx*gx+gy*gy+.5625)
    huid=lijf&~geel&~blauw; hb=ndi.binary_opening(ndi.binary_closing(huid,iterations=5),iterations=5); bl=bol(lijf,23*Z)
    t=np.where(blauw,bl,0); t=np.where(geel,.6*bol(geel,11*Z)+.4*bl,t); t=np.where(huid,.6*bol(hb,17*Z)+.4*bl,t); t=ndi.gaussian_filter(np.where(dun,.55,t),3.2)
    sch=1-sm(t,.26,.46); hel=sm(t,.66,.92)*np.where(huid&(rgb.max(-1)<.22),.25,1)
    def val(src,op,n,dx):
        s=np.zeros(A.shape,bool)
        for i in range(1,n,2): s|=np.roll(src,(i,-int(i*dx)),(0,1))
        return ndi.gaussian_filter((s&op&~src).astype(float),1.4)
    slag=np.maximum(val(geel,(blauw|huid)&lijf,7*Z,.6),val(ndi.binary_opening(huid,iterations=6),blauw,6*Z,.6))
    donk=np.clip(np.maximum(sch,.85*slag),0,1)[...,None]*schaduw
    G,B=geel[...,None],blauw[...,None]
    k=np.where(G,[.68,.53,.5],np.where(B,[.6,.55,.7],[.63,.56,.63])); u=rgb*(1-donk*(1-k))
    h2=hel[...,None]*(1-donk); u=u*(1+h2*(np.where(B,[1.35,1.25,1.12],np.where(G,[1.12,1.13,1.1],[1.32,1.2,1.08]))-1))+h2*np.array([.05,.025,0])
    ys=np.where(lijf.any(1))[0]; y=(np.arange(A.shape[0])-ys[0])/(ys[-1]-ys[0]); y=y[:,None]*np.ones(A.shape)
    u*=1-.13*schaduw*sm(y,.55,1)[...,None]*np.array([.8,1,.9])
    As=ndi.binary_fill_holes(ndi.gaussian_filter(al,1.3*Z)>.5)&A; r_=int(2.4*Z)
    weg=np.roll(ndi.binary_dilation(As,iterations=2),(int(r_*.55),-r_),(0,1))
    rand=(np.clip(ndi.gaussian_filter((As&~weg).astype(float),1.8)*1.15,0,1)*np.where(rgb.max(-1)<.16,.75,1)*(1-.45*sm(y,.5,1)))[...,None]*.78
    u=u*(1-rand)+np.array([1.,.66,.36])*rand*(.55+.6*rgb.max(-1,keepdims=True))
    d=((np.clip(u,0,1)-rgb)*al[...,None]).reshape(h,Z,w,Z,3).mean((1,3))*255*STERK
    a=np.maximum(a1[...,3:],1)/255; a1[...,:3]=np.clip(a1[...,:3]+np.where(a1[...,3:]>0,d/a,0),0,255); return Image.fromarray(a1.astype('uint8'))

VAN={0:[1],11:[10,14],12:[10,14],13:[14],15:[14],16:[14,18],17:[14,18],19:[18,22],20:[18,22],21:[22],68:[67,70],69:[70],71:[70],72:[70,74],73:[74],75:[74],76:[74]}
GELIJK={10:9,13:14,15:16,17:18,19:20,67:66,69:70,71:72,73:74,75:76,77:76,78:81,79:81,80:81}
# 10 heeft de speer ondersteboven en 75 dwars; de andere zijn uitgelopen beelden (vlekken in hoofd, hand of jas), daar staat het schone buurbeeld
def masker(r):
    m,hx,hy,cx,cy,los,geel,A=r; yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]; k=(los|m)&(np.hypot(xx-cx,yy-cy)<37); l,_=ndi.label(k)
    k=l==np.bincount(l[m&k]).argmax(); return ndi.binary_dilation(k|m&(np.hypot(xx-cx,yy-cy)<37))&~geel
def hoofd_over(vuil,schoon,rv,rs):
    ms=ndi.binary_fill_holes(ndi.binary_closing(masker(rs),iterations=5))&(np.asarray(schoon)[...,3]>0); cx,cy=rs[3],rs[4]; p=np.asarray(schoon).copy(); p[~ms]=0; R=44
    S=Image.fromarray(p).crop((int(cx)-R,int(cy)-R,int(cx)+R,int(cy)+R)); A=np.asarray(vuil)[...,3]>110; H,W=A.shape
    # vuil silhouet rond het hoofd; pas het schone hoofd erin (alleen haar en gezicht buiten de sjaal tellen)
    vx,vy=int(rv[3]),int(rv[4]); buf=np.zeros((H+2*R+40,W+2*R+40),bool); buf[R+20:R+20+H,R+20:R+20+W]=A; best=None
    for h in range(-20,21,4):
        T=np.asarray(S.rotate(h,Image.BICUBIC))[...,3]>110; rand=ndi.binary_dilation(T,iterations=5)&~T; rand[int(R*1.25):]=False
        for dy in range(-10,11,2):
            for dx in range(-10,11,2):
                b=buf[vy+dy+20:vy+dy+20+2*R,vx+dx+20:vx+dx+20+2*R]; s=(T&b).sum()-1.0*(T&~b).sum()-1.2*(rand&b).sum()-abs(h)*2
                if best is None or s>best[0]: best=(s,h,dx,dy)
    s,h,dx,dy=best; T=S.rotate(h,Image.BICUBIC); q=np.asarray(vuil).copy()
    a=np.zeros((H+2*R+40,W+2*R+40),bool); a[vy+dy+20:vy+dy+20+2*R,vx+dx+20:vx+dx+20+2*R]=np.asarray(T)[...,3]>60; a=a[R+20:R+20+H,R+20:R+20+W]
    oud=masker(rv); yy=np.arange(H)[:,None]*np.ones(A.shape); q[oud&(yy<vy+dy+12)]=0            # het oude hoofd weg, de hals blijft
    c=Image.fromarray(q); L=Image.new('RGBA',c.size); L.paste(T,(vx+dx-R,vy+dy-R)); c.alpha_composite(L); return c,best
def spook(c,r):
    """de lichtblauwe schim van de speer (alleen de sprong): de kleur van het dichtstbijzijnde schone punt"""
    p=np.asarray(c).copy(); A,geel,blauw,H,S,V=delen1(p); yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]; weg=np.hypot(xx-r[3],yy-r[4])>40
    vuil=(p[...,3]>20)&weg&(((H>125)&(H<205)&(V>118))|((S<60)&(V>190)))
    l,n=ndi.label(ndi.binary_closing(geel,iterations=2)); t=[i for i in range(1,n+1) if 60<(l==i).sum()<900]
    if t:                                                   # het blad: links van het linkerlint
        i=min(t,key=lambda i:ndi.center_of_mass(l==i)[1]); ry,rx=ndi.center_of_mass(l==i); vuil&=~((np.hypot(xx-rx,yy-ry)<75)&(xx<rx+2))
    vuil=ndi.binary_dilation(vuil)&(p[...,3]>20)&weg&~geel
    ok=(p[...,3]>150)&~vuil&(V>35); ix=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); p[vuil,:3]=p[ix[0][vuil],ix[1][vuil],:3]
    return Image.fromarray(p)
def spikkels(c):
    p=np.asarray(c).copy(); A,geel,blauw,H,S,V=delen1(p); l,n=ndi.label(ndi.binary_closing(geel,iterations=2)); 
    if n<2: return c,0
    lijf=ndi.binary_opening(A,iterations=6)
    if not lijf.any(): return c,0
    by,bx=ndi.center_of_mass(lijf); t=[(np.hypot(*(np.array(ndi.center_of_mass(l==i))-(by,bx))),i) for i in range(1,n+1) if (l==i).sum()<900]
    if not t: return c,0
    d,i=max(t); ry,rx=ndi.center_of_mass(l==i)
    if d<70: return c,0
    ax=np.array([bx-rx,by-ry]); yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]
    # de as van de schacht: door het lint, langs de houten pixels
    hout=A&(H>8)&(H<24)&(S>60)&(V>50)&(V<150)&~lijf; best=None
    for g in np.arange(0,np.pi,np.pi/180):
        u=(np.cos(g),np.sin(g)); af=np.abs((xx-rx)*u[1]-(yy-ry)*u[0]); s=(hout&(af<4)).sum()
        if best is None or s>best[0]: best=(s,u,af)
    s,u,af=best; lang=(xx-rx)*u[0]+(yy-ry)*u[1]; kant=np.sign((hout&(af<4)&(np.abs(lang)>30)).astype(float).ravel()@np.sign(lang).ravel()) or 1
    vuil=(p[...,3]>20)&(af<8)&(lang*kant>14)&(((H>130)&(H<200)&(V>105)&(S<200))|((S<75)&(V>95)))
    f=np.clip(V[vuil]/190.,.45,1.05)[:,None]; p[vuil,:3]=(np.array([[118,77,46]])*f).astype('uint8'); return Image.fromarray(p),int(vuil.sum())

def doe(t):
    a, k, c = t
    r = kop(np.asarray(c), a)
    if a in ('sprong', 'idle', 'verteller', 'gebaar', 'knik', 'lach', 'ren', 'groot'):
        c, _ = spikkels(c)
        if a == 'sprong': c = spook(c, r)
    if r is not None: c, _ = hoofd_groter(c, r)
    return licht(c.transpose(Image.FLIP_LEFT_RIGHT)).transpose(Image.FLIP_LEFT_RIGHT) if a in VOOR else licht(c, RUG)


def anim(a, A, pool):
    vel = Image.open(os.path.join(ROOT, A['src'])).convert('RGBA'); C = []
    for x, y, w, h, *_ in A['f']:
        c = Image.new('RGBA', (w + 2 * M, h + 2 * M)); c.paste(vel.crop((x, y, x + w, y + h)), (M, M)); C.append(c)
    if a == 'sprong':
        R = {k: kop(np.asarray(C[k]), a) for k in set(VAN) | {j for L in VAN.values() for j in L}}
        nieuw = {k: max((hoofd_over(C[k], C[j], R[k], R[j]) for j in L), key=lambda z: z[1][0])[0] for k, L in VAN.items()}
        for k, c in nieuw.items(): C[k] = c
    cellen = []
    for c, f in zip(pool.imap(doe, [(a, k, c) for k, c in enumerate(C)], 2), A['f']):
        b = c.getchannel('A').point(lambda v: 255 * (v > 10)).getbbox()
        cellen.append((c.crop(b), f[4] + M - b[0], f[5] + M - b[1]))
    B, H, plek = inpak(cellen); B += B % 2; H += H % 2
    n = Image.new('RGBA', (B, H)); F = []
    for (c, ax, ay), p in zip(cellen, plek): n.paste(c, p); F.append([*p, c.width, c.height, round(ax, 1), round(ay, 1)])
    if a == 'sprong':
        for k, j in GELIJK.items(): F[k] = list(F[j])
    opslaan(n, os.path.join(ROOT, A['src'])); opslaan(verklein(n, B // 2, H // 2), os.path.join(ROOT, 'klein', A['src']))
    A['f'] = F; A['uiterlijk'] = 1; print(a, n.size, flush=True)


if __name__ == '__main__':
    pad = os.path.join(ROOT, 'design/tutorial/gids/gids.json'); J = json.load(open(pad))
    with Pool(os.cpu_count()) as p:
        for a in (sys.argv[1:] or J['anims']):
            if J['anims'][a].get('uiterlijk'): print(a, 'heeft het al'); continue
            anim(a, J['anims'][a], p)
            json.dump(J, open(pad, 'w'), separators=(',', ':'))
