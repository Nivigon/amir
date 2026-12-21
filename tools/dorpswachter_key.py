# De dorpswachter (DWACHT), stap 1: haal per beeld het magenta en de groene stok (met zijn donkere rand) weg en bewaar de
# lijn van de stok. Werkmap: raw/<clip>/NNN.png (ffmpeg -vf fps=12 uit de clips in karakters/dorpswachter/bron/).
#   python3 tools/dorpswachter_key.py <werkmap> <clip>     clip: idle, loop, rondkijken of dood
# Daarna tools/dorpswachter_knip.py <werkmap>.
import numpy as np, cv2, os, json, sys
R=sys.argv[1].rstrip('/')+'/'
def proces(n):
    fs=sorted(os.listdir(R+'raw/'+n)); os.makedirs(R+'key/'+n,exist_ok=True); info=[]
    for i,f in enumerate(fs):
        im=cv2.imread(R+f'raw/{n}/{f}').astype(np.int16)
        b,g,r=im[:,:,0],im[:,:,1],im[:,:,2]
        grn=(g>110)&(g>r+40)&(g>b+40)
        m=np.minimum(r,b)-g
        a=np.clip((215-m)/110.0,0,1)
        lijn=None
        if grn.sum()>400:
            ys,xs=np.nonzero(grn)
            # robuust: x=f(y) als hij steil staat, anders y=f(x)
            if np.ptp(ys)>=np.ptp(xs):
                p=np.polyfit(ys,xs,1); y0,y1=ys.min(),ys.max(); lijn=[float(np.polyval(p,y0)),float(y0),float(np.polyval(p,y1)),float(y1)]
            else:
                p=np.polyfit(xs,ys,1); x0,x1=xs.min(),xs.max(); lijn=[float(x0),float(np.polyval(p,x0)),float(x1),float(np.polyval(p,x1))]
            band=cv2.dilate(grn.astype(np.uint8),np.ones((5,5),np.uint8),iterations=2)>0
            weg=band&((g>=r-5)|((r+g+b)<100))|grn
            a[weg]=0
            wijd=cv2.dilate(grn.astype(np.uint8),np.ones((7,7),np.uint8),iterations=2)>0
            op=cv2.morphologyEx((a>0.05).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0
            a[wijd&~op]=0
        al=(a>0.05).astype(np.uint8)
        k,lab,st,_=cv2.connectedComponentsWithStats(al,8)
        keep=np.zeros(k,bool); keep[1:]=st[1:,4]>=400
        a[~keep[lab]]=0
        # despill van magenta
        af=a[...,None].astype(np.float32); c=im.astype(np.float32)
        bgr=np.array([250,0,250],np.float32)  # b,g,r
        col=np.clip((c-(1-af)*bgr)/np.maximum(af,0.02),0,255)
        out=np.dstack([col.astype(np.uint8),(a*255).astype(np.uint8)])
        cv2.imwrite(R+f'key/{n}/{i:03d}.png',out)
        info.append(lijn)
    json.dump(info,open(R+f'key/{n}.json','w'))
proces(sys.argv[2])
