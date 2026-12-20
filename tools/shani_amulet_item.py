# De twee amuletten van Bibi Shani (Tom, 20-12-2026): de slangenkop en de schorpioen (de middelste twee van het vel in
# items/shani/bron/amuletten_vel.jpg) uitknippen, het witte vlak eromheen en de witte gaten binnenin (de lus van het
# koord, tussen de poten) doorzichtig. Schrijft items/shani/amulet_slang.png en amulet_schorpioen.png.
# python3 tools/shani_amulet_item.py   (daarna gen-klein.py en gen-offline-manifest.py)
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
im=Image.open('items/shani/bron/amuletten_vel.jpg').convert('RGB')
def knip(box,naam):
    s=im.crop(box); a=np.asarray(s).astype(int)
    wit=((a.min(axis=2)>215)&((a.max(axis=2)-a.min(axis=2))<26)).astype(np.uint8)*255
    m=Image.fromarray(wit,'L').copy()
    w,h=m.size
    for p in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
        if m.getpixel(p)==255: ImageDraw.floodfill(m,p,128)
    # ook de witte gaten binnenin (de lus van het koord, tussen de poten): elk wit vlak groter dan 150 px
    arr=np.array(m)
    ys,xs=np.nonzero(arr==255)
    for y,x in zip(ys,xs):
        if m.getpixel((int(x),int(y)))!=255: continue
        ImageDraw.floodfill(m,(int(x),int(y)),77); b=np.array(m)
        n=(b==77).sum(); b[b==77]=128 if n>25 else 200; m=Image.fromarray(b,'L').copy()
    bg=(np.array(m)==128)
    al=Image.fromarray(np.where(bg,0,255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    o=s.convert('RGBA'); o.putalpha(al); o=o.crop(o.getbbox()); o.save(f'items/shani/{naam}.png'); print(naam,o.size,bg.sum())
knip((700,10,1080,470),'amulet_slang')
knip((700,480,1080,960),'amulet_schorpioen')
