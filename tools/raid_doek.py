# De springdoek van The Raid (design/savanne/wal/doek.png): de strakke luifel uit Ishmul (design/stad/luifel_strak.png)
# met het indigo omgekleurd naar ongeverfd linnen, zodat hij bij het dorp past. Hij hangt aan de linker achtermuur,
# naast de put: van de put spring je erop, en van de doek op de kap van de achtermuur (RAID.stuk.wal).
# python3 tools/raid_doek.py
from PIL import Image
import colorsys, os

ROOT = os.path.join(os.path.dirname(__file__), '..')
im = Image.open(os.path.join(ROOT, 'design', 'stad', 'luifel_strak.png')).convert('RGBA')
px = im.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = px[x, y]
        if a == 0: continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if 0.5 < h < 0.75 and s > 0.25:          # het indigo: naar linnen met een zweem oker
            r2, g2, b2 = colorsys.hsv_to_rgb(0.09, s * 0.45, min(1, v * 1.25))
            px[x, y] = (int(r2 * 255), int(g2 * 255), int(b2 * 255), a)
uit = os.path.join(ROOT, 'design', 'savanne', 'wal', 'doek.png')
im.save(uit)
print('doek.png', im.size)
