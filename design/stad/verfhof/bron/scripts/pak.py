import json,os,shutil,cv2,numpy as np
from stof import laad,op,bew,sch_
G=json.load(open('snij/lagen.json')); L={q['laag']:q for q in G['lagen']}; PA=324; G0=G['G0']
D='zip/amir_verfhof_buiten/'; os.makedirs(D+'hof',exist_ok=True)
for f in('bogen.png','brug_dek.png'): 
    if os.path.exists(D+'brug/'+f): os.remove(D+'brug/'+f)
P=[]
def zet(b,x,y,w,h,laag,**k): P.append(dict(bestand=b,x=round(x/PA,4),y=round((y-G0)/PA,4),b=round(w/PA,4),h=round(h/PA,4),laag=laag,**k))
def heel(l,b,n,**k): q=L[l]; shutil.copy(f'snij/{l}.png',D+b); zet(b,q['x'],q['y'],q['b'],q['h'],n,**k)
def snee(l,b,x0,x1,n=None):
    q=L[l]; o=cv2.imread(f'snij/{l}.png',-1)[:,x0-q['x']:x1-q['x']]; assert o.shape[1]==x1-x0,(b,o.shape); cv2.imwrite(D+b,o)
    if n is not None: zet(b,x0,q['y'],x1-x0,q['h'],n)
def rij(l,b,x0,x1,t,n,**k):         # herhaal a en b om en om
    q=L[l]; bl=[f'{b}_a.png',f'{b}_b.png']
    for i in(0,1): snee(l,bl[i],x0+i*t,x0+(i+1)*t)
    P.append(dict(herhaal=bl,x=round(x0/PA,4),tot=round(x1/PA,4),y=round((q['y']-G0)/PA,4),b=round(t/PA,4),h=round(q['h']/PA,4),laag=n,**k))
xs=np.linspace(345,5605,4).astype(int)
for i in range(3): snee('hof_vloer',f'hof/hof_vloer_{i+1}.png',xs[i],xs[i+1],1)
q=L['achterhof']; zet('brug/achterhof.png',q['x'],q['y'],q['b'],q['h'],2,nacht='brug/achterhof_nacht.png')
heel('bogen','brug/bogen.png',3)
for n in('hof_muur_links','hof_muur_rechts'): heel(n,f'hof/{n}.png',3)
q=L['_schaduw_brug']; [snee('_schaduw_brug',f'brug/schaduw_onder_brug_{i+1}.png',q['x']+i*1604,q['x']+(i+1)*1604,4) for i in range(3)]
heel('hof_deurblok','hof/hof_deurblok.png',5); heel('hof_deur_dicht','hof/hof_deur_dicht.png',6,open='hof/hof_deur_open.png',blad='hof/hof_deur_blad.png')
for n in('open','blad'): shutil.copy(f'snij/hof_deur_{n}.png',D+'hof/')
heel('hof_luikblok','hof/hof_luikblok.png',5); heel('kelderluik_dicht','hof/kelderluik_dicht.png',6)
shutil.copy('snij/_put_schaduw_451.png',D+'putten/put_schaduw.png')
for q in G['lagen']:
    if q['laag'].startswith('_put_schaduw'): zet('putten/put_schaduw.png',q['x'],q['y'],q['b'],q['h'],7)
    if q['laag'].startswith('put:'):
        for f in q['laag'][4:].split('+'): zet(f'putten/{f}.png',q['x'],q['y'],q['b'],q['h'],8)
