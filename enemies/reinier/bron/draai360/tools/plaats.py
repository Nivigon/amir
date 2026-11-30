import json, numpy as np
from PIL import Image
W='/home/claude/werk/draai360'
K=np.load(W+'/keyed.npy'); ts=json.load(open(W+'/ts.json'))
s,dx,dy=0.816,-17,-18
def zet(fr, PADL, PADT, CW, CH):
    im=Image.fromarray(fr,'RGBA'); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    C=Image.new('RGBA',(CW,CH),(0,0,0,0)); C.alpha_composite(im,(dx+PADL,dy+PADT)); return C
