# De put van The Raid (design/savanne/wal/put_bruin.png). De springdoek ernaast was hier ook een plaat (doek.png, de
# strakke luifel in linnen); nu is het de strakke luifel van Ishmul zelf, en het spel kleurt hem om (kleur 'linnen' in
# STAD.plein.luifelStrak.kleuren, dezelfde omkleuring als dit script deed).
# python3 tools/raid_doek.py
from PIL import Image
import os

ROOT = os.path.join(os.path.dirname(__file__), '..')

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
