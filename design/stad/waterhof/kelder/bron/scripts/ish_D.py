# D De waterkelder, ronde 2: trap, Duka, drie bogen, poort met hek: bogen met daarachter een waterhal onder de stad, het water van de fontein valt erin
exec(open('vloer.py').read())
HX=1.62+1.77;WL=5.08                                         # waterlijn in de verte
def hal(sc,voet,x,t,k,bron=None):             # een rij bogen verderop, in het koele licht van het water
    w=(wand if bron is None else bron).copy();g=w[...,:3].mean(2,keepdims=True);w[...,:3]=np.clip((w[...,:3]*.25+g*.75*np.array(t))*k,0,255);w=np.concatenate([w[1:200][::-1],w],0)
    q=schaal(w,f*sc);q=np.concatenate([q,q[:,::-1]],1);M=leeg();leg(M,rij(q,W,round(x*S)),0,Y(voet)-q.shape[0]);al=M[...,3]/255
    sh=al.copy()
    for j in np.arange(.01,.10*sc/.6,.01): sh=np.maximum(sh,np.roll(al,round(j*S),1))
    D=leeg();D[...,:3]=np.array([14,40,46]);D[...,3]=sh*255;D[int(Y(voet)):]=0;leg(D,M,0,0);return D
WA=leeg();WA[...,:3]=[7,22,28];WA[...,3]=255
WA[...,:3]+=vlek(H,W,X(6.66),Y(4.4),2.6*S,1.0*S)[...,None]*np.array([16,46,52.])
leg(WA,hal(.40,5.00,4.72,(.62,1.02,1.10),.42),0,0)
leg(WA,hal(.66,WL,HX,(.72,1.05,1.08),.72),0,0)
WA=WA.copy();nw=int(Y(WL));breed=WA[:nw].copy();g=vlek(H,W,0,0,1,1)
WA[:nw,:,:3]*=(1-.35*np.exp(-((WL-yy[:nw])/.10)))
n=int(Y(YV+.02))-nw;sp=rimpel(breed[::-1][:n*3][::3][:n],3,6);u=np.linspace(0,1,n)[:,None,None]
sp[...,:3]=sp[...,:3]*(.95-.3*u)+TEAL*(.26+.26*u);WA[nw:nw+n]=sp
gl=glans(n,W,5,.55);WA[nw:nw+n,:,:3]+=gl[...,None]*np.array([95,165,165.])*.55
# daglicht dat met het water meekomt
VX=6.66
def gloed(D,x,y,rx,ry,k): D[...,:3]+=vlek(H,W,X(x),Y(y),rx*S,ry*S)[...,None]*np.array(k)*255
WA[...,:3]*=(.80+.5*vlek(H,W,X(VX),Y(4.3),2.9*S,2.6*S))[...,None]
b=np.clip(1-np.abs(xx-VX)/(.34+.10*(yy-2.5)),0,1)*np.clip((5.5-yy)/3,0,1);WA[...,:3]+=(b**1.3)*np.array([120,170,165.])*.42
gloed(WA,VX,5.38,1.4,.22,(.14,.26,.26))
if os.environ.get('DIM'):
    g=WA[...,:3].mean(2,keepdims=True);WA[...,:3]=(WA[...,:3]*.62+g*.38*np.array([.92,1.02,1.0]))
if os.environ.get('DIM'):
    kv=np.stack([np.interp(yy[:,0,0],[2.4,4.2,5.05,5.09,5.42],[v0,v1,v2,v3,v4]) for v0,v1,v2,v3,v4 in((62,104,128,126,150),(74,116,138,150,176),(82,120,138,152,176))],-1)[:,None,:]/255*1.14;WA[...,:3]*=kv
