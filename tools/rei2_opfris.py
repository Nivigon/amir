#!/usr/bin/env python3
# De opfrisstap van Reinier v2: dezelfde als die de oude Reinier op 29-11-2026 kreeg (notities/reinier.md, "Art opgefrist").
# Het script van toen staat niet in de repo; de waarden zijn teruggemeten uit de frames van de oude Reinier van voor en na
# die commit (9079290d): kleur x1,18, dan contrast x1,12 (PIL ImageEnhance, zoals toen), dan een unsharp mask (straal 1,5,
# 90 procent, drempel 0), dan de rand van 2 px langs het silhouet (alfa > 128) maal 0,5. Nagebootst op d0, h13 en u5
# van de oude Reinier blijft er een verschil van zo'n 3 grijswaarden over (de webp-ruis). De alfa blijft gelijk.
#
# De stap draait in tools/rei2_kleur.py, vlak voor het wegschrijven van elke webp (dus na het omkleuren: het omkleuren zet
# de kleren op een vaste doelkleur en zou de extra verzadiging weer weghalen). rei2_kleur schrijft altijd opnieuw vanuit
# enemies/reinier2/bron/ (de frames zonder omkleuren en zonder opfrissen), dus de stap gebeurt nooit dubbel.
#
# python3 tools/rei2_opfris.py --proef map    zet de oude Reinier van voor naast de nagebootste en de echte opfrisbeurt
import sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage

OPFRIS = {'kleur': 1.18, 'contrast': 1.12, 'straal': 1.5, 'procent': 90, 'drempel': 0, 'rand': 2, 'randDonker': 0.5}

def opfris(im, w=OPFRIS):
    """RGBA-plaatje in, RGBA-plaatje uit: zelfde alfa, de RGB opgefrist."""
    im = im.convert('RGBA'); al = np.array(im)[..., 3]
    rgb = ImageEnhance.Color(im.convert('RGB')).enhance(w['kleur'])
    rgb = ImageEnhance.Contrast(Image.fromarray(np.dstack([np.array(rgb), al]), 'RGBA')).enhance(w['contrast']).convert('RGB')
    rgb = rgb.filter(ImageFilter.UnsharpMask(w['straal'], w['procent'], w['drempel']))
    a = np.array(rgb).astype(float)
    m = al > 128
    rand = m & (ndimage.distance_transform_edt(m) <= w['rand'])
    a[rand] *= w['randDonker']
    return Image.fromarray(np.dstack([np.clip(a, 0, 255).astype(np.uint8), al]), 'RGBA')

def proef(map_):
    """Vergelijk met de echte opfrisbeurt van de oude Reinier (uit git)."""
    import subprocess, io, os
    os.makedirs(map_, exist_ok=True)
    for f in ['d0', 'h13', 'u5', 'k20']:
        lees = lambda rev: Image.open(io.BytesIO(subprocess.check_output(
            ['git', 'show', f'{rev}:enemies/reinier/{f}.webp']))).convert('RGBA')
        voor, echt = lees('9079290d~1'), lees('9079290d')
        na = opfris(voor)
        A, B = np.array(na).astype(float), np.array(echt).astype(float); m = A[..., 3] > 20
        print(f, 'verschil met de echte opfrisbeurt (rms):', round(float(np.sqrt(((A[..., :3] - B[..., :3])[m] ** 2).mean())), 2))
        c = Image.new('RGBA', (voor.width * 3, voor.height), (190, 190, 190, 255))
        for i, x in enumerate([voor, na, echt]): c.alpha_composite(x, (i * voor.width, 0))
        c.save(os.path.join(map_, f'opfris_{f}.png'))

if __name__ == '__main__':
    if '--proef' in sys.argv: proef(sys.argv[sys.argv.index('--proef') + 1])
    else: print(__doc__ or 'zie de kop van dit bestand; de stap zelf draait in tools/rei2_kleur.py')
