import numpy as np,subprocess,json,sys
sr=44100; T=json.load(open('track6.json')); fps=30; tR=T['raak']/fps; D=T['n']/fps
def laad(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','snd/'+f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def toon(x,k): return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
mix=np.zeros(int(D*sr)+sr)
def zet(x,t,v,uit=None):
    i=int(round(t*sr)); j0=max(0,-i); i=max(i,0); x=x[j0:]*v
    if uit: n=int(uit*sr); x=x.copy(); x[-n:]*=np.linspace(1,0,n)
    mix[i:i+len(x)]+=x[:len(mix)-i]
def inzet(x,dr=.25):   # eerste moment dat hij echt hard is
    n=220; e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); return np.argmax(e>dr*e.max())*n/sr
def luidst(x): n=882; e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); return (e.argmax()+.5)*n/sr
zw=laad('vuur_fakkel_zwaai.mp3'); lang=laad('vuur_spuw_lang.mp3'); lv=laad('vuur_bron_langer_vuur.mp3'); vuur=laad('fakkelvuur.mp3')
h=toon(zw,.82); zet(h,tR-.72-luidst(h),.17)                      # optillen, zacht
s=toon(zw,1.08); zet(s,tR-.075-luidst(s),.8)                      # de slag: luidst vlak voor de klap
w=toon(lang,.9); zet(w,tR-inzet(w),1.15)                         # de ontsteking, zoals het spel de volle Blast speelt (toon 0,9)
d=toon(lv,.62); zet(d,tR-inzet(d),.95,.4)                        # dezelfde bron een stuk lager eronder: het zware whoef
k=vuur[int(2.6*sr):int((2.6+D)*sr)]; n=int(D*sr)-int(tR*sr); k=k[:n]; rms=np.sqrt((k**2).mean()); k=k/rms*10**(-33/20)*np.clip(np.arange(n)/sr/.5,0,1); None
mix=mix[:int(D*sr)]; mix[-int(.06*sr):]*=np.linspace(1,0,int(.06*sr)); mix=np.tanh(mix*1.25)/np.tanh(1.25); mix*=.89/abs(mix).max()
print('ontsteking op',tR,'s; piek',abs(mix).max()); 
import wave; q=wave.open('flexspel.wav','wb'); q.setnchannels(2); q.setsampwidth(2); q.setframerate(sr); q.writeframes((np.repeat(mix[:,None],2,1)*32767).astype('<i2').tobytes()); q.close()
n=int(sr/fps/2); e=[20*np.log10(np.sqrt((mix[i:i+n]**2).mean())+1e-6) for i in range(0,len(mix)-n,n)]
print('dB per half beeld rond de klap:',' '.join(f'{i/2:g}:{e[i]:.0f}' for i in range(2*T['raak']-14,2*T['raak']+12)))
print('knetter aan het eind',round(np.mean(e[-60:-4]),1))
