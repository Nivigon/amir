# De springdoek van The Raid (design/savanne/wal/doek.png): de strakke luifel uit Ishmul (design/stad/luifel_strak.png)
# met het indigo omgekleurd naar ongeverfd linnen, zodat hij bij het dorp past. Hij hangt aan de linker achtermuur,
# naast de put: van de put spring je erop, en van de doek op de kap van de achtermuur (RAID.stuk.wal).
# Ook de loopput naast de doek, iets bruiner (put_bruin.png, onderaan).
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

# De loopput naast de doek (design/savanne/wal/put_bruin.png): de loopput van de savanne iets bruiner, een stuk
# richting de kleur van de hutten maar niet zo bruin (BRUIN: zoveel van de weg van het grijsbeige naar het hutbruin).
BRUIN = 0.75
put = Image.open(os.path.join(ROOT, 'design', 'savanne', 'putten', 'put_loop_savanne.png')).convert('RGBA')
PUT_GEM, HUT_GEM = (135, 117, 98), (140, 101, 70)   # gemiddelde kleur van de put en van hut_koepel_groot
f = [1 + BRUIN * (h / p - 1) for p, h in zip(PUT_GEM, HUT_GEM)]
r, g, b, a = put.split()
put = Image.merge('RGBA', [c.point(lambda v, k=k: min(255, int(v * k))) for c, k in zip((r, g, b), f)] + [a])
put.save(os.path.join(ROOT, 'design', 'savanne', 'wal', 'put_bruin.png'))
print('put_bruin.png', put.size, [round(k, 3) for k in f])
