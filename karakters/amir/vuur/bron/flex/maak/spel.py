import cv2,numpy as np,json,math,os,sys
import v6
from v6 import *
from verg import b as RUST_IM, vel, R as RR
KAP=range(19,23); SS=.583; DX,DY=1.,12.
def huidm(p,z=None):
    q=p[...,:3].astype(np.float32); mx=q.max(2); hs=cv2.cvtColor(q.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV); return (p[...,3]>240)&(mx>55)&(mx<110)&((hs[...,0]<14)|(hs[...,0]>170))&(hs[...,1]>90)&(hs[...,1]<200)
A=B('A0')['im']; h1=np.median(A[...,:3][huidm(A)&(np.arange(A.shape[0])[:,None]<420)],0); h0=np.median(RUST_IM[...,:3][huidm(RUST_IM)&(np.arange(370)[:,None]<190)],0); print('huid flex',h1,'rust',h0); F=h0/h1
BIES=np.array([30,130,240],np.float32)
def kleurgoed(im,heupy):
    a=im.copy(); q=a[...,:3]; H_=cv2.cvtColor(q.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int); mx=q.max(2); mn=q.min(2); al=a[...,3]>0; Y=np.arange(a.shape[0])[:,None]*np.ones((1,a.shape[1]))
    # de witte bies van de sjerp wordt oranje, net als in zijn andere beelden (niet de ogen: alleen onder de kin en tegen het donkere doek)
    wit=al&(mn>95)&(mx-mn<70)&(Y>heupy-190)&(Y<heupy+12); donk=al&(mx<90)&(H_[...,1]<90)&(Y>heupy-200)&(Y<heupy+20); donk=cv2.morphologyEx(donk.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
    wit&=cv2.dilate(donk,np.ones((13,13)))>0; w=wit.astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(cv2.dilate(w,np.ones((3,3)))); 
    zacht=cv2.dilate(w,np.ones((3,3)))>0; zacht&=al&(mx-mn<70)&(mn>55)
    v=(mx/235.)[...,None]; o=(BIES*np.clip(v,0,1.05)); q[zacht]=o[zacht]
    # huid: de rode zweem eruit; geleidelijk op tint, zodat goud, rood en broek blijven
    h=H_[...,0]; sk=al&((h<13)|(h>168))&(mx<150)&(H_[...,1]>60)&(H_[...,1]<205); m=cv2.GaussianBlur(sk.astype(np.float32),(0,0),.8)[...,None]; q[:]=q*(1-m)+q*F*m
    a[...,:3]=q.clip(0,255); return a
def naar(im,masker=None):
    a=im.astype(np.float32); al=a[...,3:]/255
    if masker is not None: al=al*masker[...,None].astype(np.float32)
    p=np.dstack([a[...,:3]*al,al*255]); n=3   # 3x fijner bemonsteren en middelen: scherp zonder kartels
    M=np.float32([[SS*n,0,(224+DX-560*SS)*n],[0,SS*n,(350+DY-701*SS)*n]]); p=cv2.warpAffine(p,M,(440*n,372*n),flags=cv2.INTER_CUBIC); p=cv2.resize(p,(440,372),interpolation=cv2.INTER_AREA)
    p[...,:3]/=np.maximum(p[...,3:]/255,1e-3); p=p.clip(0,255).round().astype(np.uint8); p[p[...,3]<4]=0; return p
def armvoor(L,kx):      # zijn hand en polsband over de kalebas
    im=L['im']; X=np.arange(im.shape[1])[None]; Y=np.arange(im.shape[0])[:,None]; m=L['huid']&(X>kx-60)&(Y>330)&(Y<600); m=cv2.dilate(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))),np.ones((7,7)))>0
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8))
    for q in range(1,n):
        if s[q,4]<700: m[l==q]=0
    return m&~((im[...,2]>115)&(im[...,1]<.7*im[...,2]))
g=lambda x,y:[round(x*SS+224+DX-560*SS,1),round(y*SS+350+DY-701*SS,1)]
def schoonvuist(kg,vi,fx,fy,h):
    # resten van de groene stok: donker of groenig, langs de as van de stok, buiten zijn vuist en niet tegen de broek
    Y,X=np.mgrid[:kg.shape[0],:kg.shape[1]]; r=math.radians(h); u=(math.cos(r),-math.sin(r)); la=(X-fx)*u[0]+(Y-fy)*u[1]; pe=abs(-(X-fx)*u[1]+(Y-fy)*u[0])
    for q in (kg,vi):
        p=q[...,:3].astype(int); mx=p.max(2); groen=(p[...,1]>p[...,2]+3)&(p[...,1]>p[...,0]+1); zone=(pe<15)&(abs(la)<46)&(q[...,3]>0); hs=(p[...,2]>1.45*p[...,1])&(mx>45); m=zone&(groen|((mx<60)&~(hs&(mx>50)))); q[zone&groen,:3]=np.stack([mx[zone&groen]*.45,mx[zone&groen]*.45,mx[zone&groen]*.8],1); st=(q[...,3]>0)&(p[...,2]>1.5*p[...,0])&(p[...,1]>1.8*p[...,0])&(mx>70)&(np.hypot(X-fx,Y-fy)<60)&(X<fx+14)&(fx<150); q[st]=0; continue
        w=cv2.morphologyEx(((q[...,3]>120)&(mx>50)&(p[...,2]>1.3*p[...,1])).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))); rand=cv2.dilate(w,np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8))>0
        q[m&~rand]=0; g2=m&rand&groen; q[g2,:3]=np.stack([mx[g2]*.45,mx[g2]*.45,mx[g2]*.8],1)
