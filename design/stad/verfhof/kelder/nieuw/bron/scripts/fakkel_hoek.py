# De fakkel in de hoek naast de traliedeur (VHN.hoek): de hoek met zijn licht, en de fakkel die nog uit is.
#   python3 fakkel_hoek.py <achter.webp met F2=1.80, na bouw_zicht.py> <wortel van de repo>
# Uitkomst: achter_fakkel.webp (het linker stuk van achter.webp, met een zachte rechterkant) en fakkel_uit.webp (frame 24 zonder rook, donkerder).
import sys, numpy as np
from PIL import Image
licht, wortel = sys.argv[1:3]; uit = wortel + '/design/stad/verfhof/kelder/nieuw/'
X0, BREED, TOT, ZACHT = 1.0463, 13.1944, 3.75, 3.6          # in Amir: VHN.lagen.achter, en tot waar het licht komt
a = Image.open(licht).convert('RGBA'); px = a.width / BREED; b = round((TOT - X0) * px); z = (ZACHT - X0) * px
q = np.array(a.crop((0, 0, b, a.height))).astype(float)
q[..., 3] *= np.clip((b - np.arange(b)) / (b - z), 0, 1)[None, :]
Image.fromarray(q.astype('uint8')).save(uit + 'achter_fakkel.webp', quality=84, method=6)
f = np.array(Image.open(wortel + '/design/fakkel/frame_24.png').convert('RGBA')).astype(float)
f[:200, :, 3] = 0; f[..., :3] *= [0.50, 0.50, 0.58]         # boven 200 is het rook; en zonder vlam hangt hij in het donker
Image.fromarray(np.clip(f, 0, 255).astype('uint8')).save(uit + 'fakkel_uit.webp', quality=88, method=6)
print(b, a.height)
