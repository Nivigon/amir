#!/usr/bin/env python3
"""Het plaatje van een stuk gescheurde bladzijde uit het Kill Book (KBS in index.html), voor in de tas, de kist en op de grond.
Er staat zijn naam op en wat krabbels, niet zijn beeld: hoe hij eruitziet zijn latere stukken.

    python3 tools/pagina_stuk.py      schrijft items/buit/pagina_<id>.webp

Het papier komt uit design/killbook/open_boek.webp, de letter uit design/fonts. Draai daarna python3 tools/gen-offline-manifest.py."""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IDS = {'reinier': 'Rainibe'}
B, H = 300, 320                                     # twee keer zo groot getekend als het bestand

def rand(p, q, n, am, r):
    return [(p[0] + (q[0] - p[0]) * i / n + r.uniform(-am, am), p[1] + (q[1] - p[1]) * i / n + r.uniform(-am, am)) for i in range(n)]

for id_, naam in IDS.items():
    r = random.Random(7)
    boek = Image.open(os.path.join(R, 'design/killbook/open_boek.webp')).convert('RGBA')
    papier = boek.crop((1000, 330, 1000 + B, 330 + H))
    d = ImageDraw.Draw(papier); f = ImageFont.truetype(os.path.join(R, 'design/fonts/bree-serif.woff2'), 66)
    d.text((B / 2, 88), naam, font=f, fill=(74, 24, 12, 255), anchor='mm')
    d.line([(52, 134), (252, 130)], fill=(110, 70, 34, 255), width=3)
    for k, (a, b) in enumerate([(56, 246), (54, 238), (58, 250), (62, 190)]):   # krabbels: een golfje per regel, met gaten tussen de woorden
        y, x = 162 + k * 29, a
        while x < b - 14:
            e = min(b, x + r.uniform(26, 58)); g = r.uniform(4, 7)
            d.line([(q, y + math.sin((q - x) * 0.75) * g * r.uniform(0.6, 1)) for q in [x + i * 1.5 for i in range(int((e - x) / 1.5))]], fill=(67, 41, 15, 255), width=4, joint='curve'); x = e + 12
    hoek = [(26, 30), (262, 14), (282, 236), (150, 300), (30, 262)]
    vorm = [p for i in range(len(hoek)) for p in rand(hoek[i], hoek[(i + 1) % len(hoek)], 16, 4.5, r)]
    masker = Image.new('L', (B, H)); ImageDraw.Draw(masker).polygon(vorm, fill=255)
    d = ImageDraw.Draw(papier); d.line(vorm + vorm[:1], fill=(246, 228, 184, 255), width=9, joint='curve')   # de lichte vezelrand van gescheurd papier
    masker = masker.filter(ImageFilter.GaussianBlur(0.8)); papier.putalpha(masker)
    uit = Image.new('RGBA', (B, H)); sch = Image.new('RGBA', (B, H), (35, 16, 5, 0)); sch.putalpha(masker.filter(ImageFilter.MaxFilter(5)))
    uit.alpha_composite(sch); uit.alpha_composite(papier)
    uit = uit.crop(uit.getbbox()).rotate(-6, Image.BICUBIC, expand=True); uit = uit.crop(uit.getbbox()); uit.thumbnail((256, 256), Image.LANCZOS)
    pad = os.path.join(R, 'items/buit/pagina_' + id_ + '.webp'); uit.save(pad, quality=90); print(pad, uit.size)
