# Meet de dissel van een karplaat voor KV.karren: waar hij uit het platform komt (x), het draaipunt (y), de punt, en de
# hoek waarop de balk met zijn laagste punt op de grond ligt (de onderkant van de plaat, waar de wielen staan). Hangende
# riemen tellen niet mee (alleen de balk boven y 320); in het spel wordt alles onder de grond afgeknipt.
#   python3 tools/kar_dissel_meet.py design/karavaan/kar.png [x] [y]
import sys,cv2,numpy as np
p=sys.argv[1];a=cv2.imread(p,cv2.IMREAD_UNCHANGED)[:,:,3];H,W=a.shape
x=int(sys.argv[2]) if len(sys.argv)>2 else max(int(np.where(a[y]>128)[0].max()) for y in range(240,266))+1
y=int(sys.argv[3]) if len(sys.argv)>3 else 300
ys,xs=np.where(a[:320,x:]>128);xs=xs+x
for th in np.arange(0,0.6,0.0025):
    if (y+(xs-x)*np.sin(th)+(ys-y)*np.cos(th)).max()>=H-3: break
print(f"dissel: {{ x: {x}, y: {y}, hoek: {round(th,4)}, punt: {int(xs.max())} }}")
