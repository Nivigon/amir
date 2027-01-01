#!/usr/bin/env python3
"""Bakt de spullen van de winkelkamers (Duka en Bibi Shani, KAMER.winkel in index.html) uit wat er al in design/ en items/ staat.

    python3 tools/kamer_winkel_bak.py

Geen Grok-bronnen: alles is geknipt, gecombineerd of omgekleurd uit bestaande plaatjes. Schrijft design/kamer/winkel.webp (de atlas),
winkel_mat_duka.webp en winkel_mat_shani.webp, en drukt de rijen voor KAMER_SPUL af (met v: 'winkel'). Zie notities/kamers.md.
Vereist: pillow, numpy.
"""
import glob,json,math,os,re
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';BI=R+'design/stad/binnen/';HA=R+'design/stad/haven/';VA=R+'design/stad/verfhof/aankleding/'
O=lambda f:Image.open(f if f.startswith('/') else R+f).convert('RGBA')
crop=lambda im:im.crop(im.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox())
spul=O('design/kamer/spul.webp');
D={m[1]:dict(x=int(m[2]),y=int(m[3]),w=int(m[4]),u=int(m[5])) for m in re.finditer(r"\{ k: '(\w+)', h: [\d.]+, s: '\w+', b: [\d.]+, x: (\d+), y: (\d+), w: (\d+), u: (\d+) \}",open(R+'index.html').read())}
# alleen wat een winkelkamer in STAD_23 gebruikt komt in de atlas; de deuren met een doek komen sinds 1-1-2027 uit tools/kamer_deur_bak.py
NODIG='steen1 steen2 steen3 steen4 steen5 boog_leem kraam_d kraam_s plank3 plank4 plank5 nis_k nis_o bank_o bank_l i_kal i_kalb i_kalvb i_kall i_dubbel i_dubbels i_kantine i_flacon i_wardb i_wardp i_bundel i_jager i_karavaan i_oker i_zak i_potplat i_doekpot i_vijzelb i_mandl i_mandp w_leven w_gris kh_lang balen amforen kist_b citroen aloe plant tak schedel speerrek slinger_l'.split()
at=lambda k:spul.crop((D[k]['x'],D[k]['y'],D[k]['x']+D[k]['w'],D[k]['y']+D[k]['u']))
def hoog(im,h):return im.resize((max(1,round(im.width*h/im.height)),round(h)),Image.LANCZOS)
def tint(im,mul,sat=1.0):
    a=np.asarray(im).astype(float).copy();l=a[...,:3].mean(-1,keepdims=True);a[...,:3]=np.clip((l+(a[...,:3]-l)*sat)*np.array(mul),0,255);return Image.fromarray(a.astype('uint8'))
def kleur(im,masker,rgb):   # hue swap: keep luminance
    a=np.asarray(im).astype(float).copy();m=masker(a)[...,None];l=a[...,:3]@np.array([.3,.59,.11]);ref=np.median(l[(m[...,0]>.5)&(a[...,3]>200)])
    n=np.clip((l/ref)[...,None]*np.array(rgb),0,255);l2=np.asarray(Image.fromarray(np.clip(l,0,255).astype('uint8')).filter(ImageFilter.MedianFilter(3))).astype(float);n=np.clip((.25+.75*np.clip(l2/ref,0,1.5))[...,None]*np.array(rgb),0,255);a[...,:3]=a[...,:3]*(1-m)+n*m;return Image.fromarray(a.astype('uint8'))
