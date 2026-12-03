"""Staan de benen in het origineel stil (stapslag 20-27), dan krijgen alle frames dezelfde getekende benen en schort,
verschoven met hoeveel het origineel verschuift. Zo flikkeren de Grok-benen niet meer per frame.
python3 benen_vast.py BRON van tot   (bv. 26 20 27)"""
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from boven import riem
K = '/home/claude/amir/karakters/amir/krijgsheer'; S = 'stapslag'
ORIG = '/home/claude/amir/karakters/amir/stokken/bron/lijf/%s_%02d.png'
L = lambda p: np.array(Image.open(p).convert('RGBA'))
bron, van, tot = map(int, sys.argv[1:4])
os.makedirs(K + '/bron/voor_benenvast', exist_ok=True)
ob = L(ORIG % (S, bron))[..., 3] > 128
for n in range(van, tot + 1):
    pad = '%s/hulp/%s/%s_%02d.png' % (K, S, S, n)
    keep = '%s/bron/voor_benenvast/%s_%02d.png' % (K, S, n)
    if not os.path.exists(keep): Image.fromarray(L(pad)).save(keep)
    kr = L(keep); kb = L('%s/hulp/%s/%s_%02d.png' % (K, S, S, bron)) if n != bron else kr
    if n == bron: kb = L(keep)
    else: kb = L('%s/bron/voor_benenvast/%s_%02d.png' % (K, S, bron)) if os.path.exists('%s/bron/voor_benenvast/%s_%02d.png' % (K, S, bron)) else L('%s/hulp/%s/%s_%02d.png' % (K, S, S, bron))
    _, rb = riem(kr); _, rbb = riem(kb); cut = max(rb, rbb) + 2
    on = L(ORIG % (S, n))[..., 3] > 128
    best = None
    for dy in range(-6, 7):
        for dx in range(-10, 11):
            sh = np.roll(np.roll(ob, dy, 0), dx, 1)
            a, b = sh[cut:], on[cut:]
            v = (a & b).sum() / (a | b).sum()
            if best is None or v > best[0]: best = (v, dx, dy)
    v, dx, dy = best
    leg = np.roll(np.roll(kb, dy, 0), dx, 1)
    uit = kr.copy(); uit[cut:] = 0; uit[cut:] = leg[cut:]
    Image.fromarray(uit).save(pad)
    print(n, 'verschuiving', dx, dy, 'IoU orig %.3f' % v, 'naad', cut)
