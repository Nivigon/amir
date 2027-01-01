# de lage brede poort (KORT=1): de opening zonder hek en het hek los, uit twee builds van bouw_spel.py (met en zonder GEENHEK=1), dus met precies het licht van de muur
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
MET,ZONDER,HEK,UIT=sys.argv[1:5]                # achter.webp met hek, achter.webp zonder hek, valhek.webp, map voor poort_leeg en poort_hek
S=4275/13.1944;BX,BY=1.0463,.83;X=lambda a:round((a-BX)*S);Y=lambda a:round((a-BY)*S)
A=np.asarray(Image.open(MET).convert('RGBA'));L=np.asarray(Image.open(ZONDER).convert('RGBA'))
g=np.asarray(Image.open(HEK).convert('RGBA').resize((round(1.2593*S),round(1.9537*S)),Image.LANCZOS));h,w=g.shape[:2];gx,gy=X(8.42-.63),Y(5.80)-h
a=g[...,3];P=A[gy:gy+h,gx:gx+w,:3].astype(np.float32);Q=L[gy:gy+h,gx:gx+w,:3].astype(np.float32)
zien=nd.binary_erosion((np.abs(nd.gaussian_filter(P-Q,(1,1,0))).max(2)>10)&(a>200),iterations=2)
def vul(P,zien):                                 # wat achter de steen zat, krijgt de kleur van het dichtstbijzijnde stuk ijzer op dezelfde rij
    i=nd.distance_transform_edt(~zien,sampling=(4,1),return_distances=False,return_indices=True);return P[i[0],i[1]]
K=np.where((zien|((np.abs(P-Q).max(2)>6)&(a>120)))[...,None],P,vul(P,zien))
hek=np.dstack([K,a]).clip(0,255).astype(np.uint8);Image.fromarray(hek).save(UIT+'/poort_hek.webp',quality=92)
x0,y0,x1,y1=gx-12,gy-6,gx+w+12,Y(5.80)+8
leeg=L[y0:y1,x0:x1].copy();d=np.abs(A[y0:y1,x0:x1,:3].astype(int)-leeg[...,:3].astype(int)).max(2)>3
m=nd.binary_dilation(nd.binary_closing(np.pad(d,20),iterations=18)[20:-20,20:-20],iterations=3);m=nd.binary_fill_holes(m)
leeg[...,3]=(np.clip(nd.gaussian_filter(m.astype(np.float32),1.2)*1.4,0,1)*255).astype(np.uint8);Image.fromarray(leeg).save(UIT+'/poort_leeg.webp',quality=92)
r=lambda q:[round(v,5) for v in q];print('leeg',r([BX+x0/S,BY+y0/S,(x1-x0)/S,(y1-y0)/S]),'hek',r([BX+gx/S,BY+gy/S,w/S,h/S]))