OK=(1.0,.76,.53)      # crème leem -> okeren leem van de koepel
E={}
def zet(k,im,h,s,b=0):E[k]=(crop(im),h,s,b)
# ---- doeken
luif=O(VA+'luifel_doek.webp');bl=lambda a:np.asarray(Image.fromarray((np.clip((a[...,2]-a[...,0]+12)/24,0,1)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5))).astype(float)/255
m0=bl(np.asarray(luif).astype(float))
zet('luifel_d',kleur(kleur(luif,lambda a:1-m0,(188,140,62)),lambda a:m0,(88,50,98)),.62,'wand')
zet('luifel_s',kleur(kleur(luif,lambda a:1-m0,(186,150,100)),lambda a:m0,(108,112,72)),.62,'wand')
def doorgang(g,okr=False):
    d=O('design/stad/gordijn/'+g+'.png');w,h=d.size;c=Image.new('RGBA',(w+90,h+60));q=ImageDraw.Draw(c)
    q.rectangle((62,40,w+28,h+60),fill=(24,15,11,255))
    li=at('plank').crop((0,0,D['plank']['w'],14));post=at('tafel').crop((22,60,48,190))
    for x in(34,w+30):c.paste(post.resize((30,h+20)),(x,40))
    c.alpha_composite(at('tafel').crop((0,0,373,32)).resize((w+90,46)),(0,0));c.alpha_composite(d.resize((w-10,h-14)),(50,40));return c
zet('deur_adire',doorgang('adire'),1.62,'wand');zet('deur_olijf',doorgang('olijf'),1.62,'wand');zet('deur_rood',doorgang('rood_oker'),1.5,'wand')
def boogdoek(g):   # een lap in de ronde boogdeur van de koepel
    w,h=300,470;m=Image.new('L',(w*2,h*2));q=ImageDraw.Draw(m);q.ellipse((0,0,2*w-1,2*w-1),fill=255);q.rectangle((0,w,2*w,2*h),fill=255);m=m.resize((w,h),Image.LANCZOS)
    c=Image.new('RGBA',(w,h),(34,21,14,255));d=O('design/stad/gordijn/'+g+'.png');d=d.crop((14,40,d.width-14,d.height)).resize((w-6,h-34),Image.LANCZOS);c.alpha_composite(d,(3,10))
    a=np.asarray(c).astype(float).copy();v=np.linspace(.55,1,90)[:,None,None];a[:90,:,:3]*=v;c=Image.fromarray(a.astype('uint8'));c.putalpha(m);return c
zet('boog_rood',boogdoek('rood_oker'),1.24,'wand');zet('boog_olijf',boogdoek('olijf'),1.24,'wand')
def kraam():        # de luifel op twee palen, in de koepel
    W_,H_=1000,735;c=Image.new('RGBA',(W_,H_));p=O(VA+'droogpaal.webp')
    p=tint(p.resize((30,H_-34),Image.LANCZOS),(.9,.86,.8));c.alpha_composite(p,(48,34));c.alpha_composite(p,(W_-78,34))
    c.alpha_composite(crop(E['luifel_d'][0]).resize((W_,215),Image.LANCZOS),(0,20));return c
zet('kraam_d',kraam(),2.1,'vloer')
def kraam_s():      # stadshuis: het doek geknoopt aan twee palen die op de toonbank staan en tot in de balk lopen
    W_,H_=1000,720;c=Image.new('RGBA',(W_,H_));p=tint(O(VA+'droogpaal.webp').resize((30,H_),Image.LANCZOS),(.95,.92,.86))
    c.alpha_composite(p,(52,0));c.alpha_composite(p,(W_-82,0));c.alpha_composite(crop(E['luifel_d'][0]).resize((W_,195),Image.LANCZOS),(0,46))
    q=ImageDraw.Draw(c)
    for x in(52,W_-82):
        for i in range(5):q.line((x-4,66+i*7,x+34,60+i*7),fill=(150,118,76,255),width=5);q.line((x-4,69+i*7,x+34,63+i*7),fill=(82,58,34,255),width=2)
    return c
zet('kraam_s',kraam_s(),2.1,'vloer')
def boogleem():      # de tweede boog van de achterkamer, dichtgemetseld
    w,h=300,470;t=O('design/kamer/rond.webp').crop((330,700,630,850)).resize((300,150));c=Image.new('RGBA',(w,h))
    for i in range(4):c.paste(t if i%2 else t.transpose(1),(0,i*150-60))
    br=O('design/kamer/rond.webp').crop((1335,768,1425,846)).resize((190,165));c.alpha_composite(tint(br,(.93,.92,.9)),(50,250))
    m=Image.new('L',(w*2,h*2));q=ImageDraw.Draw(m);q.ellipse((0,0,2*w-1,2*w-1),fill=255);q.rectangle((0,w,2*w,2*h),fill=255);m=m.resize((w,h),Image.LANCZOS)
    b=np.asarray(m.filter(ImageFilter.GaussianBlur(16))).astype(float)/255;a=np.asarray(c).astype(float).copy();a[...,:3]*=(.45+.45*b)[...,None];c=Image.fromarray(a.astype('uint8'));c.putalpha(m);return c