WACHTER=WA.copy();eq=beeld('haven/waterbak.webp',h=.54,k=(.62,.80,.80));EX=ex=4.53;bewaar(eq,LG+'/emmer.webp')
leg(A,WA,0,0)
# de muur met drie bogen
ax=2.85;M=stuk(wand,ax);M1=dicht(VAN,ax+.35,300);M3=dicht(ax+7.2,TOT,900)
m=np.clip((xx[...,0]-ax)/.35,0,1);M1[...,3]*=1-m*(M[...,3]>0);bx=ax+2096/277
m3=np.clip((xx[...,0]-(bx-.35))/.35,0,1);M3[...,3]*=(xx[...,0]>bx-.35)
MU=leeg();leg(MU,M,0,0);M3[...,3]*=m3;leg(MU,M3,0,0);leg(MU,M1,0,0);MU[:, :int(X(ax)),3]=np.maximum(MU[:, :int(X(ax)),3],M1[:, :int(X(ax)),3])
al=MU[...,3]/255;sh=al.copy()
for q in np.arange(.01,.17,.01): sh=np.maximum(sh,np.roll(al,round(q*S),1))
for q in(.02,.04): sh=np.maximum(sh,np.roll(sh,round(q*S),0))
dik=leeg();tex=np.roll(MU,round(.17*S),1);tex=np.where(tex[...,3:]>200,tex,np.array([110,80,58,255],np.float32));dik[...,:3]=tex[...,:3]*.45;dik[...,3]=sh*255;dik[int(Y(YV)):]=0
# lage bekkenrand met blauwe tegels in de bogen
RH=.40;rb=leeg();im=Image.open(R+'waterhof/bekken_a.webp').convert('RGBA').crop((4,72,548,216));q=rustig(np.asarray(im).astype(np.float32),3,.6);q[...,3]=255;q=ishmul(schaal(q,RH*S/q.shape[0]));q=np.concatenate([q,q[:,::-1]],1);leg(rb,rij(q,W,30),0,Y(YV-RH))
leg(A,rb,0,0);ra=np.zeros((H,W),np.float32);ra[int(Y(YV-RH)):int(Y(YV))]=1
leg(A,dik,0,0);vocht(MU,YV,3,.34);leg(A,MU,0,0)
water=(1-np.maximum(al,sh*(yy[...,0]<YV)))*(1-ra)*(yy[...,0]<YV);EIG=np.clip(water,0,1)*.94*(yy[...,0]>2.75)
vloer(A)
# poort met hek helemaal links (Kofara)
CX=2.28;b=wand[:,1322:1892].copy();sc=.68;bq=schaal(b,f*sc);xa=X(CX)-298*f*sc;ya_=Y(YV)-872*f*sc;hh,ww=bq.shape[:2]
pa=bq[...,3]/255;gat=pa<.5;gat[:round(60*sc*f)]=0;dst=nd.distance_transform_edt(~gat)/(f*sc);mk=np.clip((118-dst)/26,0,1);mk=mk*mk*(3-2*mk)
leg(A,np.dstack([np.full((hh,ww,3),(7,7,9.)),gat*255.]),xa,ya_);rq=bq.copy();rq[...,3]*=mk
g=beeld(K+'valhek.webp',b=1.2593*sc,h=1.9537*sc,r=0,k=.95);r0,r1=round(.36*S*sc),round(.858*S*sc);g=np.concatenate([g[:r1],g[r0:]],0);gl_=leeg();leg(gl_,np.dstack([np.zeros((hh,ww,3)),gat*255.]),xa,ya_);ge=leeg();leg(ge,g,X(CX)-g.shape[1]/2,Y(YV)-g.shape[0]);ge[...,3]=np.minimum(ge[...,3],gl_[...,3]);leg(A,ge,0,0);rq[int(Y(YV)-ya_):]=0;leg(A,rq,xa,ya_)
# naast de trap: de doorgang naar de winkel van Duka
DX=10.66;DV=os.environ.get('DEUR','A');DS='/home/user/nivigon/amir/design/'
def boog(cx,sc2):                               # gemetselde boog om cx: geeft het gat en de rand
    bq=schaal(b,f*sc2);xa=X(cx)-298*f*sc2;ya=Y(YV)-872*f*sc2;gat=bq[...,3]/255<.5;gat[:round(60*sc2*f)]=0
    dst=nd.distance_transform_edt(~gat)/(f*sc2);k=np.clip((98-dst)/16,0,1)*np.clip(np.minimum(np.arange(gat.shape[1]),np.arange(gat.shape[1])[::-1])/7,0,1)[None];rq=bq.copy();rq[...,3]*=k*k*(3-2*k);rq[int(Y(YV)-ya):]=0
    G=leeg();leg(G,np.dstack([np.zeros(gat.shape+(3,)),gat*255.]),xa,ya);return G[...,3]/255,rq,xa,ya
