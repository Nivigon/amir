# De zes geluiden van het waterrad (sounds/haven/): even hard gemaakt, en de lussen met 0,3 s van zichzelf ervoor en erachter, zodat je
# de stilte die een mp3 aan het begin en eind krijgt nooit hoort (het spel lust van 0,15 tot 0,15 + HAVEN.geluid.lus). Draaien vanuit de repo (of een deel: python3 tools/haven_geluid.py plons).
import subprocess,glob,numpy as np,os,re,sys
SR=48000; O='sounds/haven/'
def lees(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def lufs(a):
    r=subprocess.run(['ffmpeg','-nostats','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128','-f','null','-'],input=a.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
doel=dict(bak=-23,val=-23,rad=-25,leeg=-20,piep=-25,plons=-18)
for f in sorted(glob.glob('sounds/haven/bron/*.ogg')):
    nm=os.path.basename(f).split('_')[0]; k=nm[:-1]
    if sys.argv[1:] and k not in sys.argv[1:]: continue
    a=lees(f); n0=len(a)
    if k in('bak','val','rad'):
        m=a.mean(1); j=abs(m[0]-m[-1]); typ=np.abs(np.diff(m)).mean(); info=f'naad {j/typ:.1f}x'
    else:
        e=np.abs(a).max(1); i=np.argmax(e>10**(-40/20)*e.max()/0.5); i=max(0,i-240); a=a[i:]; info=f'begin {i/SR:.2f}s piek {np.abs(a).max(1).argmax()/SR:.2f}s'
        a[-2400:]*=np.linspace(1,0,2400)[:,None]
    g=10**((doel[k]-lufs(np.tile(a,(1 if len(a)>4*SR else 2,1))))/20); a*=g; p=np.abs(a).max()
    if p>.9: a=np.where(np.abs(a)>.6,np.sign(a)*(.6+.38*np.tanh((np.abs(a)-.6)/.38)),a)
    S=np.abs(np.fft.rfft(a.mean(1)))**2; F=np.fft.rfftfreq(len(a),1/SR); q=[S[(F>=l)&(F<h)].sum()/S.sum() for l,h in((0,150),(150,800),(800,4000),(4000,24000))]
    if k in('bak','val','rad'): P=int(.3*SR); a=np.concatenate([a[-P:],a,a[:P]])
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-b:a','160k',O+k+'.mp3'],input=a.astype(np.float32).tobytes(),check=True)
    print(nm,n0,n0/SR,info,'piek %.2f'%p,['%.2f'%x for x in q],flush=True)