if __name__=='__main__':
    T=json.load(open('track6.json')); os.makedirs('sp/f',exist_ok=True); uit=[]; vorig=None; N=[]; n=START-1
    ov=[0.]+[abs(P[i]-P[i-1]) for i in range(1,len(P))]
    while n<RUST: 
        N.append(n); stil=n+1<len(P) and ov[n+1]<.85 and ov[min(n+2,len(P)-1)]<.85 and abs(n-raak)>3 and abs(n+1-raak)>3; n+=min(3,RUST-n) if stil and n+3<len(P) and max(ov[n+1:n+4])<.45 and abs(n+2-raak)>3 else 2 if stil else 1
    N.append(RUST); th=om=0; pk=None; pv=np.zeros(2); al={}
    for n,p in enumerate(P):       # dezelfde slinger van de kalebas als in de film
        L=tussen(p)
        if TB<=p<=TB+4: w=math.sin(math.pi*(p-TB)/4); L=buig(L,2.2*math.sin((p-TB)/4*math.pi*2)*w)
        hx,hy=L['heup']; k=np.array([hx+22,hy-2.]); v=(k-(k if pk is None else pk))*fps; pk=k; ax=(v-pv); pv=v; om+=(-th*95-om*6)/fps-ax[0]*.045+ax[1]*.012; th+=om/fps*8; th=max(-18,min(18,th))
        if n not in N: continue
        x,y,h=L['fak']; ach=L['id'] in ACH6; kg=naar(kleurgoed(L['im'],hy)); im=L['im']; m=armvoor(L,k[0])|(np.zeros(im.shape[:2],bool) if ach else L['vin'])
        kx,ky=g(*k); fx,fy=g(x,y); vi=naar(kleurgoed(im,hy),m); i=len(uit); ach or schoonvuist(kg,vi,fx,fy,h); cv2.imwrite(f'sp/f/x{i}.png',kg); cv2.imwrite(f'sp/f/x{i}_v.png',vi)
        # de mond: links onder in het hoofd, net als bak.py
        q=kg[...,3]>120; top=np.where(q.any(1))[0]; hoofd=None; 
        best=[r for r in range(top[0]+15,top[0]+40)]; hoofdx=None
        uit.append(dict(orig=i,id=f'x{i}',t=round((n-(START-1))/30,4),voor=[],vim=1,fist=[fx,fy],a=h,k=fk(L['id']),achter=bool(ach),mond=None,kal=dict(p=[kx,ky],r=-6+th,a='dicht',achter=False,g=[71,70]),heup=g(hx,hy),n=n,top=int(top[0])))
    G=[cv2.imread(f"sp/f/{f['id']}.png",-1) for f in uit]; gr=lambda q:(q[...,:3].max(2)*(q[...,3]/255.)+130*(1-q[...,3]/255.)).astype(np.uint8)
    vb=[]
    for i,cx,ty in ((0,220,80),(min(range(len(uit)),key=lambda j:abs(uit[j]['n']-50)),0,0),(min(range(len(uit)),key=lambda j:abs(uit[j]['n']-90)),0,0)):
        if not cx:            # de bovenkant en het midden van zijn schedel: de brede kap van 46 tot 54
            for y in range(70,130):
                r=np.where(G[i][y,:,3]>120)[0]; st=[z for z in np.split(r,np.where(np.diff(r)>1)[0]+1) if len(z)]; ok=[z for z in st if 44<=len(z)<=56 and z.min()>150]
                if ok: cx=int(ok[0].mean()); ty=y-14; break
        if i and uit[i]['n']<80: cx+=5; ty+=11
        elif i: cx+=1; ty+=3
        vb.append((gr(G[i])[ty+4:ty+44,cx-26:cx+26],cx,ty,i))
    for f,q in zip(uit,G):
        b=max((lambda r:(r[1],r[3]))(cv2.minMaxLoc(cv2.matchTemplate(gr(q)[50:180,150:300],t,cv2.TM_CCOEFF_NORMED))) for t,_,_,_ in vb); f['mond']=[b[1][0]+150+26-22,b[1][1]+50-4+42]; f['zeker']=round(b[0],2)
    print('laagste zekerheid',min(f['zeker'] for f in uit),[f['mond'] for f in uit][::8])
    goed=[j for j,f in enumerate(uit) if f['zeker']>.93]
    for a in(0,1):
        w=np.interp(range(len(uit)),goed,[uit[j]['mond'][a] for j in goed])
        for f,z in zip(uit,w): f['mond'][a]=round(float(z),1)
    # de kap van zijn schedel terug waar de groene stok erdoorheen liep
    kap=[]; d=G[0]; m0=uit[0]['mond']
    for f,q in zip(uit,G):
        if f['n'] not in KAP: continue
        ox,oy=round(f['mond'][0]-m0[0]),round(f['mond'][1]-m0[1]); D=np.roll(d,(oy,ox),(0,1)); t=80+oy; z=np.zeros(q.shape[:2],bool); z[max(0,t-3):t+17,220+ox-28:220+ox+28]=True
        q[z]=0; n=z&(D[...,3]>0); q[n]=D[n]; cv2.imwrite(f"sp/f/{f['id']}.png",q); kap.append(f['orig'])
    print('kap hersteld',kap)
    json.dump(dict(flex=uit),open('sp/part_flex.json','w')); print(len(uit),'beelden; raak',(raak-START+1)/30,'eind',(RUST-START+1)/30+.03)
