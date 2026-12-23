# Knipt de geluiden van de vuurspuwer uit sounds/vuur/bron/ en zet ze even hard. Draaien vanuit de hoofdmap.
import subprocess,numpy as np
SR=44100
def lees(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).copy()
def rms(a,n=441): 
    m=len(a)//n; return np.sqrt((a[:m*n].reshape(m,n)**2).mean(1))
def db(x): return 20*np.log10(max(x,1e-9))
# (bron, naam, drempel begin dB onder luidste, idem eind)
for b,n in [('kort_vuur','spuw_kort'),('langer_vuur','spuw_lang'),('backjumpvuur','terugsprong'),('swigntorch','fakkel_zwaai')]:
    a=lees(f'sounds/vuur/bron/{b}.mp3'); r=rms(a); top=r.max()
    i0=max(0,np.argmax(r>top*10**(-26/20))-1)*441; i1=min(len(a),(len(r)-np.argmax(r[::-1]>top*10**(-34/20))+2)*441)
    a=a[i0:i1]
    f=int(.003*SR); a[:f]*=np.linspace(0,1,f); g=int(.04*SR); a[-g:]*=np.linspace(1,0,g)
    # luidste 100 ms naar -12 dB RMS, piek hooguit -1,5 dB
    k=np.sqrt(np.convolve(a**2,np.ones(4410)/4410,'valid').max()); gain=min(10**(-12/20)/k,10**(-1.5/20)/abs(a).max()); a*=gain
    o=f'sounds/vuur/{n}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',o],input=a.astype(np.float32).tobytes(),check=True)
    c=lees(o); q=rms(c); pk=np.argmax(q)
    print(n,'knip %.3f-%.3f'%(i0/SR,i1/SR),'lengte %.2f'%(len(c)/SR),'gain %.1f dB'%db(gain),'luidst op %.2f'%(pk*.01),'100ms %.1f'%db(np.sqrt(np.convolve(c**2,np.ones(4410)/4410,'valid').max())),'piek %.1f'%db(abs(c).max()),'half luid vanaf %.2f'%(np.argmax(q>q.max()/2)*.01))
