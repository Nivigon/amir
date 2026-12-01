# De kist van Reinier: knipt de linker kist uit een Grok-tegel op wit (design/kist_reinier/bron/) los.
# Dicht: python3 tools/kist_reinier_knip.py design/kist_reinier/bron/grok_28e07847_tegel.jpg design/kist_reinier/kist_reinier.png
# Open:  python3 tools/kist_reinier_knip.py design/kist_reinier/bron/grok_7500807c_open_tegel.png design/kist_reinier/kist_reinier_open.png 0,700,0,590
# Wit dat aan de rand hangt of groot is (het gat in het hengsel) gaat weg; de rand krijgt de kleur van de dichtstbijzijnde volle pixel.
import numpy as np, sys
from PIL import Image
from scipy import ndimage
im=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
y0,y1,x0,x1=(int(v) for v in (sys.argv[3].split(',') if len(sys.argv)>3 else (10,500,0,590)))
im=im[y0:y1, x0:x1]           # alleen de linker kist
mn=im.min(axis=2)
bgish = mn > 205
lab,n=ndimage.label(bgish)
rand=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
szb=ndimage.sum(bgish,lab,range(1,n+1))
groot={i+1 for i,v in enumerate(szb) if v>150}
bg=np.isin(lab,list(rand|groot))
fg=~bg
# ruis weg: grootste component
lab2,n2=ndimage.label(fg); sz=ndimage.sum(fg,lab2,range(1,n2+1)); fg=lab2==(1+int(np.argmax(sz)))
fg=ndimage.binary_erosion(fg,iterations=1)
a=ndimage.gaussian_filter(fg.astype(np.float32),0.7)
a=np.clip((a-0.15)/0.7,0,1)
# randkleur: van dichtstbijzijnde volle pixel
vol=ndimage.binary_erosion(fg,iterations=2)
idx=ndimage.distance_transform_edt(~vol,return_distances=False,return_indices=True)
rgb=im.copy(); rand_=fg&~vol; rgb[rand_]=im[idx[0][rand_],idx[1][rand_]]
out=np.dstack([rgb,a*255]).astype(np.uint8)
o=Image.fromarray(out,'RGBA'); o=o.crop(o.getbbox()); o.save(sys.argv[2]); print(o.size)
