import sys,numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/amir/tools/krijgsheer')
from boven import riem
K='/home/claude/amir/karakters/amir/krijgsheer'; S='stapslag'
ORIG='/home/claude/amir/karakters/amir/stokken/bron/lijf/%s_%02d.png'
L=lambda p: np.array(Image.open(p).convert('RGBA'))
src={n:L('%s/bron/voor_benenvast/%s_%02d.png'%(K,S,n)) if n>=19 else L('%s/hulp/%s/%s_%02d.png'%(K,S,S,n)) for n in range(17,28)}
orig={n:L(ORIG%(S,n))[...,3]>128 for n in range(17,28)}
CUT=176
def fit(b,n):
    best=None; ob=orig[b]; on=orig[n]
    for dy in range(-6,7):
        for dx in range(-10,11):
            sh=np.roll(np.roll(ob,dy,0),dx,1); v=(sh[CUT:]&on[CUT:]).sum()/(sh[CUT:]|on[CUT:]).sum()
            if best is None or v>best[0]: best=(v,dx,dy)
    return best
iou=lambda a,b:(a&b).sum()/max((a|b).sum(),1)
F=list(range(19,28)); cand={}
for n in F:
    cand[n]=[]
    for b in F:
        v,dx,dy=fit(b,n); m=np.roll(np.roll(src[b][...,3]>128,dy,0),dx,1)[CUT:]
        cand[n].append((b,dx,dy,m,1-iou(m,orig[n][CUT:])))
# DP; frame 18 fixed own
prevm=(src[18][...,3]>128)[CUT:]
cost={}; back={}
for k,n in enumerate(F):
    for ci,(b,dx,dy,m,fid) in enumerate(cand[n]):
        if k==0:
            t=abs(iou(prevm,m)-iou(orig[18][CUT:],orig[n][CUT:])); cost[(n,ci)]=fid+2*t; back[(n,ci)]=None
        else:
            p=F[k-1]; best=None
            for pj,(pb,_,_,pm,_) in enumerate(cand[p]):
                t=abs(iou(pm,m)-iou(orig[p][CUT:],orig[n][CUT:])); c=cost[(p,pj)]+fid+2*t
                if best is None or c<best[0]: best=(c,pj)
            cost[(n,ci)]=best[0]; back[(n,ci)]=best[1]
n=F[-1]; ci=min(range(len(cand[n])),key=lambda c:cost[(n,c)]); keuze={}
for k in range(len(F)-1,-1,-1):
    n=F[k]; keuze[n]=cand[n][ci][:3]; ci=back[(n,ci)]
print(keuze)
