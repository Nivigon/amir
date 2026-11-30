"""GIF van een set in Krijgsheer-kleuren met groene stokken. python3 gif.py set prefix uit.gif [ms]"""
import sys, os, glob, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kleur
from PIL import Image
S, pre, uit = sys.argv[1:4]; ms = int(sys.argv[4]) if len(sys.argv) > 4 else 70
W = os.environ.get('GW', '/home/claude/kh/w')
n = len(glob.glob(f'/home/claude/amir/karakters/amir/stokken/bron/lijf/{S}_*.png'))
fr = []
for i in range(n):
    f = '%02d' % i
    p = f'{W}/{pre}{f}_uit.png'
    a = np.array(Image.open(p).convert('RGBA'))
    k, _ = kleur.kleur(a)
    bg = Image.new('RGBA', (594, 301), (215, 200, 170, 255))
    st = f'/home/claude/kh/stok/{S}_{f}_alles.png'
    if os.path.exists(st):
        bg.alpha_composite(Image.open(st))
    bg.alpha_composite(Image.fromarray(k))
    if os.path.exists(st):
        bg.alpha_composite(Image.open(st.replace('alles', 'voor')))
    fr.append(bg.convert('RGB').convert('P', palette=Image.ADAPTIVE))
fr[0].save(uit, save_all=True, append_images=fr[1:], duration=ms, loop=0)
