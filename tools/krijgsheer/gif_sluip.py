"""GIF van de sluipset in Krijgsheer-kleuren met de nette groene stokken uit stok_sluip.py.
python3 gif_sluip.py map uit.gif [ms] [schaal]   (map: <set>_NN.png uit stok_sluip.py)"""
import sys, glob
import numpy as np
from PIL import Image
d, uit = sys.argv[1], sys.argv[2]
ms = int(sys.argv[3]) if len(sys.argv) > 3 else 70
sc = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5
ps = sorted(glob.glob(d + '/*.png'))
ims = [Image.open(p).convert('RGBA') for p in ps]
bb = np.array([im.getbbox() for im in ims])
box = (bb[:, 0].min() - 12, bb[:, 1].min() - 12, bb[:, 2].max() + 12, bb[:, 3].max() + 12)
fr = []
for im in ims:
    bg = Image.new('RGBA', im.size, (215, 200, 170, 255)); bg.alpha_composite(im)
    bg = bg.crop(box); bg = bg.resize((round(bg.width * sc), round(bg.height * sc)), Image.LANCZOS)
    fr.append(bg.convert('RGB'))
pal = fr[len(fr) // 2].quantize(255, method=Image.MEDIANCUT)
fr = [f.quantize(palette=pal, dither=Image.NONE) for f in fr]
fr[0].save(uit, save_all=True, append_images=fr[1:], duration=ms, loop=0, optimize=False)
print(uit, fr[0].size, len(fr))
