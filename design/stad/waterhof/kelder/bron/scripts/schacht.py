# het trapgat (Tom, 01-01-2027: "dit moet mooier"): het plafond hield op met een rechte snee. Nu een houten raamwerk: een staande balk langs het gat, op het
# uitstekende eind van de plafondbalk, met een hele balkkop eronder, en schaduw op de muur erachter. Werkt in de ongelichte plaat A; SCHL past daarna het licht aan
P=lambda a,b: (slice(int(round(Y(b[0]))),int(round(Y(b[1])))),slice(int(round(X(a[0]))),int(round(X(a[1])))))
px=lambda v:int(round(v*S))
y_b0,y_b1=int(Y(.83))+361,int(Y(.83))+414          # de plafondbalk in de plaat
xs_=int(round(X(SCH)))
# de afgesneden balkkop weg: de muur ernaast, gespiegeld, en dan zacht over in de muur van het gat
n=40;A[y_b1-4:y_b1+110,xs_-n:xs_,:3]=A[y_b1-4:y_b1+110,xs_-2*n:xs_-n,:3][:,::-1]
t=np.clip((np.arange(W)-(xs_-46))/44,0,1);t=(t*t*(3-2*t))[None,:,None];seg=slice(y_b1-2,y_b1+110)
muur=A[seg,xs_:xs_+60,:3][:,::-1];tt=t[:,xs_-60:xs_];A[seg,xs_-60:xs_,:3]=A[seg,xs_-60:xs_,:3]*(1-tt)+muur*tt
# hout: de plafondbalk zelf, gedraaid voor de staande balk
balk=A[y_b0+1:y_b1-7,int(X(5.2)):int(X(5.2))+1180,:3].copy();balk=balk/nd.gaussian_filter(balk.mean(2),(9,40))[...,None]*118;balk=balk.mean(2,keepdims=True)*np.array([1.12,.98,.84])*.5+balk*.5
def rond(h,licht_=.16,donk=.30):                 # de ronding over de dikte
    v=np.linspace(0,1,h);return 1+licht_*np.exp(-((v-.28)/.16)**2)-donk*np.clip((v-.72)/.28,0,1)**1.5-donk*.7*np.clip((.07-v)/.07,0,1)
b0=px(.20);post=np.asarray(Image.fromarray(np.clip(balk,0,255).astype('uint8')).resize((1180,b0),Image.LANCZOS)).astype(np.float32).transpose(1,0,2)[:y_b0+6]
post=post*rond(b0)[::-1][None,:,None]*.92
xp=xs_-px(.06)                                   # de staande balk ligt over de snee
Q=np.dstack([post,np.full(post.shape[:2],255.)])
for yy_ in (px(.62),):                           # een ijzeren band met twee nagels
    Q[yy_:yy_+13,:,:3]=Q[yy_:yy_+13,:,:3]*.25+np.array([44,40,38]);Q[yy_,:,:3]*=1.5;Q[yy_+12,:,:3]*=.5
    for c in(.25,.75):
        cx_=int(b0*c);g=np.hypot(*np.mgrid[-6:7,-6:7]);Q[yy_:yy_+13,cx_-6:cx_+7,:3]+=np.clip(4.2-g,0,1)[...,None]*np.array([40.,35,30])
valsch(A,Q,xp,0,-px(.02),0,px(.05),.75);leg(A,Q,xp,0)
# het eind van de liggende balk steekt onder de staande uit, met kops hout
xe=xp+b0+px(.07);h=y_b1-y_b0;eind=schaal(balk[:,300:300+(xe-xs_+70)],1,h/balk.shape[0])*.92*rond(h,.12,.25)[:,None,None];E_=np.dstack([eind,np.full(eind.shape[:2],255.)]);kx=np.arange(E_.shape[1])
E_[...,3]*=np.clip(kx/40,0,1)[None]
ka=E_.shape[1]-px(.05);E_[:,ka:,:3]=E_[:,ka:,:3]*.55+np.array([126,106,86])*.5;E_[:,ka-1:ka+1,:3]*=.5     # de kopse kant, een tik lichter
for r_ in(-3,-2,-1): E_[:3+r_,r_,3]=0;E_[h-3-r_:,r_,3]=0
valsch(A,E_,xe-E_.shape[1],y_b0,-px(.02),px(.03),px(.05),.8);leg(A,E_,xe-E_.shape[1],y_b0)
# een hele balkkop eronder, van de buurman
K0=A[y_b1-4:y_b1+64,2250+136:2250+196].copy();m_=np.zeros(K0.shape[:2],np.float32);yy2,xx2=np.mgrid[:K0.shape[0],:K0.shape[1]]
m_=np.clip(1-(np.maximum(np.hypot((xx2-31)/25.,np.clip(yy2-30,0,None)/29.)-1,0))*12,0,1);K0[...,3]=255*m_*np.where(yy2<3,0,1)
valsch(A,K0,xs_-px(.055)-30,y_b1-4,-2,px(.05),px(.06),.7);leg(A,K0,xs_-px(.055)-30,y_b1-4)
# schaduw van het raamwerk op de muur van het gat (het licht komt van boven rechts, dus smal)
d=(np.arange(W)-(xp+b0))/S;sch=np.where(d>0,.62*np.exp(-np.clip(d,0,None)/.10)+.22*np.exp(-np.clip(d,0,None)/.35),0);vy=np.clip((y_b1+70-np.arange(H))/110,0,1);vy=vy*vy*(3-2*vy)
blok=np.zeros((H,W),bool);blok[y_b0:y_b1,:xe]=1;blok[:y_b1,:xp+b0]=1;sl=np.where(d>0,sch,.84*np.exp(-np.clip(-d,0,None)/.5));sch=np.where(np.arange(H)[:,None]>=y_b1,sl[None],sch[None])
A[...,:3]*=np.where(blok,1,1-sch*vy[:,None])[...,None]
def SCHL(L):                                     # het daglicht strijkt langs het hout en valt een klein stuk over de stenen ernaast
    dx=(xs_-np.arange(W))/S;k=np.exp(-np.clip(dx,0,None)/.20)*.55;dag=np.array([.86,.80,.70])
    k2=np.zeros((H,W),np.float32);k2[:]=k[None]*np.clip((y_b1-np.arange(H))/30,0,1)[:,None];k2[:,xp+b0:]=0
    hout=np.zeros((H,W),np.float32);u=np.linspace(0,1,b0);hout[:y_b0,xp:xp+b0]=(.16+.42*u**1.4)[None];hout[y_b0:y_b1,xe-E_.shape[1]:xe]=np.clip((np.arange(E_.shape[1])/E_.shape[1]),0,1)[None]**1.3*.55
    bo=np.clip((yy[...,0]-.3)/1.0,.45,1)
    w=np.maximum(k2*.7,hout)[...,None];return L*(1-w)+w*dag
