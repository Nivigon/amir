from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageStat
import numpy as np,shutil,os
from multiprocessing import Pool
K=[0,5,10,20,40,80,120,160,200];P=[1,.94,.88,.73,.43,.13,.04,.01,0]
J=[(0,0,2.0,0)]+[(b,b,1.0,0) for b in(415,830,1245)]
def f(a):
    i,k,A=a;s=float(np.interp(k,K,P))*A
    im=Image.open(f'fg/{i:04d}.jpg');im.transform(im.size,Image.AFFINE,(1,0,-s,0,1,0),Image.BICUBIC).save(f'fh/{i:04d}.jpg',quality=94)
shutil.rmtree('fh',ignore_errors=True);os.makedirs('fh')
for i in range(1651):os.link(f'fg/{i:04d}.jpg',f'fh/{i:04d}.jpg') if not any(b<=i<b+200 for b,*_ in J) else None
with Pool(4) as p:p.map(f,[(b+k,k,A) for b,_,A,_ in J for k in range(200)],chunksize=20)
for b,uit in((415,[(1020,380,1660,1000)]),(830,[(460,380,1500,1000)]),(1245,[(460,380,1500,1000)])):
    a=Image.open(f'fh/{b-1:04d}.jpg');m=Image.new('L',a.size,255);d=ImageDraw.Draw(m)
    for r in uit:d.rectangle(r,fill=0)
    m=m.filter(ImageFilter.GaussianBlur(20))
    for k in range(8):
        q=f'fh/{b+k:04d}.jpg';c=Image.open(q).copy();w=1-(k+1)/9;c.paste(a,(0,0),m.point(lambda v:int(v*w)));c.save(q,quality=94)
L=lambda i:Image.open(f'fh/{i:04d}.jpg').convert('L').crop((20,0,1900,1080))
for a,b in((414,415),(829,830),(1244,1245),(1650,0),(413,414),(1000,1001)):print(a,b,round(ImageStat.Stat(ImageChops.difference(L(a),L(b))).mean[0],2))
