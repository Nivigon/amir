import json,os,shutil,cv2,numpy as np,sys
sys.argv=['x']; src=open('neer.py').read(); exec(src[src.index('import cv2'):src.index('L=[]; n=0')])
A=json.load(open('uit/adem.json')); N=json.load(open('uit/neer.json')); os.makedirs('bk/f',exist_ok=True)
S={}
S['sluip']=[D['s%02d'%i] for i in range(14)]
S['laag']=A['laag']; S['rust']=A['rust']; S['neer']=N
S['ren']=[D['r%02d'%i] for i in range(1,13)]
S['sprong']=[D['n1']]+[D[f'j{i}'] for i in range(1,7)]
S['renslag']=[D[k] for k in('r04','k1','k2','k3','r10')]
f=dict(D['fo']); f['mond']=[0,0]; S['fontein']=[D['n2'],f]
# bukken: acht beelden zoals het origineel, met tussenbeelden
B=[]
def tb(a,b,u,n):
    p=tussen(pm(rd(a)),pm(rd(b)),u); p[...,:3]=(p[...,:3]/np.maximum(p[...,3:],1)*255).clip(0,255); cv2.imwrite(f'uit/f/{n}.png',p.astype(np.uint8)); e=json.loads(json.dumps(D[a if u<.5 else b])); e['id']=n; x,y=D[a],D[b]
    e['fist']=[x['fist'][i]*(1-u)+y['fist'][i]*u for i in(0,1)]; e['kal']['p']=[x['kal']['p'][i]*(1-u)+y['kal']['p'][i]*u for i in(0,1)]; dx,dy=[e['fist'][i]-(x if u<.5 else y)['fist'][i] for i in(0,1)]
    for s in e['voor']:
        for z in s['p']: z[0]+=dx/600; z[1]+=dy/560
    return e
B=[D['n1'],D['n2'],D['n3'],D['n4'],tb('n4','n8',.35,'b4'),tb('n4','n8',.6,'b5'),tb('n4','n8',.82,'b6'),D['n8']]
S['buk']=B
for n,L in S.items():
    L=[dict(e,orig=i,liftY=0.,rootX=0.) for i,e in enumerate(L)]
    if n=='fontein':
        im=cv2.imread('uit/f/fo.png',-1); L[1]['mond']=[306.,157.]
    for e in L: shutil.copy(f"uit/f/{e['id']}.png",f"bk/f/{e['id']}.png")
    json.dump({n:L},open(f'bk/part_{n}.json','w'))
import film
V=[film.op(film.beeld(e,i))[60:530] for i,e in enumerate(B)]+[film.op(film.beeld(e,i))[60:530] for i,e in enumerate(S['laag'][::3]+S['rust'][::4])]
cv2.imwrite('uit/kijk_b.jpg',cv2.resize(np.vstack([np.hstack(V[:8]),np.hstack(V[8:16])]) ,None,fx=.5,fy=.5,interpolation=3))
