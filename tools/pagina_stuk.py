#!/usr/bin/env python3
"""Het plaatje van een stuk gescheurde bladzijde uit het Kill Book (KBS in index.html), voor in de tas, de kist en op de grond.

    python3 tools/pagina_stuk.py      schrijft items/buit/pagina_<id>.webp

Het papier komt uit design/killbook/open_boek.webp, het beeld is het portret van die elite. Draai daarna python3 tools/gen-offline-manifest.py."""
import os, random
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IDS = ['reinier']
B, H = 300, 320                                     # twee keer zo groot getekend als het bestand

def rand(p, q, n, am, r):
    return [(p[0] + (q[0] - p[0]) * i / n + r.uniform(-am, am), p[1] + (q[1] - p[1]) * i / n + r.uniform(-am, am)) for i in range(n)]

for id_ in IDS:
    r = random.Random(7)
    boek = Image.open(os.path.join(R, 'design/killbook/open_boek.webp')).convert('RGBA')
    papier = boek.crop((1000, 330, 1000 + B, 330 + H))
    pop = Image.open(os.path.join(R, 'design/killbook/portret', id_ + '.webp')).convert('RGBA')
    s = 330 / pop.height; pop = pop.resize((round(pop.width * s), 330), Image.LANCZOS)
    papier.alpha_composite(pop.crop((0, 0, pop.width, H - 34)), ((B - pop.width) // 2, 34))
    hoek = [(26, 30), (262, 14), (282, 236), (150, 300), (30, 262)]
    vorm = [p for i in range(len(hoek)) for p in rand(hoek[i], hoek[(i + 1) % len(hoek)], 16, 4.5, r)]
    masker = Image.new('L', (B, H)); ImageDraw.Draw(masker).polygon(vorm, fill=255)
    d = ImageDraw.Draw(papier); d.line(vorm + vorm[:1], fill=(246, 228, 184, 255), width=9, joint='curve')   # de lichte vezelrand van gescheurd papier
    masker = masker.filter(ImageFilter.GaussianBlur(0.8)); papier.putalpha(masker)
    uit = Image.new('RGBA', (B, H)); sch = Image.new('RGBA', (B, H), (35, 16, 5, 0)); sch.putalpha(masker.filter(ImageFilter.MaxFilter(5)))
    uit.alpha_composite(sch); uit.alpha_composite(papier)
    uit = uit.crop(uit.getbbox()).rotate(-6, Image.BICUBIC, expand=True); uit = uit.crop(uit.getbbox()); uit.thumbnail((256, 256), Image.LANCZOS)
    pad = os.path.join(R, 'items/buit/pagina_' + id_ + '.webp'); uit.save(pad, quality=90); print(pad, uit.size)
