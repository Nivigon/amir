#!/usr/bin/env python3
"""Het puin van de ingestorte zijmuur in groot Kofara (kof_puin_muur): design/stad/kofara/puin_muur.webp.

De oude hoop (potten.png) was een nette grijze piramide en hoorde niet bij de leemmuur. Dit is dezelfde steen, omgekleurd naar het leem
van de muur (zijmuur.webp), en opgebouwd als een lage, scheve uitloop: het hoogst bij de muur, naar rechts steeds lager met losse brokken.
python3 tools/puin_muur.py
"""
import numpy as np
from PIL import Image

K = 'design/stad/kofara/'
B, H = 460, 130                                     # de plaat; de onderrand is de grond


def leemkleur(im, muur):
    """De helderheid van de steen blijft, de kleur komt van de muur (gemiddelde en spreiding per kanaal)."""
    a = np.asarray(im).astype(float)
    m = np.asarray(muur).astype(float)
    mk = m[m[..., 3] > 200][:, :3]
    zicht = a[..., 3] > 200
    licht = a[..., :3].mean(axis=2)
    z = (licht - licht[zicht].mean()) / licht[zicht].std()
    for c in range(3):
        a[..., c] = np.clip(mk[:, c].mean() * 0.97 + z * mk[:, c].std() * 1.05, 0, 255)
    return Image.fromarray(a.astype('uint8'), 'RGBA')


def main():
    hoop = leemkleur(Image.open(K + 'puinhoop.webp').convert('RGBA'), Image.open(K + 'zijmuur.webp').convert('RGBA'))
    uit = Image.new('RGBA', (B, H))
    # een hoopje: midden x, schaal, gespiegeld, hoeveel van de hoop onder de grond zit
    # van achter naar voren
    for x, s, spiegel, diep in ((120, 0.74, 0, .0), (205, 0.6, 1, .0), (60, 0.5, 1, .0), (285, 0.44, 0, .0), (165, 0.42, 0, .0), (350, 0.27, 1, .0)):
        h = hoop.transpose(Image.FLIP_LEFT_RIGHT) if spiegel else hoop
        h = h.resize((round(h.width * s * 1.12), round(h.height * s * 0.92)), Image.LANCZOS)
        h = h.crop((0, 0, h.width, round(h.height * (1 - diep))))
        uit.alpha_composite(h, (max(0, x - h.width // 2), H - 4 - h.height))
    # losse brokken: een steen uit de hoop, met zijn eigen omtrek
    for x, doos, s in ((398, (96, 0, 148, 34), .52), (425, (96, 0, 148, 34), .34)):
        st = hoop.crop(doos)
        st = st.resize((round(st.width * s), round(st.height * s)), Image.LANCZOS)
        uit.alpha_composite(st, (x, H - 4 - st.height))
    uit = uit.crop(uit.getbbox())
    uit.save(K + 'puin_muur.webp', quality=92, method=6)
    print(uit.size, 'r', round(uit.width / uit.height, 3))


if __name__ == '__main__':
    main()
