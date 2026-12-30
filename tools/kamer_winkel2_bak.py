#!/usr/bin/env python3
"""Pakt design/kamer/bron/winkel2/*.webp in de tweede atlas van de winkelkamers (design/kamer/winkel2.webp) en drukt de rijen voor
KAMER_SPUL af (v: 'winkel2'). Hierin zitten de trap, de deur, het rek met gewone speren en wat in Kofara een andere kleur heeft (_o).

    python3 tools/kamer_winkel2_bak.py        daarna gen-offline-manifest.py

Vereist: pillow. Zie "Winkels met diepte" in notities/kamers.md.
"""
import glob,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/design/kamer/'
A=420                       # zoveel pixels is Amir in de nieuwe platen
# naam: hoogte in Amir (None: op schaal van de plaat), laag, zit (b), kaal (geen waas of donkere laag)
M=dict(trap_onder=(None,'vloer',0),trap_boven=(None,'vloer',0),rek_speer=(1.2,'vloer',0),droogrek_s=(1.34,'vloer',0),doeken=(1.25,'wand',0),deurblad=(1.58,'x',0),gordijn=(1.58,'x',0),
 leembank_o=(.55,'vloer',.95),luiken_o=(1.0,'wand',0),nis_k_o=(.66,'wand',.07),steen1_o=(.62,'wand',0),steen3_o=(.58,'wand',0),steen4_o=(.72,'wand',0),steen5_o=(.34,'wand',0),
 kraam_t=(2.0,'vloer',0),wandlap=(1.6,'wand',0),vaag_straat=(1,'x',0),vaag_hof=(1,'x',0),straatgrond=(1,'x',0))
W=2400;x=y=rij=0;P=[]
B={os.path.basename(f)[:-5]:Image.open(f).convert('RGBA') for f in glob.glob(R+'bron/winkel2/*.webp')}
for k in sorted(B,key=lambda k:(-B[k].height,k)):
    im=B[k]
    if x+im.width+4>W:x=0;y+=rij+4;rij=0
    P.append((k,im,x,y));x+=im.width+4;rij=max(rij,im.height)
C=Image.new('RGBA',(W,y+rij))
for k,im,x,y in P:
    C.paste(im,(x,y));h,s,b=M[k];print("  { k: '%s', v: 'winkel2', h: %s, s: '%s', b: %s, x: %d, y: %d, w: %d, u: %d },"%(k,round(im.height/A,3) if h is None else h,s,b,x,y,im.width,im.height))
C.save(R+'winkel2.webp',quality=90,method=6);print(C.size)
