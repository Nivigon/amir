# De texturen van de doelen van The Raid midden bovenaan (RDOEL): het hout van het grote bord en het leer van de kleine strook,
# geknipt uit de winkelknop en het prijslabel van de winkelkamer (design/winkel_ui/knop.png en label.png), zonder hun rand:
# de rand, het goudlijntje en de schaduw tekent de CSS zelf. Schrijft design/winkel_ui/hout.png en leer.png.
# python3 tools/raid_ui_knip.py
from PIL import Image
import os

UI = os.path.join(os.path.dirname(__file__), '..', 'design', 'winkel_ui')
Image.open(os.path.join(UI, 'knop.png')).convert('RGB').crop((55, 45, 400, 255)).save(os.path.join(UI, 'hout.png'), optimize=True)
Image.open(os.path.join(UI, 'label.png')).convert('RGB').crop((30, 210, 170, 470)).save(os.path.join(UI, 'leer.png'), optimize=True)
print('hout.png en leer.png geschreven')
