# De kap van de linker achtermuur van The Raid (design/savanne/wal/achtermuur_kap.png).
# De donkere aangestampte aarde bovenop de wal (wal_heel.png, x 262 tot 600; verder staan de staken erboven) wordt uitgeknipt en over de
# bovenrand van achtermuur.png gelegd: de onderkant volgt de golvende rand van de muur (KAP_IN px de muur in),
# de bovenkant ligt vlak op KAP_TOP, zodat je er recht over loopt. Links het ronde eind van de kap, rechts
# loopt hij onder de wal door (die tekent erover). Het canvas is zo breed als de achtermuur en begint
# KAP_BOVEN px boven zijn bovenkant: in het spel dx -407 en dy 275 - KAP_BOVEN (RAID.stuk.wal).
# Daarnaast achtermuur_ver.png: de rechter achtermuur (aan de kant van het kamp, waar je niet op loopt) met dezelfde kap,
# maar in de nevel van de avond, alsof hij verder weg staat, met een lichte gradient: hoe verder van de wal, hoe vager
# (VER_NEVEL, van VER_BIJ tot VER_VER). In het spel gespiegeld op dx 811, dy 275 - KAP_BOVEN.
# python3 tools/raid_kap.py
from PIL import Image
import os

WAL = os.path.join(os.path.dirname(__file__), '..', 'design', 'savanne', 'wal')
KAP_BOVEN = 50          # zoveel px canvas boven de bovenkant van achtermuur.png
KAP_TOP = -30           # de vlakke bovenkant van de kap, t.o.v. de bovenkant van achtermuur.png
KAP_IN = 18             # zoveel px zakt de kap onder de rand van de muur
BRON_L, BRON_R = 262, 600
BRON_TOP, BRON_BOT = 172, 242   # de kap in wal_heel.png, van bovenkant tot onderkant
START = 6               # de kap begint zoveel px na de linkerrand van de achtermuur

wal = Image.open(os.path.join(WAL, 'wal_heel.png')).convert('RGBA')
am = Image.open(os.path.join(WAL, 'achtermuur.png')).convert('RGBA')
W, H = am.size
wp, ap = wal.load(), am.split()[-1].load()

def rand(x):  # de bovenrand van de achtermuur in kolom x
    for y in range(H):
        if ap[x, y] > 128: return y
    return H

def masker(r, g, b, a):  # hoe kap is deze pixel: grijsbruine aarde, niet het oranje leem
    if a < 10: return 0.0
    return max(0.0, min(1.0, (95 - (r - b)) / 30))

bron_w = BRON_R - BRON_L
out = Image.new("RGBA", (W, 160), (0, 0, 0, 0))
op = out.load()
for x in range(START, W):
    k = x - START
    k %= 2 * bron_w                       # gespiegeld herhalen, zonder naad
    sx = BRON_L + (k if k < bron_w else 2 * bron_w - 1 - k)
    top = KAP_TOP + KAP_BOVEN
    bot = rand(x) + KAP_IN + KAP_BOVEN
    if bot - top < 20: bot = top + 20
    for y in range(max(0, top - 3), min(out.height, bot + 8)):
        f = (y - top) / (bot - top)       # 0 bovenkant, 1 onderkant van de kap
        sy = BRON_TOP + f * (BRON_BOT - BRON_TOP)
        if sy < 0 or sy >= wal.height - 1: continue
        y0 = int(sy); t = sy - y0
        p0, p1 = wp[sx, y0], wp[sx, y0 + 1]
        r, g, b, a = [p0[i] * (1 - t) + p1[i] * t for i in range(4)]
        m = masker(r, g, b, a) * a / 255
        if m <= 0: continue
        op[x, y] = (int(r), int(g), int(b), int(255 * m))
out.save(os.path.join(WAL, 'achtermuur_kap.png'))
print('achtermuur_kap.png', out.size, 'dy', 275 - KAP_BOVEN, 'loopvlak y', 275 + KAP_TOP + 5)

# de rechter achtermuur: muur en kap in een plaat, in de nevel
VER_NEVEL = (140, 92, 92)   # de kleur van de verre bergen bij avond
VER_BIJ, VER_VER = 0.16, 0.42   # zoveel nevel aan de kant van de wal (rechts in de bron) en aan het verre eind (links)
VER_DONKER = 0.93
ver = Image.new("RGBA", (W, H + KAP_BOVEN), (0, 0, 0, 0))
ver.alpha_composite(am, (0, KAP_BOVEN))
ver.alpha_composite(out, (0, 0))
vp = ver.load()
for x in range(W):
    t = VER_VER + (VER_BIJ - VER_VER) * (x / (W - 1))
    for y in range(ver.height):
        r, g, b, a = vp[x, y]
        if not a: continue
        vp[x, y] = tuple(int((c * VER_DONKER) * (1 - t) + n * t) for c, n in zip((r, g, b), VER_NEVEL)) + (a,)
ver.save(os.path.join(WAL, 'achtermuur_ver.png'))
print('achtermuur_ver.png', ver.size)
