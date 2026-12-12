#!/usr/bin/env python3
"""De speer-flex van Mkuki (Y): Grok-clip bad6e43d naar frames op een eigen canvas, met de speer los (MK_LOS).

Leest raw/fNN.png (320x530 uitsnedes van de clip, 10 fps), keyt magenta, haalt de groene stok eruit, meet per frame
de stok (onderkant, richting) en schrijft:
  lijf (zonder stok), het volle frame met de gewone speer erin, en de speerstand voor los.json.
    zonekaarten: per frame de zones van de outfits (MK_OUTFIT), geleerd uit de idle en de trappose (kleur en hoogte),
    plus regels voor de riem en de koperen banden. De schuine band wordt niet herkend en telt als huid.

  python3 tools/mkuki_flex_bouw.py <map met fNN.png> <uitmap>
"""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = sys.argv[1] if len(sys.argv) > 1 else 'raw'      # de uitsnedes van de clip
OUT = sys.argv[2] if len(sys.argv) > 2 else 'out'
N = 45
W, H, GROUND = 594, 561, 557           # canvas van de flex: de idle (594 x 301, grond 297) met 260 extra lucht erboven
IDLE_LIJF = REPO + '/karakters/amir/mkuki_spel/idle/idle_sp/idle_sp_00_lijf.png'
SPEER = REPO + '/karakters/amir/mkuki_spel/bron/amirspeer_proj.png'


def key(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) for i in range(3)]
    mx = np.maximum(np.maximum(r, b), 1)
    a = 1 - np.clip(((np.minimum(r, b) - g) / mx - 0.45) / 0.35, 0, 1)    # 0 = achtergrond
    return a


def stok_masker(rgb):
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    return (g > r + 45) & (g > b + 45)


def main():
    os.makedirs(OUT, exist_ok=True)
    frames = []
    for i in range(N):
        rgb = np.array(Image.open(f'{RAW}/f{i:02d}.png').convert('RGB'))
        a = key(rgb)
        gm = stok_masker(rgb) & (a > 0.3)
        # de zwarte rand van de stok: donkere pixels vlak naast het groen, alleen als ze in een dunne strook liggen
        rand = nd.binary_dilation(gm, iterations=3) & ~gm
        donker = rgb.max(axis=2) < 80
        weg = gm | (rand & donker)
        a2 = a.copy(); a2[weg] = 0
        # despill op de rand van het lijf
        out = rgb.astype(np.float32).copy()
        rd = (a2 > 0.02) & (a2 < 0.98)
        out[rd] = out[rd] * 0.55 + np.array([45, 30, 25]) * 0.45
        # groene zweem op de hand rond de stok: terug naar een bruine huidtint
        bij = nd.binary_dilation(gm, iterations=5) & (a2 > 0)
        gz = bij & (out[..., 1] > out[..., 0] - 8)
        lum = out[..., :3].mean(axis=2)
        out[gz] = np.stack([lum * 1.25, lum * 0.82, lum * 0.62], -1)[gz]
        # magenta in de bewegingsonscherpte (de hand die snel naar voren komt): paars wordt huid, en ondoorzichtiger
        R, G, Bl = out[..., 0], out[..., 1], out[..., 2]
        paars = (a2 > 0) & (Bl > G + 18) & (R > G + 18)
        sterk = np.clip((np.minimum(R, Bl) - G) / 120, 0, 1)
        out[..., 2] = np.where(paars, np.minimum(Bl, G * 0.85), Bl)
        out[..., 0] = np.where(paars, np.minimum(R, G * 1.45 + 8), R)
        a2 = np.where(paars, np.minimum(1, a2 + sterk * 0.35), a2)
        rgba = np.dstack([out, a2 * 255]).clip(0, 255).astype(np.uint8)
        # de stok meten: zijn pixels, de lange as, en de onderkant
        ys, xs = np.nonzero(gm)
        st = None
        if len(xs) > 40:
            P = np.stack([xs, ys], 1).astype(np.float64); m = P.mean(0); C = np.cov((P - m).T)
            ev, evec = np.linalg.eigh(C); d = evec[:, 1]
            if d[1] > 0: d = -d                                  # wijst omhoog (naar de punt)
            t = (P - m) @ d
            onder = m + d * t.min(); boven = m + d * t.max()
            st = dict(onder=onder.tolist(), boven=boven.tolist(), d=d.tolist(), n=len(xs))
        frames.append((rgba, st))
    # schaal en plek: frame 0 op de idle gelegd (lijfhoogte en voetmidden)
    idle = np.array(Image.open(IDLE_LIJF))[..., 3] > 60
    iy, ix = np.nonzero(idle)
    ih = iy.max() - iy.min() + 1
    al = frames[0][0][..., 3] > 60
    ay, ax = np.nonzero(al)
    ah = ay.max() - ay.min() + 1
    s = ih / ah
    # voetmidden: het midden van de onderste 12 rijen
    def voet(m):
        yy, xx = np.nonzero(m); y1 = yy.max(); sel = yy > y1 - 12
        return xx[sel].mean(), y1
    ivx, ivy = voet(idle); avx, avy = voet(al)
    tx = ivx - avx * s; ty = ivy + (GROUND - 297) - avy * s
    print('schaal', round(s, 4), 'verschuiving', round(tx, 1), round(ty, 1), 'lijf', ah, '->', ih)
    sp = Image.open(SPEER).convert('RGBA')
    Ls = 0.4603 * 594                                          # de speer van de idle, in canvaspixels
    data = []
    for i, (rgba, st) in enumerate(frames):
        im = Image.fromarray(rgba).resize((round(320 * s), round(530 * s)), Image.LANCZOS)
        lijf = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lijf.alpha_composite(im, (round(tx), round(ty)))
        lijf.save(f'{OUT}/flex_{i:02d}_lijf.png')
        if st is None:
            data.append(None); continue
        ox, oy = st['onder'][0] * s + round(tx), st['onder'][1] * s + round(ty)
        dx, dy = st['d']
        cx, cy = ox + dx * Ls / 2, oy + dy * Ls / 2
        r = math.degrees(math.atan2(dy, dx))
        data.append(dict(a='proj', cx=round(cx / W, 4), cy=round(cy / H, 4), w=round(Ls / W, 4), r=round(r, 1), f=0, b=1, op=1))
    json.dump(data, open(f'{OUT}/speer.json', 'w'))
    # de volle frames: speer achter het lijf
    for i, d in enumerate(data):
        lijf = Image.open(f'{OUT}/flex_{i:02d}_lijf.png')
        vol = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        if d:
            w = d['w'] * W; h = w * sp.height / sp.width
            spr = sp.resize((round(w), max(1, round(h))), Image.LANCZOS).rotate(-d['r'], resample=Image.BICUBIC, expand=True)
            vol.alpha_composite(spr, (round(d['cx'] * W - spr.width / 2), round(d['cy'] * H - spr.height / 2)))
        vol.alpha_composite(lijf)
        vol.save(f'{OUT}/flex_{i:02d}.png')



