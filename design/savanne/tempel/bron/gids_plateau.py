# Silhouetgids voor het tempelplateau, op 259 px per Amir, voor Grok als edit-basis
from PIL import Image, ImageDraw
A=259; D=52; W_TR=112; N=3; TOP=1036; RISE=29
W=TOP+2*N*W_TR
CW,CH=1800,1200
x0=(CW-W)//2; L=700  # looplijn in de gids
def F(k): return L-RISE*k+D//2   # voorrand van trede k (k=4 is het bovenvlak)
im=Image.new('RGB',(CW,CH),'white'); d=ImageDraw.Draw(im)
face=(176,112,70); top=(120,84,58); edge=(150,98,62)
base=L+50
# blokken: per trede een rechthoek van voorrand tot base, en een bovenstrook
blokken=[]
for k in range(1,N+2):
    if k<=N:
        l=x0+(k-1)*W_TR; r=x0+W-(k-1)*W_TR
    else:
        l=x0+N*W_TR; r=x0+W-N*W_TR
    blokken.append((k,l,r))
for k,l,r in blokken:
    d.rounded_rectangle([l,F(k)-D,r,F(k)+14],radius=14,fill=top)
    d.rounded_rectangle([l,F(k),r,base],radius=12,fill=face)
    d.line([l+8,F(k),r-8,F(k)],fill=edge,width=3)
im.save('gids_plateau.png')
print('x0',x0,'W',W,'L',L,[F(k) for k in range(1,5)])
