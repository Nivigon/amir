import cv2,numpy as np,re
s=open('plaatje.py').read(); s=s[:s.index("yw=YH-392; op(Z,muur(X_(112)")].replace("BW,BH=5950,3060","BW,BH=5950,3060"); exec(s)
from brugdek import dek
PA=324; D='wt/design/stad/verfhof/'
def web(n,o): cv2.imwrite(D+n+'.webp',o.clip(0,255).round().astype(np.uint8) if 0 else np.dstack([(o[...,:3]*255/np.maximum(o[...,3:],1)),o[...,3]]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
# --- de rand van brug 1: stenen dekband en balkkoppen
d=dek(0); R=d[91:175].copy(); steen=cv2.resize(R[:51],(R.shape[1],56),interpolation=cv2.INTER_CUBIC); balk=R[51:]; B=np.vstack([steen,balk]); B[...,3]=255; B[...,:3]=np.where(B[...,:3].sum(2,keepdims=True)<30,30,B[...,:3])
B[:3,:,:3]*=.72; B[56:62,:,:3]*=np.linspace(.62,1,6)[:,None,None]      # voeg met de straat, schaduw onder de band
sch=np.zeros((22,B.shape[1],4),np.float32); sch[...,3]=(np.linspace(1,0,22)**1.6*140)[:,None]; B=np.vstack([B,sch]); print('band',B.shape,B.shape[0]/PA,'top',.272)
web('brug/brug_band_a',B); web('brug/brug_band_b',B[:,::-1])
# --- zware pilaar: rond gemetseld lijf met leem, voet uitlopend, bovenaan uitkragende baksteen
def zwaar(w,h,u,seed,kop=False,voet=1.0):
    W_=w+44; q=muur(0,W_,0,h,u,300,((W_*.30,h*.42,W_*.34),(W_*.80,h*.24,W_*.26)),1.0,seed)[...,:3]; Y,X=np.mgrid[0:h,0:W_].astype(np.float32)
    half=w/2-5+ (Y/h)**2.2*18*voet; t=np.abs(X-W_/2+ruis(h,W_,40,seed+3)*1.6)/half; r=(X-W_/2)/half; q=q*(1.08-.46*np.abs(np.clip(r,-1,1)+.28)**2.3)[...,None]
    a=np.clip((1-t)*half+.5,0,1)
    # kraag: drie lagen baksteen die naar boven uitkragen
    M=metsel(60,W_,bw=46,bh=20,seed=seed+9,kleur=(113,142.5,158),spr=(8,.9,1.6),voeg=1.7); y0=0
    for i in range(3):
        hb=w/2+16-i*7; ya,yb=y0+i*20,y0+i*20+20; m=(np.abs(X[ya:yb]-W_/2)<hb).astype(np.float32); L=(1.04-.34*np.abs((X[ya:yb]-W_/2)/hb+.2)**2.4)[...,None]*np.linspace(1.08,.86,20)[:,None,None]; q[ya:yb]=q[ya:yb]*(1-m[...,None])+M[ya-y0:yb-y0]*L*m[...,None]; a[ya:yb]=np.maximum(a[ya:yb],m)
    q[60:86]*=np.linspace(.58,1,26)[:,None,None]
    if kop:                                   # dekplaat tot de straat, van dezelfde steen als de dekband
        K=cv2.resize(steen[:,300:300+W_],(W_,34),interpolation=cv2.INTER_CUBIC)[...,:3]; q[:34]=K*1.03; a[:34]=1; q[34:42]*=np.linspace(.6,1,8)[:,None,None]
    q=q*(1-.35*np.clip(1-(1-t)*half/3,0,1)*(Y>60))[...,None]
    return np.dstack([q*a[...,None],a*255]).astype(np.float32)
st=[]
def zet_(n,l,xm,w,top,foot,u,seed,**k):
    h=int(round((foot-top)*PA)); o=zwaar(int(w*PA),h,u,seed,**k); p=np.pad(o,((0,14),(26,26),(0,0))); s=np.pad(o[...,3]/255,((0,14),(26,26))); s=cv2.GaussianBlur(np.roll(s,(6,8),(0,1)),(0,0),9)*.5; s[:60]*=np.linspace(0,1,60)[:,None]
    z=np.dstack([np.zeros(s.shape+(3,),np.float32),s*255]); op(z,p,0,0); web(n,z); st.append("    { s: '%s', l: %s, x: %.4f, y: %.4f, b: %.4f, h: %.4f },"%(n,l,xm-z.shape[1]/2/PA,top,z.shape[1]/PA,z.shape[0]/PA))
for v,kop in(('a',False),('b',True)):
    st.clear(); t=.272 if kop else .46; l=11.2 if kop else 5.5
    zet_(f'hof/pilaar_{v}1',l,7.27,.62,t,1.925,100,41,kop=kop); zet_(f'hof/pilaar_{v}2',l,9.50,.62,t,1.925,420,52,kop=kop); zet_(f'hof/pilaar_{v}3',l,14.55,.52,t,1.925,700,63,kop=kop)
    open(f'grond/pil_{v}.txt','w').write('\n'.join(st)+'\n'); print('\n'.join(st))
