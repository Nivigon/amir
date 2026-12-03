# Contactblad: Amir staand en liggend op elke looplijn van het nieuwe plateau (en het heiligdom erachter).
# python3 design/savanne/tempel/bron/v2/contactblad.py plateau.png uit.png
import sys
from PIL import Image, ImageDraw
pl = Image.open(sys.argv[1]).convert('RGBA')
A = 259
staan = Image.open('karakters/amir/mkuki_spel/idle/idle_sp.png').convert('RGBA')
lig = Image.open('karakters/amir/mkuki_spel/beweging/neer/neer_45.png').convert('RGBA')
s = A / (298 - 21)                                   # idle: van kruin tot voet 277 px in het frame
def schaal(im): return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
staan, lig = schaal(staan), schaal(lig)
voet_st, voet_lig = round(298 * s), round(297 * s)
hl = Image.open('design/savanne/tempel/tempel.png').convert('RGBA')
BOVEN = 560
doek = Image.new('RGBA', (pl.width + 80, BOVEN + pl.height + 40), (214, 196, 170, 255))
ox, oy = 40, BOVEN
# grond: een band onder de looplijn, zoals de kleigrond
d = ImageDraw.Draw(doek)
d.rectangle([0, oy + 146, doek.width, doek.height], fill=(176, 146, 110, 255))
doek.alpha_composite(hl, (ox + 373, oy + 12 - (hl.height - 1)))
doek.alpha_composite(pl, (ox, oy))
L = 146
plekken = [(-60, L, 'staan'), (60, 117, 'staan'), (172, 88, 'staan'), (284, 59, 'lig'), (520, 30, 'staan'),
           (900, 30, 'lig'), (1440, 59, 'staan'), (1550, 88, 'lig'), (1660, 117, 'staan')]
for x, y, wat in plekken:
    im, v = (staan, voet_st) if wat == 'staan' else (lig, voet_lig)
    doek.alpha_composite(im, (ox + x - im.width // 2, oy + y - v))
for y in [146, 117, 88, 59, 30]:
    d.line([(ox - 30, oy + y), (ox - 6, oy + y)], fill=(200, 30, 30, 255), width=2)
    d.text((ox - 38, oy + y - 6), str(y), fill=(200, 30, 30, 255))
doek.convert('RGB').save(sys.argv[2], quality=92)
print(sys.argv[2], doek.size)
