#!/usr/bin/env python3
"""De klem-ren van Mkuki bakken (REN_KLEM in het spel, notities/ren.md).

Uit bron/ren_klem/lijf/ (de schoongemaakte beelden 39 tot en met 54 van de Grok-clip, op 1120 x 800: het lijf zonder speer, de
vuist apart, en in hand.json per frame de hand en de hoek van de getekende speer) maakt dit per frame beweging/run/klem/klem_NN
met _lijf, _boven (de vuist), _sm (wat van de speer achter het lijf gaat), de zonekaarten en de pleister voor het amulet; in bron/
per speersoort de ren-stand (<soort>_ren.png: de rechte tekening in perspectief, punt 22 graden van ons af); en de regels in
los.json, lijst.json, amulet/amulet.json en borst.json. Alles ook in klein/.

  python3 tools/mkuki_klem_bak.py
  python3 tools/mkuki_huid_zone.py          de huid als zevende zone (raakt ook oude kaarten: zet die terug met git checkout)
  python3 tools/gen-offline-manifest.py
"""
import json, math, os, sys
import cv2
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
UIT=R+'karakters/amir/mkuki_spel/'; KL=R+'klein/karakters/amir/mkuki_spel/'; MAP='beweging/run/klem/'
CW,CH=594,301; K=49.5/143; X0,Y0=560,771.5; GX,GY=300,297.5
BR=UIT+'bron/ren_klem/lijf/'; _l=lambda n:np.array(Image.open(BR+n+'.png').convert('RGBA'))
LIJF=[_l(f'lijf_{i:02d}') for i in range(1,17)]; LS=[(_l(f'vuist_{i:02d}'),(a,b),c) for i,(a,b,c) in enumerate(json.load(open(BR+'hand.json')),1)]; H,W=800,1120
gem=float(np.mean([l[2] for l in LS])); YY,XX=np.mgrid[0:H,0:W]
def pol(p):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.round(p))],1); return m>0
MAT=np.float32([[K,0,GX-X0*K],[0,K,GY-Y0*K]])
def klein(z):
    """premultiplied verkleinen naar het spelcanvas"""
    p=z.astype(np.float32); a=p[...,3:]/255; p=np.dstack([p[...,:3]*a,p[...,3:]]); p=cv2.GaussianBlur(p,(0,0),.75)
    q=cv2.warpAffine(p,MAT,(CW,CH),flags=cv2.INTER_CUBIC)
    a=np.clip(q[...,3:],0,255); a[a<6]=0; return np.dstack([np.clip(q[...,:3]/np.maximum(a/255,1e-3),0,255),a]).astype(np.uint8)
def scherp(z):
    f=z[...,:3].astype(np.float32); b=cv2.GaussianBlur(f,(0,0),1.0); z=z.copy(); z[...,:3]=np.clip(f+.35*(f-b),0,255); return z
KLEUR={1:(0,0,255),2:(255,255,0),3:(255,0,0),4:(0,255,0),5:(0,255,255),6:(255,128,0)}
def zones(z,ax,ay,vu):
    f=z[...,:3].astype(int); r,g,b=f[...,0],f[...,1],f[...,2]; L=.3*r+.59*g+.11*b; a=z[...,3]>40; dx,dy=ax-557,ay-350; P=lambda q:pol([(x+dx,y+dy) for x,y in q]); m=np.zeros((H,W),np.uint8)
    m[a&(r<=b+4)&(L<100)&(L>12)&(YY>ay+45)]=1
    tan=a&(r-b>35)&(L>=72)&(g>.6*r)&(YY>ay-12)&(XX>ax-260); m[tan]=2
    m[a&P([(508,385),(535,390),(562,384),(612,358),(628,362),(628,386),(572,409),(535,413),(508,414)])&(r-b>12)&(L<98)&(L>14)&~vu]=3
    m[a&P([(526,181),(535,183),(507,290),(492,355),(472,347),(478,288)])&(r-b>14)&(L<112)&(L>18)&(r<1.95*g)]=4
    m[a&(r>1.9*g)&(r>1.7*b)&(r>75)&P([(494,158),(534,158),(534,192),(503,256),(472,272),(432,262),(426,206),(462,196),(474,214),(490,200)])]=5
    band=cv2.dilate((P([(583,196),(633,205),(612,258),(580,250)])|P([(570,308),(598,292),(620,322),(594,346)])).astype(np.uint8),np.ones((7,7)))>0
    ver=((XX<ax-55)&(YY>195)&(YY<ay+55)&(m!=5)&~P([(480,150),(540,150),(540,200),(503,262),(472,280),(426,270),(420,200)]))|((XX>ax+62)&(YY>ay-70)&(YY<ay+22))
    k=a&(r-b>48)&(r>105)&((band)|(ver&((g<.67*r)|(XX<ax-55)|(XX>ax+85))&~P([(480,270),(505,270),(505,305),(480,305)])))
    k&=~((m==2)&(YY>ay+28)&(XX>ax-75)); m[k]=6
    n,lb,st,_=cv2.connectedComponentsWithStats((m==5).astype(np.uint8))
    for j in range(1,n):
        if st[j,4]<14: m[lb==j]=0
    return m
