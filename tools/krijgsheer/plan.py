"""Rasters plannen voor een set: groepen van drie frames met een stap ertussen, zodat de poses in een raster verschillen.
python3 plan.py setnaam prefix glob [draai-frames, komma's]  -> werk/<prefix>_gN.png/.json en werk/<prefix>_plan.json"""
import sys, glob, json, re, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import raster
W = '/home/claude/kh/w'
naam, pre, pat = sys.argv[1:4]
draai = set(int(x) for x in sys.argv[4].split(',')) if len(sys.argv) > 4 and sys.argv[4] else set()
fs = sorted(glob.glob(pat), key=lambda p: int(re.findall(r'(\d+)\.png$', p)[0]))
n = len(fs); G = (n + 2) // 3
groepen = [[i + G * k for k in range(3) if i + G * k < n] for i in range(G)]
plan = {}
for g, idx in enumerate(groepen):
    while len(idx) < 3:
        idx = idx + [idx[0]]
    ps = [fs[i] for i in idx]
    dr = tuple(j for j, i in enumerate(idx) if i in draai)
    raster.bouw('%s/%s_g%d' % (W, pre, g), ps, dr)
    plan['g%d' % g] = idx
json.dump({'frames': fs, 'groepen': plan}, open('%s/%s_plan.json' % (W, pre), 'w'), indent=1)
print(G, 'rasters', plan)
