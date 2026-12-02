# De bijl in de handen van Duka en op zijn toonbank is "dood" (Tom, 2-12-2026): de magie is eruit, dus doffer dan de
# levende Kovu. Dit script bakt een doffe versie van de bijl en van de breekanimatie:
#   design/kovu/bijl.png            -> design/kovu/bijl_dof.png
#   design/kovu/breek/<naam>.webp   -> design/kovu/breek/dof/<naam>.webp
# Alles wordt grauwer en iets donkerder; het groen (de wimpel en de koorden) het sterkst: bijna grijs, wat olijf, donker.
# Het spel tekent de doffe versie, en als de bijl op het blad Kovu geworden is vloeit hij over in het levende origineel
# met een groene gloed (DKOVU.leven).
# python3 tools/kovu_dof.py [--blad bestand.png]
import numpy as np, os, sys, glob
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
KOVU = os.path.join(HIER, '..', 'design', 'kovu')
REST = dict(sat=0.5, licht=0.8)          # hout, ijzer, bot
GROEN = dict(sat=0.16, licht=0.6, olijf=0.55)   # de wimpel en de koorden: de magie is eruit

def dof(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    rgb, al = a[..., :3], a[..., 3:]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    grijs = (0.3 * r + 0.59 * g + 0.11 * b)[..., None]
    # hoe groen: g boven het meeste van r en b (de wimpel is fel smaragd, de koorden donkergroen)
    gw = np.clip((g - np.maximum(r, b) - 8) / 40, 0, 1)[..., None]
    rest = (grijs + (rgb - grijs) * REST['sat']) * REST['licht']
    gr = (grijs + (rgb - grijs) * GROEN['sat']) * GROEN['licht']
    olijf = np.array([1.08, 1.0, 0.72])                # een zweem vergeeld olijf in plaats van fris groen
    gr = gr * (1 - GROEN['olijf']) + gr * olijf * GROEN['olijf']
    uit = rest * (1 - gw) + gr * gw
    return Image.fromarray(np.concatenate([np.clip(uit, 0, 255), al], -1).astype(np.uint8), 'RGBA')

def main():
    dof(Image.open(os.path.join(KOVU, 'bijl.png'))).save(os.path.join(KOVU, 'bijl_dof.png'), optimize=True)
    d = os.path.join(KOVU, 'breek', 'dof'); os.makedirs(d, exist_ok=True)
    n = 0
    for f in sorted(glob.glob(os.path.join(KOVU, 'breek', '*.webp'))):
        dof(Image.open(f)).save(os.path.join(d, os.path.basename(f)), 'WEBP', lossless=True, method=6); n += 1
    print('bijl_dof.png en', n, 'beelden van de breekanimatie')
    if '--blad' in sys.argv:
        ims = [Image.open(os.path.join(KOVU, x)).convert('RGBA') for x in ('bijl.png', 'bijl_dof.png', 'breek/breek_145.webp', 'breek/dof/breek_145.webp')]
        W = sum(i.width for i in ims); b = Image.new('RGBA', (W, max(i.height for i in ims)), (120, 110, 100, 255)); x = 0
        for i in ims: b.alpha_composite(i, (x, 0)); x += i.width
        b.save(sys.argv[sys.argv.index('--blad') + 1])

if __name__ == '__main__':
    main()
