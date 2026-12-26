# De ondergrond van The Dye Court (begraven stad, funderingen, verf die uit de putten sijpelt, wegzakkend in het donker),
# de zwarte voorgrond en de aangeklede trapmuren. Maten in Amir op de assen van VERFHOF, K px per Amir.
import cv2,numpy as np,subprocess,os,sys
WT='/home/claude/wt/'; P='design/stad/verfhof/'; K=243; UIT=WT+P+'hof/'; PNG=WT+P+'bron/platen/hof/'; os.makedirs(PNG,exist_ok=True)
def lees(p):
    f=WT+p; r=open(f,'rb').read() if os.path.exists(f) and not p.endswith(('trapwand_links.png','trapwand_rechts.png')) else subprocess.run(['git','-C',WT,'show','origin/main:'+p],capture_output=True).stdout
    i=cv2.imdecode(np.frombuffer(r,np.uint8),-1); return (np.dstack([i,np.full(i.shape[:2],255,np.uint8)]) if i.shape[2]==3 else i).astype(np.float32)
def ruis(h,w,s,seed): 
    n=cv2.GaussianBlur(np.random.default_rng(seed).standard_normal((h//2+2,w//2+2)).astype(np.float32),(0,0),max(.6,s/2)); n=cv2.resize(n,(w,h),interpolation=cv2.INTER_LINEAR); return (n-n.mean())/n.std()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
class Plaat:
    def __init__(s,x,y,b,h): s.x,s.y=x,y; s.w,s.h=int(round(b*K)),int(round(h*K)); s.c=np.zeros((s.h,s.w,3),np.float32); s.a=np.zeros((s.h,s.w),np.float32); s.Y,s.X=np.mgrid[0:s.h,0:s.w].astype(np.float32); s.X=s.X/K+x; s.Y=s.Y/K+y
    def over(s,kl,a):
        a=np.clip(a,0,1); n=a+s.a*(1-a); d=np.maximum(n,1e-4)[...,None]; s.c=(np.asarray(kl,np.float32)*a[...,None]+s.c*(s.a*(1-a))[...,None])/d; s.a=n
    def zet(s,im,cx,cy,b,hoek=0,tint=(.55,.60,.66),snee=.05,seed=1,graaf=None,schaduw=.75,vol=False):
        """een voorwerp in de grond: gemiddeld b Amir breed, rand aangevreten, een donkere holte eromheen; graaf: onder deze y (Amir) zit aarde"""
        f=b*K/im.shape[1]; M=cv2.getRotationMatrix2D((im.shape[1]/2,im.shape[0]/2),hoek,f); M[0,2]+=(cx-s.x)*K-im.shape[1]/2; M[1,2]+=(cy-s.y)*K-im.shape[0]/2
        k=cv2.GaussianBlur(im,(0,0),max(.01,.42/f)) if f<.9 else im
        pre=k.copy(); pre[...,:3]*=k[...,3:]/255; q=cv2.warpAffine(pre,M,(s.w,s.h),flags=cv2.INTER_LINEAR); a=q[...,3]/255; kl=q[...,:3]/np.maximum(a,1e-3)[...,None]
        if snee: 
            v_=(a>.5).astype(np.uint8)
            if vol: v_=np.flipud(np.maximum.accumulate(np.flipud(v_[::-1]),0)) if 0 else np.maximum.accumulate(v_,0)*(s.Y<cy+b*im.shape[0]/im.shape[1]/2).astype(np.uint8)   # het gat van een boog telt mee als vol
            d=cv2.distanceTransform(v_,cv2.DIST_L2,5)/K; a=a*sm(-.01,.02,d-snee*(.55+.6*np.clip(ruis(s.h,s.w,9,seed)*.6+ruis(s.h,s.w,3,seed+1)*.4,-1,1.5)))
        if graaf is not None: a=a*(1-sm(-.03,.03,s.Y-graaf-.035*ruis(s.h,s.w,12,seed+5)))
        if schaduw: s.over((14,20,32),cv2.GaussianBlur(a,(0,0),.05*K)*schaduw)
        s.over(kl*np.array(tint,np.float32),a)
    def bewaar(s,n,q=92):
        o=np.dstack([s.c,s.a*255]).clip(0,255).round().astype(np.uint8); cv2.imwrite(PNG+n+'.png',o); cv2.imwrite(UIT+n+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,o.shape,'x %.4f y %.4f b %.4f h %.4f'%(s.x,s.y,s.w/K,s.h/K))
KD=P+'kelder/'; poort=lees(KD+'kelder_muurstuk_poort.webp'); wand=lees(KD+'kelder_achterwand_a_kaal.webp'); pot=lees(KD+'verfpot.webp'); hek=lees(KD+'valhek.webp')
kruik=lees('design/stad/binnen/kruik_groot.png'); spul=lees('design/stad/binnen/spul_kruik.png'); stenen=lees('design/stad/voorgrond/potten.png'); schedel=lees('design/botten/skull_buffel.png'); ribben=lees('design/botten/ribben.png')
ZW=(13,12,17)
def donker(p,van,tot,kracht,seed):              # de aarde zakt weg in het donker, met een grillige grens
    g=.10*ruis(p.h,p.w,45,seed)+.035*ruis(p.h,p.w,10,seed+1); p.over(ZW,sm(van,tot,p.Y+g)*kracht)
def kant(p,a,b): p.a*=sm(a,b,p.X)              # loopt zacht uit in de gewone grond van de straat
def nis(p,cx,cy,b,h,seed):                       # een donkere holte
    d=np.maximum(np.abs(p.X-cx)/(b/2),np.abs(p.Y-cy)/(h/2))+.06*ruis(p.h,p.w,10,seed); p.over((10,13,20),(1-sm(.86,1.02,d))*.95)
# ---- links: een begraven poort van de oude stad, een fundering onder de trappaal en kruiken in de grond ----
L=Plaat(-5.2,.5556,6.5,3.0)
L.zet(wand,-.02,1.62,2.15,0,tint=(.50,.55,.62),snee=.10,seed=11,schaduw=.6)
nis(L,-1.72,1.85,1.0,1.35,14)
L.zet(hek,-1.72,1.78,.86,0,tint=(.42,.42,.46),snee=0,schaduw=0)
L.zet(poort,-1.72,1.72,2.0,0,tint=(.56,.60,.68),snee=.11,seed=17,schaduw=.7,vol=True)
L.zet(stenen,-1.95,2.18,.9,0,tint=(.42,.46,.52),snee=0,schaduw=.5)
L.zet(kruik,-3.3,1.36,.42,-24,tint=(.62,.66,.74),snee=0,seed=21,graaf=1.55)
L.zet(spul,-3.78,1.62,.36,38,tint=(.50,.52,.58),snee=0,seed=23,graaf=1.78)
L.zet(schedel,-2.98,1.92,.42,14,tint=(.55,.58,.62),snee=0,seed=25,graaf=2.05)
donker(L,1.05,2.45,.95,31); kant(L,-5.2,-3.6); L.a*=1-sm(1.12,1.28,L.X)*(L.Y>2.38); L.bewaar('aarde_links')
# ---- rechts: een vergeten voorraadkamer met potten, half ingestort ----
R=Plaat(17.05,.5556,6.8,3.0)
R.zet(wand[:, ::-1],18.75,1.62,2.9,0,tint=(.50,.55,.62),snee=.13,seed=41,schaduw=.6)
nis(R,19.0,1.66,1.75,.86,44)
for cx,b,im,h in((18.42,.50,pot,0),(18.93,.44,kruik,0),(19.42,.52,pot,0)): R.zet(im,cx,2.02-b*im.shape[0]/im.shape[1]/2,b,h,tint=(.50,.53,.60),snee=0,schaduw=.4)
R.zet(stenen,19.75,1.98,.72,0,tint=(.42,.46,.52),snee=0,schaduw=.5)
R.zet(ribben,20.95,1.52,.75,-8,tint=(.50,.54,.58),snee=0,seed=47,graaf=1.72); R.zet(spul,21.75,1.30,.36,-52,tint=(.56,.60,.66),snee=0,seed=49,graaf=1.47)
donker(R,1.05,2.45,.95,51); R.a*=1-sm(22.2,23.8,R.X); R.bewaar('aarde_rechts')
# ---- onder de hof: funderingen onder de pilaren en verf die uit de putten de grond in trekt ----
O=Plaat(1.0,2.36,16.4,1.5)
for i,(cx,b) in enumerate(((7.27,1.25),(9.5,1.25),(14.55,1.1))):
    s_=wand[(60*i)%200:,(180*i)%400:][:300,:560]; O.zet(np.dstack([s_[...,:3],np.full(s_.shape[:2],255,np.float32)]),cx,2.92,b,0,tint=(.52,.57,.64),snee=.07,seed=60+i,schaduw=.6)
PUT=((4.183,(66,34,18)),(5.358,(128,60,28)),(6.533,(176,118,62)),(10.364,(36,124,190)),(11.575,(168,70,26)))
for i,(cx,k) in enumerate(PUT):
    st=np.zeros_like(O.a); g=np.random.default_rng(70+i)
    for j in range(15):
        x=cx+g.normal(0,.20); l=.18+.55*g.random()**1.3*np.exp(-((x-cx)/.26)**2); br=.010+.026*g.random(); w=x+.018*np.sin(O.Y*17+j)+.012*np.sin(O.Y*41+j*2)
        st=np.maximum(st,np.exp(-((O.X-w)/(br*(1.1-.55*np.clip((O.Y-2.40)/l,0,1))))**2)*(1-sm(.75,1.05,(O.Y-2.40)/l))*(.55+.45*g.random()))
    veld=np.exp(-((O.X-cx)/.42)**2-((O.Y-2.42)/.17)**2)*.55
    O.over(k,np.clip(np.maximum(st,veld)*(.80+.16*ruis(O.h,O.w,2.5,80+i)),0,1)*.72*sm(2.37,2.42,O.Y))
u=sm(1.1,2.9,O.X)*(1-sm(15.4,17.2,O.X)); van,tot=1.05+(2.60-1.05)*u,2.45+(3.05-2.45)*u      # aan de kanten sluit het donker aan op dat naast de hof
gr=.10*ruis(O.h,O.w,45,91)+.035*ruis(O.h,O.w,10,92); O.over(ZW,sm(0,1,(O.Y+gr-van)/(tot-van))*.95)
O.a*=sm(1.0,1.12,O.X)*(1-sm(17.28,17.39,O.X)); O.bewaar('aarde_onder')
# ---- de zwarte voorgrond: silhouetten vlak voor de camera, met een dun lichtrandje ----
def sil(n,x,b,h,dingen,rug,rand=(70,104,150)):
    V=Plaat(0,0,b,h); m=np.zeros_like(V.a)
    for im,cx,voet,br,hk in dingen:
        q=Plaat(0,0,b,h); q.zet(im,cx,voet-br*im.shape[0]/im.shape[1]/2,br,hk,tint=(1,1,1),snee=0,schaduw=0); m=np.maximum(m,q.a)
    y0=np.interp(V.X[0],[p[0] for p in rug],[p[1] for p in rug])+.022*ruis(4,V.w,7,x)[1]+.010*ruis(4,V.w,2.5,x+1)[1]
    m=np.maximum(m,sm(-.012,.012,V.Y-y0[None])); m=cv2.GaussianBlur(m,(0,0),2.2)
    boven=np.clip(m-np.roll(np.roll(m,7,0),4,1),0,1); boven=cv2.GaussianBlur(boven,(0,0),2.0)
    V.a=m; V.c[:]=np.array((14,11,15),np.float32); V.c+=np.array(rand,np.float32)*(boven*.55)[...,None]
    zij=sm(0,.30,V.X)*(1-sm(b-.30,b,V.X)); V.a=np.where(V.Y>y0[None]-.03,V.a*np.maximum(zij,0),V.a); V.bewaar(n,88)
mand=lees('design/stad/voorgrond/mand.png'); rek=lees(P+'aankleding/droogrek.webp'); ton=lees('design/stad/ton/ton_0.png'); vk=lees('design/stad/voorgrond/kruik.png')
sil('voor_hoog',101,3.0,2.7,[(rek,1.35,1.72,1.55,-2),(vk,2.32,1.70,.50,0),(pot,.42,1.70,.52,0)],[(0,1.95),(.6,1.66),(1.6,1.60),(2.5,1.66),(3,1.95)])
sil('voor_laag',111,3.4,1.5,[(pot,.95,.50,.46,0),(vk,1.36,.52,.30,0),(stenen,2.35,.56,.8,0)],[(0,.75),(.6,.50),(1.7,.46),(2.8,.52),(3.4,.75)])
sil('voor_manden',121,2.8,1.6,[(mand,.95,.70,.40,-4),(mand,1.28,.70,.36,7),(ton,1.85,.72,.46,0)],[(0,.95),(.6,.68),(1.6,.62),(2.2,.68),(2.8,.95)])
# de lange hopen die voor de voet van de trapmuren langs lopen
sil('voor_trap_l',131,6.4,1.9,[(pot,1.55,.86,.62,0),(vk,2.12,.84,.44,5),(mand,2.95,.84,.36,-6),(stenen,4.05,.92,.8,0)],[(0,1.05),(.9,.84),(2.2,.70),(3.4,.72),(4.4,.84),(5.4,1.02),(6.0,1.25),(6.4,1.7)])
sil('voor_trap_r',141,6.4,1.9,[(ton,1.45,.88,.52,0),(stenen,2.35,.84,.95,0),(vk,3.25,.84,.36,-7),(pot,3.72,.88,.40,0)],[(0,1.05),(.9,.84),(2.2,.72),(3.4,.70),(4.4,.86),(5.4,1.04),(6.0,1.25),(6.4,1.7)])
# ---- de trapmuren: minder dezelfde punten baksteen, en een versleten geschilderde band rechts ----
def muur(n,klonen,band=None):
    im=lees(P+'bron/platen/hof/trapwand_'+n+'.png'); h,w=im.shape[:2]
    for (x0,y0,x1,y1),(dx,dy) in klonen:           # leem over een punt baksteen heen, met een grillige rand
        Y,X=np.mgrid[0:h,0:w].astype(np.float32); d=np.maximum(np.abs(X-(x0+x1)/2)/((x1-x0)/2),np.abs(Y-(y0+y1)/2)/((y1-y0)/2)); mk=(1-sm(.80,1.0,d+.06*ruis(h,w,10,x0)))[...,None]
        q=np.roll(im,(dy,dx),(0,1)); im[...,:3]=im[...,:3]*(1-mk)+q[...,:3]*mk
    if band is not None: im=band(im)
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); X=X/w if n=='links' else 1-X/w; Y=Y/h     # X 0 = de buitenkant, bij de hoge paal
    d=sm(.42,1.04,Y+.16*(1-X)*sm(.35,.9,Y)-.05+.018*ruis(h,w,40,7)); d*=1-.62*sm(.55,.95,X); im[...,:3]*=1-d[...,None]*np.array([.82,.77,.70],np.float32)      # naar de grond toe zakt de muur weg in de schaduw
    return im
def band(im):                                      # de zigzagband van de stadshuizen, versleten, op het hoge stuk van de rechter trapmuur
    G=lees('design/stad/gevel_relief.png')[528:604,40:930,:3]; f=.80; G=cv2.resize(G,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); basis=np.median(G.reshape(-1,3),0)
    ver=np.clip(G/basis,0,1.03); x0,y0=432,448; b=984-x0; ver=ver[:,20:20+b]; h=ver.shape[0]
    Y,X=np.mgrid[0:h,0:b].astype(np.float32); slijt=np.clip(.86+.26*ruis(h,b,14,5)+.16*ruis(h,b,3,6),0,1)*sm(0,60,X)*(1-sm(b-14,b,X))
    vl=im[y0:y0+h,x0:x0+b]; rand=vl[...,:3].mean(2); slijt=slijt*sm(70,110,rand)
    # alleen onder de deklijst: de band stopt waar de schuine lijst begint
    lijn=np.interp(np.arange(x0,x0+b),[432,520,600,700,810,985],[455,410,352,285,205,140]); slijt=slijt*sm(18,40,(Y+y0)-lijn[None]); vl[...,:3]*=1-(1-ver)*slijt[...,None]
    return im
for n,kl,bd in(('links',[((705,722,925,800),(330,112))],None),('rechts',[((425,668,668,800),(0,136))],band)):
    im=muur(n,kl,bd); o=im.clip(0,255).round().astype(np.uint8); cv2.imwrite(PNG+'trapwand_'+n+'.png',o); cv2.imwrite(UIT+'trapwand_'+n+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,92])
