# schim_klein.webp: de kleine schim bij het lichtje achterin (Kivuli draait zich om en loopt weg, karakters/kivuli/verdwijn 24 tot 72, zwart). 49 beelden, 10 op een rij. Draaien vanuit de hoofdmap.
from PIL import Image
import numpy as np
fw, fh = 120, 142; out = Image.new('RGBA', (fw * 10, fh * 5))
for i in range(49):
    a = np.asarray(Image.open(f'karakters/kivuli/verdwijn/verdwijn_{24 + i:02d}.png').convert('RGBA').resize((fw, fh), Image.LANCZOS)).copy(); a[..., :3] = [7, 8, 9]
    out.paste(Image.fromarray(a), ((i % 10) * fw, (i // 10) * fh))
out.save('design/stad/waterhof/kelder/schim_klein.webp', quality=86, method=6)
