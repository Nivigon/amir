# Kar-varianten (KV): een Grok-edit van de kar (be79e5a0) op wit, uit de browser gehaald (canvas-tegels), naar het kader
# van design/karavaan/kar.png: de wielen gezocht (Hough), geschaald tot dezelfde wielafstand, linkerwiel op x 138, breedte
# 1600, as even ver boven de onderkant. Wit weg (rand plus ingesloten gaten, `gat`), of een raam donker vullen (`vul`).
# Print per variant de getallen voor een blok in KV (h, wielY, wielR, hoog). Draaien vanuit de repo:
#   python3 tools/kar_variant_bak.py gevangen koets handel beest huif oorlog
import sys,cv2,numpy as np
def wielen(pad):
    im=cv2.imread(pad);g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);g=cv2.medianBlur(g,5)
    H,W=g.shape
    c=cv2.HoughCircles(g,cv2.HOUGH_GRADIENT,dp=1,minDist=300,param1=120,param2=40,minRadius=70,maxRadius=130)
    if c is None: return []
    c=[tuple(map(float,x)) for x in c[0] if x[1]>H*0.45]
    c=sorted(c,key=lambda t:-0)[:6]
    return sorted(c[:2],key=lambda t:t[0])

import sys,json,cv2,numpy as np
REF=dict(w=1600,h=395,x1=138.2,x2=736.3,y=320,r=75)
def key(im,gat=120,vul=False):
    b,g,r=[im[:,:,i].astype(int) for i in range(3)]
    mx=np.maximum(np.maximum(r,g),b);mn=np.minimum(np.minimum(r,g),b)
    wit=((mn>226)&((mx-mn)<16)).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(wit,8)
    H,W=wit.shape;weg=np.zeros_like(wit)
    for i in range(1,n):
        x,y,w,h,a=st[i]
        rand_=x==0 or y==0 or x+w>=W or y+h>=H
        if rand_ or (not vul and a>gat): weg[lab==i]=1
        elif vul and a>gat: im[lab==i]=(22,30,38)   # ingesloten gat (raam): donker binnenwerk
    a=(1-weg).astype(np.uint8)*255
    a=cv2.erode(a,np.ones((3,3),np.uint8),1)
    a=cv2.GaussianBlur(a,(3,3),0)
    # randkleur: lichte randpixels naar de kleur van binnen (geen witte halo)
    rand=(a>0)&(a<255)
    bin_=cv2.erode((a==255).astype(np.uint8),np.ones((3,3),np.uint8))
    dil=cv2.dilate(im*bin_[:,:,None],np.ones((5,5),np.uint8))
    out=im.copy();out[rand]=np.minimum(im[rand],dil[rand])
    return np.dstack([out,a])
OPT={'gevangen':dict(gat=6),'oorlog':dict(gat=6),'koets':dict(vul=True)}
def bak(naam):
    p=f'design/karavaan/bron/varianten/bron/{naam}_uitsnede.png'
    (x1,y1,r1),(x2,y2,r2)=wielen(p)
    s=(REF['x2']-REF['x1'])/(x2-x1)
    im=cv2.imread(p);rgba=key(im,**OPT.get(naam,{}))
    rgba=cv2.resize(rgba,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    ox=REF['x1']-x1*s; ay=(y1+y2)/2*s
    ys,xs=np.where(rgba[:,:,3]>8)
    top=ys.min(); bot=max(ys.max(), int(ay+REF['r']*1.05))
    # houd onder de as dezelfde marge als kar.png
    onder=REF['h']-REF['y']
    h=int(round(max(ay-top+4, REF['y']) + onder))
    plaat=np.zeros((h,REF['w'],4),np.uint8)
    dy=int(round((h-onder)-ay)); dx=int(round(ox))
    H,W=rgba.shape[:2]
    sx0=max(0,-dx); sy0=max(0,-dy); tx0=max(0,dx); ty0=max(0,dy)
    w=min(W-sx0,REF['w']-tx0); hh=min(H-sy0,h-ty0)
    plaat[ty0:ty0+hh,tx0:tx0+w]=rgba[sy0:sy0+hh,sx0:sx0+w]
    cv2.imwrite(f'design/karavaan/bron/varianten/kar_{naam}.png',plaat)
    rechts=np.where(plaat[:,:,3].max(0)>8)[0].max()
    info=dict(src=f'design/karavaan/bron/varianten/kar_{naam}.png',w=REF['w'],h=h,wielen=[0.0864,0.4602],
              wielY=round((h-onder)/h,4),wielR=round(REF['r']/h,4),hoog=round(1.3*h/REF['h'],3),
              schaal=round(s,4),r_gemeten=round(r1*s,1),rechts=int(rechts))
    print(naam,info); return info
if __name__=='__main__':
    alles={n:bak(n) for n in sys.argv[1:]}
    json.dump(alles,open('design/karavaan/bron/varianten/maten.json','w'),indent=1)