T=1576; rij('hof_voorrand','hof/hof_voorrand',0,G['BW'],T,9); rij('brug_balken','brug/brug_balken',369+0,5581,T,10)
ST=cv2.imread('sp/design_stad_straat.png',-1).shape[1]; SN=laadb=int(round(ST*324/318)); k=int(np.ceil(400/SN)); print('straat',SN)
q=L['brug_straat']; snee('brug_straat','brug/brug_straat.png',k*SN,(k+1)*SN); P.append(dict(herhaal=['brug/brug_straat.png'],x=round(369/PA,4),tot=round(5581/PA,4),fase=0,y=0,b=round(SN/PA,4),h=round(q['h']/PA,4),laag=11))
rij('brug_borstwering','brug/brug_borstwering',652,G['BW']-652,T,12)
# gebouwen, met aankleding
heel('_voet_toren','aankleding/schaduw_voet_toren.png',12.2); heel('_voet_tempel','aankleding/schaduw_voet_tempel.png',12.2)
f=G['toren_f']; tx,ty=G['tx'],G0+24-1637*f; zet('verftoren.png',tx,ty,830*f,1637*f,13)
A='aankleding/'; sh=lambda n:cv2.imread(D+A+n+'.png',-1).shape; pa=343/1.2
def bij(n,x,y,w,ox,oy,f,l): h,b=sh(n)[:2]; zet(A+n+'.png',ox+x*f,oy+y*f,w*f,h*w/b*f,l)
bij('doekstok',201,622,440,tx,ty,f,14); b=.30*pa
for x,i in zip(np.linspace(237,606-b,4),(1,2,4,6)): bij(f'verfdoek_{i}',round(x),624,b,tx,ty,f,15)
h,w=sh('droogrek')[:2]; w2=w*.92*pa/h; bij('droogrek',421-w2/2,1637-.92*pa-14,w2,tx,ty,f,14)
kx=G['kx']; ky=G0+24-1570; zet('tempel.png',kx,ky,1028,1570,13)
for i,n in enumerate(('links','rechts','kozijn')): zet(f'tempeldeuren/tempeldeur_zon_{n}.png',kx+300,ky+915,398,655,14+(i>1))
h,w=sh('tempel_zon')[:2]; w2=w*.62*324.3/h; bij('tempel_zon',508-w2/2,18-.62*324.3,w2,kx,ky,1,12.5)
h,w=sh('vuurschaal')[:2]; w2=.62*324.3
for c in(205,792): bij('vuurschaal',c-w2/2,1570-h*w2/w,w2,kx,ky,1,16)
for n in('links','rechts'): heel(f'trapwand_{n}',f'hof/trapwand_{n}.png',20,na_amir=True)
U=dict(uitleg='Maten in Amir (1 Amir = 324 px). x vanaf links, y vanaf de achterkant van de straat (0), omlaag is plus. Teken van lage naar hoge laag; Amir komt na laag 16 en voor laag 20.',px_per_amir=PA,breedte=round(G['BW']/PA,3),looplijn=dict(straat=round((G['VOET']+14)/PA,3),hof=round((G['YV']-44-G0)/PA,3),trap_links=[[round((G['trap_x']+x)/PA,3),round(y/PA,3)] for x,y in G['looplijn']],trap_rechts='trap_links gespiegeld: x = breedte - x'),stukken=sorted(P,key=lambda q:q['laag']))
json.dump(U,open(D+'plaatsing.json','w'),indent=1,ensure_ascii=False)
# --- controle: bouw het hele plaatje opnieuw op uit de zip
Z=np.zeros((G['BH'],G['BW'],4),np.float32)
def plak(l): q=L[l]; op(Z,laad(f'snij/{l}.png'),q['x'],q['y'])
plak('_achtergrond'); vlak=0
for s in U['stukken']:
    if s['laag']>=9.5 and vlak==0: plak('_ondergrond_voor'); vlak=1
    if s['laag']>11.5 and vlak==1: plak('_straat_zij'); vlak=2
    if s['laag']==20 and vlak==2: plak('_amir'); vlak=3
    w,h=int(round(s['b']*PA)),int(round(s['h']*PA)); y=s['y']*PA+G0
    for_=s.get('herhaal') or [s['bestand']]; im=[laad(D+b) for b in for_]; im=[i if i.shape[:2]==(h,w) else cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA) for i in im]
    if 'herhaal' in s:
        x0,x1=round(s['x']*PA),round(s['tot']*PA); x=s.get('fase',x0); i=0
        while x<x1:
            a,b=max(0,x0-x),min(w,x1-x)
            if b>a: op(Z,im[i%len(im)][:,a:b],x+a,y)
            x+=w; i+=1
    else: op(Z,im[0],s['x']*PA,y)
