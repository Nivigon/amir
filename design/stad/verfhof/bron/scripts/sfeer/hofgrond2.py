import cv2,numpy as np,os
from stof import *
os.makedirs('grond',exist_ok=True); PA=324
ST=laad('sp/design_stad_straat.png'); ST=ST[46:312]; ST=cv2.resize(ST,None,fx=PA/318,fy=PA/318,interpolation=cv2.INTER_CUBIC); SH_,SW=ST.shape[:2]
OPP=ST[4:98,:,:3]                       # alleen het loopvlak van de straat, zonder de brokkelrand
def aarde(h,w,seed=1):
    """groot vlak straat: banen van het loopvlak onder elkaar, verschoven en om en om gespiegeld, met de naad langs de kleinste fout"""
    r=np.random.default_rng(seed); b=OPP.shape[0]; ov=30; n=h//(b-ov)+2; U=np.zeros((n*(b-ov)+ov,w,3),np.float32); x=0
    for i in range(n):
        x=(x+int(SW*(.31+.2*r.random())))%SW; q=np.roll(OPP,x,1); q=q[:,::-1] if i%2 else q; q=np.hstack([q]*(w//SW+1))[:,:w]; y=i*(b-ov)
        if i==0: U[:b]=q; continue
        e=((U[y:y+ov]-q[:ov])**2).sum(2); e=cv2.GaussianBlur(e,(0,0),1); D=e.T.copy()            # pad van links naar rechts
        for c in range(1,w): p=D[c-1]; D[c]+=np.minimum(p,np.minimum(np.r_[1e12,p[:-1]],np.r_[p[1:],1e12]))
        s=np.zeros(w,int); s[-1]=D[-1].argmin()
        for c in range(w-2,-1,-1): a=max(0,s[c+1]-1); s[c]=a+D[c,a:s[c+1]+2].argmin()
        m=np.clip((np.arange(ov)[:,None]-s[None])/3+.5,0,1)[...,None]; U[y:y+ov]=U[y:y+ov]*(1-m)+q[:ov]*m; U[y+ov:y+b]=q[ov:]
    return U[:h]
def vlak(h,w,voor,achter,seed):
    """loopvlak dat naar achteren weg loopt: schaal voor (onder) naar achter (boven)"""
    s=achter+(voor-achter)*(np.arange(h)+.5)/h; d=np.cumsum((1/s**1.35)[::-1])[::-1]; T_=aarde(int(d[0])+8,int(w/achter)+20,seed); hT,wT=T_.shape[:2]
    X=np.repeat((np.arange(w,dtype=np.float32)/((voor+achter)/2 if voor<1 else 1.0))[None],h,0); Y=np.repeat((hT-2-d)[:,None],w,1)
    big=cv2.remap(cv2.GaussianBlur(T_,(0,0),.35),X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC); return big
if __name__=='__main__':
    # --- de hofvloer: vooraan de gewone straat op ware grootte, erachter hetzelfde loopvlak dat iets wegloopt
    x0,x1,y0=1.0648,17.2994,1.6914; W=int(round((x1-x0)*PA)); top=int(round((2.148-.21-y0)*PA)); on=int(round((2.389-y0)*PA)); fase=610
    voor=np.roll(np.hstack([ST]*(W//SW+2)),-fase,1)[:,:W]; H=top+SH_; F=np.zeros((H,W,3),np.float32); a=vlak(top+46,W,1.0,.80,5); F[:top+46]=a
    m=np.clip((np.arange(46)[:,None]-22+ruis(46,W,40,8)*7)/9+.5,0,1)[...,None]; F[top:]=voor[...,:3]; F[top:top+46]=a[top:]*(1-m)+voor[:46,:,:3]*m
    F[:top]*=(.90+.10*np.clip(np.arange(top)/60,0,1))[:,None,None]
    V=np.dstack([F,np.full((H,W),255.)]); xs=np.linspace(0,W,4).astype(int)
    for i in range(0): bew(f'grond/hof_vloer_{i+1}.png',V[:on,xs[i]:xs[i+1]])
    # de aardlagen onder de rand, aan de zijkanten uitgevaagd in de gewone ondergrond
    O=V[on:].copy(); al=np.clip((np.minimum(np.arange(W),W-1-np.arange(W))[None]-20+ruis(O.shape[0],W,30,9)*14)/110,0,1)*np.clip((O.shape[0]-np.arange(O.shape[0])[:,None]+ruis(O.shape[0],W,24,10)*5-2)/16,0,1); O*=al[...,None]
    for i in range(0): bew(f'grond/hof_onder_{i+1}.png',O[:,xs[i]:xs[i+1]])
    for l,n,h in((1,'vloer',on),(10.2,'onder',O.shape[0])):
        for i in range(3): print("    { s: 'hof/hof_%s_%d', l: %s, x: %.4f, y: %.4f, b: %.4f, h: %.4f },"%(n,i+1,l,x0+xs[i]/PA,y0+(0 if n=='vloer' else on/PA),(xs[i+1]-xs[i])/PA,h/PA))
    # --- de tweede hof achter de bogen
    s=open('bogen.py').read(); i=s.index('# vloer: bestrating'); j=s.index("fl=cv2.GaussianBlur(fl,(0,0),.5); m=(Y>YB)"); s=s[:i]+"import hofgrond2 as hg; fl=np.zeros((H,W,3),np.float32); fl[YB:]=hg.vlak(H-YB,W,.80,.50,11)/1.0\n"+s[j:]
    s=s.replace("fl=cv2.GaussianBlur(fl,(0,0),.5); ","").replace("print('PY',PY[YB+1,0],PY[H-1,0])","").replace("f'los/brug/{nm}.png'","f'grond/{nm}.png'"); s=s[:s.index('# dek uit het spel')].replace("bew('los/brug/bogen.png',bogen)","")
    s=s.replace("np.clip(np.maximum(s1,s2*.86),0,1)","np.clip(s2*.86,0,1)")      # de zon staat achter de brug: zijn schaduw valt naar voren, niet hier
    exec(compile(s,'bogen_grond','exec'),{'__name__':'x'})
