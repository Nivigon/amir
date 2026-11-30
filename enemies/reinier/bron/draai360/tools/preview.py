import json,numpy as np
from PIL import Image, ImageDraw
RJ=json.load(open('/home/claude/amir/enemies/reinier/reinier.json'))
info=json.load(open('uit/info.json')); n=len(info['kies'])
# wereldcanvas rond het anker
AX,GY,WW,HH=520,560,1000,640
def plak(im,dx,dy):
    C=Image.new('RGBA',(WW,HH),(255,0,255,255)); C.alpha_composite(im,(int(round(AX+dx)),int(round(GY+dy)))); 
    d=ImageDraw.Draw(C); d.line((0,GY,WW,GY),fill=(90,0,90)); return C
seq=[]
for i in range(59):
    nm,dx,dy,w,h=RJ['draai'][str(i)]
    im=Image.open(f'/home/claude/amir/enemies/reinier/{nm}.webp').convert('RGBA')
    seq.append(plak(im,dx,dy))
    if i==24:
        for k in range(n): seq.append(plak(Image.open(f'uit/kleur/r{k}.png'),info['dx'],info['dy']))
        seq.append(plak(im,dx,dy))
small=[f.resize((WW//2,HH//2),Image.LANCZOS).convert('RGB') for f in seq]
small[0].save('draai360_preview.gif',save_all=True,append_images=small[1:],duration=42,loop=0)
# contactvel van de lus
cw=info['canvas'][0]//2; ch=info['canvas'][1]//2
sheet=Image.new('RGB',(7*cw,3*(ch+18)),(255,0,255)); d=ImageDraw.Draw(sheet)
for k in range(n):
    im=Image.open(f'uit/kleur/r{k}.png'); im=im.resize((cw,ch),Image.LANCZOS)
    x=(k%7)*cw; y=(k//7)*(ch+18); sheet.paste(im,(x,y+18),im); d.text((x+4,y+3),f'r{k}  t={info["kies"][k]}',fill=(0,0,0))
sheet.save('draai360_lus.png'); print(len(seq))
