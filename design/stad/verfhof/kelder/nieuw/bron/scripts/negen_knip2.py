import numpy as np,glob
from PIL import Image
from scipy import ndimage as nd
def op(n): return np.asarray(Image.open(glob.glob('negen/'+n+'_*-*.png')[0]).convert('RGB')).astype(np.float32)
def uit(rgb,al,n):
    # randkleur van de dichtstbijzijnde volle pixel
    vol=al>.97;i=nd.distance_transform_edt(~vol,return_distances=False,return_indices=True);c=rgb[i[0],i[1]]
    im=Image.fromarray(np.dstack([np.where(vol[...,None],rgb,c),al*255]).clip(0,255).astype(np.uint8));im=im.crop(im.getchannel('A').point(lambda v:255*(v>30)).getbbox());im.save('negen/'+n+'.png');print(n,im.size)
a=op('tafel')[:,:1245];mn=a.min(2);lab,k=nd.label(mn>232);g=np.bincount(lab.ravel());rand=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))
bg=np.isin(lab,[i for i in range(1,k+1) if i in rand or g[i]>60])
zone=np.zeros(mn.shape,bool);zone[95:225,410:690]=1;pass;bg=nd.binary_dilation(bg,iterations=1)
al=1-nd.gaussian_filter(bg.astype(np.float32),.7);al=np.clip((al-.35)/.5,0,1)
yy=np.arange(a.shape[0])[:,None];sat=a.max(2)-mn;al[(yy>585)&(mn>150)&(sat<24)]=0
lab,k=nd.label(al>.3);g=np.bincount(lab.ravel());al[~np.isin(lab,[g[1:].argmax()+1])]*=0
za=np.clip((246-mn)/70,0,1);al=np.where(zone,np.where(mn>120,za,1.),al);a=np.where((zone&(mn>95)&(sat<45))[...,None],np.array([128,100,56.]),a);al[al<.12]=0;uit(a,al,'tafel')
def mag(a,n,lo,hi):
    r,gr,b=a[...,0],a[...,1],a[...,2];m=(np.minimum(r,b)-gr)/np.maximum(np.maximum(r,b),1);al=1-np.clip((m-lo)/(hi-lo),0,1);al=nd.grey_erosion(al,size=(2,2)) if n!='wortels' else al
    al[al<.08]=0
    if n=='wortels': l=a.mean(2,keepdims=True)*np.array([1.12,.90,.66]);a=np.where((np.minimum(r,b)>gr*.8)[...,None],gr[...,None]*np.array([1.32,1.,.72]),a)
    if n=='rat': a=a.copy();l=a.mean(2);a=np.dstack([l*1.22,l*.96,l*.74])
    if n=='doeken': a=a.copy();a[...,0]=np.where(b>gr,np.minimum(r,gr*1.03),r)
    uit(a,al,n)
mag(op('doeken'),'doeken',.25,.55)
r=op('rat')[97:515,342:1088];r[:85]=[255,0,255];mag(r,'rat',.2,.5)
mag(op('wortels')[:,:1140],'wortels',.12,.5)
W=Image.new('RGB',(1600,1100),(110,85,62));y=0
for n,p in (('tafel',(0,0)),('rat',(1160,0)),('doeken',(0,600)),('wortels',(1160,300))):
    q=Image.open('negen/'+n+'.png');q.thumbnail((1150,600) if n in('tafel','doeken') else (430,500));W.paste(q,p,q)
W.save('knip.png')
