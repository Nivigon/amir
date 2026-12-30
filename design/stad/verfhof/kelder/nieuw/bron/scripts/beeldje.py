# het beeldje op tafel (leest klein als een baby) eruit, de fles Oil of Mirrors van Kivuli in de doek
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
T=Image.open('negen/tafel.png').convert('RGBA');a=np.asarray(T).astype(float).copy()
r,g,b=a[...,0],a[...,1],a[...,2];l=a[...,:3].mean(2)
Z=np.zeros(l.shape,bool);Z[95:226,868:972]=1
beeld=Z&(l>62)&(r-b>14)|(Z&(l>95));beeld=nd.binary_closing(beeld,iterations=6)&Z
lab,k=nd.label(beeld);s=nd.sum(beeld,lab,range(1,k+1));beeld=nd.binary_dilation(nd.binary_fill_holes(lab==1+np.argmax(s)),iterations=4)
ys,xs=np.where(beeld);print(xs.min(),xs.max(),ys.min(),ys.max())
# waar het beeldje boven de doek uitstak: weg; binnen de doek: donkere plooi
top=nd.binary_dilation(~beeld&(a[...,3]>128),iterations=1)
yy=np.arange(l.shape[0])[:,None];xx=np.arange(l.shape[1])[None];boven=beeld&(yy<186+14*np.cos((xx-922)/40.))
a[boven,3]=0
bin_=beeld&~boven;a[bin_,:3]=np.array([25,24,27]);a[bin_,3]=255
im=Image.fromarray(a.clip(0,255).astype('uint8'))
f=Image.open('/home/user/amir2/items/kivuli/oil_of_mirrors.png').convert('RGBA');f=f.crop(f.getbbox());f=f.crop((0,0,f.width,int(f.height*.80)))
h=118;f=f.resize((round(h*f.width/f.height),h),Image.LANCZOS)
q=np.asarray(f).astype(float).copy();q[...,:3]*=.86;f=Image.fromarray(q.clip(0,255).astype('uint8')).rotate(-7,expand=True,resample=Image.BICUBIC)
x0,y0=926-f.width//2,222-f.height;lg=Image.new('RGBA',im.size);lg.paste(f,(x0,y0))
# de voorste plooi van de doek blijft voor de fles
m=np.asarray(lg)[...,3].astype(float);keep=(~beeld&(np.asarray(T)[...,3]>128)&(yy>150)&(l<62));m=np.where(nd.gaussian_filter(keep.astype(float),1)>.5,0,m)
L=np.asarray(lg).copy();dk=np.clip((yy-180)/38.,0,1)[...,None]*.9;L[...,:3]=(L[...,:3]*(1-dk)+np.array([25,24,27])*dk).astype('uint8');L[...,3]=m.astype('uint8');im=Image.alpha_composite(im,Image.fromarray(L))
im.save('negen/tafel_nieuw.png');B=Image.new('RGB',im.size,(110,85,62));B.paste(im,(0,0),im);B.crop((740,60,1100,320)).resize((1080,780)).save('z.png')
