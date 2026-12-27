#!/usr/bin/env python3
"""Bakt de platen van het linkerdeel van groot Kofara (Stad 26, notities/verfhof.md).

    design/rotsdecor/rotshol.webp     het begroeide hol tussen de toren en de stad, met een gang erin (4,4 x 2,35 Amir)
    design/rotsdecor/grotmond.webp    het gat in de rotswand, 2,2 Amir breed, met dezelfde binnenkant
    design/stad/kofara/*.webp         de zijmuur, de arm en de mand van de takel, puin, takken, kruik, doorns en het skelet aan het touw

Alles komt uit platen die er al waren; bron/kleivloer.png is een strook van de kleigrond uit het spel.

    python3 tools/kofara_links_bak.py && python3 tools/gen-offline-manifest.py

Vereist Pillow en numpy.
"""
import math
import os
import random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'design') + '/'
UIT = D + 'stad/kofara/'
V = D + 'savanne/vegetatie/'
A = 324                                              # px per Amir van de holen
P = 318                                              # px per Amir van de stad


def plaat(pad):
    im = Image.open(pad).convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())


def bewaar(im, pad):
    im.save(pad, quality=92, method=6)
    print(os.path.relpath(pad, ROOT), im.size, os.path.getsize(pad) // 1024, 'KB')


def tint(im, licht, kleur):
    n = np.asarray(im).astype(float)
    g = n[..., :3] * np.array(kleur) * licht
    return Image.fromarray(np.dstack([np.clip(g, 0, 255), n[..., 3]]).astype('uint8'))


def licht(im, v):
    a = im.getchannel('A')
    im = ImageEnhance.Brightness(im).enhance(v)
    im.putalpha(a)
    return im


# ---- de holen ----
GW, GH = 660, 600                                      # het gat, op 300 px per Amir getekend
TOP = [(40, 600), (62, 480), (50, 390), (95, 300), (118, 205), (190, 140), (235, 80), (330, 48), (410, 62),
       (478, 120), (540, 165), (566, 260), (612, 350), (600, 450), (628, 600)]


def ruw(punten, stap, seed):
    """De rechte stukken van de omtrek worden grillig, zoals gebroken steen."""
    r, uit = random.Random(seed), []
    for (x0, y0), (x1, y1) in zip(punten, punten[1:]):
        n = 5
        for i in range(n):
            t = i / n
            s = 0 if i == 0 else stap
            uit.append((x0 + (x1 - x0) * t + r.uniform(-s, s), min(GH, y0 + (y1 - y0) * t + r.uniform(-s, s))))
    return uit + [punten[-1]]


def vorm(punten, zacht=0.0):
    m = Image.new('L', (GW * 2, GH * 2), 0)
    ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in punten], fill=255)
    m = m.resize((GW, GH), Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(zacht)) if zacht else m


def gat(binnenkant):
    mond = ruw(TOP, 5, 7)
    yy, xx = np.mgrid[0:GH, 0:GW]
    binnen = vorm(mond)
    uit = Image.new('RGBA', (GW, GH), (0, 0, 0, 0))
    # een zachte schaduw op de wand rondom, zodat het gat erin ligt en er niet op geplakt is
    uit.paste(Image.new('RGBA', (GW, GH), (44, 36, 32, 255)), (0, 0), vorm(mond, 9).point(lambda v: int(v * 0.8)))
    uit.paste(binnenkant, (0, 0), binnen)
    # de dikte van de rots: het steen van de klif, rechts en boven in het gat
    steen = Image.open(os.path.join(D, 'cliff.png')).convert('RGBA').crop((500, 300, 500 + GW, 300 + GH))
    steen = Image.alpha_composite(Image.new('RGBA', steen.size, (90, 80, 72, 255)), steen)
    schuin = np.clip(1.05 - (yy / GH) * 0.45, 0, 1)
    steen = Image.fromarray(np.dstack([np.asarray(steen)[..., i] * f * schuin for i, f in enumerate((.66, .63, .61))] + [np.full((GH, GW), 255)]).astype('uint8'))
    dieper = vorm([(x - 30 + (i % 4) * 5, y + 12 if y < GH else GH) for i, (x, y) in enumerate(mond)], 0.8)
    dik = ImageChops.subtract(binnen, dieper)
    uit.paste(steen, (0, 0), dik)
    # een donkere lijn langs de rand, zoals de lijnen in de rots
    lijn = ImageChops.subtract(binnen, binnen.filter(ImageFilter.MinFilter(5)))
    uit.paste(Image.new('RGBA', (GW, GH), (48, 40, 36, 255)), (0, 0), lijn)
    # onderaan niet uitgelopen: daar ligt de straat
    return uit



