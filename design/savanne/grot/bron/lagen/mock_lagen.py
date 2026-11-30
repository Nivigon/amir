from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
import numpy as np, random
random.seed(4)
W,H=1280,720; vloer=590
stuk=[Image.open(f'mock/stuk{i}.png') for i in range(4)]
def tint(im, kleur, sterk, licht):
    a=np.array(im).astype(float); rgb=a[...,:3]*licht
    rgb=rgb*(1-sterk)+np.array(kleur)*sterk
    a[...,:3]=rgb; return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
# achtergrond: diepte, boven bijna zwart, onder koel
bgA=np.zeros((H,W,3))
for y in range(H):
    t=y/H; bgA[y]=np.array([10,12,16])*(1-t)+np.array([28,36,44])*t
img=Image.fromarray(bgA.astype(np.uint8)).convert('RGBA')
# lichtbundel uit een scheur, ver weg
bundel=Image.new('RGBA',(W,H),(0,0,0,0)); dr=ImageDraw.Draw(bundel)
dr.polygon([(860,120),(905,120),(1000,600),(800,600)],fill=(180,200,210,38))
img.alpha_composite(bundel.filter(ImageFilter.GaussianBlur(18)))
def rij(schaal, kleur, sterk, licht, blur, ybase, stap, y0=0):
    global img
    laag=Image.new('RGBA',(W,H),(0,0,0,0)); x=-random.randint(0,150)
    while x<W:
        s=random.choice(stuk); f=schaal*random.uniform(0.85,1.15)
        p=s.resize((int(s.width*f),int(s.height*f)))
        if random.random()<0.5: p=p.transpose(Image.FLIP_LEFT_RIGHT)
        p=tint(p,kleur,sterk,licht)
        laag.alpha_composite(p,(x,ybase-p.height))
        # hangende tegenhanger van boven
        if random.random()<0.6:
            h=random.choice(stuk).resize((int(stuk[0].width*f*0.8),int(stuk[0].height*f*0.6))).transpose(Image.FLIP_TOP_BOTTOM)
            h=tint(h,kleur,sterk,licht); laag.alpha_composite(h,(x+random.randint(40,200),y0))
        x+=int(p.width+stap*random.uniform(0.6,1.4))
    img.alpha_composite(laag.filter(ImageFilter.GaussianBlur(blur)))
rij(0.42,(40,52,62),0.75,0.5,2.2,vloer-60,120,70)     # ver: klein, koel, wazig
rij(0.68,(46,44,46),0.55,0.45,1.2,vloer-25,170,40)    # midden
# dichtbij: de zuilen vlak achter het speelvlak, met de fakkels erop
dicht=Image.new('RGBA',(W,H),(0,0,0,0))
for i,x,f in [(1,400,1.05),(2,975,1.0),(0,160,1.1)]:
    p=stuk[i].resize((int(stuk[i].width*f),int(stuk[i].height*f))); p=tint(p,(58,46,38),0.35,0.42)
    dicht.alpha_composite(p,(x,vloer+12-p.height))
img.alpha_composite(dicht.filter(ImageFilter.GaussianBlur(0.4)))
# speelvlak: het spel zonder wand
g=np.array(Image.open('/home/claude/shots/groen_6300.png').convert('RGBA')).astype(int)
r,gg,b=g[...,0],g[...,1],g[...,2]
mask=(gg>r+35)&(gg>b+35)
yy=np.arange(H)[:,None].repeat(W,1)
klei=(yy<192)&(r>gg+18)&(r>b+30)
mask|=klei
g[...,3]=np.where(mask,0,255)
spel=Image.fromarray(g.astype(np.uint8),'RGBA')
img.alpha_composite(spel)
# donker behalve rond de fakkels
Y,X=np.mgrid[0:H,0:W]; Y0=Y
dk=np.ones((H,W))*0.42*np.clip(0.55+Y0/H,0,1)
for fx,fy in [(490,400),(655,400),(1068,400)]:
    dk+=np.exp(-(((X-fx)**2+(Y-fy)**2)/(2*170**2)))*0.75
dk=np.clip(dk,0,1.05)
a=np.array(img).astype(float); a[...,:3]*=dk[...,None]
img=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
# warme gloed
gl=Image.new('RGBA',(W,H),(0,0,0,0)); d2=ImageDraw.Draw(gl)
for fx,fy in [(490,400),(655,400),(1068,400)]: d2.ellipse((fx-110,fy-110,fx+110,fy+110),fill=(255,160,80,40))
img.alpha_composite(gl.filter(ImageFilter.GaussianBlur(50)))
# voorgrond: bijna zwarte rots voor de camera, onscherp
vg=Image.new('RGBA',(W,H),(0,0,0,0))
p=stuk[0].resize((300,900)); p=tint(p,(12,9,8),0.96,0.2); vg.alpha_composite(p,(-190,-40))
p=stuk[2].resize((240,560)).transpose(Image.FLIP_TOP_BOTTOM); p=tint(p,(12,9,8),0.96,0.2); vg.alpha_composite(p,(1130,-330))
p=stuk[3].resize((150,240)); p=tint(p,(12,9,8),0.96,0.2); vg.alpha_composite(p,(1180,520))
img.alpha_composite(vg.filter(ImageFilter.GaussianBlur(6)))
img.convert('RGB').save('mock/grot_lagen.png'); print('ok')
