# Silhouetgids v2 voor het tempelplateau: elk loopvlak een duidelijk bovenvlak van 52 px, zachte voet
from PIL import Image, ImageDraw
import random
random.seed(3)
D=52; W_TR=112; N=3; TOP=1036; RISE=29; M=4
W=TOP+2*N*W_TR
CW,CH=1800,1000
x0=(CW-W)//2; L=520
def F(k): return L-RISE*k+D//2
im=Image.new('RGB',(CW,CH),'white'); d=ImageDraw.Draw(im)
vlak=(196,160,118); vlakAchter=(170,134,96); rand=(120,80,52); face=(168,104,64)
base=L+34
banden=[]
for k in range(1,N+2):
    i=min(k-1,N); banden.append((k,x0+i*W_TR,x0+W-i*W_TR))
for k,l,r in banden:
    # voorkant
    d.rounded_rectangle([l,F(k)-2,r,base],radius=10,fill=face)
    # bovenvlak: achterrand iets donkerder, verloop naar voren lichter
    for y in range(F(k)-D,F(k)):
        t=(y-(F(k)-D))/D
        c=tuple(int(vlakAchter[j]+(vlak[j]-vlakAchter[j])*t) for j in range(3))
        d.line([l+6,y,r-6,y],fill=c)
    d.line([l+6,F(k)-D,r-6,F(k)-D],fill=(140,104,72),width=2)   # achterrand
    d.line([l+4,F(k),r-4,F(k)],fill=rand,width=4)              # voorrand
# zachte voet: rafelige aardrand met platte stenen tot L+50
for x in range(x0-14,x0+W+14,3):
    h=random.randint(8,16)
    d.line([x,base-4,x,base+h],fill=(150,100,64))
for i in range(26):
    x=random.randint(x0,x0+W); y=random.randint(base+2,L+46)
    d.ellipse([x-random.randint(10,20),y-4,x+random.randint(10,20),y+4],fill=(150,138,122))
im.save('gids_plateau2.png'); print(x0,L,[F(k) for k in range(1,5)])