def winkellicht(D,x0,x1,y0,sterk=1):            # wat je achter de deur ziet: de warm verlichte gang naar de winkel
    yy_=np.clip((yy-y0)/(YV-y0),0,1);r=np.exp(-((xx-(x0+x1)/2)/(.42*(x1-x0)))**2)*(.45+.55*np.exp(-((yy_-.38)/.42)**2))
    tx=np.roll(M1[...,:3].mean(2),round(6.0*S),1);tx=np.clip(tx/np.maximum(nd.gaussian_filter(tx,60),1),.94,1.1)[...,None]
    D[...,:3]=(np.array([40,21,11.])+r*np.array([182,112,48.])*sterk)*tx;D[...,3]=255*((xx[...,0]>x0)&(xx[...,0]<x1)&(yy[...,0]>y0)&(yy[...,0]<YV))
    v=((yy[...,0]-(YV-.26))/.26);D[...,:3]*=np.where((v>0)[...,None],.62+.30*np.clip(v,0,1)[...,None],1)      # vloer in de gang
def hout(q,m=1.0):                              # grijs hout naar het warme bruin van de stadsdeuren
    g=q[...,:3].mean(2,keepdims=True);q=q.copy();q[...,:3]=np.clip(g*np.array([1.18,.82,.56])*m,0,255);return q
EXTRA=np.zeros((H,W),np.float32)                # waar licht uit de winkel valt
if DV=='A':                                     # dichte dubbele houten deur in een gemetselde boog
    gt,rq,xa,ya=boog(DX,.70);d=hout(beeld(DS+'savanne/hoofdhuis/deur/deur_heel.png',b=1.12,h=1.98,r=2,mx=.4),1.22);D_=leeg();D_[...,:3]=[20,11,6];D_[...,3]=255;leg(D_,d,X(DX)-d.shape[1]/2,Y(YV)-d.shape[0]+2)
    D_[...,:3]*=(1-.5*np.clip(1-(nd.distance_transform_edt(gt>.5)/(.09*S)),0,1))[...,None]
    im=Image.new('RGBA',(90,110));dr=ImageDraw.Draw(im);dr.ellipse((28,8,62,38),fill=(46,38,34,255));dr.ellipse((14,28,76,98),outline=(40,33,30,255),width=13);dr.arc((15,29,75,97),190,300,fill=(112,92,74,255),width=5);ring=schaal(np.asarray(im).astype(np.float32),.15*S/110)
    for z in(-.135,.135): leg(D_,ring,X(DX+z)-ring.shape[1]/2,Y(YV-.80))
    D_[...,3]=gt*255;leg(A,D_,0,0);leg(A,rq,xa,ya);spl=np.exp(-((xx[...,0]-DX)/.010)**2)*np.clip((yy[...,0]-4.12)/.25,0,1)*(yy[...,0]<YV-.02)*gt*.85+np.exp(-((yy[...,0]-(YV-.012))/.012)**2)*gt;EXTRA=np.clip(spl,0,1)
elif DV=='B':                                   # houten deur die openstaat, met het licht van de winkel erachter
    q=Image.open(DS+'deur/deur_open_transparant.png').convert('RGBA');h=1.68;k=h*S/448;L0=DX-.66;qq=np.asarray(q.resize((round(351*k),round(448*k)),Image.LANCZOS)).astype(np.float32);qq=rustig(qq,2,.5);g=qq[...,:3].mean(2,keepdims=True);qq[...,:3]=np.clip((qq[...,:3]*.35+g*np.array([1.18,.84,.58])*.65)*1.45,0,255)
    bx0=DX-.30;D_=leeg();winkellicht(D_,L0+.50,L0+1.24,YV-h+.10);leg(A,D_,0,0);EXTRA=D_[...,3]/255*1.0
    valsch(A,qq,X(L0),Y(YV)-qq.shape[0]+3,8,4,6,.55);leg(A,D_,0,0);sc_=beeld('kamer_x',b=1) if 0 else None
    sp=Image.open(DS+'kamer/spul.webp').convert('RGBA');pl_=sp.crop((540,1400,724,1440));pq=np.asarray(pl_.resize((round(.56*S),round(.11*S)),Image.LANCZOS)).astype(np.float32);px_=X(L0+.93)-pq.shape[1]/2
    for yh,st in((4.72,((1106,1238,1178,1350,.17),(1308,1238,1370,1336,.15),(1840,1238,1886,1305,.13))),(5.08,((1618,1238,1658,1315,.15),(1184,1238,1296,1336,.14),(1106,1238,1178,1350,.17)))):
        pd_=pq.copy();pd_[...,:3]*=np.array([.62,.42,.26]);leg(A,pd_,px_,Y(yh))
        for n,(a0,b0,a1,b1,hh_) in enumerate(st): v=sp.crop((a0,b0,a1,b1));v=v.crop(v.getbbox());v=np.asarray(v.resize((max(1,round(hh_*S*v.width/v.height)),round(hh_*S)),Image.LANCZOS)).astype(np.float32);v[...,:3]*=np.array([.80,.58,.40]);leg(A,v,px_+(.06+.17*n)*S,Y(yh)-v.shape[0]+4)
    leg(A,qq,X(L0),Y(YV)-qq.shape[0]+3);mdeur=leeg();leg(mdeur,qq,X(L0),Y(YV)-qq.shape[0]+3);EXTRA=EXTRA*(1-mdeur[...,3]/255)*.92