def zones():
  import glob
  from scipy.spatial import cKDTree
  SK=REPO+'/karakters/amir/mkuki_spel/'
  KL=[(0,0,255),(255,255,0),(255,0,0),(0,255,0),(0,255,255),(255,128,0),(255,0,255)]
  X=[];Y=[]
  for p in sorted(glob.glob(SK+'idle/idle_sp/idle_sp_*_lijf.png'))[:20]+[SK+'beweging/trap/trap_op_lijf.png',SK+'beweging/trap/trap_af_lijf.png']:
      a=np.array(Image.open(p).convert('RGBA')).astype(int); z=np.array(Image.open(p.replace('_lijf.png','_lijf_zones.png')).convert('RGBA')).astype(int)
      m=a[...,3]>200; ys,xs=np.nonzero(m); y0,y1=ys.min(),ys.max()
      yn=(np.arange(a.shape[0])-y0)/(y1-y0)
      for y,x in zip(*np.nonzero(m)):
          pass
      yy,xx=np.nonzero(m)
      lab=np.full(len(yy),-1)
      zz=z[yy,xx]
      for k,c in enumerate(KL):
          lab[(zz[:,3]>0)&(zz[:,0]==c[0])&(zz[:,1]==c[1])&(zz[:,2]==c[2])]=k
      f=np.column_stack([a[yy,xx,:3],yn[yy]*80])
      X.append(f[::3]);Y.append(lab[::3])
  X=np.concatenate(X);Y=np.concatenate(Y)
  T=cKDTree(X)
  for i in range(45):
      p=OUT+f'/flex_{i:02d}_lijf.png'
      a=np.array(Image.open(p).convert('RGBA')).astype(int)
      m=a[...,3]>20; ys,xs=np.nonzero(m)
      # lijfhoogte zonder uitgestoken arm: van boven tot onder
      y0,y1=ys.min(),ys.max(); yn=(np.arange(a.shape[0])-y0)/(y1-y0)
      f=np.column_stack([a[ys,xs,:3],yn[ys]*80])
      d,j=T.query(f,k=7)
      lab=np.full(a.shape[:2],-1)
      v=Y[j]
      best=np.array([np.bincount(r+1,minlength=8).argmax()-1 for r in v])
      lab[ys,xs]=best
      # opschonen: modusfilter 5x5 per klasse
      out=np.zeros(a.shape[:2],int)-1
      sc=np.zeros((9,)+a.shape[:2])
      for k in range(-1,7):
          sc[k+1]=nd.uniform_filter((lab==k).astype(float),5)
      out=sc.argmax(0)-1; out[~m]=-1
      r,g,b=a[...,0],a[...,1],a[...,2]
      out[out==3]=6
      koper=m&(r>135)&(r-g>=45)&(r-g<=100)&(g<r*0.72)&np.isin(out,[6,-1])
      koper=nd.binary_closing(koper,iterations=1)&m
      out[koper]=5
      # de riem: een band boven de schort, binnen de kolommen van de schort
      sch=out==1
      if sch.any():
          sy,sx=np.nonzero(sch); ya=sy.min()
          cols=sx[sy<ya+6]; xl,xr=cols.min()-2,cols.max()+2
          for y in range(max(0,ya-10),ya+2):
              for x in range(xl,xr+1):
                  if m[y,x] and out[y,x] in (-1,6) and a[y,x,:3].max()>40: out[y,x]=2
      z=np.zeros(a.shape,np.uint8)
      for k,c in enumerate(KL):
          s=out==k; z[s,:3]=c; z[s,3]=255
      Image.fromarray(z).save(p.replace('_lijf.png','_lijf_zones.png'))
      Image.fromarray(z).save(p.replace('_lijf.png','_zones.png'))
  print('ok')


if __name__ == '__main__':
    main()
    zones()
