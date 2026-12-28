#!/usr/bin/env python3
"""De dood van de schorpioen: uit de originele Grok-clip (enemies/schorpioen1/bron/) naar enemies/schorpioen1/dood/.
    python3 tools/schorpioen_dood_knip.py
Magenta en de schaduw eronder weg op verhouding, groene zweem weg, op de maat van de loopbeelden (0,77)."""
import glob, json, os, subprocess
import cv2, numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'enemies', 'schorpioen1')
FR = [50, 52, 54, 56, 58, 60, 94, 96, 98, 100, 102, 104]                 # elk beeld staat dubbel in de clip; 62 tot 92 staat hij stil
DUUR = [.05, .045, .04, .035, .05, .09, .045, .04, .04, .045, .06, .1]   # seconden; daarna het laatste beeld vasthouden
S, DX, DY, W, H, GROND = .77, -42, -59.8, 780, 460, 433
clip = glob.glob(os.path.join(R, 'bron', 'schorpioen_dood_grok_*.mp4'))[0]
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', clip, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout, np.uint8).reshape(-1, 704, 1280, 3)

def vrij(a):
    f = a.astype(np.float32); r, g, b = f[..., 0].copy(), f[..., 1].copy(), f[..., 2].copy()
    q = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1); al = np.clip((.62 - q) / .34, 0, 1)
    n, l, st, _ = cv2.connectedComponentsWithStats((al > .5).astype('uint8')); al *= cv2.dilate((l == 1 + st[1:, 4].argmax()).astype('uint8'), np.ones((3, 3)))
    r2, b2 = np.minimum(r, g * 1.12 + 10), np.minimum(b, g + 4)
    zweem = (g > r2 * .95) & (b2 > r2 * .3); g2 = np.where(zweem, r2 * .93, g)     # het gele oog blijft
    return np.dstack([r2, g2, np.minimum(b2, g2), al * 255])

os.makedirs(os.path.join(R, 'dood'), exist_ok=True); M = np.float32([[S, 0, DX], [0, S, DY]])
for j, i in enumerate(FR):
    a = vrij(v[i]); a[..., :3] *= a[..., 3:] / 255; a = cv2.GaussianBlur(a, (0, 0), .35); z = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_AREA)
    z[..., :3] = z[..., :3] / np.maximum(z[..., 3:] / 255, 1e-3); Image.fromarray(z.clip(0, 255).astype('uint8')).save(os.path.join(R, 'dood', f'dood_{j + 1:02d}.png'), optimize=False)
json.dump(dict(w=W, h=H, ground=GROND, n=len(FR), duur=DUUR, uitleg='kijkt naar rechts, zelfde schaal als SCP_WALK; teken hem 193 beeldpixels verder naar links dan een loopbeeld, dan blijft zijn kop op dezelfde plek'), open(os.path.join(R, 'dood', 'dood.json'), 'w'), indent=1, ensure_ascii=False)
