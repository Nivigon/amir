import sys, numpy as np, cv2
sys.path.insert(0,'scripts')
from tuigkit import K, romp
from PIL import Image
def potmasker(o,Tr=42,cap=90,lijn=70):
  S,T=romp(o[...,3],Tr)
  V=o[...,:3].max(-1)
  L=((V<lijn)&(S>0)).astype(np.uint8)
  L=cv2.dilate(L,K(1))
  vrij=((S>0)&(L==0)).astype(np.uint8)
  onder=((S>0)&(T==0)).astype(np.uint8)       # poten onder de romp (en staart/kop-randen)
  # onderste rand van de romp per kolom
  H,W=T.shape;yy=np.arange(H)[:,None]
  bot=np.where(T.any(0),H-1-np.argmax(T[::-1],0),-1)[None,:]
  zaad=(onder&(yy>bot)&(yy<bot+25)&vrij).astype(np.uint8)
  # geodetisch groeien omhoog binnen 'vrij', max cap px boven de buiklijn
  reg=zaad.copy();lim=((yy>bot-cap)&(vrij>0)).astype(np.uint8)
  for it in range(cap):
    nr=cv2.dilate(reg,K(1))&lim
    if (nr==reg).all(): break
    reg=nr
  # lijnen die aan het gebied grenzen horen erbij
  reg=reg|(cv2.dilate(reg,K(2))&L)
  return reg,S,T
if __name__=='__main__':
  outs=[]
  for p in sys.argv[1:]:
    o=np.array(Image.open(p).convert('RGBA'));reg,S,T=potmasker(o)
    vis=(o[...,:3]*0.6).astype(np.uint8);vis[(reg>0)&(T>0)]=[255,60,60];vis[(reg>0)&(T==0)]=[255,170,170]
    outs.append(vis)
  Image.fromarray(np.vstack(outs)).resize((470,235*len(outs))).save('tuig/poten.png')
