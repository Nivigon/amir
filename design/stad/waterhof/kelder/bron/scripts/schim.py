# schim.webp: de rugloop van Martine (karakters/martine/walk_rug) als schim, 16 beelden op een vel van 8 bij 2. Draaien vanuit de hoofdmap.
from PIL import Image
import numpy as np
fw, fh = 128, 240; out = Image.new('RGBA', (fw * 8, fh * 2))
for i in range(16):
    f = Image.open(f'karakters/martine/walk_rug/walk_rug_{i:02d}.png').convert('RGBA').crop((0, 0, 226, 424)).resize((fw, fh), Image.LANCZOS)
    a = np.asarray(f).astype(float); al = a[..., 3] / 255; rgb = a[..., :3]; L = rgb.mean(2, keepdims=True)
    c = np.array([7, 20, 23]) + (rgb - L) * .34 + L * np.array([.20, .27, .28])
    rim = np.clip(al - np.roll(np.roll(al, -2, 1), 2, 0), 0, 1)[..., None]; c = c + rim * np.array([38, 82, 80])   # een dun koel randje
    out.paste(Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)), ((i % 8) * fw, (i // 8) * fh))
out.save('design/stad/waterhof/kelder/schim.webp', quality=88, method=6)