elif DV in 'RZ':                                # recht kozijn van de huizen in Ishmul: R met houten deur, Z met zwart
    HO=1.66;kk=HO*S/413                         # hoogte van de opening
    gv=np.asarray(Image.open(R+'gevel.webp').convert('RGBA')).astype(np.float32)[1040:1503,320:630].copy();pm=Image.new('L',(310*4,463*4),0);dr=ImageDraw.Draw(pm)
    for p in([(17,22),(292,22),(292,40.5),(17,40.5)],[(36,40),(45,40),(45,463),(32.5,463)],[(261.5,40),(271,40),(274,463),(261.5,463)],[(36,40),(271,40),(271,48.5),(36,48.5)]): dr.polygon([(a*4,b_*4) for a,b_ in p],fill=255)
    gv[...,3]=np.asarray(pm.resize((310,463),Image.LANCZOS));gr=gv[...,1]>gv[...,0]*1.02;gv[gr,:3]=[70,48,32];gv[...,:3]*=np.array([1.02,.95,.85])
    kz=rustig(schaal(gv,kk),2,.4);x0k=X(DX)-153.5*kk;y0k=Y(YV)-463*kk
    oL,oR,oT=X(DX)-109.5*kk,X(DX)+109.5*kk,Y(YV)-416.5*kk;px,py=np.arange(W),np.arange(H)
    O=((px>=oL)&(px<oR))[None]*((py>=oT)&(py<Y(YV)+1))[:,None]*1.0
    dl=np.clip((px-oL)/S,0,9)[None];dr_=np.clip((oR-px)/S,0,9)[None];dt=np.clip((py-oT)/S,0,9)[:,None]
    D_=leeg()
    if DV=='R':
        q=np.asarray(Image.open(DS+'kamer/bron/winkel2/deurblad.webp').convert('RGBA').resize((round(oR-oL),round(Y(YV)-oT)),Image.LANCZOS)).astype(np.float32);q=rustig(q,2,.3);q[...,:3]*=np.array([.80,.76,.70]);leg(D_,q,oL,oT)
        sch=(1-.62*np.exp(-dl/.045))*(1-.35*np.exp(-dr_/.035))*(1-.6*np.exp(-dt/.06));D_[...,:3]*=sch[...,None]
        D_[int(Y(YV-.022)):,:,:3]=[16,10,7]
    else:
        D_[...,:3]=[9,6,5]
        vl=np.clip((yy[...,0]-(YV-.13))/.13,0,1)**1.5*np.exp(-((xx[...,0]-DX)/.36)**4);D_[...,:3]+=vl[...,None]*np.array([62,38,24.])
        j=np.clip((dl-.0)/.01,0,1)*(dl<.055)*(1-dl/.055*.5)*np.clip((YV-yy[...,0])/.05,.5,1);D_[...,:3]+=j[...,None]*np.array([44,29,19.])   # binnenkant van de linkerpost
    D_[...,3]=O*255;valsch(A,kz,x0k,y0k,5,7,7,.5);leg(A,D_,0,0);leg(A,kz,x0k,y0k)