def zkaart(m,masker=None):
    best=np.zeros((CH,CW),np.uint8); wa=np.full((CH,CW),.5,np.float32)
    for c in KLEUR:
        q=cv2.warpAffine(cv2.GaussianBlur(((m==c)&(True if masker is None else masker)).astype(np.float32),(0,0),1.1),MAT,(CW,CH),flags=cv2.INTER_LINEAR); n=q>wa; best[n]=c; wa=np.maximum(wa,q)
    o=np.zeros((CH,CW,4),np.uint8)
    for c,k in KLEUR.items(): o[best==c]=(*k,255)
    return o
# de kleur per kledingstuk gelijk aan de idle, zodat outfits en overgangen kloppen
_ri=np.array(Image.open(UIT+'idle/idle_sp/idle_sp_00_lijf.png').convert('RGBA')).astype(float); _rz=np.array(Image.open(UIT+'idle/idle_sp/idle_sp_00_lijf_zones.png').convert('RGBA'))
KL_Z={**KLEUR,7:(255,0,255)}
REF={c:np.median(_ri[(_rz==(*k,255)).all(-1)][:,:3],0) for c,k in KL_Z.items()}
def gelijk(l,zl,G):
    f=l[...,:3].astype(np.float32); a=l[...,3]>0; r,g,b=f[...,0],f[...,1],f[...,2]
    huid=a&(zl[...,3]==0)&(r>=g)&(g>=b-6)&((r-b)>.12*r)&(r>15)
    for c in range(1,8):
        m=huid if c==7 else (zl==(*KLEUR[c],255)).all(-1)
        w=cv2.GaussianBlur(m.astype(np.float32),(0,0),.6)[...,None]; w[~a]=0; f=f*(1-w)+f*G[c]*w
    o=l.copy(); o[...,:3]=np.clip(f,0,255); return o
def bewaar(arr,pad,nearest=False,basis=(1,2)):
    im=Image.fromarray(arr,'RGBA') if isinstance(arr,np.ndarray) else arr
    for b,k in ((UIT,1),(KL,2)):
        if k not in basis: continue
        d=b+pad; os.makedirs(os.path.dirname(d),exist_ok=True); (im if k==1 else im.resize((im.width//2,im.height//2),Image.NEAREST if nearest else Image.LANCZOS)).save(d,optimize=True)
# ---- de speren in de ren-stand: punt 22 graden van ons af (perspectief), per soort uit de rechte tekening ----
DIEP,GRIP,LEN,DQ=-22,.46,273,1.25
def speerbeeld(p,mid,knoop=None):
    t=np.array(Image.open(UIT+'bron/'+p+'_proj.png').convert('RGBA')).astype(np.float32); t[...,:3]*=t[...,3:]/255; h,w=t.shape[:2]; g=GRIP*w; D=DQ*w; sn,cs=math.sin(math.radians(DIEP)),math.cos(math.radians(DIEP))
    def P(u,v): r=u-g; k=D/(D-r*sn); return (r*cs*k,(v-mid)*k)
    x0,x1=P(0,0)[0],P(w,0)[0]; kb=P(0,1+mid)[1]; top=P(0,0)[1]-2; bot=P(0,h)[1]+2; bw,bh=math.ceil(x1-x0)+4,math.ceil(bot-top); ox,oy=2-x0,-top
    S=4; T=np.repeat(np.repeat(t,2,0),2,1)
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[2*w,0],[2*w,2*h],[0,2*h]]),np.float32([((P(a,b)[0]+ox)*S,(P(a,b)[1]+oy)*S) for a,b in((0,0),(w,0),(w,h),(0,h))]))
    o=cv2.resize(cv2.warpPerspective(T,M,(bw*S,bh*S),flags=cv2.INTER_LINEAR),(bw,bh),interpolation=cv2.INTER_AREA); a=np.clip(o[...,3:],0,255); o=np.dstack([np.clip(o[...,:3]/np.maximum(a/255,1e-3),0,255),a]).astype(np.uint8)
    Image.fromarray(o,'RGBA').save(UIT+'bron/'+p+'_ren.png',optimize=True)
    uit={'bw':bw,'bh':bh,'gx':ox,'gy':oy}
    if knoop: kx,ky=P(*knoop); uit['kx']=round((kx+ox)/bw,4); uit['ky']=round((ky+oy)/bh,4)
    return uit