C=np.ascontiguousarray(Z[...,:3].clip(0,255).astype(np.uint8)); R=np.load('plaatje.npy'); d=cv2.absdiff(C,R).max(2)
for n,(a,b,c,e) in dict(alles=(0,3060,0,5950),hof=(2110,2770,345,5605),brug=(1890,2146,650,5300)).items(): q=d[a:b,c:e]; print(n,'gemiddeld',round(float(q.mean()),2),'boven 24:',round(float((q>24).mean()*100),2),'%')
cv2.imwrite('snij/verschil.png',cv2.resize((d*4).clip(0,255).astype(np.uint8) if 0 else cv2.convertScaleAbs(d,alpha=4),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA)); np.save('snij/controle.npy',C)
cv2.imwrite('los/verfhof_heel.png',cv2.resize(C[60:2990],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); cv2.imwrite('snij/dicht2.png',cv2.resize(C[1530:2826,3300:5604],(1920,1080),interpolation=cv2.INTER_AREA)); cv2.imwrite('snij/dicht.png',cv2.resize(C[1530:2826,1700:4004],(1920,1080),interpolation=cv2.INTER_AREA))

# proefbeeld voor in het level: straat, brug en hof zonder lucht, en een voor de nacht
for nm in('dag','nacht'):
    Q=np.zeros_like(Z)
    for s in U['stukken']:
        if 12<s['laag']<20 : continue
        w,h=int(round(s['b']*PA)),int(round(s['h']*PA)); y=s['y']*PA+G0; F=s.get('herhaal') or [s['nacht'] if nm=='nacht' and 'nacht' in s else s['bestand']]; im=[laad(D+b) for b in F]; im=[i if i.shape[:2]==(h,w) else cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA) for i in im]
        if 'herhaal' in s:
            x0,x1=round(s['x']*PA),round(s['tot']*PA); x0,x1=max(x0,369),min(x1,5581); x=s.get('fase',0 if 'voorrand' in F[0] else round(s['x']*PA)); i=0
            while x<x1:
                a,b=max(0,x0-x),min(w,x1-x)
                if b>a: op(Q,im[i%len(im)][:,a:b],x+a,y)
                x+=w; i+=1
        else: op(Q,im[0],s['x']*PA,y)
    for i,(a,b) in enumerate(((339,2975),(2975,5611))): bew(f'los/tmp_hof_{nm}_{i}.png',Q[1890:2768,a:b])
# looplijn van de trap die vloeiend aansluit op de straat en op de hof
TWp=G['TW']; q=np.array(G['looplijn'],float); st=(G['VOET']+14); hf=G['YV']-44-G0
def ly(x):
    c=np.interp(x,q[:,0],q[:,1]); a=np.clip((x-70)/225,0,1); a=a*a*(3-2*a); b=np.clip((TWp-60-x)/220,0,1); b=b*b*(3-2*b); return (st*(1-a)+c*a)*b+hf*(1-b)
xs_=sorted(set(list(range(0,TWp,40))+[TWp])); U['looplijn']['trap_links']=[[round((G['trap_x']+x)/PA,3),round(float(ly(x))/PA,3)] for x in xs_]
json.dump(U,open(D+'plaatsing.json','w'),indent=1,ensure_ascii=False)
G["_"]=0; B_=np.load('snij/controle.npy'); Z=np.dstack([B_.astype(np.float32),np.full(B_.shape[:2],255,np.float32)])
import glob
am=laad(glob.glob('nw/*jump__amirjump0staand.png')[0]); ys,x2=np.where(am[...,3]>40); am=am[ys.min():ys.max()+1,x2.min():x2.max()+1]; am=sch_(am,324/am.shape[0])[:,::-1]
for x in(20,170,320,470,640,820,1000,1130): op(Z,am,G['trap_x']+x-am.shape[1]/2,G0+ly(x)+4-am.shape[0])
e=L['trapwand_links']; op(Z,laad('snij/trapwand_links.png'),e['x'],e['y']); cv2.imwrite('snij/looplijn.png',cv2.resize(Z[1530:2826,120:2424,:3].clip(0,255).astype(np.uint8),(1920,1080),interpolation=cv2.INTER_AREA))
print([(p[0],p[1]) for p in U['looplijn']['trap_links']][:6],U['looplijn'])
