import numpy as np
from PIL import Image
from scipy import ndimage as nd
G='grok/';R='/home/user/nivigon/amir/design/stad/'
def rgb(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
def rgba(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def key(a,lo=.22,hi=.5):                      # magenta weg, ook de donkere rand
    r,g,b=a[...,0],a[...,1],a[...,2];mx=np.maximum(np.maximum(r,b),1)
    m=(np.minimum(r,b)-g)/mx;t=np.clip((m-lo)/(hi-lo),0,1);al=1-t*t*(3-2*t)
    al=np.minimum(al,nd.grey_erosion(al,size=(3,3)))
    dicht=nd.binary_dilation(m>lo,iterations=9)   # ontkleuren alleen vlak bij de sleutel
    b2=np.where(dicht,np.minimum(b,g*.8),b);r2=np.where(dicht,np.minimum(r,g*1.65),r)
    return np.dstack([r2,g,b2,al*255])
def snede(A,B,f=5):                           # A links, B rechts, zelfde maat (overlap): kleinste fout naad
    e=((A[...,:3]-B[...,:3])**2).sum(2);e=nd.gaussian_filter(e,1.5);h,w=e.shape;c=e.copy()
    for y in range(1,h):
        p=np.pad(c[y-1],1,constant_values=1e18);c[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    x=int(c[-1].argmin());pad=np.zeros(h,int);pad[-1]=x
    for y in range(h-2,-1,-1):
        l=max(0,x-1);x=l+int(c[y,l:x+2].argmin());pad[y]=x
    t=np.clip((np.arange(w)[None]-pad[:,None])/f+.5,0,1)[...,None]
    return A*(1-t)+B*t
def tegel(a,ov): 
    w=a.shape[1];s=snede(a[:,w-ov:],a[:,:ov]);return np.concatenate([s,a[:,ov:w-ov]],1)
def koppel(a,b,ov): return np.concatenate([a[:,:-ov],snede(a[:,-ov:],b[:,:ov]),b[:,ov:]],1)
def schaal(a,s,s2=None):
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));return np.asarray(im.resize((max(1,round(a.shape[1]*s)),max(1,round(a.shape[0]*(s2 or s)))),Image.LANCZOS)).astype(np.float32)
def rij(t,w,off=0): return np.take(t,(np.arange(w)+off)%t.shape[1],1)
def vol(a): return np.dstack([a,np.full(a.shape[:2],255,np.float32)]) if a.shape[2]==3 else a
def leg(D,p,x,y):                             # over elkaar (niet voorvermenigvuldigd)
    p=vol(p);x=int(round(x));y=int(round(y));H,W=D.shape[:2];h,w=p.shape[:2]
    x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0: return
    q=p[y0-y:y1-y,x0-x:x1-x];d=D[y0:y1,x0:x1];a=q[...,3:]/255;b=d[...,3:]/255;o=a+b*(1-a)
    d[...,:3]=np.where(o>0,(q[...,:3]*a+d[...,:3]*b*(1-a))/np.maximum(o,1e-4),0);d[...,3:]=o*255
def vlek(H,W,x,y,rx,ry):                      # zachte plek 0..1
    Y,X=np.ogrid[:H,:W];d=np.sqrt(((X-x)/rx)**2+((Y-y)/ry)**2);t=np.clip(1-d,0,1);return (t*t*(3-2*t)).astype(np.float32)
def bewaar(a,p): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(p,**({'quality':96,'method':6} if p.endswith('webp') else {}))
def rustig(a,r=4,mix=.75):                    # Kuwahara (tools/kar_stijlfilter.py): korrel weg, randen scherp
    f=a[...,:3].astype(np.float32);k=r+1;m=np.dstack([nd.uniform_filter(f[...,i],k) for i in range(3)]);v=(np.dstack([nd.uniform_filter(f[...,i]**2,k) for i in range(3)])-m*m).sum(2)
    b=np.full(v.shape,1e12,np.float32);o=np.zeros_like(f);h=r//2
    for dy in(-h,h):
        for dx in(-h,h):
            M=np.roll(m,(dy,dx),(0,1));V=np.roll(v,(dy,dx),(0,1));s=V<b;b[s]=V[s];o[s]=M[s]
    q=a.copy();q[...,:3]=f*(1-mix)+o*mix;return q
