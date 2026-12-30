"""Het geluid van de brandende bandiet in lagen: de basis, zijn hartslag en acht geluiden met elk vier versies (Tom, 29-12-2026: de klap, jongere kreet, vlees dat
brandt, de fakkel die uit de wond komt, de lange uitademing door zijn neus en de whoosh naar de vlam). Tijdens de blik zakt al het andere weg (STIL), en op
de vlam is alles in een keer terug. Schrijft lagen/<naam><versie>.wav en de mix van KEUS als geluid15.wav.
Opnames uit ElevenLabs: karakters/amir/vuur/brandbandiet/bron/geluid/ . Begint op T0 van de film.
  geluid15.py snel : de snelle versie (snel.json), zonder uitademing en zonder "Moto husema"; schrijft lagen_snel/ en geluid15_snel.wav"""
import numpy as np,subprocess,sys,os,glob,json
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=44100; S=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../sounds'))+'/'
import sys;sys.path.insert(0,'/tmp/bouw')
import film13 as F
SNEL='snel' in sys.argv[1:]; UITV='_snel' if SNEL else ''
KEUS=dict(klap=1,kreet=1,schroei=4,vlam=3,vlees=2,eruit=1,neus=1,woesj=2,gloei=1,zin=4,gil=4)      # welke versie in het spel zit: Toms keuze (30-12-2026)
VOL=dict(neus=8,hart=54,gloei=40)      # zijn volumes in de luisterproef; de rest staat op 80, en dat is 1
BRON=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../karakters/amir/vuur/brandbandiet/bron/geluid/')
T0,TR,TW,TA,TD,TX,TU,TS,TV,EIND=[getattr(F,k) for k in('T0','TR','TW','TA','TD','TX','TU','TS','TV','EIND')]
TB=F.TB; TR2=F.TR2
# de timing van het spel (regie.py), niet meer die van de film
_R=json.load(open(os.path.join(BRON,'../../snel.json' if SNEL else '../../regie.json'))); _J=_R['tijd']; TH=_J['TH']; TR,TW,TA,TD,TB,TX,TR2,TU,TS,TV,EIND=[_J[k] for k in('TR','TW','TA','TD','TB','TX','TR2','TU','TS','TV','EIND')]
TN=TB+.44      # het eerste wolkje stoom
def l(f,p=1.,flt=''):
    af=f'asetrate={int(SR*p)},aresample={SR}'+(','+flt if flt else ''); r=subprocess.run(['ffmpeg','-v','error','-i',S+f+'.mp3','-ar',str(SR),'-ac','1','-af',af,'-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.float32).copy(); return a/max(1e-6,np.abs(a).max())
AS=TV+.45; UIT=AS+3.6      # na de film: hij valt tot as uiteen (BRB.as in index.html)
LG={}
def laag(n): globals()['X']=LG.setdefault(n,np.zeros(int(UIT*SR)))
laag('basis')
def zet(a,t,g,uit=None):
    a=a.copy()
    if uit: n=int(uit*SR); a=a[:n]; k=min(len(a),int(.12*SR)); a[-k:]*=np.linspace(1,0,k)
    i=int(t*SR); n=min(len(a),len(X)-i); X[i:i+n]+=a[:n]*g
STIL=(1.08,1.36,TX-.02,.16) if SNEL else (1.6,2.8,TX-.02,0.)      # vanaf wanneer het wegzakt, wanneer het laag is, wanneer alles weer vol is, en hoeveel er overblijft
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
zet(l('vuur/fakkel_zwaai'),TR-.14,.6)      # de uithaal: speelt het spel zelf al, valt voor het begin van de mp3
zet(l('banditpijn',.8,'lowpass=f=1800'),TR+.08,.5)
zet(l('rei_dreun',1.0,'lowpass=f=500'),TA+.30,.55,.35)      # zijn zware stap
zet(l('rei_dreun',.6),TX-.01,.9,1.); zet(l('vuur/spuw_lang',.8),TX+.05,.5,1.1)   # hij vat vlam; zijn schreeuw is de laag gil
zet(l('vuur/fakkel_zwaai',.95),TU-.01,.7); zet(l('rei_dreun',.9,'lowpass=f=600'),TU+.10,.7,.4); zet(l('vuur/spuw_kort',1.1),TU+.03,.5,.5)
d=EIND-TX-.1; n=int(d*SR); e=np.interp(np.arange(n)/SR,[0,.3,TS-TX,TV-TX,TV-TX+.2,d],[0,.8,.8,.7,1,.3]); k=ruis(d,60,500)*e; zet(k/np.abs(k).max(),TX+.05,.28)      # het lage grommen van het vuur zelf
zet(l('rei_dreun',.9,'lowpass=f=700'),TV-.10,.9,.7); zet(l('vuur/spuw_kort',.85),TV-.04,.45,.6)
zet(v[int(3*SR):],0,.10,TR-.02); zet(v[int(9*SR):],TU+.1,.10)
d=UIT-AS-.05; n=int(d*SR); u=np.arange(n)/SR; w=ruis(d,500,5200)*np.interp(u,[0,.35,1.9,d],[0,.5,.75,0]); kk=np.zeros(n)      # de as: een ruisend wegwaaien met fijn gekruimel
for _ in range(260): i=int(abs(R.normal(.62,.36))*SR); L=R.integers(50,260); i=min(i,n-L); kk[i:i+L]+=R.standard_normal(L)*np.exp(-np.arange(L)/(L/5))*R.uniform(.4,1.6)
zet(w/np.abs(w).max()*.6+bp(kk,1200,7000)*.22,AS,.95); zet(l('stofveeg',.8),AS+.1,.7)

# ---- de lagen met vier versies ----
def opn(n):               # een opname, zonder de stilte vooraan, op gelijke sterkte (hardste 0,1 s)
    r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',glob.glob(BRON+n+'_*.ogg')[0],'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.float32).copy(); a=a[max(0,np.argmax(np.abs(a)>.06*np.abs(a).max())-200):]; h=int(.1*SR)
    a*=.25/max(np.sqrt((a[k:k+h]**2).mean()) for k in range(0,len(a)-h,h//2)); return np.tanh(a)
def lang(a,d):            # een aanhoudend geluid doorlussen met een overvloeier
    n=int(d*SR); x=int(.25*SR); u=np.sqrt(np.linspace(0,1,x)); uit=a.copy()
    while len(uit)<n: b=a.copy(); b[:x]*=u; uit=np.concatenate([uit[:-x],uit[-x:]*u[::-1]+b[:x],b[x:]])
    return uit[:n]
# de klap en de inslag: de houten klap die je van elke fakkelslag kent, met steeds een ander lijf eronder
for v,K in enumerate([[('houtraak',1.,'',1.1),('rei_dreun',.8,'',.85)],[('houtraak',.82,'',1.2),('brutus_raak',.9,'',1.1),('rei_dreun',1.15,'lowpass=f=300',.75)],[('houtraak',1.,'',.8),('zilverhart_klap',.85,'',.95)],[('houtraak',.9,'',.8),('bijl_raak',.8,'lowpass=f=2600',.8),('rei_dreun',.65,'lowpass=f=420',.9)]],1):
    laag(f'klap{v}')
    for f,p,flt,g in K:
        a=l(f,p,flt); i=np.argmax(np.abs(a)>.25); zet(a[max(0,i-150):],TR-.004,g,.7)      # elk op zijn eigen aanslag gelijkgelegd
# Amirs inspanning, uit zijn eigen kreten en op zijn eigen toonhoogte (was lager en trager, en klonk volwassen). Twee keer (Tom, 30-12-2026): een korte pers als hij
# versnelt (op de vlam) en de open kreet als de fakkel loskomt. [pers, kreet]; versie 2 heeft alleen de pers als hele kreet, versie 4 alleen de kreet
rb=lambda t,p=1.: f'rubberband=tempo={t}:pitch={p}'
def aanzet(a): i=np.argmax(np.abs(a)>.2); return a[max(0,i-int(.01*SR)):]
for v,(pers,open_) in enumerate([(('amirpijn2',rb(.95)),('amirpijn4',rb(.9))),(('amirpijn4',rb(.8)),None),(('amirpijn3',rb(.95)),('amirpijn5',rb(.9))),(None,('amirpijn4',rb(.9)))],1):
    laag(f'kreet{v}')
    if pers and open_: k=aanzet(l(pers[0],1.,pers[1])); zet(k*np.interp(np.arange(len(k))/SR,[0,.02,.2,.4],[.7,1,.8,.1]),TX,1.,TU-TX-.04)
    elif pers: zet(aanzet(l(pers[0],1.,pers[1])),TX,1.2)
    if open_: zet(l(open_[0],1.,open_[1]),TU-.02,1.15)
def raak(a,voor=.05):     # laat een opname vallen op zijn klap: weg met de aanloop, tot vlak voor het eerste moment (binnen een seconde) dat hij bijna vol is
    h=int(.04*SR); e=np.sqrt(np.convolve(a*a,np.ones(h)/h,'same')); k=int(1.*SR); i=np.argmax(e[:k]>.7*e[:k].max()); a=a[max(0,i-int(voor*SR)):].copy(); n=int(.012*SR); a[:n]*=np.linspace(0,1,n); return a
for v in range(1,5):
    laag(f'schroei{v}'); zet(opn(f'schroei{v}'),TR-.01,1.)
    laag(f'vlam{v}'); zet(raak(opn(f'brand{v}')),TX-.03,1.25)
    laag(f'vlees{v}'); a=opn(f'vlees{v}'); a=a[int(.35*SR):-int(.2*SR)]; a*=.12/np.sqrt((a**2).mean())
    d=TV+1.1-TR; u=np.arange(int(d*SR))/SR+TR
    zet(lang(a,d)*np.interp(u,[TR,TR+.15,TD,TB,TX-.02,TX+.12,TX+.2,TR2+.1,TU+.1,TU+.4,TV,TV+1.1],[0,.5,.4,.12,.2,1.5,1.2,.75,.8,1.25,1.2,0]),TR,1.)
# de fakkel die uit de wond komt: het vleesgeluid van de executie van de schildbandiet (Tom, 30-12-2026; de nieuwe opnames ruk1 tot ruk8 klonken hem niet goed).
# 1 de snee (sounds/beheaded.mp3, alleen het eerste geluid, zijn klap op 0,15 s valt precies op TU), 2 snee en bloed, 3 alleen het bloed (sounds/bloedspuit.mp3, begint op 0,3 s),
# 4 de snee met de oude sis van de fakkel erbij
def spel_(f,van,tot,g,uit): a=l(f)[int(van*SR):int(tot*SR)].copy(); a=np.tanh(a/np.abs(a).max()*g); return a*np.interp(np.arange(len(a))/SR,[0,.006,tot-van-uit,tot-van],[0,1,1,0])
snee=spel_('beheaded',.05,1.5,1.6,.5); bloed=spel_('bloedspuit',.27,1.45,1.5,.3)
for v in range(1,5):
    laag(f'eruit{v}')
    if v!=3: zet(snee,TU-.1,1.25)
    if v in(2,3): zet(bloed,TU-.02,.7 if v==2 else 1.3)
    if v==4: zet(raak(opn('eruit4')),TU-.02,1.1)
# het branden dat in de stilte zacht doorgaat (Tom, 30-12-2026). Komt op terwijl de rest wegzakt en gaat over in de vlam. 1 het vlees, 2 het vlees dof, 3 de fakkel, 4 vlees en fakkel
def norm(a): return a*.12/np.sqrt((a**2).mean())
def vl(n): a=opn(f'vlees{n}'); return norm(a[int(.35*SR):-int(.2*SR)])
_d=TX+.06-STIL[0]; _k=np.interp(np.arange(int(_d*SR))/SR+STIL[0],[STIL[0],STIL[1],TX-.25,TX,TX+.06],[0,1,1,1.3,0])
_vuur=norm(l('fakkelvuur')); _v2=lang(vl(2),_d); _dof=norm(sosfilt(butter(2,900,'low',fs=SR,output='sos'),_v2)); _f=lang(_vuur,_d)
for v,a in enumerate([_v2,_dof,_f,norm(_v2+_f)],1): laag(f'gloei{v}'); zet(a[:len(_k)]*_k[:len(a)],STIL[0],1.)
# na de uitademing een korte stilte met alleen zijn hart (Tom, 30-12-2026), en dan pas de whoosh en de vlam
laag('hart')
for t in _R['hart']: hart(t,.75)
# "Moto husema" (het vuur spreekt), met Amirs eigen stem. De pauze tussen de woorden is ingekort; van versie 4 alleen de eerste keer. [begin, einde, waar de pauze begint en eindigt]
if not SNEL:
  for v,(a0,a1,p0,p1) in enumerate([(.2,1.6,0,0),(.2,1.65,0,0),(.12,2.12,.8,1.27),(.18,2.2,.9,1.25)],1):
      laag(f'zin{v}'); r=subprocess.run(['ffmpeg','-v','error','-i',glob.glob(BRON+f'husema{v}_*')[0],'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout; a=np.frombuffer(r,np.float32).copy()
      s=lambda b,c: (lambda x: x*np.minimum(1,np.minimum(np.arange(len(x)),np.arange(len(x))[::-1])/(.02*SR)))(a[int(b*SR):int(c*SR)].copy())
      a=np.concatenate([s(a0,p0),s(p1,a1)]) if p1 else s(a0,a1); a*=.16/np.sqrt((a[np.abs(a)>.02]**2).mean()); print('zin',v,round(len(a)/SR,2)); zet(a,min(_R['zin'],TX-.06-len(a)/SR),1.)      # altijd klaar voor de vlam
# de lange uitademing door zijn neus: begint net voor de stoom te zien is
for v in range(0 if SNEL else 1,0 if SNEL else 5): laag(f'neus{v}'); a=opn(f'adem{v}')[:int((TH-TN+.06)*SR)]; n=len(a); a*=np.interp(np.arange(n)/n,[0,.55,1],[1,1,0])**1.5; zet(a,TN-.06,1.35)
# de whoosh: omgekeerd (zuigt naar de vlam toe en breekt vlak ervoor af) en gewoon (klapt op de vlam zelf). 1 omgekeerd, 2 allebei, 3 gewoon, 4 lang omgekeerd en gewoon
def top(a): h=int(.03*SR); return np.argmax(np.convolve(a*a,np.ones(h)/h,'same'))
for v,(zuig,na) in enumerate([(4,None),(2,2),(None,3),(3,1)],1):
    laag(f'woesj{v}')
    if zuig: a=opn(f'zuig{zuig}'); a=a[:top(a)+int(.03*SR)]; a=a[-int((.45 if v==4 else .27)*SR):]; k=int(.05*SR); a[:k]*=np.linspace(0,1,k); a[-400:]*=np.linspace(1,0,400); zet(a,TX-.03-len(a)/SR,1.15)
    if na: a=opn(f'woesj{na}'); i=top(a); a=a[max(0,i-int(.09*SR)):]; a[:300]*=np.linspace(0,1,300); zet(a,TX-.03,1.3,1.)
# zijn schreeuw als hij vlam vat: "Paniek 4" (Tom, 30-12-2026), in beide versies. Vuur, vlees, basis en Amirs kreet gaan er even voor opzij
laag('gil4'); a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',BRON+'schreeuw4_api.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
i=np.argmax(np.abs(a)>.05*np.abs(a).max()); a=a[max(0,i-200):]; a*=.7/np.abs(a).max(); a[-int(.15*SR):]*=np.linspace(1,0,int(.15*SR)); zet(a,TX+.05,2.6)
for n,x in LG.items():
    if n[:-1] in('vlam','vlees','kreet') or n=='basis': x*=np.interp(np.arange(len(x))/SR,[TX+.1,TX+.22,TX+1.5,TX+2.1],[1,.5,.5,1])
# heel even ruimte voor het lostrekken: vuur, vlees en de rest zakken, zijn kreet een beetje
_t=np.arange(int(UIT*SR))/SR
for n,x in LG.items():
    k=.45 if n[:-1] in('vlam','vlees') or n=='basis' else .75 if n[:-1]=='kreet' else 1
    if k<1: x*=np.interp(_t,[TU-.3,TU-.2,TU+.3,TU+.5],[1,(1+k)/2 if n!='basis' else k,k,1])
os.makedirs('lagen'+UITV,exist_ok=True)
for n,x in LG.items(): x[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); wavfile.write(f'lagen{UITV}/{n}.wav',SR,(np.tanh(x*.55)*32000).astype(np.int16))
VOOR=("woesj","gloei","gil")+(() if SNEL else ("neus","zin"))
if SNEL: del KEUS["neus"],KEUS["zin"]
X=LG["hart"]*VOL["hart"]/80+(LG["basis"]+sum(LG[k+str(v)] for k,v in KEUS.items() if k not in VOOR))*np.interp(np.arange(len(LG["basis"]))/SR,[STIL[0],STIL[1],STIL[2],STIL[2]+.015],[1,STIL[3],STIL[3],1])+sum(LG[k+str(KEUS[k])]*VOL.get(k,80)/80 for k in VOOR); X=np.tanh(X*1.1)*.9; wavfile.write(f'geluid15{UITV}.wav',SR,(X*32000).astype(np.int16))
R_=lambda x,a,b: 20*np.log10(1e-5+np.sqrt((x[int(a*SR):int(b*SR)]**2).mean()))
for n,x in sorted(LG.items())+[('mix',X)]: print(f'{n:9}',*['%4d'%R_(x,a,a+.3) for a in np.arange(TR-.1,TV+1.2,.3)])
print(dict(TB=TB,TN=TN,TX=TX,TR2=TR2,TU=TU,TV=TV,AS=AS,UIT=UIT))
