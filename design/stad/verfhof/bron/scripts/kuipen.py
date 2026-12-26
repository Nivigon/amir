# De twee verfkuipen van The Dye Yard, uit het stenen bekken van de Water Court. De verf ligt in de kuip: alleen zichtbaar
# binnen de opening (de voorrand ligt ervoor), een stuk onder de rand, met de schaduw van de rand erop.
# python3 design/stad/verfhof/bron/scripts/kuipen.py   (vanuit de hoofdmap)
import numpy as np
from PIL import Image, ImageDraw
S = 4                                                 # zachte randen: vier keer zo groot rekenen
OPEN = (137, 44, 103, 32)                             # de opening in het bekken: midden en halve assen, in px van de plaat
DIEP = 13                                             # zoveel px ligt de verf onder de rand
def ovaal(h, w, x, y, a, b, zacht=0):
    m = Image.new('F', (w * S, h * S), 0); ImageDraw.Draw(m).ellipse([(x - a) * S, (y - b) * S, (x + a) * S, (y + b) * S], fill=1)
    g = np.array(m.resize((w, h), Image.BOX))
    if zacht:
        r = np.arange(-int(zacht * 3), int(zacht * 3) + 1); k = np.exp(-r ** 2 / (2 * zacht ** 2)); k /= k.sum()
        for as_ in (0, 1): g = np.apply_along_axis(lambda v: np.convolve(np.pad(v, len(r) // 2), k, 'valid'), as_, g)
    return g
bron = np.array(Image.open('design/stad/waterhof/bekken_c.png').convert('RGBA')).astype(np.float32)
h, w = bron.shape[:2]; x, y, a, b = OPEN
for naam, kleur in (('indigo', (26, 48, 104)), ('oker', (158, 100, 42))):
    o = bron.copy(); o[..., :3] *= np.array([.98, .86, .72])
    gat = ovaal(h, w, x, y, a, b)
    verf = gat * ovaal(h, w, x, y + DIEP, a * .985, b)
    # de verf: donkerder tegen de achterwand en onder de voorrand, met een lichte weerschijn van de lucht
    licht = 0.62 + 0.42 * ovaal(h, w, x, y + DIEP + 3, a * .84, b * .62, 5)
    k = np.array(kleur, np.float32)[None, None] * licht[..., None]
    k += (np.array([120, 140, 165], np.float32) * .28)[None, None] * ovaal(h, w, x - 18, y + 14, 46, 5, 3)[..., None]
    rand = np.clip(ovaal(h, w, x, y + DIEP, a * .985, b) - ovaal(h, w, x, y + DIEP + 1.6, a * .975, b * .97), 0, 1)   # het natte randje achterin
    k += rand[..., None] * 26
    nat = gat * ovaal(h, w, x, y + DIEP - 5, a, b, 2) * (1 - verf)                          # de binnenwand is er net boven gekleurd
    o[..., :3] = o[..., :3] * (1 - .55 * nat[..., None]) + np.array(kleur, np.float32) * .8 * (.55 * nat[..., None])
    o[..., :3] = o[..., :3] * (1 - verf[..., None]) + k * verf[..., None]
    im = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
    im.save(f'design/stad/verfhof/bron/platen/aankleding/kuip_{naam}.png'); im.save(f'design/stad/verfhof/aankleding/kuip_{naam}.webp', quality=92, method=6)
