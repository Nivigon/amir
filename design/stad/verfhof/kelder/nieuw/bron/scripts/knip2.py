import sys,glob,numpy as np
sys.path.insert(0,'/home/user/amir/tools')
from PIL import Image
from scipy import ndimage as ndi
from jasusi_herstel_inzet import key
from jasusi_kaftan import kleur
import cv2;M=np.load('M.npy')*2;R=[cv2.cvtColor(cv2.warpAffine(cv2.imread(f'v/{int(i)+1:03d}.png'),M,(512,720),flags=cv2.INTER_CUBIC),4) for i in np.load('volg.npy')]
ref=np.array(Image.open('/home/user/amir/enemies/jasusi/groet/groet_000.png').convert('RGBA'));rm=ref[...,3]>128
def doe(f):
    a,_=key(f);b=a.astype(int);gr=(b[...,1]>b[...,0]+14)&(b[...,1]>b[...,2]+14)&(b[...,3]>60)
    gr=ndi.binary_opening(gr,iterations=1);gr[:,:300]=0
    if gr.any():
        d=ndi.binary_dilation(gr,iterations=8)
        a[d,3]=0
    g2=(a[...,1].astype(int)>np.maximum(a[...,0],a[...,2]).astype(int)+6)
    a[...,1]=np.where(g2,np.maximum(a[...,0],a[...,2]),a[...,1])
    l,n=ndi.label(a[...,3]>40);sz=ndi.sum(a[...,3]>40,l,range(1,n+1));k=1+int(np.argmax(sz));a[ndi.binary_dilation(l==k,iterations=2)==0,3]=0
    return a
A=[doe(f) for f in R]
def bb(m): y,x=np.where(m);return x.min(),x.max(),y.min(),y.max()
m0=bb(A[0][...,3]>128);r=bb(rm);print(m0,r)
best=(0,)
for k in np.arange(.44,.51,.0025):
    im=np.array(Image.fromarray(A[0]).resize((round(512*k),round(720*k)),Image.LANCZOS))[...,3]>128
    b=bb(im)
    for dx in range(-4,5):
        tx,ty=r[1]-b[1]+dx-0,r[3]-b[3];c=np.zeros((464,464),bool);h,w=im.shape
        y1=min(464,ty+h);c[ty:y1,tx:tx+w]=im[:y1-ty]
        s=(c&rm).sum()/(c|rm).sum()
        if s>best[0]:best=(s,k,tx,ty)
print(best);s,k,tx,ty=best
sheet=Image.new('RGB',(2000,1400),(120,120,120))
for i,a in enumerate(A):
    im=Image.fromarray(a).resize((round(512*k),round(720*k)),Image.LANCZOS);c=Image.new('RGBA',(464,464));c.paste(im,(tx,ty));c,_=kleur(c,True);c.save(f'rd2/roddel_{i:03d}.png')
    if i%6 in(0,3) : 
        j=i//3;q=c.crop((100,60,340,430));sheet.paste(q,((j%8)*245,(j//8)*375),q)
g=Image.fromarray(ref).crop((100,60,340,430));sheet.paste(g,(4*245,2*375),g)
sheet.save('../z.png')
