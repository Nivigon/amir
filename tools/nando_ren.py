#!/usr/bin/env python3
"""N'dondo: de ren (ren1, beelden h10 enz.; 2-1-2027). In de Grok-clip duurt een ronde van twee passen 9,6 beelden, en hij rent er vijftien. Elke
ronde valt dus net ergens anders, en samen geven ze veel meer verschillende beelden dan een ronde alleen: hier twintig, op volgorde van
de pas, zonder nieuwe Grok-clip. Dit script knipt ze uit, kleurt de blauwe laarzen, legt zijn eigen zwaard in zijn vuist, en zet de
beelden, de lijn van het blad en de hoogte (beide passen dezelfde golf) in enemies/nando/nando.json. Heeft ffmpeg en scipy nodig.
python3 tools/nando_ren.py            daarna python3 tools/gen-offline-manifest.py"""
import glob,json,math,os,subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','enemies','nando');J=os.path.join(R,'nando.json')
D=json.loads(open(J,encoding='utf-8').read());S=D['schaal'];A=D['fig']/1.5
zw=Image.open(os.path.join(R,'zwaard.png')).convert('RGBA');PL,SC=134,.83          # de stootplaat in zwaard.png en de maat op de beelden
# de clipbeelden, op volgorde van de pas; beelden met een half been of een vlek zijn overgeslagen
P=[10,30,100,79,41,90,32,3,119,4, 92,140,131,84,74,55,123,143,124,134]
MS,DX,DY=64,-55,54                                                                  # per beeld; de ronde duurt even lang als de oude (9 keer 143 ms)
f=subprocess.run(['ffmpeg','-v','error','-i',glob.glob(os.path.join(R,'bron/grok/3_clips/rennen_grok_*.mp4'))[0],'-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True,check=True).stdout
v=np.frombuffer(f,np.uint8).reshape(-1,704,1280,3)
Z=.74
def sleutel(c):
    f=c.astype(float);r,g,b=f[...,0],f[...,1],f[...,2]
    a=1-np.clip((np.minimum(r,b)-g)/240,0,1)
    a=np.clip((a-.10)/.75,0,1)
    C=(f-(1-a[...,None])*np.array([255,0,255]))/np.maximum(a[...,None],.15);C=np.clip(C,0,255)
    lb,n=nd.label(a>.3);s=nd.sum(a>.3,lb,range(1,n+1));k=nd.binary_dilation(lb==1+int(np.argmax(s)),iterations=2);a=a*k
    # randpixels: kleur van binnenuit, donkerder, zonder roze zweem
    vast=(a>.97)&nd.binary_erosion(a>.97,iterations=1);i=nd.distance_transform_edt(~vast,return_distances=False,return_indices=True)
    bin_=C[i[0],i[1]];zw=np.clip(np.minimum(C[...,0],C[...,2])-C[...,1],0,None)
    w=np.clip(zw/25,0,1)[...,None]*(~vast)[...,None]
    return C*(1-w)+bin_*.55*w,a
def laars(C,a):
    r,g,b=C[...,0],C[...,1],C[...,2];H=C.shape[0];yy=np.arange(H)[:,None]*np.ones(C.shape[1])
    bl=(b-r>45)&(a>.3)&(yy>340);bl=nd.binary_opening(bl,iterations=1)
    near=nd.binary_dilation(bl,iterations=7)
    vol=nd.binary_fill_holes(nd.binary_closing(bl,iterations=6))
    lum=.3*r+.59*g+.11*b
    # leerkleur uit de bestaande beelden: licht -> bruin
    X=[0,40,80,105,130,170];R=[18,62,104,126,142,165];G=[10,38,66,82,94,112];B=[6,22,38,47,55,70]
    L=np.stack([np.interp(lum,X,q) for q in(R,G,B)],-1)
    blauwig=(b>r-5)&(vol|near)                                  # leer en de blauwe zweem eromheen
    groen=(g>r+6)&(vol|near)
    w=nd.gaussian_filter((blauwig|groen).astype(float),.6)
    w=np.maximum(w,(blauwig|groen))[...,None]
    O=C*(1-w)+L*w
    # veters (geel, op of vlak bij de laars): touw
    ve=(vol|nd.binary_dilation(bl,iterations=3))&~blauwig&(r>95)&(g>85)&(b<g-35)&(r-b>60)
    l2=np.clip(lum/150,.25,1)[...,None];O=np.where(ve[...,None],np.array([150,118,76])*l2,O)
    # broek: groengele vlekken terug naar zand
    wijd=nd.binary_dilation(bl,iterations=16)
    roze=wijd&(a>.15)&(((r>g+18)&(b>g-12)&(r>95))|((g>r+4)&(O[...,1]>O[...,0]-4)))
    roze=nd.binary_dilation(roze,iterations=1)&wijd&(a>.15)&~blauwig&(r>70)|roze
    O=np.where(roze[...,None],np.array([140,106,66])*np.clip(lum/150,.3,1)[...,None],O)
    br=(yy>300)&~vol&~roze&(r>45)&(a>.4)&(r-b>8)
    l=np.clip(lum,0,255);zand=np.stack([l*1.22,l*.955,l*.64],-1)
    q=g/np.maximum(r,1)
    m=np.clip((q-np.where(lum>90,.60,.66))/.07,0,1)*br;m=nd.gaussian_filter(m,1)[...,None]*br[...,None]*.9
    return O*(1-m)+zand*m,bl
def groen(C,a):
    r,g,b=C[...,0],C[...,1],C[...,2];m=(g>r+35)&(g>b+30)&(a>.3);m[340:]=0;m[:,:700]=0
    return m
def info(n):
    C,a=sleutel(v[n]);m=groen(C,a);lb,k=nd.label(nd.binary_dilation(m,iterations=1));s=nd.sum(m,lb,range(1,k+1));bl=lb==1+int(np.argmax(s));y,x=np.where(m&bl)
    q=np.stack([x,y],1).astype(float);c=q.mean(0);u=np.linalg.svd(q-c,full_matrices=False)[2][0];u*=np.sign(u[0]);p=(q-c)@u
    return C,a,m,c+u*p.min(),c+u*p.max()
def doe(n):
    C,a=sleutel(v[n]);_,_,m,p0,p1=info(n);O,_=laars(C,a)
    huid=(C[...,0]>C[...,1]+12)&(C[...,0]>60)
    weg=nd.binary_dilation(m,iterations=5)&~huid|nd.binary_dilation(m,iterations=1);a=a*(1-weg)
    # losse restjes van de groene kling
    lb,k=nd.label(a>.2);s=nd.sum(a>.2,lb,range(1,k+1));a=a*nd.binary_dilation(lb==1+int(np.argmax(s)),iterations=2)
    # rand: gladder, met de donkere lijn die hij in zijn andere beelden ook heeft
    a=np.clip(nd.gaussian_filter(a,.8)*1.15-.08,0,1);af=nd.distance_transform_edt(a>.5);lijn=np.clip((3.2-af)/2.2,0,1);O=O*(1-.62*lijn)[...,None]
    px=np.dstack([np.clip(O,0,255)*a[...,None],a*255])
    # verkleinen met voorvermenigvuldigde kleur
    W,H=round(1280*Z),round(704*Z)
    k=[np.array(Image.fromarray(px[...,i].astype('float32')).resize((W,H),Image.LANCZOS)) for i in range(4)]
    al=np.clip(k[3],0,255);rgb=np.stack([np.clip(k[i]/np.maximum(al/255,.02),0,255) for i in range(3)],-1)
    lijf=Image.fromarray(np.dstack([rgb,al]).round().astype('uint8'),'RGBA')
    u=(p1-p0)/np.linalg.norm(p1-p0);hk=math.atan2(u[1],u[0]);b0=p0*Z+np.array([9.8,3.5])     # stootplaat, in maten van het beeld (x al -8)
    doek=Image.new('RGBA',(W+100,H));z=zw.transpose(Image.FLIP_LEFT_RIGHT).resize((round(zw.width*SC*2),round(zw.height*SC*2)),Image.LANCZOS)
    veld=Image.new('RGBA',(1200,1200));px0=(zw.width-PL)*SC*2;veld.alpha_composite(z,(round(600-px0),600-z.height//2))
    veld=veld.rotate(-math.degrees(hk),Image.BICUBIC).resize((600,600),Image.LANCZOS)
    doek.paste(veld,(round(b0[0]+8-300),round(b0[1]-300)))
    doek.alpha_composite(lijf,(0,0))
    bb=doek.getchannel('A').point(lambda q:255 if q>8 else 0).getbbox();uit=doek.crop(bb);uit.save(os.path.join(R,'beeld',f'h{n}.webp'),quality=90,method=6)
    t=b0+u*PL*SC;la=np.array(lijf)[...,3];y=np.where((la>128).sum(1)>2)[0]
    return n,[bb[0]-8,bb[1],uit.width,uit.height],[round(float(q)/S,1) for q in(*b0,*t)],int(y[0]),int(y[-1])
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:U=list(e.map(doe,P))
    vt=[(D['ground']-DY-r[4]/S-2.5)/A for r in U];kr=[(D['ground']-DY-r[3]/S-2.5)/A for r in U];lijst=[]
    for i,r in enumerate(U):                     # zijn hoofd bepaalt de hoogte, en een voet die staat, staat op de grond
        dh=(kr[i]+kr[(i+10)%20])/2-kr[i]
        if vt[i]<.03:dh=min(max(dh,.002-vt[i]),.016-vt[i])
        lijst.append([f'h{r[0]}',MS,DX,round(DY-dh*A,1)]);D['beeld'][f'h{r[0]}']=r[1];D['blad'][f'h{r[0]}']=r[2]
        print(lijst[-1],'voet',round(vt[i]+dh,3),'hoofd',round(kr[i]+dh,3))
    D['anims']['ren1']=lijst
    open(J,'w',encoding='utf-8').write(json.dumps(D,ensure_ascii=False,separators=(',',':')))
