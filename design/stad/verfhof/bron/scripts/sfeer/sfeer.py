"""Licht en schaduw in de hof: de schaduw onder de brug, en de zon die van achteren door de bogen op de grond valt."""
import cv2,numpy as np
D='/home/claude/wt/design/stad/verfhof/hof/'
S=120; X0,X1,Y0,Y1=1.0,17.36,.40,2.50; W,H=int((X1-X0)*S),int((Y1-Y0)*S); X,Y=np.meshgrid(X0+(np.arange(W)+.5)/S,Y0+(np.arange(H)+.5)/S); X=X.astype(np.float32); Y=Y.astype(np.float32)
BOOG=[(2.55,3.46),(3.76,4.73),(4.98,5.95),(6.21,6.95)]; VOET,TOP,SCH=1.70,.66,.62          # x van de openingen, voet van de muur, kruin, hoe ver het licht opzij schuift
sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
zon=np.zeros((H,W),np.float32); str_=np.zeros((H,W),np.float32)
for a,b in BOOG:
    t=(Y-VOET)/.62; sx=X+SCH*t; r=.02+.05*np.clip(t,0,1)                                    # op de grond: scherp bij de boog, zachter naar voren
    zon=np.maximum(zon,sm(a-r,a+r,sx)*(1-sm(b-r,b+r,sx))*(t>=0)*(1-.35*np.clip(t,0,1)))
    u=(Y-TOP)/(2.3-TOP); sx=X+SCH*np.clip(u,0,1)*1.05; r=.05+.12*np.clip(u,0,1); m=sm(a-r,a+r,sx)*(1-sm(b-r,b+r,sx))*sm(0,.12,u)*(1-sm(.80,1.02,u))      # de baan door de lucht
    k=.62+.38*np.sin((sx*23+np.sin(sx*7)*2)); str_=np.maximum(str_,m*k)
zon*=1-sm(2.27,2.33,Y)
for c in(4.183,5.358,6.533): e=np.sqrt(((X-c)/.47)**2+((Y-1.855)/.135)**2); zon*=1-.92*(1-sm(.93,1.03,e))      # de verf houdt zijn kleur
# schaduw: donker onder de brug, naar voren en naar de trappen lichter; niet waar de zon valt, en niet over de tweede hof
sch=.50*(1-sm(.5,1.35,Y))+.33*sm(.5,1.35,Y); sch*=1-.35*sm(2.0,2.4,Y)
sch*=.55+.45*(sm(1.2,2.6,X)*(1-sm(15.6,17.1,X)))
op=cv2.GaussianBlur(cv2.imread('/home/claude/zip/amir_verfhof_buiten/brug/bogen.png',-1)[...,3],(0,0),2).astype(np.float32)/255   # gaten van de bogen
bh,bw=op.shape; ox=((X-1.9228)/5.3457*bw).astype(np.float32); oy=((Y-.3889)/1.321*bh).astype(np.float32); g=cv2.remap(op,ox,oy,cv2.INTER_LINEAR,borderValue=1); gat=(1-g)*(X<6.96); sch*=1-.92*gat
sch*=1-.93*np.clip(zon*1.15,0,1); sch*=1-sm(2.36,2.48,Y);
for c in(4.183,5.358,6.533,10.364,11.575): e=np.sqrt(((X-c)/.47)**2+((Y-1.855)/.135)**2); sch*=1-.72*(1-sm(.9,1.05,e))      # de verf blijft helder
rn=np.random.default_rng(3).normal(0,.004,(H,W)); sch=np.clip(sch+rn*(sch>.02),0,1)
def web(n,k,a):
    p=np.dstack([np.full((H,W),c,np.float32) for c in k]+[a*255]).clip(0,255).astype(np.uint8)
    if n!='licht_schaduw': p=p[24:240,100:724]          # de zon komt alleen door de bogen links: VHS.zonVak in index.html
    cv2.imwrite(D+n+'.webp',p,[cv2.IMWRITE_WEBP_QUALITY,95])
web('licht_schaduw',(26,25,42),sch)
web('licht_zon',(92,178,255),np.clip(zon*.40+str_*.09+rn*(zon+str_>.05),0,1))      # wordt opgeteld
web('licht_baan',(110,195,255),np.clip(str_*.13+rn*(str_>.05),0,1))            # alleen de banen, over de mensen heen
# de tweede hof zonder de brugschaduw: de zon staat erachter, dus daar is het licht
s=open('/home/claude/hofgrond.py').read(); b=open('/home/claude/bogen.py').read()
