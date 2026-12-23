import cv2,numpy as np,json,math
D=json.load(open('uit/deel.json'))
def adem(k,naam,n,A,y0,y1,sx=0.):
    '''borst en hoofd rijzen mee met de adem; onder y1 staat alles stil'''
    b=cv2.imread(f'uit/f/{k}.png',-1).astype(np.float32); b[...,:3]*=b[...,3:]/255; Y,X=np.mgrid[:560,:600].astype(np.float32); f=np.clip((y1-Y)/(y1-y0),0,1); f=f*f*(3-2*f); e=D[k]; L=[]
    for i in range(n):
        t=i/n; u=.5-.5*math.cos(2*math.pi*t); d=A*u; h=sx*math.sin(2*math.pi*t)
        w=cv2.remap(b,X-h*f,Y+d*f,cv2.INTER_CUBIC).clip(0,255); o=w.copy(); o[...,:3]=(o[...,:3]/np.maximum(o[...,3:],1)*255).clip(0,255); idn=f'{naam}{i:02d}'; cv2.imwrite(f'uit/f/{idn}.png',o.astype(np.uint8))
        g=lambda y:float(np.interp(y,Y[:,0],f[:,0])); q=json.loads(json.dumps(e)); q['id']=idn
        fx,fy=q['fist']; q['fist']=[fx+h*g(fy),fy-d*g(fy)]; q['a']=e['a']+.9*math.sin(2*math.pi*t+.6)
        p=q['kal']['p']; q['kal']['p']=[p[0]+h*g(p[1]),p[1]-d*g(p[1])]; q['kal']['r']=e['kal']['r']+.8*math.sin(2*math.pi*t)
        for s in q['voor']:
            for z in s['p']: y=z[1]*560; z[0]+=h*g(y)/600; z[1]-=d*g(y)/560
        L.append(q)
    return L
S={'laag':adem('laag','lg',10,3.2,330,455),'rust':adem('n1','ru',14,3.0,230,420,.8)}
json.dump(S,open('uit/adem.json','w'))
