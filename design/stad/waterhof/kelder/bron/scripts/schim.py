# schim.webp: een gedaante met een kap, niemand in het bijzonder (de wegloop van Kivuli, karakters/kivuli/weg, een kleur donker). 37 beelden, 8 op een rij. Draaien vanuit de hoofdmap.
from PIL import Image, ImageFilter
import numpy as np
fw, fh = 166, 196; out = Image.new('RGBA', (fw * 8, fh * 5))
for i in range(37):
    f = Image.open(f'karakters/kivuli/weg/weg_{i:02d}.png').convert('RGBA').resize((fw, fh), Image.LANCZOS)
    a = np.asarray(f).astype(float); L = a[..., :3].mean(2, keepdims=True); L = np.minimum(L, 52); al = np.asarray(Image.fromarray(a[..., 3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)))
    c = np.array([3, 9, 11]) + L * np.array([.16, .26, .28])
    out.paste(Image.fromarray(np.dstack([c, al]).astype(np.uint8)), ((i % 8) * fw, (i // 8) * fh))
out.save('design/stad/waterhof/kelder/schim.webp', quality=86, method=6)
