"""Vergelijkplaat: per frame het origineel, het nieuwe frame, en de omtrek van het origineel over het nieuwe.
python3 vgl.py uit.png orig1 nieuw1 orig2 nieuw2 ..."""
import sys, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, __import__('os').path.dirname(__file__)); import kh
uit = sys.argv[1]; ps = sys.argv[2:]
rows = []
for o, n in zip(ps[::2], ps[1::2]):
    A, B = kh.laad(o), kh.laad(n)
    bg = np.full(A.shape[:2] + (3,), 200, 'uint8')
    def comp(x):
        a = x[..., 3:4] / 255.; return (x[..., :3] * a + bg * (1 - a)).astype('uint8')
    rand = np.array(Image.fromarray(A[..., 3]).filter(ImageFilter.FIND_EDGES)) > 60
    ov = comp(B).copy(); ov[rand] = [255, 0, 0]
    rows.append(np.hstack([comp(A), comp(B), ov]))
im = Image.fromarray(np.vstack(rows))
im.save(uit)
