# de twee opstappen (Grok 2a603653): treden van leem (dorpskant) en de kapotte kar (bandietenkant), elk 0,8 Amir tot het sta-vlak
import numpy as np, os, sys
from PIL import Image
from scipy import ndimage
PX=259
TENT=os.environ.get('TENT_KNIP','../tent/bron/tent_knip.py'); BRON=os.environ.get('BRON','bron/opstap_grok_2a603653.jpg')
exec(open(TENT).read().split('src,uit,deur_top')[0])
src=np.asarray(Image.open(BRON).convert('RGB'))
def knip(box,sta,naam):
    r=key(src[box[1]:box[3],box[0]:box[2]]); r[...,3][r[...,3]<10]=0
    lab,k=ndimage.label(r[...,3]>0); s=ndimage.sum(np.ones_like(lab),lab,range(1,k+1)); r[...,3][~np.isin(lab,[i+1 for i,v in enumerate(s) if v>300])]=0
    im=Image.fromarray(r.astype(np.uint8),'RGBA'); bb=im.getbbox(); im=im.crop(bb)
    onder=bb[3]-1+box[1]; S=0.8*PX/(onder-sta)
    pm=np.asarray(im).astype(float); pm[...,:3]*=pm[...,3:4]/255
    p=np.asarray(Image.fromarray(pm.astype(np.uint8),'RGBA').resize((round(im.width*S),round(im.height*S)),Image.LANCZOS)).astype(float)
    al=np.clip(p[...,3:4],1,255)/255; p[...,:3]=np.clip(p[...,:3]/al,0,255)
    uit=Image.fromarray(p.astype(np.uint8),'RGBA'); uit.save(naam)
    print(naam,uit.size,'sta-vlak y',round((sta-(bb[1]+box[1]))*S),'grond y',uit.height-1,'schaal',round(S,3)); return S,bb
uit=sys.argv[1] if len(sys.argv)>1 else '.'
knip((40,230,820,760),290,f'{uit}/opstap_treden.png')
knip((900,330,1780,760),385,f'{uit}/opstap_kar.png')
