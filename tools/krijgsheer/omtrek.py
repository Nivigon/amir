"""Omtrek van het origineel (rood) over het Krijgsheer-frame: ontbreekt er een stuk arm, vacht of hoofd?
python3 omtrek.py set NN uit.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
S, n, uit = sys.argv[1], sys.argv[2], sys.argv[3]
o = np.array(Image.open(f'/home/claude/amir/karakters/amir/stokken/bron/lijf/{S}_{n}.png').convert('RGBA'))
k = np.array(Image.open(f'/home/claude/amir/karakters/amir/krijgsheer/kleur/{S}/{S}_{n}.png').convert('RGBA'))
m = o[..., 3] > 100; e = m & ~nd.binary_erosion(m, iterations=1)
v = np.zeros_like(k); v[..., :3] = 200; v[..., 3] = 255
a = k[..., 3:] / 255; v[..., :3] = (k[..., :3] * a + v[..., :3] * (1 - a)).astype('uint8'); v[e] = (255, 0, 0, 255)
b = Image.fromarray(v).crop(Image.fromarray(k).getbbox()); b.resize((b.width * 2, b.height * 2), Image.NEAREST).save(uit)
mk = k[..., 3] > 100; print('mist (origineel wel, Krijgsheer niet):', int((m & ~nd.binary_dilation(mk, iterations=3)).sum()), 'px')
