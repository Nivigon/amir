"""Robijnspeer omkleuren met de zonekaart.
Gebruik: python3 omkleuren.py uit.png robijn=#3080FF ijzer=#C0C0C8 ...
Zones (kleur in speer_zones.png):
  robijn       #FF0000  grote robijnpunt
  robijn_klein #FF8800  kleine robijn in het midden
  ijzer_kop    #0000FF  haken en kraag onder de punt
  ijzer_ring   #00FFFF  ring om de kleine robijn
  hout         #FFFF00  schacht
  leer         #00C800  spiraal van leer
  ijzer_punt   #8800FF  pin onderaan
Zwart (#000000) is de omlijning en blijft altijd zoals hij is.
"""
import sys, numpy as np
from PIL import Image
from pathlib import Path
D = Path(__file__).parent
ZONES = {'robijn':(255,0,0),'robijn_klein':(255,136,0),'ijzer_kop':(0,0,255),
         'ijzer_ring':(0,255,255),'hout':(255,255,0),'leer':(0,200,0),'ijzer_punt':(136,0,255)}

def omkleuren(kleuren):
    src = np.array(Image.open(D/"speer_kleur.png").convert('RGBA')).astype(float)
    zm = np.array(Image.open(D/'speer_zones.png').convert('RGB'))
    out = src.copy()
    L = src[...,:3] @ [0.299,0.587,0.114]
    for naam, hexkleur in kleuren.items():
        m = np.all(zm == ZONES[naam], -1)
        if not m.any(): continue
        ref = np.percentile(L[m], 80)          # lichte basistoon van de zone
        f = (L[m] / max(ref,1))[:,None]        # schaduw en highlights blijven
        c = np.array([int(hexkleur[i:i+2],16) for i in (1,3,5)], float)
        out[m,:3] = np.clip(c * f, 0, 255)
    return Image.fromarray(out.astype(np.uint8), 'RGBA')

if __name__ == '__main__':
    uit = sys.argv[1]
    k = dict(a.split('=') for a in sys.argv[2:])
    omkleuren(k).save(uit)
