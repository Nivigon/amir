#!/usr/bin/env python3
"""Knipt een ring (RING) uit zijn Grok-origineel op wit: items/buit/bron/ -> items/buit/ring_raven.webp, 256 px hoog.

De witte achtergrond en het gat van de ring worden doorzichtig, en de donkere veren iets lichter: het vak in het tasscherm is bijna zwart
(gekozen door Tom, 29-12-2026). Een nieuwe ring: een regel in RINGEN. Daarna tools/gen-offline-manifest.py
"""
import numpy as np
from PIL import Image, ImageChops, ImageEnhance, ImageFilter
from scipy import ndimage

RINGEN = {'ring_raven': 'ring_raven_grok_db41c4e8-8109-48d5-b92d-829a5b59e1fc.jpg'}
WIT, GAMMA, MAAT = 232, 0.72, 256

for naam, bron in RINGEN.items():
    im = Image.open('items/buit/bron/' + bron).convert('RGB')
    wit = np.array(im.convert('L')) > WIT
    lab, n = ndimage.label(wit)
    groot = np.isin(lab, [i + 1 for i, m in enumerate(ndimage.sum(wit, lab, range(1, n + 1))) if m > 2000])   # de achtergrond en het gat; een glimlicht blijft
    lijf, k = ndimage.label(~groot)
    lijf = lijf == 1 + int(np.argmax(ndimage.sum(~groot, lijf, range(1, k + 1))))                               # losse vlekjes weg
    a = Image.fromarray((lijf * 255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1))
    rgb = im.point(lambda v: min(255, int(255 * (v / 255) ** GAMMA * 1.04)))
    rgb = ImageEnhance.Color(rgb).enhance(1.15)
    rgb.putalpha(a)
    uit = rgb.crop(a.point(lambda v: 255 * (v > 20)).getbbox())
    uit.thumbnail((MAAT, MAAT), Image.LANCZOS)
    uit.save(f'items/buit/{naam}.webp', quality=92, method=6)
    print(naam, uit.size)
