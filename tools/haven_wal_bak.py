# De muur met de luifel en het opstapje van de haven (wal.webp en opstap.webp), geknipt uit de Grok-plaat in design/stad/haven/bron/:
#   python3 tools/haven_wal_bak.py design/stad/haven/bron/wal_grok_<id>.jpg <uitmap>
# 314.7 px per Amir, linksboven = (8.7, -0.65)
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
import scipy.ndimage as nd
S=314.7; im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H,W=im.shape[:2]; uit=sys.argv[2]
def vorm(P,z=0.8):
    m=Image.new('L',(W*4,H*4)); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in P],fill=255); m=np.asarray(m.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    return nd.gaussian_filter(m,z)
rug=vorm([(0,322),(540,322),(612,212),(841,206),(841,428),(1224,432),(1224,463),(1160,524),(1122,526),(1108,628),(1060,618),(1000,600),(944,590),(940,526),(931,526),(841,622),(841,880),(888,928),(886,944),(864,985),(842,1056),(0,1056)])
# waar de luifel en het doek aan het water grenzen: water is blauwgroen, hout en leem niet
r,g,b=im[...,0],im[...,1],im[...,2]; water=(g-r>6)&(b-r>4); yy,xx=np.mgrid[:H,:W]; doek=vorm([(944,527),(962,531),(990,535),(1030,537),(1075,535),(1105,528),(1122,526),(1108,628),(1060,618),(1000,600),(946,590)],0)>.5
weg=water&(xx>843)&(yy<770)&~doek; weg=nd.binary_opening(weg,iterations=1); a=rug*(1-np.clip(nd.gaussian_filter(weg.astype(np.float32),.8)*1.3,0,1))
# de bovenrand van de straat loopt zacht over
a[:,:]=a; a[:330,:540]*=np.clip((yy[:330,:540]-318)/12,0,1)
# naar beneden en naar links verlengd (gespiegeld), met een afgebrokkelde rand waar het pleister ophoudt
L=int(1.75*S); O=int(0.75*S)
rgb=np.concatenate([im[:,1:L+1][:,::-1],im],1); al=np.concatenate([a[:,1:L+1][:,::-1],a],1)
rgb=np.concatenate([rgb,rgb[::-1][1:O+1]],0); al=np.concatenate([al,np.repeat(al[-1:],O,0)],0); h,w=al.shape
# onder de drempel gewone baksteen in plaats van een gespiegelde deur
B=im[880:1056,330:578]; B=np.concatenate([B,B[::-1]],0)[:O]; bx=L+614; rgb[H:H+O,bx:bx+248]=B[:O]*np.linspace(.42,.12,O)[:,None,None]; al[H:H+O,bx+248:]=0; al[H:H+O,bx:bx+248]=1; al[H:H+O,bx+214:]=0; q=np.linspace(0,1,70)[:,None]; rgb[H-70:H,bx:bx+300]*=1-.58*q[...,None]
rng=np.random.default_rng(4); n=sum(nd.gaussian_filter(rng.standard_normal((h,w)),s)*s*k for s,k in((60,1),(22,.8),(7,.45),(2.5,.25))); n/=n.std()
X=np.arange(w)[None]/S; m=np.clip(((X-0.62)*2.6+n*.33)*14,0,1); rand=np.clip(((X-0.62)*2.6+n*.33)*3.2,0,1)
al=al*m; rgb=rgb*(0.62+0.38*rand)[...,None]
# de zijmuur onder de luifel gaat OP px omhoog (de bovenkant van de deur verdwijnt achter de luifel): zo ligt de drempel op de looplijn van Amir en niet op de
# voorste rand van de steiger. De luifel, het doek en de voorkant van de muur blijven staan
OP,T0=60,527; x0=L+615; R=np.zeros((h,w),np.float32); R[T0:,x0:]=1; R[:H]*=1-np.concatenate([np.zeros((H,L)),vorm([(941,515),(1130,515),(1130,640),(1100,640),(941,600)],0)],1); R=nd.gaussian_filter(R,.7)[...,None]
op=lambda q: np.concatenate([q[OP:],q[-OP:][::-1]],0)
sch=np.ones((h,w,1),np.float32); sch[T0:T0+70,x0:]=1-.38*np.linspace(1,0,70)[:,None,None]*np.clip((np.arange(w-x0)-22)/14,0,1)[None,:,None]
rgb=rgb*(1-R)+op(rgb)*sch*R; al=al*(1-R[...,0])+op(al)*R[...,0]
Y=np.arange(h)[:,None]/S-0.65; rgb*=(1-0.80*np.clip((Y-1.75)/1.35,0,1)**1.25*np.clip(1-(X-(L+560)/S)/0.9,0.35,1))[...,None]
def bewaar(rgb,al,n): Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8)).save(n,quality=90,method=6)
y0=int(.50*S); bewaar(rgb[y0:,:L+1240],al[y0:,:L+1240],uit+'/wal.webp'); print('wal: x',8.7-L/S,'y',-0.65+y0/S,'b',(L+1240)/S,'h',(h-y0)/S)
st=vorm([(1209,692),(1240,656),(1419,658),(1419,868),(1389,914),(1209,914)]); # hij staat achteraan op de steiger, zoals de kisten: je loopt er voorlangs. Daarom is hij lager: KORT px uit het gladde stuk van de voorkant
KORT=100; q=im[645:925,1200:1430]; sa=st[645:925,1200:1430]; n=30; t=np.linspace(0,1,n)[:,None]
kort=lambda v: np.concatenate([v[:60],v[60:60+n]*(1-(t[...,None] if v.ndim==3 else t))+v[60+KORT:60+KORT+n]*(t[...,None] if v.ndim==3 else t),v[60+KORT+n:]],0)
q,sa=kort(q),kort(sa); bewaar(q,sa,uit+'/opstap.webp'); print('opstap: b',230/S,'h',q.shape[0]/S)
