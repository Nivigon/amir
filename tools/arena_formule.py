#!/usr/bin/env python3
"""Leidt de formule af waarmee het spel de kracht van een Survival-ronde schat uit de lobby (notities/arena-levels.md):
kracht = exp(a[N] + b[N] * ln(som van gewicht) + teg * ln(tegelijk / 10) + tus * ln(tussen / 1,5)).

    node tools/arena_sim.js --lobby 300 1 /tmp/lobby.json && python3 tools/arena_formule.py /tmp/lobby.json
Schrijft tools/arena_formule.json. Een kwart van de lobby's blijft eerst buiten de fit, om de fout eerlijk te meten.
"""
import json, os, sys
import numpy as np
D=json.load(open(sys.argv[1]));U=['hyena','groen','zwart','knock','bandiet','elite','chaser','schb_m','schb_g','krb','zweep','kooi','fosfor','krb_h','scorp']
D=[d for d in D if 0.08<d['k']<30]
X=np.array([[d['c'].get(u,0) for u in U] for d in D]);N=np.array([d['N'] for d in D]);y=np.log([d['k'] for d in D])
te=np.log(np.array([d['teg'] for d in D])/10);tu=np.log(np.array([d['tus'] for d in D])/1.5)
nu=len(U);p=np.concatenate([np.log([1.8,.3,3.1,.5,6.7,10.7,7.1,9,5.8,4.7,4.7,3.4,.5,10.3,1.6]),[-2.5]*4,[.6]*4,[0,0]])
prior=p.copy()
def f(p,X=X,N=N,te=te,tu=tu):
    P=X@np.exp(p[:nu]);b=p[nu+4:nu+8][N-1];return p[nu:nu+4][N-1]+b*np.log(P)+p[nu+8]*te+p[nu+9]*tu
reg=np.concatenate([np.full(nu,.15),np.zeros(4),np.zeros(6)])
def res(p):return np.concatenate([f(p)-y,reg*(p-prior)])
tr=np.random.default_rng(1).random(len(y))>.25
def fit(idx):
    q=prior.copy();lam=1e-2
    def rr(q):r=f(q)-y;return np.concatenate([r[idx],reg*(q-prior)])
    r=rr(q)
    for _ in range(200):
        J=np.array([(rr(q+1e-5*np.eye(len(q))[i])-r)/1e-5 for i in range(len(q))]).T
        d=np.linalg.solve(J.T@J+lam*np.eye(len(q)),-J.T@r);n=rr(q+d)
        if n@n<r@r:
            if r@r-n@n<1e-9:break
            q=q+d;r=n;lam*=.4
        else:lam*=4
    return q
q=fit(tr);e=(f(q)-y)[~tr];print('buiten de fit: mediaan fout %.1f%%, 90%% binnen %.1f%%'%(100*np.median(abs(e)),100*np.quantile(abs(e),.9)))
q=fit(np.ones(len(y),bool))
F=dict(gewicht={u:round(float(np.exp(q[i])),2) for i,u in enumerate(U)},a=[round(float(v),3) for v in q[nu:nu+4]],b=[round(float(v),3) for v in q[nu+4:nu+8]],teg=round(float(q[nu+8]),3),tus=round(float(q[nu+9]),3))
F['gewicht']['reinier']=15.2;F['gewicht']['kooi_d']=round(F['gewicht']['kooi']*1.4,2)
print(F);json.dump(F,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arena_formule.json'),'w'))