zet('boog_leem',boogleem(),1.24,'wand')
# ---- planken en nissen
pl=at('plank')
def plank(br):
    l,m,r=pl.crop((0,0,30,36)),pl.crop((30,0,153,36)),pl.crop((153,0,183,36));c=Image.new('RGBA',(br,36));c.paste(l,(0,0));x=30;f=0
    while x<br-30:
        q=m.transpose(0) if f else m;q=q.crop((0,0,min(123,br-30-x),36));c.paste(q,(x,0));x+=123;f^=1
    c.paste(r,(br-30,0));return c
for n,b in(('plank3',300),('plank4',420),('plank5',560)):zet(n,plank(b),.2,'wand',.93)
nis=at('nis');zet('nis_k',nis,.66,'wand',.07);zet('nis_o',tint(nis,OK,.9),.66,'wand',.07);zet('nis_og',tint(nis,OK,.9),.86,'wand',.07)
# ---- toonbanken
zet('bank_o',tint(O('design/savanne/wachthuis/opstap_leem.png'),(1.0,.86,.7),.95),.64,'vloer',.95)
zet('bank_l',tint(at('leembank'),OK,.85),.58,'vloer',.95)
# ---- waar
it='items/winkel/'
for k,f,h in [('i_kal','items/potions/hppotion.png',.36),('i_kalb','items/shani/kalebas_beter.png',.38),('i_kalvb','items/shani/kalebas_veel_beter.png',.4),('i_kall','items/shani/kalebas_legendarisch.png',.42),
  ('i_dubbel','items/shani/tegengif_dubbel.png',.36),('i_dubbels','items/shani/tegengif_dubbel_schorpioen.png',.36),('i_kantine','items/shani/tegengif_kantine.png',.3),('i_flacon','items/shani/tegengif_flacon.png',.34),
  ('i_wardb','items/shani/ward_knock.png',.36),('i_wardp','items/shani/ward_zwart.png',.36),('i_bundel','items/tassen/cloth_bundle.png',.3),('i_jager','items/tassen/hunters_pack.png',.42),('i_karavaan','items/tassen/caravan_pack.png',.42),
  ('i_oker','items/tassen/ochre_pouch.png',.32),('i_zak','items/tassen/traders_sack.png',.36),('i_potplat','design/shani/werkplek/potje_plat.png',.18),('i_doekpot','design/shani/werkplek/potje_doek.png',.32),('i_vijzelb','design/shani/werkplek/vijzel_b.png',.3),
  ('i_mandl','design/shani/werkplek/mand_laag.png',.2),('i_mandp','design/shani/werkplek/mand_plat.png',.16)]:
    im=O(f)
    if 'tassen' in f:   # wit in de lus weg
        a=np.asarray(im).copy();a[(a[...,:3].min(-1)>246)]=0;im=Image.fromarray(a) if 'cloth' not in f else im
    if f.endswith('dubbel.png') or f.endswith('kantine.png') or f.endswith('flacon.png') or f.endswith('schorpioen.png'):
        m=np.asarray(Image.open(R+f.replace('.png','_masker.png')).convert('L').resize(im.size)).astype(float)/255;rgb={'i_dubbel':(58,74,96),'i_dubbels':(150,84,44),'i_kantine':(70,96,120),'i_flacon':(96,120,66)}[k]
        a=np.asarray(im).astype(float).copy();a[...,:3]=a[...,:3]*(1-m[...,None])+a[...,:3]*np.array(rgb)/225*m[...,None];im=Image.fromarray(np.clip(a,0,255).astype('uint8'))
    zet(k,im,h,'klein')
