# De dorpswachter (DWACHT), stap 2: zet de beelden op een doek per set (adem, loop, kijk, dood), 0,7 keer zo groot. Amirs
# speer (design/speer.png) komt langs de lijn van de groene stok, achter de figuur. De grondlijn is per clip vast (de
# camera staat stil), gemeten aan de voeten in het eerste staande beeld, nooit aan de speer. Bij het sterven draait de
# speer om zijn voet op de grond en valt plat. Schrijft <werkmap>/out/<set>/<set>_NN.png (palet) en out/cfg.json (de
# maten voor DWACHT.sets).   python3 tools/dorpswachter_knip.py <werkmap>
import numpy as np, cv2, json, os, math, sys
R=sys.argv[1].rstrip('/')+'/'; S=0.7
BW,BH,AX,AY=2200,1100,1250,900
sp=cv2.imread(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'design/speer.png'),cv2.IMREAD_UNCHANGED).astype(np.float32)
al=sp[:,:,3]>128; rows=np.nonzero(al.any(1))[0]
def cxr(y): xs=np.nonzero(al[y])[0]; return (xs.min()+xs.max())/2
yt,yb=rows.min(),rows.max(); xt,xb=cxr(yt+3),cxr(yb)
sp[:,:,:3]*=sp[:,:,3:]/255.
def speer(top,bot):
    # similarity: (xt,yt)->top, (xb,yb)->bot
    v1=np.array([xb-xt,yb-yt]); v2=np.array([bot[0]-top[0],bot[1]-top[1]])
    s=np.linalg.norm(v2)/np.linalg.norm(v1); ang=math.atan2(v2[1],v2[0])-math.atan2(v1[1],v1[0])
    c,si=s*math.cos(ang),s*math.sin(ang)
    M=np.float32([[c,-si,0],[si,c,0]]); p=M[:,:2]@np.array([xt,yt]); M[:,2]=np.array(top)-p
    return cv2.warpAffine(sp,M,(BW,BH),flags=cv2.INTER_CUBIC)
CLIP={'idle':(583,704),'rondkijken':(583,704),'loop':(576,697),'dood':(576,697)}
def lijnen_dood():
    L=json.load(open(R+'key/dood.json')); px,py,ln=472.0,681.0,577.0
    tilt={}
    for i in range(8,27):
        l=L[i]; tilt[i]=math.degrees(math.atan2(l[0]-l[2],l[3]-l[1]))
    # glad maken
    ks=sorted(tilt); t=[tilt[k] for k in ks]; t2=[t[0]]+[ (t[j-1]+2*t[j]+t[j+1])/4 for j in range(1,len(t)-1)]+[t[-1]]
    tilt=dict(zip(ks,t2)); tilt.update({27:-80,28:-90,29:-86,30:-90})
    uit=[]
    for i in range(73):
        if i<8: uit.append(L[i]); continue
        a=math.radians(tilt.get(i,-90)); uit.append([px+ln*math.sin(a),py-ln*math.cos(a),px,py])
    return uit
SETS={'adem':('idle',range(0,72)),'loop':('loop',range(0,24)),'kijk':('rondkijken',range(32,98)),'dood':('dood',range(73))}
cfg={}
for naam,(clip,rng) in SETS.items():
    L=lijnen_dood() if clip=='dood' else json.load(open(R+f'key/{clip}.json'))
    ax0,ay0=CLIP[clip]; dx,dy=AX-ax0,AY-ay0; beelden=[]
    for i in rng:
        f=cv2.imread(R+f'key/{clip}/{i:03d}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
        f[:,:,:3]*=f[:,:,3:]/255.
        doek=np.zeros((BH,BW,4),np.float32)
        h,w=f.shape[:2]; doek[dy:dy+h,dx:dx+w]=f
        l=L[i]
        if l:
            if l[1]>l[3]: l=[l[2],l[3],l[0],l[1]]
            s=speer((l[0]+dx,l[1]+dy),(l[2]+dx,l[3]+dy))
            a=doek[:,:,3:]/255.; doek=doek+s*(1-a)
        klein=cv2.resize(doek,(int(BW*S),int(BH*S)),interpolation=cv2.INTER_AREA)
        beelden.append(klein)
    al=np.max([b[:,:,3] for b in beelden],0)>8
    ys,xs=np.nonzero(al); x0,x1,y0,y1=xs.min()-4,xs.max()+5,ys.min()-4,ys.max()+5
    os.makedirs(R+f'out/{naam}',exist_ok=True)
    for j,b in enumerate(beelden):
        c=b[y0:y1,x0:x1].copy(); a=c[:,:,3:]
        c[:,:,:3]=np.where(a>0,c[:,:,:3]*255./np.maximum(a,1e-3),0)
        cv2.imwrite(R+f'out/{naam}/{naam}_{j:02d}.png',np.clip(c,0,255).astype(np.uint8))
    cfg[naam]={'n':len(beelden),'w':int(x1-x0),'h':int(y1-y0),'ax':round(AX*S-x0),'ground':round(AY*S-y0)}
    print(naam,cfg[naam])
json.dump(cfg,open(R+'out/cfg.json','w'))
# palet (zoals de stadswacht): 256 kleuren met alfa
from PIL import Image
import glob
for p in glob.glob(R+'out/*/*.png'):
    Image.open(p).convert('RGBA').quantize(256,method=Image.Quantize.FASTOCTREE).save(p)
