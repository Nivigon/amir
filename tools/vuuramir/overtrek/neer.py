'''de val: sleutelbeelden plus tussenbeelden (beweging per pixel, elk punt uit een van beide buren, dus geen dubbelbeeld)'''
import cv2,numpy as np,json
D=json.load(open('uit/deel.json')); KEY=['d00','d03','d08','d10','d12','d13','d15','d24','d33','d42','d45','d54']; T=[0,.13,.34,.45,.55,.63,.80,1.10,1.42,1.76,1.94,2.2]
rd=lambda k:cv2.imread(f'uit/f/{k}.png',-1).astype(np.float32)
def pm(b): b=b.copy(); b[...,:3]*=b[...,3:]/255; return b
Y,X=np.mgrid[:560,:600].astype(np.float32)
def grijs(p): g=p[...,:3]+np.array([200,40,200.])*(1-p[...,3:]/255); return g.astype(np.uint8)
def flow(a,b):
    f=np.zeros((560,600,2),np.float32); ga,gb=[cv2.cvtColor(grijs(q),cv2.COLOR_BGR2GRAY) for q in(a,b)]
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setUseSpatialPropagation(True); return cv2.GaussianBlur(d.calc(ga,gb,None),(0,0),5)
def tussen(a,b,t):
    fa,fb=flow(a,b),flow(b,a); wa=cv2.remap(a,X-t*fa[...,0],Y-t*fa[...,1],cv2.INTER_CUBIC); wb=cv2.remap(b,X-(1-t)*fb[...,0],Y-(1-t)*fb[...,1],cv2.INTER_CUBIC)
    return (wa if t<.5 else wb).clip(0,255)
L=[]; n=0
def zet(p,t,basis):
    global n
    o=p.copy(); o[...,:3]=(o[...,:3]/np.maximum(o[...,3:],1)*255).clip(0,255); i=f'ne{n:02d}'; cv2.imwrite(f'uit/f/{i}.png',o.astype(np.uint8)); e=json.loads(json.dumps(D[basis])); e.update(id=i,t=round(t,3)); L.append(e); n+=1
G=json.loads(open('uit/deel.json').read())
for i,k in enumerate(KEY):
    a=pm(rd(k)); zet(a,T[i],k)
    if i+1<len(KEY):
        b=pm(rd(KEY[i+1])); m=max(1,round((T[i+1]-T[i])/.07))
        for q in range(1,m):
            u=q/m; zet(tussen(a,b,u),T[i]+(T[i+1]-T[i])*u,k if u<.5 else KEY[i+1])
# de fakkel valt uit zijn hand en blijft voor hem liggen, de vlam gaat uit
for e in L:
    t=e['t']; v=min(1,t/.36); y=330+150*v*v; b=max(0,1-abs(t-.45)/.09)*9
    e.update(fist=[218-92*v,y-b],a=129+49*v,k=2,achter=True,voor=[],uit=int(t>1.5))
json.dump(L,open('uit/neer.json','w')); print(n,[e['t'] for e in L])
import film
V=[film.op(film.beeld(e,i,not e['uit']))[100:530] for i,e in enumerate(L)]
while len(V)%8: V.append(V[0]*0)
cv2.imwrite('uit/kijk_n.jpg',cv2.resize(np.vstack([np.hstack(V[i:i+8]) for i in range(0,len(V),8)]),None,fx=.5,fy=.5,interpolation=3))
