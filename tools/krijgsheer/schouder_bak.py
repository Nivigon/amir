"""Bakt het losse schouderstuk in volgens de plaatsing uit de Animeer tool (Kopieer alle instellingen).
python3 schouder_bak.py plaatsing.json set map_kaal map_uit [stuk.png]
  map_kaal: frames zonder stuk; stuk.png in dezelfde kleuren als die frames (hulp of Krijgsheer)."""
import sys, os, json
from PIL import Image
P = json.load(open(sys.argv[1])); S = sys.argv[2]; kaal, uit = sys.argv[3], sys.argv[4]
K = '/home/claude/amir/karakters/amir/krijgsheer/los/'
stuk = Image.open(sys.argv[5] if len(sys.argv) > 5 else K + 'schouderstuk.png').convert('RGBA')
W, H = P['canvasW'], P['canvasH']
for i, fr in enumerate(P['frames'][S]):
    L = fr['L'].get('schouder')
    if not L or not L['on']: continue
    f = f'{S}_{i:02d}.png'; a = Image.open(os.path.join(kaal, f)).convert('RGBA')
    w = L['w'] * W; h = w * stuk.height / stuk.width
    s = stuk.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)
    if L['flip']: s = s.transpose(Image.FLIP_LEFT_RIGHT)
    s = s.rotate(-L['rot'], resample=Image.BICUBIC, expand=True)
    x, y = L['cx'] * W - s.width / 2, L['cy'] * H - s.height / 2
    laag = Image.new('RGBA', a.size); laag.alpha_composite(s, (round(x), round(y))) if x >= 0 and y >= 0 else laag.paste(s, (round(x), round(y)), s)
    o = Image.alpha_composite(laag, a) if L.get('behind') else Image.alpha_composite(a, laag)
    o.save(os.path.join(uit, f)); print(f, 'rot', L['rot'], 'flip', L['flip'])