else:                                           # boog met het paarse doek van Duka, licht door de kier
    gt,rq,xa,ya=boog(DX,.74);D_=leeg();winkellicht(D_,DX-.7,DX+.7,YV-1.95);D_[...,3]=gt*255;leg(A,D_,0,0)
    sp=Image.open(DS+'kamer/spul.webp').convert('RGBA').crop((1530,398,1722,712));c=np.asarray(sp.resize((round(1.24*S),round(1.66*S)),Image.LANCZOS)).astype(np.float32);doekm=(c[...,0]-c[...,2]>40)&(np.arange(c.shape[0])[:,None]>.045*c.shape[0]);g=c[...,:1]/190
    pa=np.array([112,52,140.]);ge_=np.array([214,160,48.]);vy=np.arange(c.shape[0])[:,None]/c.shape[0];band_=((vy>.84)&(vy<.905))|((vy>.925)&(vy<.94));kl=np.where(band_[...,None],ge_,pa)*g**1.25;mm=nd.gaussian_filter(doekm.astype(np.float32),.7)[...,None];c[...,:3]=c[...,:3]*(1-mm)+kl*mm;c=rustig(c,2,.4)
    cl=leeg();leg(cl,c,X(DX)-c.shape[1]/2,Y(YV-1.70));ld=D_[...,3]/255*(1-cl[...,3]/255);cl[...,3]*=gt;leg(A,cl,0,0)
    sv=np.clip(1-nd.distance_transform_edt(gt>.5)/(.10*S),0,1)*(gt>.5);A[...,:3]*=(1-.55*sv)[...,None];leg(A,rq,xa,ya);EXTRA=ld*.9
zet(A,beeld('verfhof/aankleding/spoelvaas.webp',h=.52,snij=(0,0,294,258)),5.95,5.86,.8);zet(A,beeld('binnen/kruik_groot.webp',h=.40),5.62,5.90,.8)
zet(A,beeld('binnen/kruik_groot.webp',h=.50),7.72,5.84,.8)
FAK=[3.28];LAMPEN=[9.82]
fakkel(3.28,s=.95);LS=.66 if os.environ.get('NAT') else 1;licht(9.82,4.33,2.3*LS**.3,2.0*LS**.3,(.80*LS,.52*LS,.25*LS));licht(9.82,3.83,.55,.55,(.5*LS,.33*LS,.15*LS));licht(9.82,6.0,2.1,.5,(.75*LS,.48*LS,.23*LS));licht(DX,5.1,.95,1.15,(.40,.28,.14));licht(DX+.1,5.98,1.0,.35,(.30,.20,.09) if DV!='A' else (.12,.08,.04))
wd=.45 if os.environ.get('DIM') else 1
for x in(4.3,6.66,8.85): licht(x,5.95,1.3,.42,(.10*wd,.30*wd,.32*wd));licht(x,4.6,1.3,1.5,(.08*wd,.17*wd,.19*wd) if wd<1 else (.06,.17,.19))
licht(6.66,5.95,1.8,.5,(.10*wd,.26*wd,.27*wd))
DIM=os.environ.get('DIM')
if os.environ.get('NAT'):                       # de waterval is de blikvanger: koel daglicht op de versierde boog en de natte vloer
    licht(6.75,3.9,1.25,1.7,(.34,.43,.44));licht(6.75,3.25,.95,.6,(.20,.25,.25));licht(6.75,5.95,1.7,.42,(.30,.46,.47))
def LICHT():
    if DV=='A': A[...,:3]=A[...,:3]*(1-.85*EXTRA[...,None])+EXTRA[...,None]*np.array([235,150,66.])*.85
    else: A[...,:3]=A[...,:3]*(1-EXTRA[...,None])+RUW*EXTRA[...,None]
    #                                  # water los: achter de bogen een eigen laag, de muur met gaten ervoor
    ho=nd.gaussian_filter(EIG/.94,.6);q=A.copy();q[...,3]=255*(1-ho);globals()['VOORLAAG']=q;bewaar(np.dstack([WACHTER[...,:3],np.full((H,W),255.)]),LG+'/water.webp')
BRON=[{'x':3.28,'y':4.42,'r':3.0,'k':[1,.7,.38],'rk':'255,150,60','rs':.8},{'x':9.82,'y':4.1,'r':2.9,'k':[1,.7,.38],'rk':'255,165,80','rs':.8},{'x':6.66,'y':4.9,'r':2.6,'k':[.34,.50,.52],'rk':'130,225,225','rs':.75},{'x':13.3,'y':3.6,'r':3,'k':[.46,.44,.39],'rk':'235,215,180','rs':.7}]
