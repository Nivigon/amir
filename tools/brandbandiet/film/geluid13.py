import numpy as np,subprocess,sys,os
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=44100; S=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../sounds'))+'/'
import sys;sys.path.insert(0,'/tmp/bouw')
import film13 as F
T0,TR,TW,TA,TD,TX,TU,TS,TV,EIND=[getattr(F,k) for k in('T0','TR','TW','TA','TD','TX','TU','TS','TV','EIND')]
TB=F.TB; TR2=F.TR2
def l(f,p=1.,flt=''):
    af=f'asetrate={int(SR*p)},aresample={SR}'+(','+flt if flt else ''); r=subprocess.run(['ffmpeg','-v','error','-i',S+f+'.mp3','-ar',str(SR),'-ac','1','-af',af,'-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.float32).copy(); return a/max(1e-6,np.abs(a).max())
AS=TV+.25; UIT=AS+2.3      # na de film: hij valt tot as uiteen (BRB.as in index.html)
X=np.zeros(int(UIT*SR))
def zet(a,t,g,uit=None):
    a=a.copy()
    if uit: n=int(uit*SR); a=a[:n]; k=min(len(a),int(.12*SR)); a[-k:]*=np.linspace(1,0,k)
    i=int(t*SR); n=min(len(a),len(X)-i); X[i:i+n]+=a[:n]*g
R=np.random.default_rng(3)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def sis(d,vorm):          # vlees op een hete plaat: ruis met grillige vetspatten
    n=int(d*SR); t=np.arange(n)/SR; r=R.standard_normal(n); a=bp(r,3200,11000)+.55*bp(r,900,2800); m=np.interp(t,np.linspace(0,d,int(d*45)),R.uniform(.45,1,int(d*45)))
    k=np.zeros(n)
    for _ in range(int(d*70)): i=R.integers(0,n-900); L=R.integers(120,800); k[i:i+L]+=R.standard_normal(L)*np.exp(-np.arange(L)/(L/5))*R.uniform(.6,2.4)
    x=(a*m*2.2+bp(k,1500,9000)*1.4)*np.interp(t,*vorm); return x/np.abs(x).max()
def hart(t,g):
    n=int(.22*SR); u=np.arange(n)/SR; b=np.sin(2*np.pi*(62*u-60*u*u))*np.exp(-u*17); zet(b,t,g); zet(b*.7,t+.17,g)
v=l('fakkelvuur')
def ruis(d,lo,hi): return bp(R.standard_normal(int(d*SR)),lo,hi)
zet(l('vuur/fakkel_zwaai',1.05),T0+.02,.6)
zet(l('rei_dreun',.8),TR-.01,.85,.5); zet(l('martine/mt_sis1'),TR+.01,.42,TD-TR); zet(l('banditpijn',.8,'lowpass=f=1800'),TR+.08,.5)
d=TB-TR+.12; zet(sis(d,([0,.05,.3,TD-TR,d],[.6,.85,.3,.5,.05])),TR+.01,.55)
zet(l('rei_dreun',1.0,'lowpass=f=500'),TA+.30,.55,.35); zet(l('bloedspuit',.8),TA+.28,.3,.4)      # zijn zware stap
n=int(.55*SR); zet(ruis(.55,700,3800)*np.interp(np.arange(n)/SR,[0,.08,.55],[0,1,0])**1.5*.5,TB+.42,.16)   # hij blaast zacht door zijn neus
hart(TB+.55,.95); hart(TB+.14,.95)          # de blik: alles valt stil, alleen zijn hart
d=TX-TB; n=int(d*SR); zet((ruis(d,80,420)*2.4+ruis(d,900,3000)*.5)*np.linspace(0,1,n)**5,TB,.5)
zet(l('rei_dreun',.6),TX-.01,.9,1.); zet(l('vuur/spuw_kort',.7),TX,1.,.9); zet(l('vuur/spuw_lang',.8),TX+.05,.75,1.1); zet(l('nando/pijn',.7,'lowpass=f=1900'),TX+.18,.5,.9)   # hij vat vlam
# Amirs krachtkreet: tanden op elkaar terwijl hij trekt, en open zodra de fakkel loskomt (allebei uit zijn eigen kreet amirpijn4)
k=l('amirpijn4',1.,'rubberband=tempo=0.62:pitch=0.86,lowpass=f=950'); zet(k*np.interp(np.arange(len(k))/SR,[0,.12,.4,.55],[.35,.8,1,0]),TR2+.02,1.5,TU-TR2+.04)
zet(l('amirpijn4',1.,'rubberband=tempo=0.85:pitch=0.93'),TU-.03,1.7)
zet(l('vuur/fakkel_zwaai',.95),TU-.01,.7); zet(l('bloedspuit',.7),TU,.35,.45); zet(l('rei_dreun',.9,'lowpass=f=600'),TU+.10,.7,.4); zet(l('vuur/spuw_kort',1.1),TU+.03,.5,.5)
d=EIND-TX-.1; n=int(d*SR); e=np.interp(np.arange(n)/SR,[0,.3,TS-TX,TV-TX,TV-TX+.2,d],[0,.8,.8,.7,1,.3]); k=ruis(d,60,700)*1.8; kn_=np.zeros(n)
for _ in range(int(d*26)): i=R.integers(0,n-700); L=R.integers(60,500); kn_[i:i+L]+=R.standard_normal(L)*np.exp(-np.arange(L)/(L/6))*R.uniform(.5,2)
x=(k/np.abs(k).max()*.6+bp(kn_,900,7000)*.35)*e; zet(x/np.abs(x).max()*np.interp(np.arange(n)/SR,[0,TR2-TX,TR2+.1-TX,TU+.3-TX,TU+.7-TX,TV+.1-TX,TV+.9-TX],[1,1,.3,.3,1,1,.12]),TX+.05,.55)                    # het lijf brandt, knettert
zet(l('rei_dreun',.9,'lowpass=f=700'),TV-.10,.9,.7); zet(l('vuur/spuw_kort',.85),TV-.04,.45,.6)
zet(v[int(3*SR):],0,.10,TR-.02); zet(v[int(9*SR):],TU+.1,.10)
d=UIT-AS-.05; n=int(d*SR); u=np.arange(n)/SR; w=ruis(d,500,5200)*np.interp(u,[0,.25,1.2,d],[0,.5,.75,0]); kk=np.zeros(n)      # de as: een ruisend wegwaaien met fijn gekruimel
for _ in range(260): i=int(abs(R.normal(.62,.36))*SR); L=R.integers(50,260); i=min(i,n-L); kk[i:i+L]+=R.standard_normal(L)*np.exp(-np.arange(L)/(L/5))*R.uniform(.4,1.6)
zet(w/np.abs(w).max()*.6+bp(kk,1200,7000)*.22,AS,.95); zet(l('stofveeg',.8),AS+.1,.7)
X[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))
X=np.tanh(X*1.1)*.9; wavfile.write('/tmp/bouw/geluid13.wav',SR,(X*32000).astype(np.int16)); print(np.abs(X).max(),[round(float(np.sqrt((X[int(a*SR):int((a+.2)*SR)]**2).mean())),2) for a in np.arange(0,EIND-.2,.2)])
