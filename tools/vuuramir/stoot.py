#!/usr/bin/env python3
"""De schouderstoot van de vuurspuwer (set `stoot`, 24-12-2026): van de Grok-beelden naar de bron voor bak.py.

    python3 tools/vuuramir/stoot.py <werkmap>      schrijft part_stoot.json en f/stoot_*.png
    python3 tools/vuuramir/bak.py <werkmap> stoot  bakt het vel en vuur.json

Bron: karakters/amir/vuur/bron/stoot/<clip>_<beeld>.webp, uitsneden van 768 x 702 uit de clips op 1280 x 720.
Clip 1 (indraaien en rammen): 98622d41-93ee-4eb3-9351-a0afb8e31a7b, clip 2 (landen): 8b75c036-6faa-4f91-bad5-372986662a85.
De groene stok gaat eruit (de fakkel is een losse laag), de hulpkleuren worden zijn echte kleren.
Vereist: pip install opencv-python-headless numpy
"""
import json, math, os, sys
import cv2, numpy as np
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BRON = REPO + '/karakters/amir/vuur/bron/stoot'
Q = 0.797                                         # bronpixel naar toolpixel: de laatste vechthouding even hoog als de set vecht (239 px in het spel)
VERDER = 60                                       # zoveel toolpixels springt hij verder dan in de clip
GR, GROND, MIDDEN, CW, CH = 638, 501, 322, 600, 560   # de grondlijn in de bron, en het kader van de tool (bak.py)
X0 = {1: {26: 450, 84: 450, 88: 450, 91: 450, 94: 400, 98: 400, 112: 150, 114: 150, 116: 150, 130: 50, 141: 50}, 2: 100 - 133.3}   # waar de uitsnede begint
# per beeld: de vuist (x, y), de hoek van de stok, hoe lang hij te zien is (0 tot 1), en A als hij achter het lijf zit
P={(1,26):(262,512,187,1),(1,84):(285,512,209,1),(1,88):(215,529,205,1),(1,91):(155,537,204,.8),(1,94):(150,532,204,.6),(1,98):(103,528,203,.8),(1,112):(315,470,197,1),(1,114):(338,460,203,1),(1,116):(350,445,217,1,'A'),(1,130):(522,362,-14,1),(1,141):(510,354,-8,1),
(2,8):(582,328,4,1),(2,16):(575,301,16,1),(2,22):(565,281,28,1),(2,26):(553,268,38,1),(2,30):(532,258,53,1),(2,32):(497,258,64,1),(2,34):(437,265,75,1),(2,36):(318,275,115,.8,'A'),(2,38):(203,377,139,1),(2,39):(192,434,165,1),(2,40):(248,488,236,.7),(2,84):(147,421,203,1),(2,92):(135,385,178,1),(2,104):(137,342,150,1),(2,116):(140,322,134,1),(2,140):(140,312,130,1)}
C=dict(broek=(30,125,205),zoom=(44,42,40),doek=(62,54,54),rand=(38,128,232),sjerp=(50,44,43),cuff=(58,168,218),steen=(35,35,205)); VR=[0,235,240,240,235,180,235,215]
Y,X=np.mgrid[:702,:768].astype(np.float32)
def lijf(k):
    im=cv2.imread(f'{BRON}/{k[0]}_{k[1]:03d}.webp').astype(np.float32); m=np.minimum(im[...,0],im[...,2])-im[...,1]; bg=np.array([255,0,255],np.float32)
    al=1-np.clip((m/248-.12)/.72,0,1); al[al<.08]=0
    f=np.clip((im-(1-al[...,None])*bg)/np.maximum(al[...,None],.05),0,255); a=np.dstack([f,al*255]).astype(np.float32)
    x,y,h,l=P[k][:4]; t=math.radians(h); c,n=math.cos(t),math.sin(t); la=(X-x)*c-(Y-y)*n; pe=np.abs((X-x)*n+(Y-y)*c)
    B,G,Rr=f[...,0],f[...,1],f[...,2]; band=(pe<24)&(la>-75)&(la<205)
    gr=band&(al>.1)&(((G>75)&(G>Rr*1.3)&(G>B*1.25))|((k in((1,17),(2,37)))&(G>70)&(G>Rr*1.15)))
    # sjerp overslaan: alleen in de smalle band rond de gemeten lijn
    if gr.sum()>40:
        ys,xs=np.where(gr&(G>110)) if (gr&(G>110)).sum()>40 else np.where(gr); p=np.stack([xs,ys],1).astype(np.float32)
        for _ in range(5): o=np.median(p,0) if _==0 else p.mean(0); u=np.linalg.eigh(np.cov((p-o).T))[1][:,1]; e=np.abs((p-o)@np.array([-u[1],u[0]])); p=p[e<=max(5,np.percentile(e,85))]
        d=np.abs((X-o[0])*-u[1]+(Y-o[1])*u[0]); hh=math.degrees(math.atan2(-u[1],u[0])); hh=min((hh+180*q for q in range(-3,4)),key=lambda q:abs(q-h))
        if abs(hh-h)<14 and l>.5: h=hh; dd=(x-o[0])*-u[1]+(y-o[1])*u[0]; x+=dd*u[1]; y-=dd*u[0]
        gr&=d<11 if l>.5 else pe<30
    near=cv2.dilate(gr.astype(np.uint8),cv2.getStructuringElement(2,(13,13)))>0; weg=cv2.dilate(gr.astype(np.uint8),np.ones((5,5)))>0; donker=(f.max(2)<70)&near&(np.hypot(X-x,Y-y)>19); weg|=donker
    body=((al>.4)&~weg).astype(np.uint8); body=cv2.morphologyEx(body,cv2.MORPH_OPEN,np.ones((3,3))); dicht=cv2.morphologyEx(body,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(27,27)))>0
    vul=weg&dicht; g=cv2.inpaint(a[...,:3].astype(np.uint8),(weg|(al<.4)&dicht).astype(np.uint8),4,cv2.INPAINT_TELEA); a[vul,:3]=g[vul]; a[vul,3]=255; a[weg&~dicht]=0
    nn,lb,st,_=cv2.connectedComponentsWithStats((a[...,3]>70).astype(np.uint8)); j=1+st[1:,4].argmax(); a[cv2.dilate((lb==j).astype(np.uint8),np.ones((3,3)))==0]=0
    # zones
    H,S,V=[q.astype(int) for q in cv2.split(cv2.cvtColor(a[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV))]; A=a[...,3]>10; z=np.zeros(H.shape,np.uint8); c_=A&(S>105)&(V>45)
    huid=A&(V<112)&(H<16)
    z[c_&(H>=100)&(H<=125)]=1; z[c_&(H>=4)&(H<=17)&(S>180)&(V>118)]=2; z[c_&(H>17)&(H<=36)&(V>85)&(S>115)]=3; z[c_&(H>36)&(H<=80)]=5; z[c_&(H>80)&(H<100)]=6; z[c_&((H<4)|(H>165))&(V>115)&(S>150)]=7; z[huid]=0
    ny=cv2.dilate((z==3).astype(np.uint8),np.ones((9,9))); w=A&(S<75)&(V>115); nq,lq,sq,_=cv2.connectedComponentsWithStats(w.astype(np.uint8))
    for q in range(1,nq):
        if (ny[lq==q]>0).mean()>.3: z[lq==q]=4
    cz=cv2.dilate((z==6).astype(np.uint8),np.ones((15,15)))>0; z[(z==7)&~cz]=2; heup=430; z[(z==2)&(Y<heup+20)]=3; z[(z==2)&(cv2.dilate((z==4).astype(np.uint8),np.ones((5,5)))>0)&(Y<470)]=3
    v=a[...,:3].max(2); o=a.copy()
    for q,nm in enumerate(('broek','zoom','doek','rand','sjerp','cuff','steen'),1): mm=z==q; o[mm,:3]=np.array(C[nm],np.float32)*np.clip(v[mm]/VR[q],0,1.12)[:,None]
    sj=np.where((z==5)&(cv2.erode((z==5).astype(np.uint8),np.ones((3,3)))>0)); hp=(np.percentile(sj[1],80),np.percentile(sj[0],35)) if len(sj[0])>50 else None
    return o,(x,y,h,l),hp

if __name__ == '__main__':
    uit = sys.argv[1]; os.makedirs(uit + '/f', exist_ok=True); D = []; begin = None
    for k in P:
        o, (x, y, h, l), hp = lijf(k); wx = X0[1][k[1]] if k[0] == 1 else X0[2]
        xs = np.where((o[..., 3] > 120).any(0))[0]; mid = (np.percentile(np.where(o[..., 3] > 120)[1], 50) + xs.min() * .5 + xs.max() * .5) / 2   # het midden van zijn lijf
        W_ = wx + mid; begin = W_ if begin is None else begin
        vooruit = (begin - W_) * Q; dx = MIDDEN - mid * Q; dy = GROND - GR * Q
        M = np.float32([[Q, 0, dx], [0, Q, dy]]); p = o.copy(); p[..., :3] *= p[..., 3:] / 255
        im = cv2.warpAffine(p, M, (CW, CH), flags=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:] / 255, 1e-3)
        huid = ((p[..., 2] > p[..., 1] * 1.15) & (p[..., 2] < 125) & (np.hypot(X - x, Y - y) < 24)).astype(np.uint8) * 255   # alleen de hand gaat over het handvat
        vim = im.copy(); vim[..., 3] = np.minimum(im[..., 3], cv2.warpAffine(cv2.dilate(huid, np.ones((3, 3))), M, (CW, CH)))
        i = f'stoot_{k[0]}{k[1]:03d}'; cv2.imwrite(f'{uit}/f/{i}.png', im.clip(0, 255).astype(np.uint8)); cv2.imwrite(f'{uit}/f/{i}_v.png', vim.clip(0, 255).astype(np.uint8))
        T = lambda a, b: [a * Q + dx, b * Q + dy]; fx, fy = T(x, y); kx, ky = T(*hp)
        achter = len(P[k]) > 4; d = [] if achter else [dict(p=[[fx / CW, fy / CH]] * 2, s=40 / CW)]
        D.append(dict(orig=k[0] * 1000 + k[1], id=i, vim=1, voor=d, rootX=-vooruit, fist=[fx, fy], a=h, k=2 if l > .7 else 3 if l > .45 else 4, achter=achter,
                      kal=dict(p=[kx, ky + 12], r=0, a='dicht', achter=False, g=[71, 70])))
        print(k, 'vooruit', round(vooruit * .62, 1), 'breed', round(xs.min() * Q + dx), round(xs.max() * Q + dx))
    # in de lucht staan er geen voeten om te volgen: daar gaat hij in een vaste vaart van de afzet naar de landing. De tijden staan in RECEPT in bak.py
    T_ = {1098: .28, 1112: .32, 1114: .35, 1116: .38, 1130: .42, 1141: .46, 2008: .56, 2016: .6, 2022: .64, 2026: .68}; R = {d['orig']: d for d in D}
    for d in D:
        if d['orig'] >= 2026: d['rootX'] -= VERDER
    a, b = R[1098]['rootX'], R[2026]['rootX']
    for o, t in T_.items(): u = (t - .28) / .4; R[o]['rootX'] = a + (b - a) * (1 - (1 - u) ** 1.35)
    json.dump(dict(stoot=D), open(uit + '/part_stoot.json', 'w'))
