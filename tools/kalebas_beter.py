"""De Better Gourd van Bibi Shani in ivoorwit met donkerbruine kerven, zodat hij niet meer op de gewone kalebas lijkt (Tom, 31-12-2026).
Kleurt alleen de huid om; de stop, de kralen en het koord blijven. Maakt items/shani/kalebas_beter.png uit het geknipte origineel
(items/shani/bron/kalebas_beter_bruin.png). Draai je tools/shani_items.py opnieuw, dan dit erna.
python3 tools/kalebas_beter.py      Daarna: python3 tools/gen-offline-manifest.py"""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'items/shani')
im = Image.open(os.path.join(R, 'bron/kalebas_beter_bruin.png')).convert('RGBA'); a = np.asarray(im).astype(float)
rgb, al = a[..., :3], a[..., 3]; H, W = al.shape; y, x = np.mgrid[0:H, 0:W]
L = rgb @ [0.299, 0.587, 0.114] / 255; mx, mn = rgb.max(2), rgb.min(2)
stop = np.array([0, .07, .16, .27, .40, .56, 1]); kl = np.array([[26, 14, 8], [58, 32, 18], [104, 66, 36], [176, 138, 92], [224, 200, 156], [243, 228, 194], [255, 250, 236]])
nieuw = np.stack([np.interp(L, stop, kl[:, i]) for i in range(3)], 2)
rood = (rgb[..., 0] > 90) & (rgb[..., 1] < 0.36 * rgb[..., 0]); wit = (mn > 95) & (mx - mn < 75)
kraal = Image.fromarray(((y > 97) & (y < 119) & (rood | wit)).astype('uint8') * 255).filter(ImageFilter.MaxFilter(3))   # de kralen, met hun donkere randje
koord = Image.new('L', (W, H)); ImageDraw.Draw(koord).line([(105, 107), (104, 113), (106, 122), (111, 137), (120, 151), (128, 156), (132, 148), (126, 133), (115, 116), (107, 107)], fill=255, width=7, joint='curve')
weg = (y < 52) | (np.asarray(kraal) > 0) | (np.asarray(koord) > 0)      # y < 52: de stop
m = Image.fromarray((~weg * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8)); m = np.asarray(m).astype(float)[..., None] / 255
uit = np.dstack([rgb * (1 - m) + nieuw * m, al]).round().clip(0, 255).astype('uint8')
Image.fromarray(uit).save(os.path.join(R, 'kalebas_beter.png'), optimize=True)