class Boog:
    """De rotsboog uit Grok, vrij van zijn witte achtergrond, met waar het gat zit."""
    def __init__(self):
        im = Image.open(D + 'rotswand_boog.jpg').convert('RGB')
        wit = np.asarray(im).astype(int).min(2)
        al = Image.fromarray((np.clip((236 - wit) / 26, 0, 1) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
        im = im.convert('RGBA')
        im.putalpha(al)
        self.b = b = round(3.1 * A)
        im = im.resize((b, round(b * im.height / im.width)), Image.LANCZOS)
        self.h = h = im.height - round(.11 * A)      # de losse steentjes onder de looplijn vallen weg
        self.im = im.crop((0, 0, b, h))
        self.a = np.asarray(self.im)[..., 3]
        xs = np.where(self.a[h - round(.5 * A)][200:800] < 30)[0] + 200
        self.mx = int((xs.min() + xs.max()) / 2)
        kol = np.where(self.a[:, self.mx] < 30)[0]
        self.top = int(kol[kol > 100].min())


def gang(B):
    """De binnenkant van een hol: dezelfde boog nog twee keer, kleiner en donkerder, met een vloer van klei die naar binnen loopt."""
    b, gr, mx = B.b, B.h, B.mx
    d = Image.new('RGBA', (b, gr), (25, 20, 18, 255))
    yy, xx = np.mgrid[0:gr, 0:b]
    ar = np.asarray(Image.open(UIT + 'bron/kleivloer.png').convert('RGB').resize((1300, 240), Image.LANCZOS)).astype(float)
    h = round(.30 * A)
    n = np.zeros((h, b, 4))
    for y in range(h):
        t = y / (h - 1)
        X = np.clip(((np.arange(b) - mx - 14 * (1 - t)) / (.42 + .58 * t) + 650).astype(int), 0, 1299)
        n[y, :, :3] = ar[int(t ** .7 * 239), X] * (.16 + .62 * t ** 1.3) * np.array([.98, .95, .93])
        n[y, :, 3] = 255 * min(1, t * 6)
    vloer = Image.fromarray(n.astype('uint8'))
    for s, l, op, dx in ((.44, .24, .235, 20), (.66, .44, .13, 9)):
        r = B.im.resize((round(b * s), round(gr * s)), Image.LANCZOS)
        if s < .5:
            r, m = r.transpose(Image.FLIP_LEFT_RIGHT), (b - mx) * s
        else:
            m = mx * s
        r = tint(r, l, (1, .92, .84))
        x, y = round(mx + dx - m), round(gr - op * A - r.height)
        # wat naast de boog valt is de wand van de gang
        wand = tint(Image.open(D + 'savanne/grot/achterwand.jpg').convert('RGBA').resize((1065, 600)).crop((0, 0, b, 600)).resize((b, gr)), l * .8, (1, .92, .84))
        dicht = np.asarray(r.getchannel('A')).copy()
        for rij in range(dicht.shape[0]):
            z = np.where(dicht[rij] > 128)[0]
            if len(z):
                dicht[rij, :z[0]] = 255
                dicht[rij, z[-1]:] = 255
        om = Image.new('L', (b, gr), 255)
        om.paste(Image.fromarray(dicht), (x, y))
        d.paste(wand, (0, 0), om)
        t = Image.new('RGBA', (b, gr))
        t.paste(r, (x, y))
        d.alpha_composite(t)
        sch = om.filter(ImageFilter.GaussianBlur(16)).point(lambda q: int(q * .55))   # schaduw naar binnen
        d.paste((14, 11, 10, 255), (0, 0), ImageChops.multiply(sch, ImageChops.invert(om)))
        if s < .5:
            d.alpha_composite(vloer, (0, gr - h))
    d.alpha_composite(vloer.crop((0, h - round(.13 * A), b, h)), (0, gr - round(.13 * A)))
    # de zon staat rechtsboven, dus de linkerwand en de drempel vangen iets
    n = np.asarray(d).astype(float)
    n[..., :3] *= (1 + np.clip(1.28 - np.hypot((xx - (mx - 230)) / 330, (yy - gr) / 420), 0, .55))[..., None]
    n[..., :3] *= (1 - .5 * np.clip(1 - (yy - B.top) / 230, 0, 1))[..., None]
    n[..., 3] = 255
    return Image.fromarray(np.clip(n, 0, 255).astype('uint8'))


def donkerder(d, B):
    yy, xx = np.mgrid[0:B.h, 0:B.b]
    q = np.asarray(d).astype(float)
    q[..., :3] *= (.50 + .22 * np.clip(np.hypot((xx - B.mx - 12) / 170, (yy - B.h + 190) / 190), 0, 1) ** 1.6)[..., None]
    return Image.fromarray(q.astype('uint8'))


def botten(d, B):
    def leg(f, cx, op, br, rot, l):
        i = Image.open(D + f).convert('RGBA')
        i = i.crop(i.getbbox())
        i = i.resize((round(br * A), round(i.height * br * A / i.width)), Image.LANCZOS)
        if rot:
            i = i.rotate(rot, Image.BICUBIC, expand=True)
        i = tint(i, l, (1, .94, .86))
        x, y = round(B.mx + cx * A - i.width / 2), round(B.h - op * A - i.height)
        t, sm = Image.new('RGBA', d.size), Image.new('L', d.size)
        sm.paste(i.getchannel('A').resize((i.width, max(2, i.height // 4))), (x + 4, y + i.height - i.height // 8))
        d.paste((12, 9, 8, 255), (0, 0), sm.filter(ImageFilter.GaussianBlur(5)).point(lambda q: int(q * .6)))
        t.paste(i, (x, y))
        d.alpha_composite(t)
    leg('rotsdecor/brok_07.png', .42, .13, .22, 0, .42)
    leg('botten/ribben.png', .13, .19, .27, 0, .42)
    leg('botten/skull_buffel.png', .25, .045, .25, 0, .74)
    leg('botten/bot_lang.png', 0, .06, .2, 8, .62)


def begroeid(hol):
    """Half groen, half droog gras om en op de rots, met een struik deels voor het gat."""
    W, H = round(4.4 * A), round(2.35 * A)
    doek = Image.new('RGBA', (W, H))
    C = Image.open(V + 'struik12_C_still.png').convert('RGBA')
    C = C.crop(C.getbbox())
    G = Image.open(V + 'gras12w_A_still.webp').convert('RGBA')
    G = G.crop(G.getbbox())
    GB = plaat(V + 'gras12w_B_still.png')
    ha = np.asarray(hol.getchannel('A')) > 128

    def rand(cx):                                    # de hoogte van de rots op cx, in Amir
        k = ha[:, int(np.clip(hol.width / 2 + cx * A, 0, hol.width - 1))]
        return (hol.height - k.argmax()) / A if k.any() else 0

    def zet(src, cx, onder, breed, f=0, rot=0, l=1, schaduw=0):
        w = round(breed * A)
        im = src.resize((w, round(src.height * w / src.width)), Image.LANCZOS)
        if f:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if rot:
            im = im.rotate(rot, Image.BICUBIC, expand=True)
        if l != 1:
            im = licht(im, l)
        x, y = round(W / 2 + cx * A - im.width / 2), round(H - onder * A - im.height)
        if schaduw:
            m = Image.new('L', (W, H))
            m.paste(im.getchannel('A'), (x, y + 16))
            m = ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .5)), doek.getchannel('A'))
            laag = Image.new('RGBA', (W, H))
            laag.paste((25, 22, 14, 255), (0, 0), m)
            doek.alpha_composite(laag)
        t = Image.new('RGBA', (W, H))
        t.paste(im, (x, y))
        doek.alpha_composite(t)
    zet(C, -.5, rand(-.5) - .45, 1.0, 0, 14, .8)
    zet(C, -1.45, 0, 1.4, 0, 0, .82)
    zet(C, 1.25, .1, 1.1, 1, 0, .82)
    for cx, b, f, r in ((.12, .68, 1, 0), (.55, .6, 0, -10), (-1.0, .55, 1, 18), (.95, .5, 0, -20)):
        zet(GB if b > .6 else G, cx, rand(cx) - .18, b, f, r, .86)
    doek.alpha_composite(hol, ((W - hol.width) // 2, H - hol.height))
    zet(C, -.6, rand(-.6) - .24, .8, 0, 24, .95, 1)
    zet(C, .5, rand(.5) - .24, .85, 1, -16, .97, 1)
    for cx, b, f, r in ((-.1, .5, 1, 2), (.8, .45, 0, -22), (-1.08, .44, 1, 28), (1.12, .4, 0, -26)):
        zet(G, cx, rand(cx) - .17, b, f, r, .98, 1)
    for s, cx, b, f, l in ((C, 1.5, 1.1, 0, 1), (G, 1.0, .62, 1, 1), (GB, 1.75, .6, 0, 1), (GB, -1.8, .75, 1, .95), (C, -1.05, 1.75, 0, 1.02), (G, -1.5, .7, 0, 1), (GB, -.5, .55, 1, 1)):
        zet(s, cx, -.02 if cx == 1.5 else -.03, b, f, 0, l, 1)
    return doek


def holen():
    B = Boog()
    leeg = gang(B)
    # de grot in de wand: dezelfde gang, zo groot dat hij het gat vult
    k = 1.62
    g = donkerder(leeg, B).resize((round(B.b * k), round(B.h * k)), Image.LANCZOS)
    x, y = round(B.mx * k) - 330, g.height - GH
    im = gat(g.crop((x, y, x + GW, y + GH)))
    b = round(2.2 * A)
    bewaar(im.resize((b, round(b * GH / GW)), Image.LANCZOS), D + 'rotsdecor/grotmond.webp')
    # het losse hol, met botten
    botten(leeg, B)
    m = np.zeros((B.h, B.b), 'uint8')                # alleen in het gat: waar de boog dicht is wint de boog
    for y in range(B.h):
        z = np.where(B.a[y] > 128)[0]
        if len(z):
            m[y, max(300, z[0]):min(690, z[-1])] = 255
    m[-6:] = m[-7]
    d = donkerder(leeg, B)
    d.putalpha(Image.fromarray(m).filter(ImageFilter.MinFilter(5)))
    d.alpha_composite(B.im)
    bewaar(begroeid(d), D + 'rotsdecor/rotshol.webp')


# ---- om de toren ----
def zijmuur():
    """Het schuine stuk van de ruine (gevel_ruine2) tot een brokkelige rechterrand."""
    r = random.Random(4)
    g = Image.open(D + 'stad/gevel_ruine2.png').convert('RGBA')
    pt, x, y = [(0, 0), (430, 0), (432, 290)], 440, 300
    while y < 1017:
        x = min(860, x + (724 - 404) / (752 - 297) * 24) if y < 752 else x + r.choice((0, 6, 16))
        pt += [(x + 24, y), (x + 24, y + 24)]
        y += 24
    m = Image.new('L', g.size)
    ImageDraw.Draw(m).polygon(pt + [(0, 1017)], fill=255)
    g.putalpha(ImageChops.multiply(g.getchannel('A'), m))
    a = np.asarray(g).copy()
    for yy in range(752, 1017):                      # de verse breuk rechts krijgt een donkere steenrand
        q = np.where(a[yy, :, 3] > 120)[0]
        if len(q):
            e, n = q[-1], 26 + (yy // 24 * 7) % 16
            a[yy, max(0, e - n):e + 1, :3] = (a[yy, max(0, e - n):e + 1, :3] * (.72 if yy % 12 > 1 else .45)).astype('uint8')
    z = Image.fromarray(a).crop((40, 40, 860, 1017))
    z = z.crop(z.getbbox())
    a = np.asarray(z)[:z.height - 40].copy()         # de balkkoppen onderaan eraf, de witte rand op de breuk weg
    a[(a[..., :3].min(axis=2) > 150) & (a[..., 2] > 165), 3] = 0
    a[(a[..., 3] < 200) & (a[..., :3].min(axis=2) > 110), 3] = 0
    bewaar(Image.fromarray(a), UIT + 'zijmuur.webp')


def takel():
    """De arm en de mand los, op de maat van de stad (STAD_TAKEL.schaal), naar links. Het midden van de mand is zijn touw."""
    s, draai = .38, 928
    arm = Image.open(D + 'stad/takel_arm.png').convert('RGBA')
    ma = Image.open(D + 'stad/takel_mand.png').convert('RGBA')
    bewaar(arm.resize((round(arm.width * s), round(arm.height * s)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT), UIT + 'takel_arm.webp')
    lang = Image.new('RGBA', (ma.width, ma.height + 90))   # een langer touw dan in de stad
    lang.alpha_composite(ma, (0, 90))
    lang.alpha_composite(ma.crop((0, 0, ma.width, 120)))
    px = draai - 738
    half = max(px, ma.width - px)
    t = Image.new('RGBA', (2 * half, lang.height))
    t.alpha_composite(lang, (half - px, 0))
    bewaar(t.resize((round(t.width * s), round(t.height * s)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT), UIT + 'takel_mand.webp')


def klein_goed():
    for n, f in (('puinhoop', 'stad/voorgrond/potten.png'), ('takkenbos', 'stad/voorgrond/mand.png'), ('kruik', 'stad/voorgrond/kruik.png'),
                 ('doorn', 'doornbos/a_rond/doornbos_a_0_heel.png'), ('doorn_half', 'doornbos/a_rond/doornbos_a_2_hit.png')):
        im = Image.open(D + f).convert('RGBA')
        bewaar(im.crop(im.getbbox()), UIT + n + '.webp')


# ---- het skelet aan het touw ----
def skelet():
    """De botten van het skelet met de speer, hangend: het touw loopt van de tak naar de strop en zit precies in het midden."""
    BOT = D + 'botten/skelet/delen/'
    L=lambda n:Image.open(BOT+n+'.png').convert('RGBA')
    def poly(im,p):
        m=Image.new('L',im.size);ImageDraw.Draw(m).polygon(p,fill=255);a=im.getchannel('A');a=Image.composite(a,Image.new('L',im.size),m);im=im.copy();im.putalpha(a);return im
    romp=L('skelet_2_romp');kop=L('skelet_1_schedel');bek=L('skelet_3_bekken');bov=L('skelet_5_bovenarm_ver');dij=L('skelet_6_bovenbenen');been=L('skelet_7_onderbenen')
    arm=poly(L('skelet_9_onderarm_ver'),[(0,0),(48,0),(62,45),(100,130),(118,165),(245,215),(245,258),(90,258),(60,170),(30,110),(18,55)])
    bov=poly(bov,[(8,0),(60,0),(60,40),(43,60),(42,200),(50,258),(0,258),(9,200),(17,60),(6,40)])
    W,H=760,1700;doek=Image.new('RGBA',(W,H))
    def zet(im,piv,doel,rot=0,licht=1,s=1):
        nonlocal doek
        if s!=1:im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);piv=(piv[0]*s,piv[1]*s)
        if licht!=1:
            a=im.getchannel('A');im=ImageEnhance.Brightness(im).enhance(licht);im.putalpha(a)
        R=900;t=Image.new('RGBA',(R,R));t.paste(im,(round(R/2-piv[0]),round(R/2-piv[1])));t=t.rotate(rot,Image.BICUBIC)
        v=Image.new('RGBA',(W,H));v.paste(t,(round(doel[0]-R/2),round(doel[1]-R/2)));doek=Image.alpha_composite(doek,v)
    X,Y=300,560                                           # de schouder
    # het touw loopt van de tak recht naar de nek; alles hangt daaronder
    NX,NY=X+58,Y-42
    def lus(p0,p1,p2,dik=22):                                # een stukje touw langs een boog
        nonlocal doek
        v=None;n=9
        P=[((1-u)**2*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0],(1-u)**2*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]) for u in [i/n for i in range(n+1)]]
        L_=Image.new('L',(W,H));ImageDraw.Draw(L_).line(P,fill=255,width=dik,joint='curve')
        r=max(1,dik//2)
        for q in (P[0],P[-1]):ImageDraw.Draw(L_).ellipse((q[0]-r,q[1]-r,q[0]+r,q[1]+r),fill=255)
        vel=Image.new('RGBA',(W,H));tt=t.resize((round(t.width*dik/26),dik),Image.LANCZOS)
        for i in range(n):
            x0,y0=P[i];x1,y1=P[i+1];d=math.dist(P[i],P[i+1])+6;st=Image.new('RGBA',(int(d)+2,dik));st.paste(tt.crop((i*17%40,0,i*17%40+int(d)+2,dik)),(0,0))
            st=st.rotate(-math.degrees(math.atan2(y1-y0,x1-x0)),Image.BICUBIC,expand=True);w=Image.new('RGBA',(W,H));w.paste(st,(round((x0+x1-st.width)/2),round((y0+y1-st.height)/2)));vel=Image.alpha_composite(vel,w)
        doek=Image.alpha_composite(doek,vel)
    # het touw: om de borst en omhoog naar de tak
    t=Image.open(D+'takelwiel/touw/touw_tegel.png').convert('RGBA');t=t.crop(t.getbbox());t=t.resize((round(t.width*26/t.height),26),Image.LANCZOS)
    def touw(a,b):
        nonlocal doek
        n=math.dist(a,b);s=Image.new('RGBA',(int(n),26))
        for x in range(0,int(n),t.width):s.paste(t,(x,0))
        s=s.rotate(-math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])),Image.BICUBIC,expand=True);v=Image.new('RGBA',(W,H));v.paste(s,(round((a[0]+b[0]-s.width)/2),round((a[1]+b[1]-s.height)/2)));doek=Image.alpha_composite(doek,v)
    lus((NX-34,NY+6),(NX+2,NY-20),(NX+40,NY+2))              # de achterkant van de strop
    # achter: verre arm en been
    zet(arm,(18,8),(X+118,Y+232),-34,.72);zet(bov,(30,12),(X+120,Y-5),4,.72)
    zet(been,(40,35),(X+72,Y+592),-62,.72);zet(dij,(18,130),(X+40,Y+385),-110,.72)
    zet(romp,(70,20),(X,Y),0)
    zet(bek,(45,12),(X-30,Y+300),0)
    zet(been,(40,35),(X-2,Y+606),-46);zet(dij,(18,130),(X+8,Y+385),-118)
    zet(arm,(18,8),(X+4,Y+246),-30);zet(bov,(30,12),(X,Y),-1)
    wervel=romp.crop((95,0,170,48))
    zet(wervel,(37,40),(X+58,Y-14),6);zet(wervel,(37,40),(X+58,Y-40),-4)
    zet(kop,(112,205),(X+58,Y-46),-66)
    touw((NX-30,30),(NX-30,NY-6))                            # van de tak naar de knoop achter de nek
    lus((NX-34,NY+4),(NX+2,NY+34),(NX+42,NY+6))              # de voorkant van de strop
    for i in range(5):lus((NX-49,NY-22-i*17),(NX-30,NY-16-i*17),(NX-11,NY-22-i*17),19)   # de knoop
    touw((NX-70,22),(NX+12,22));touw((NX-68,42),(NX+10,42))
    half=max(NX-30-doek.getbbox()[0],doek.getbbox()[2]-(NX-30));bb=doek.getbbox()
    g = doek.crop((round(NX - 30 - half), bb[1], round(NX - 30 + half), bb[3])).transpose(Image.FLIP_LEFT_RIGHT)
    k, lang = 400, 1.4                                 # px per Amir, en hoe lang hij met touw is
    g = tint(g, 1, (.93, .84, .70))
    bewaar(g.resize((round(g.width * k * lang / g.height), round(lang * k)), Image.LANCZOS), UIT + 'skelet_strop.webp')


if __name__ == '__main__':
    holen()
    zijmuur()
    takel()
    klein_goed()
    skelet()
