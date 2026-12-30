# laag_licht, maar de muur en spullen achter de loophoogte rustiger (minder contrast en detail), alleen in de band waar personen staan
import numpy as np,shutil,json,os
from PIL import Image
from scipy import ndimage as nd
shutil.copytree(os.environ.get('LG','laag_licht')+'',os.environ.get('UIT','laag_zicht')+'',dirs_exist_ok=True)
M=json.load(open(os.environ.get('LG','laag_licht')+'/maat.json'))
def rustig(n,k):
    im=np.asarray(Image.open(os.environ.get('LG','laag_licht')+'/'+n).convert('RGBA')).astype(np.float32);H=im.shape[0];s=H/M['h']
    y=np.arange(H)/s+M['bov'];band=(np.clip((y-4.35)/.35,0,1)*np.clip((5.80-y)/.12,0,1))[:,None,None]
    a=im[...,3:]/255;sg=.10*s
    b=np.stack([nd.gaussian_filter(im[...,i]*a[...,0],sg) for i in range(3)],-1)/np.maximum(nd.gaussian_filter(a[...,0],sg),1e-3)[...,None]
    im[...,:3]=im[...,:3]*(1-k*band)+b*k*band
    Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(os.environ.get('UIT','laag_zicht')+'/'+n,quality=92)
rustig('achterwand.webp',.45);rustig('achter.webp',.28)
P=M['pers'];P['vloer']=.80;P['vloerVijand']=.92;P['gloed']=1;M['zacht']=1
json.dump(M,open(os.environ.get('UIT','laag_zicht')+'/maat.json','w'))