SP={'amirspeer':speerbeeld('amirspeer',float(np.interp(GRIP*624,[0,560,624],[43.5,37.5,33.5]))),'pf':speerbeeld('pf',34.5,(509.9,41.3)),'sp':speerbeeld('sp',34.5),'ar':speerbeeld('ar',38.5)}
print(SP)
if __name__=='__main__':
    los=json.load(open(UIT+'los.json')); lijst=json.load(open(UIT+'lijst.json'))
    los['hoeken']['ren']={'asp':round(SP['amirspeer']['bh']/SP['amirspeer']['bw'],4)}; los['pf']['ren']={'kx':SP['pf']['kx'],'ky':SP['pf']['ky'],'asp':round(SP['pf']['bh']/SP['pf']['bw'],4)}; los['ar']['ren']={'asp':round(SP['ar']['bh']/SP['ar']['bw'],4)}
    A=SP['amirspeer']; info=[]
    som={c:[] for c in range(1,8)}
    for i in range(16):
        vu_,(ax,ay),h0=LS[i]; zl=zkaart(zones(LIJF[i],ax,ay,vu_[...,3]>120)); l=klein(LIJF[i]); p=l[...,:3].astype(float); r,g,b=p[...,0],p[...,1],p[...,2]
        for c in range(1,8):
            m=((l[...,3]>250)&(zl[...,3]==0)&(r>=g)&(g>=b-6)&((r-b)>.12*r)&(r>40)) if c==7 else (zl==(*KLEUR[c],255)).all(-1)
            som[c].append(p[m])
    G={c:np.clip(REF[c]/np.median(np.concatenate(som[c]),0),.7,1.5) for c in som}; G[6]=np.array([1.08,1.3,1.4]); print({c:(REF[c].round(),G[c].round(2)) for c in G})
    AM=json.load(open(R+'karakters/amir/amulet/amulet.json')); borst={}
    im_sp=Image.open(UIT+'bron/amirspeer_ren.png').convert('RGBA')
    for i in range(16):
        n=f'klem_{i+1:02d}'; vu_,(ax,ay),h0=LS[i]; z=LIJF[i]
        hoek=-151+.6*(h0-gem); r=-hoek-180; q=LEN/624                       # gespiegeld getekend: de punt links
        gx,gy=(ax-X0)*K+GX,(ay-Y0)*K+GY; w=A['bw']*q
        lx=-(A['gx']-A['bw']/2)*q; ly=(A['gy']-A['bh']/2)*q; c,s_=math.cos(math.radians(r)),math.sin(math.radians(r))
        cx,cy=gx-(lx*c-ly*s_),gy-(lx*s_+ly*c)
        vm=vu_[...,3]>120; m=zones(z,ax,ay,vm)
        zl=zkaart(m); zv=np.zeros_like(zl); lijf=gelijk(scherp(klein(z)),zl,G); vuist=gelijk(scherp(klein(vu_)),zv,G)
        # achter het lijf: alles van de speer aan de kant van het stokeinde (voorbij het midden van de vuist)
        y,x=np.mgrid[0:CH,0:CW]; dvx,dvy=math.cos(math.radians(-hoek)),math.sin(math.radians(-hoek)); ach=((x-gx)*dvx+(y-gy)*dvy)<0
        sm=np.zeros((CH,CW,4),np.uint8); sm[...,3]=255; sm[ach,1]=255
        # het gewone beeld met de gewone speer erin
        S=4; b=Image.new('RGBA',(CW*S,CH*S)); sp=im_sp.transpose(Image.FLIP_LEFT_RIGHT).resize((round(w*S),round(A['bh']*q*S)),Image.LANCZOS).rotate(-r,expand=True,resample=Image.BICUBIC); b.alpha_composite(sp,(max(0,round(cx*S-sp.width/2)),max(0,round(cy*S-sp.height/2)))); b=np.array(b.resize((CW,CH),Image.LANCZOS))
        va,vv=b.copy(),b.copy(); va[~ach,3]=0; vv[ach,3]=0
        o=Image.new('RGBA',(CW,CH)); [o.alpha_composite(Image.fromarray(t,'RGBA')) for t in (va,lijf,vv,vuist)]
        zo=zl.copy(); zo[(vv[...,3]>90)|(vuist[...,3]>90)]=0
        p=MAP+n
        bewaar(np.array(o),p+'.png'); bewaar(zo,p+'_zones.png',True); bewaar(lijf,p+'_lijf.png'); bewaar(zl,p+'_lijf_zones.png',True); bewaar(vuist,p+'_boven.png'); bewaar(zv,p+'_boven_zones.png',True); bewaar(sm,p+'_sm.png',True)
        los['frames'][p+'.png']={'s':{'a':'ren','cx':round(cx/CW,5),'cy':round(cy/CH,5),'w':round(w/CW,5),'r':round(r,2),'f':1,'b':0,'op':1},'b':1,'m':1}
        if p+'.png' not in lijst: lijst.append(p+'.png')
        for basis,k in((R+'karakters/amir/',1),(R+'klein/karakters/amir/',2)):
            os.makedirs(basis+MAP,exist_ok=True); (o if k==1 else o.resize((CW//2,CH//2),Image.LANCZOS)).save(basis+p+'.png',optimize=True)
        # het amulet: onder de kralen, en een pleister over de ring van de schuine band
        ky,kx=np.nonzero((zl==(0,255,255,255)).all(-1)); j=np.argmax(ky); dx,dy=ax-557,ay-350
        AM['frames'][p]={'x':round((kx[ky>=ky.max()-1].mean()+3.5)/CW,4),'y':round((ky.max()+4)/CH,4),'w':.0515,'r':round(7*math.cos(4*math.pi*(i-4)/16)-4,1),'l':'o','z':1}
        f=z[...,:3].astype(int); lum=f.sum(-1)/3; ring=pol([(486+dx+22*math.cos(t),293+dy+22*math.sin(t)) for t in np.linspace(0,6.3,24)]); goud=ring&(lum>92)&(f[...,0]-f[...,2]>28)
        gm=cv2.dilate(goud.astype(np.uint8),np.ones((5,5)))&ring; pl=z.copy(); pl[...,:3]=cv2.inpaint(z[...,:3].copy(),gm,4,cv2.INPAINT_TELEA); pk=gelijk(scherp(klein(pl)),zl,G)
        aa=cv2.warpAffine(cv2.GaussianBlur(cv2.dilate(gm,np.ones((5,5))).astype(np.float32),(0,0),1.4),MAT,(CW,CH)); pk[...,3]=(np.clip(aa*1.3,0,1)*255).astype(np.uint8); pk[pk[...,3]<12]=0
        band=cv2.warpAffine(pol([(x+dx,y+dy) for x,y in [(526,181),(535,183),(507,290),(492,355),(472,347),(478,288)]]).astype(np.float32),MAT,(CW,CH))>.5
        gz=np.zeros((CH,CW,4),np.uint8); t=pk[...,3]>0; gz[t]=(255,0,255,255); gz[t&band]=(0,255,0,255)
        for d in (UIT,KL): Image.fromarray(pk,'RGBA').save(d+p+'_gesp.png',optimize=True); Image.fromarray(gz,'RGBA').save(d+p+'_gesp_zones.png',optimize=True)
        borst[n]=[round(((506+dx-X0)*K+GX)/CW,3),round(((285+dy-Y0)*K+GY)/CH,3)]
        info.append((n,Image.fromarray(lijf,'RGBA').getbbox()))
    json.dump(los,open(UIT+'los.json','w'),separators=(',',':'))
    json.dump(lijst,open(UIT+'lijst.json','w'),separators=(',',':')) if '\n' not in open(UIT+'lijst.json').read()[:80] else json.dump(lijst,open(UIT+'lijst.json','w'),indent=0)
    sys.path.insert(0,R+'tools'); import amulet_masker; amulet_masker.schrijf_amulet(R+'karakters/amir/amulet/amulet.json',AM)
    P=R+'karakters/amir/borst.json'; O=json.load(open(P)); O['karakters/amir/beweging/run/klem']=borst
    with open(P,'w') as f: json.dump(O,f,separators=(',',':'),sort_keys=True); f.write('\n')