for k,f,h in [('w_leven',it+'leven.png',.34),('w_gris',it+'amulet.png',.36),('w_slang','items/shani/amulet_slang.png',.36),('w_schorp','items/shani/amulet_schorpioen.png',.36)]:zet(k,O(f),h,'wand')
for n in('takje','latje','hoorn'):zet('wv_'+n,O(glob.glob(R+'design/savanne/**/*windvanger_'+n+'.png',recursive=True)[0]),.75,'wand')
for n in('kort','lang','rood'):zet('kh_'+n,O(glob.glob(R+'design/savanne/**/*kalebas_'+n+'.png',recursive=True)[0]),{'kort':.5,'lang':.85,'rood':.8}[n],'wand')
# ---- grote stukken
zet('balen',O(HA+'balen.webp'),.72,'vloer');zet('amforen',O(HA+'amforen.webp'),.72,'vloer');zet('kist_b',O(HA+'kist.webp'),.46,'vloer',.98);zet('droogrek',O(VA+'droogrek.webp'),1.3,'vloer')
zet('citroen',O('design/stad/waterhof/pot_e.png'),1.0,'vloer');zet('aloe',O('design/stad/waterhof/pot_c.png'),.72,'vloer');zet('plant',O('design/stad/waterhof/pot_d.png'),.46,'vloer')
zet('tak',O('design/stad/voorgrond/mand.png'),.55,'vloer');zet('schedel',O('design/savanne/grond/strooi_groot_1.png'),.4,'wand')
# ---- speerrek: het rek van de winkel met de speren die Duka verkoopt, rechtop
def rek(sp,br=618):
    r=O('design/stad/wapenrek/wapenrek.png');A=br/2.05;L=round(1.72*A);c=Image.new('RGBA',(br,L+14));y0=c.height-r.height
    c.alpha_composite(r,(0,y0));xs=np.linspace(130,br-130,len(sp))
    for x,f in zip(xs,sp):
        s=crop(O('design/speer/'+f+'/jav.png'));s=s.rotate(90,expand=True);s=hoog(s,L);sh=Image.new('RGBA',s.size,(20,10,4,0));sh.putalpha(s.getchannel('A').point(lambda v:v//3))
        c.alpha_composite(sh,(round(x-s.width/2)+7,3));c.alpha_composite(s,(round(x-s.width/2),0))
    voor=r.crop((0,0,r.width,70));c.alpha_composite(voor,(0,y0)) if False else None
    return c
zet('speerrek',rek(['pathfinder','piercer','ardhi','gouden']),1.76,'vloer')
# ---- slingers: touw in een boog met kruiden en kalebassen
def slinger(br,zak,dingen,dik=7,boog=1):
    H=zak+330;c=Image.new('RGBA',(br,H));f=lambda x:12+zak*(1-((2*x/br-1)**2)) if boog>0 else 12+zak*((2*x/br-1)**2)
    q=ImageDraw.Draw(c)
    for x in range(4,br-4):
        y=f(x);q.line((x,y,x,y+dik),fill=(92,68,42,255));q.point((x,y+1),fill=(140,108,70,255))
        if x%9<3:q.line((x,y+1,x+2,y+dik-1),fill=(62,44,26,255))
    for px,im,h in dingen:
        im=hoog(crop(im),h);x=round(px*br);y=round(f(x));c.alpha_composite(im,(max(0,min(br-im.width,x-im.width//2)),y-2))
    return c
KB=lambda n:O('design/shani/werkplek/kruidenbos_'+n+'.png');KH=lambda n:O(glob.glob(R+'design/savanne/**/*kalebas_'+n+'.png',recursive=True)[0])
g,o,b=KB('groen'),KB('oker'),KB('bessen')
zet('slinger_l',slinger(1000,110,[(.06,o,150),(.15,g,170),(.24,KH('kort'),150),(.33,b,165),(.42,o,180),(.52,g,160),(.62,KH('rood'),190),(.72,o,150),(.81,b,175),(.91,g,150)]),1.0,'wand')
zet('slinger_k',slinger(560,60,[(.1,o,150),(.28,g,170),(.46,KH('kort'),150),(.64,b,165),(.84,o,160)]),.95,'wand')
# ---- lap onder de waar op de toonbank
def loper(f,n):
    d=O('design/stad/gordijn/'+f+'.png');d=d.crop((14,150,250,420));return d
# ---- blote baksteen uit de gevel van Ishmul, zodat de kamer dezelfde muur heeft als de straat
def steen(b):
    q=O('design/stad/gevel.png').crop(b);a=np.asarray(q).astype(float);r,g_,bl=a[...,0],a[...,1],a[...,2]
    m=((r-g_)/np.maximum(r,1)>.33)&(r<215);m=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MedianFilter(5))
    k=Image.new('L',(m.width+2,m.height+2),0);k.paste(m.point(lambda v:255 if v>127 else 0),(1,1));w=np.asarray(k)>0
    y,x=np.nonzero(w);j=np.abs(x-np.median(x)).__add__(np.abs(y-np.median(y))).argmin();ImageDraw.floodfill(k,(int(x[j]),int(y[j])),128)
    k=k.point(lambda v:255 if v==128 else 0);ImageDraw.floodfill(k,(0,0),64);k=np.asarray(k)[1:-1,1:-1]!=64    # het grootste stuk, zonder gaten
    l=a[...,:3].mean(2,keepdims=True);a[...,:3]=np.clip((l+(a[...,:3]-l)*.5)*np.array([1.14,1.03,.95])+10,0,255)
    a[...,3]=np.asarray(Image.fromarray((k*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)))
    return crop(Image.fromarray(a.astype('uint8')))
for n,b,h in(('steen1',(700,425,850,556),.62),('steen2',(195,448,372,556),.5),('steen3',(158,845,300,968),.58),('steen4',(655,815,748,968),.72),('steen5',(118,622,190,712),.34)):
    zet(n,steen(b),h,'wand')
# ---- atlas
W=2400;x=y=rij=0;pl_=[]
for k in sorted(NODIG,key=lambda k:-min(E[k][0].height,{'wand':700,'vloer':620,'klein':170}[E[k][2]])):
    im,h,s,b=E[k];m={'wand':700,'vloer':620,'klein':170}[s]
    if im.height>m:im=hoog(im,m)
    if im.width>1100:im=im.resize((1100,round(im.height*1100/im.width)),Image.LANCZOS)
    if x+im.width+4>W:x=0;y+=rij+4;rij=0
    pl_.append((k,im,h,s,b,x,y));x+=im.width+4;rij=max(rij,im.height)
A=Image.new('RGBA',(W,y+rij))
for k,im,h,s,b,x,y in pl_:
    A.paste(im,(x,y));print("  { k: '%s', v: 'winkel', h: %s, s: '%s', b: %s, x: %d, y: %d, w: %d, u: %d },"%(k,h,s,b,x,y,im.width,im.height))
A.save(R+'design/kamer/winkel.webp',quality=90,method=6);print(A.size)
# ---- rieten matten: een rustig weefsel, zonder naad, met een doffe rand
def mat(uit,mul,rand):
    t=O(BI+'wand_mat.png');t=t.crop((14,14,t.width-14,t.height-14));w,h=t.size;c=Image.new('RGBA',(w*5,h*2))
    for i in range(5):
        for j in range(2):
            q=t.transpose(0) if i%2 else t;q=q.transpose(1) if j%2 else q;c.paste(q,(i*w,j*h))
    a=np.asarray(c).copy();a[...,3]=255;c=Image.fromarray(a);W2,H2=c.size;v=Image.new('RGBA',c.size);q=ImageDraw.Draw(v)
    for d,al in((0,190),(1,0)):
        if al:
            for b0,b1 in((26,54),(66,76)):
                q.rectangle((b0,0,b1,H2),fill=rand+(al,));q.rectangle((W2-b1,0,W2-b0,H2),fill=rand+(al,))
    c.alpha_composite(v);tint(c,mul,.9).convert('RGB').save(R+'design/kamer/'+uit,quality=88,method=6)
mat('winkel_mat_duka.webp',(1.42,1.30,1.16),(112,66,88));mat('winkel_mat_shani.webp',(1.42,1.36,1.18),(100,106,66))

