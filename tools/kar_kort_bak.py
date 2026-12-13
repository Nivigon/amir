# Gebruik vanuit de repo: python3 tools/kar_kort_bak.py <grok-plaat>=<naam> ...
# Bakt een kort onderstel (of een Grok-edit ervan) naar de schaal van kar.png: zelfde wielgrootte, linkerwiel op x 138.
# De schaal komt van het lange onderstel (wielafstand 761,0 px in de Grok-plaat = 596,1 px in kar.png).
import sys,json,cv2,numpy as np
import os,importlib.util
spec=importlib.util.spec_from_file_location('bak',os.path.join(os.path.dirname(__file__),'kar_variant_bak.py'));bak=importlib.util.module_from_spec(spec);spec.loader.exec_module(bak)
wielen=bak.wielen
S0=596.1/761.0; DREF=None; X1=138.2; WIEL_Y=320; ONDER=395-320; R=75
def bak_kort(pad,naam,**opt):
    (x1,y1,r1),(x2,y2,r2)=wielen(pad)
    S=R/((r1+r2)/2)   # Grok zoomt en verschuift: schaal op de wielstraal, zodat de wielen even groot zijn als bij de grote kar
    im=cv2.imread(pad);rgba=bak.key(im,**opt)
    rgba=cv2.resize(rgba,None,fx=S,fy=S,interpolation=cv2.INTER_AREA)
    ax=x1*S; ay=(y1+y2)/2*S
    ys,xs=np.where(rgba[:,:,3]>8)
    top=ys.min(); rechts=xs.max()
    dx=int(round(X1-ax)); w=int(rechts+dx+6)
    h=int(round(max(ay-top+4,WIEL_Y)+ONDER)); dy=int(round((h-ONDER)-ay))
    pl=np.zeros((h,w,4),np.uint8);H,W=rgba.shape[:2]
    sx0=max(0,-dx);sy0=max(0,-dy);tx0=max(0,dx);ty0=max(0,dy)
    ww=min(W-sx0,w-tx0);hh=min(H-sy0,h-ty0)
    pl[ty0:ty0+hh,tx0:tx0+ww]=rgba[sy0:sy0+hh,sx0:sx0+ww]
    cv2.imwrite(f'design/karavaan/bron/varianten/kar_{naam}.png',pl)
    info=dict(src=f'design/karavaan/bron/varianten/kar_{naam}.png',w=w,h=h,
        wielen=[round(X1/w,4),round((X1+(x2-x1)*S)/w,4)],schaal=round(S,4),wielY=round((h-ONDER)/h,4),wielR=round(R/h,4),
        hoog=round(1.3*h/395,3),r_gemeten=round(r1*S,1))
    print(naam,info);return info
if __name__=='__main__':
    alles={}
    for a in sys.argv[1:]:
        pad,naam=a.split('=');alles[naam]=bak_kort(pad,naam)
    json.dump(alles,open('design/karavaan/bron/varianten/maten_kort.json','w'),indent=1)
