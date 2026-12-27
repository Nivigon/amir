// Neemt de filmpjes van de gids How to fight op (VECHTGIDS, design/vechtgids/<wapen>/): het echte spel op een nagemaakte klok, dus elk
// beeld is er en de vertraging is echte slow motion (kleinere stappen in het spel, geen uitgerekt filmpje).
//   NODE_PATH=$(npm root -g) node tools/vechtgids_clip.js torch tap_slam,shield --proef   snel kijken: een contactvel in de uitmap, niets in design/
//   NODE_PATH=$(npm root -g) node tools/vechtgids_clip.js torch tap_slam                  scherp: de webm in design/vechtgids/torch/, een mp4 in de uitmap
//   --uit map: de uitmap (standaard /tmp/vechtgidsclip)     momentum: mom_zonder en mom_met naast elkaar (die twee neemt hij zelf op)
// Meer clips tegelijk: start hem een paar keer naast elkaar, elk met een eigen clip (hooguit 3 of 4).
// Kijk elk filmpje na op het contactvel en in de log: elke 15 beelden een regel met de afstand, het leven en de stand van elke vijand.
//
// Een clip: soort en L (welke vijand, en hoe ver weg, in Amir), bij (is de voorste zo dichtbij, dan begint de actie), ev (de toetsen, op
// zoveel beelden van 1/60 s na het begin), s ([van, tot] slow motion op v, standaard 0.5; van -99 is vanaf het eerste beeld), eind. Een tweede moment: na (zo lang na het
// begin) en bij2, dan ev2, s2, eind2. Een derde net zo: na3, bij3, ev3, s3, eind3, met s4 en v4 (een tweede, tragere slow motion) en doof (vanaf dat beeld geen vlammetjes meer op Amir). Verder: x en b (de uitsnede; is b breder dan 800, dan wordt hij ook hoger), hp, knip (zoveel beelden van het begin eraf), later (de vijand pas na zoveel beelden), gat (vaste
// tussenruimte zolang er nog niets geraakt is), bout (het tweede moment als de pijl zo dichtbij is; bout1: het eerste moment ook; F gaat houna beelden na het begin omlaag en blijft minstens hou beelden vast), sterk, vaart, nu (de upgrades van
// Torch), golf ([na zoveel beelden, hoe ver]: nog een bandiet met 1 leven, met een min van achter Amir), open (hij kan geraakt worden) wacht (zoveel beelden na het begin herlaadt de kruisboog nog niet), plek (de eerste vijand blijft zo ver van het begin staan), hp mag een rij zijn, rem ([van, tot, deel]: zo lang komen ze trager vooruit, zodat ze in het vuur blijven) en vang (het tweede moment als hij een klap blokt).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css', '.woff2': 'font/woff2' };
// het level waarin een wapen opneemt, leeg gemaakt (alleen in het geheugen van de pagina). Een nieuw wapen krijgt hier een rij, en een in CLIPS
const START = {
  torch: ()=>{VUUR_13.props=[];VUUR_13.tips=[];beeldModus='scherp';showMenu('menuLab');document.getElementById('btnVuur').click();document.getElementById('cardsVuur').children[12].click();document.getElementById('btnplayVuur').click();},
  // hetzelfde lege stuk, met de kit van Survival (mpWapenLevel)
  sticks: () => { const lv = { ...VUUR_13, vuur: undefined, grondklap: true, rugMax: 0, props: [], tips: [] }; showMenu('menuLab'); setLevel(0, [lv]); beginPlay('normal'); },
  spear: () => { const lv = { ...VUUR_13, vuur: undefined, stokken: false, geenSpeer: false, speerInHand: true, rugMax: 1, props: [], tips: [] }; showMenu('menuLab'); setLevel(0, [lv]); beginPlay('normal'); },
};
const ST = { 0: ['+ArrowDown'], 4: ['+ArrowLeft'], 5: ['+f'], 8: ['-f', '-ArrowLeft', '-ArrowDown'] };   // de schouderstoot
const CLIPS = { torch: {
  shoulder:{hp:2,L:[3.6,4.58,4.76,4.94],gat:[0,0.98,1.16,1.34],bij:1.2,eind:900,s:[-6,48],ev:ST,na:62,bij2:5,s2:[70,130],eind2:165,ev2:{0:['+f'],80:['-f']}},
  strong:{sterk:1,hp:2,L:[3.6,4.58,4.76,4.94],gat:[0,0.98,1.16,1.34],bij:1.2,eind:900,s:[-6,48],ev:ST,na:62,bij2:5,s2:[70,130],eind2:165,ev2:{0:['+f'],80:['-f']}},
  scorched:{x:340,hp:0.8,L:[3.6,3.95],gat:[0,0.35],rem:[30,190,0.35],bij:1.25,eind:230,s:[2,75],ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f']}},
  small_fire:{hp:1,golf:[70,5.0],L:[4.6],bij:3.6,eind:900,s:[36,88],ev:{0:['+f'],44:['-f']},na:85,bij2:4.4,s2:[36,80],eind2:125,ev2:{0:['+f'],44:['-f']}},
  big_fire:{hp:2,L:[4.6,4.9,5.2],later:16,eind:190,s:[72,128],ev:{0:['+f'],80:['-f']}},
  fire_roll:{x:290,hp:1.1,L:[3.6,3.95],gat:[0,0.35],rem:[30,230,0.4],bij:1.25,eind:230,s:[84,135],ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f'],90:['+ArrowLeft'],91:['+v'],95:['-v','-ArrowLeft']}},
  mom_zonder:{b:400,x:490,hp:2.5,L:[3.6],bij:1.15,eind:125,s:[-6,999],ev:{0:['+f'],3:['-f'],26:['+f'],29:['-f']}},
  mom_met:{b:400,x:490,hp:2.5,vaart:1,nu:1,L:[3.6],bij:1.15,eind:125,s:[-6,999],ev:{0:['+f'],3:['-f'],26:['+f'],29:['-f']}},
  slam_fire:{sterk:1,x:320,hp:1.5,L:[3.6,3.95],bij:1.25,eind:270,s:[90,160],ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f'],92:['+ArrowDown'],98:['+ArrowLeft'],99:['+f'],102:['-f','-ArrowLeft','-ArrowDown']}},
  tap_slam:{x:260,hp:2.5,L:[3.6],bij:1.15,eind:135,s:[-6,90],ev:{0:['+f'],3:['-f'],26:['+f'],29:['-f']}},
  burning_slam:{x:290,hp:[2.1,4],L:[3.6,3.95],gat:[0,0.35],rem:[30,170,0.3],bij:1.25,eind:900,ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f'],90:['+ArrowLeft'],91:['+v'],95:['-v','-ArrowLeft'],144:['+ArrowRight']},
  na:166,bij2:1.3,s2:[-4,85],eind2:150,ev2:{0:['+f'],3:['-f','-ArrowRight'],26:['+f'],29:['-f']}},
  shield:{knip:75,x:260,hp:2,soort:'schildman',L:[3.6],bij:1.3,eind:900,s:[-6,108],ev:{0:['+f'],3:['-f'],26:['+f'],29:['-f']},na:85,bij2:1.2,s2:[-4,70],eind2:130,ev2:{0:['+f'],3:['-f'],26:['+f'],29:['-f']}},
  // de grote spuw kost beide vuurpunten, een slok (C) geeft er een terug, en die gaat meteen in een kleine vlam
  drink:{x:290,hp:2,L:[4.6,5.0],later:16,eind:900,s:[128,178],ev:{0:['+f'],80:['-f'],130:['+c'],136:['-c']},golf:[146,5.0],na:178,bij2:3.7,s2:[36,80],eind2:100,ev2:{0:['+f'],44:['-f']}},
  // de kern van de kit in een gevecht: Fire leap op drie bandieten, omdraaien en Small fire op een vierde, Shoulder slam terug het vuur in, tik en klap
  kern:{b:1160,x:300,hp:2.5,L:[3.6,4.0,4.4],gat:[0,0.42,0.84],rem:[30,165,0.25],bij:1.25,eind:900,s:[-99,999],ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f'],84:['+ArrowRight'],91:['-ArrowRight','+f'],136:['-f']},golf:[78,-5.2],
  na:166,bij2:1.3,s2:[0,999],eind2:900,ev2:{0:['+ArrowDown'],4:['+ArrowLeft'],5:['+f'],8:['-f','-ArrowDown']},
  na3:35,bij3:1.15,s3:[0,112],s4:[190,268],v4:0.42,doof:180,eind3:300,ev3:{0:['-ArrowLeft','+f'],3:['-f'],26:['+f'],29:['-f'],120:['+ArrowLeft'],121:['+v'],125:['-v','-ArrowLeft'],186:['+ArrowRight'],190:['-ArrowRight'],194:['+c'],200:['-c']}},
  // twee keer Fire leap achter elkaar: de vuren sluiten aan, en een rol gaat door de hele laan (VS.doorrol)
  lane:{b:1000,x:340,hp:1.75,L:[3.6,4.0],gat:[0,0.42],rem:[30,190,0.5],bij:1.25,eind:385,s:[-99,235],ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f'],88:['+ArrowUp'],94:['-ArrowUp'],102:['+f'],105:['-f'],178:['+ArrowLeft'],179:['+v'],183:['-v','-ArrowLeft']}},
  bolt:{knip:110,b:960,x:270,hp:1.5,soort:'kruisboogbandiet',L:[3.2],plek:3.2,bout1:2.2,eind:900,ev:{0:['+ArrowUp'],6:['-ArrowUp'],14:['+f'],17:['-f'],88:['+ArrowLeft'],142:['-ArrowLeft'],152:['+c'],158:['-c']},wacht:125,houna:225,hou:78,bout:3.0,s:[-4,60],s2:[-14,60],eind2:120,ev2:{0:['-f']}},
},
sticks:{
  // het blok, de counter en een slag na: alleen voor het kaartje in de lobby
  counter:{hp:3,open:1,x:250,L:[3.6],bij:1.5,eind:900,ev:{0:['+c']},vang:1,s2:[0,45],eind2:95,ev2:{4:['+f'],7:['-f'],8:['-c']}},
},
spear:{
  // een worp van ver, en de speer van zijn rug voor de volgende: alleen voor het kaartje in de lobby
  throw:{hp:1,x:200,L:[4.8,5.7],bij:4.6,eind:400,s:[34,62],ev:{0:['+f'],30:['-f']},na:70,bij2:1.4,s2:[-4,40],eind2:75,ev2:{0:['+f'],3:['-f']}},
} };
const A = process.argv.slice(2), proef = A.includes('--proef'), ui = A.indexOf('--uit'), uitmap = path.resolve(ui >= 0 ? A.splice(ui, 2)[1] : '/tmp/vechtgidsclip');
const [wapen, lijst] = A.filter(a => !a.startsWith('--')), paar = (lijst || '').split(',').includes('momentum'), dpr = proef ? 1 : 2, om = proef ? 8 : 1;
if (!CLIPS[wapen] || !lijst){ console.log('vechtgids_clip <wapen> <clip,clip>, uit ' + Object.keys(CLIPS).map(w => w + ': ' + Object.keys(CLIPS[w]).join(' ')).join(' | ')); process.exit(2); }
const namen = lijst.split(',').flatMap(n => n === 'momentum' ? ['mom_zonder', 'mom_met'] : [n]);
for (const n of namen) if (!CLIPS[wapen][n]){ console.log('geen clip ' + n); process.exit(2); }
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }), bron = n => ['-framerate', String(60 / om), '-start_number', String(Math.floor((CLIPS[wapen][n].knip || 0) / om)), '-i', path.join(uitmap, n, '%04d.jpg')];
const VP9 = ['-c:v', 'libvpx-vp9', '-deadline', 'good', '-cpu-used', '3', '-b:v', '0', '-an'], D = path.join(ROOT, 'design/vechtgids', wapen);
function maak(n){                                     // van de losse beelden naar het contactvel, of naar de webm en de mp4
  if (proef) return ff([...bron(n), '-vf', 'scale=320:-2,tile=6x8', '-frames:v', '1', '-update', '1', path.join(uitmap, n + '.png')]);
  if (n.startsWith('mom_')) return;
  fs.mkdirSync(D, { recursive: true });
  if (!ALLEENKAART.includes(n)) ff([...bron(n), '-vf', 'scale=1280:720:flags=lanczos,fps=30', '-crf', '34', ...VP9, path.join(D, n + '.webm')]);
  ff([...bron(n), '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', path.join(uitmap, wapen + '_' + n + '.mp4')]);
  if (FOTO[n]) ff(['-ss', String(FOTO[n]), '-i', path.join(D, n + '.webm'), '-frames:v', '1', '-vf', 'scale=640:-2', '-quality', '80', path.join(D, n + '.webp')]);
  if (n === KAART[wapen]) ff([...bron(n), '-vf', 'scale=528:297:flags=lanczos,fps=24', '-crf', '38', ...VP9, path.join(D, 'card.webm')]);
}
const ALLEENKAART = ['counter', 'throw'];              // nog geen rij in VECHTGIDS, dus alleen het kaartje
const FOTO = { fire_roll: 3.35, lane: 7.3, burning_slam: 5.3, slam_fire: 2.6, bolt: 7.35, shield: 2.4 };   // de verdieping: op deze seconde het plaatje op de kaart (webp)
const KAART = { torch: 'scorched', sticks: 'counter', spear: 'throw' };                  // welke clip ook het kaartje in de lobby is
function maakPaar(){                                  // zonder en met Momentum naast elkaar, met de namen erboven
  if (proef) return;
  const tekst = t => "drawtext=text='" + t + "':fontsize=44:fontcolor=white:borderw=4:x=(w-tw)/2:y=30";
  const f = '[0]' + tekst('Without Momentum') + '[a];[1]' + tekst('With Momentum') + '[b];[a][b]hstack,drawbox=x=797:y=0:w=6:h=ih:color=black:t=fill,scale=1280:720:flags=lanczos,fps=30';
  fs.mkdirSync(D, { recursive: true }); ff([...bron('mom_zonder'), ...bron('mom_met'), '-filter_complex', f, '-crf', '34', ...VP9, path.join(D, 'momentum.webm')]);
}
const srv=http.createServer((q,r)=>{const p=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[path.extname(p)]||'application/octet-stream'});r.end(d);});}).listen(0,async()=>{ try{ fs.mkdirSync(uitmap,{recursive:true});
 const b=await chromium.launch(); const page=await(await b.newContext({viewport:{width:1600,height:720},deviceScaleFactor:dpr})).newPage();
 page.on('pageerror',e=>console.log('fout',e.message));
 await page.route(u=>!u.href.startsWith('http://127.0.0.1'),r=>r.abort());
 await page.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance);let vast=false,t=0,q=[];
  window.requestAnimationFrame=f=>vast?(q.push(f),q.length):raf(n=>vast?q.push(f):f(n)); performance.now=()=>vast?t:pn();
  window.__vast=()=>{t=pn();vast=true;}; window.__stap=ms=>{t+=ms;const l=q;q=[];for(const f of l)f(t);};});
 await page.goto('http://127.0.0.1:'+srv.address().port+'/index.html');
 await page.waitForFunction(()=>typeof VUUR_LEVELS!=='undefined'); await page.waitForTimeout(1200);
 await page.evaluate(START[wapen]);
 await page.waitForTimeout(500);
 await page.evaluate(()=>{if(duoKeuzeOpen())duoKeuzeStart();if(!running)beginPlay('normal');});
 await page.waitForFunction(()=>running&&!laadWacht&&(!level.stokken||imgReady(stokBank.rennen[5])),null,{timeout:90000}); await page.waitForTimeout(1500);
 for(const naam of namen){const C=CLIPS[wapen][naam];
 await page.evaluate(([C,dpr])=>{beeldModus='scherp';DPR_MAX=1;resize();for(const q of MPC_LIJSTEN)q.l().length=0;for(const s of level.spawns)s.used=true;
  duoKeuze.vuurSterk=C.sterk?'aan':'uit';duoKeuze.vuurBeide='uit';duoKeuze.vuurBashVaart=C.vaart?'aan':'uit';vsReset();if(!level.stokken)mpcSperenTerug();facing=-1;world=-2300;for(let i=0;i<1;i++);
  window.zetL=()=>{const A=islotA();window.L=C.L.map(v=>{sbSpawn(C.soort||'bandiet',-1,playerX()-v*A);const o=islotVijanden().at(-1)[1];o.x=playerX()-v*A;const h=Array.isArray(C.hp)?C.hp[C.L.indexOf(v)]:C.hp;if(h)o.hp=o.maxHp=h;return o;});};
  const k=document.createElement('canvas');k.width=(C.b||800)*dpr;k.height=Math.max(450,(C.b||800)*9/16)*dpr;window.k=k;window.kc=k.getContext('2d');window.start=-1;window.nr=0;window.sp=C.s&&C.s[0]<=-99?C.v||0.5:1;window.st2=-1;window.st3=-1;window.vast_=0;rolKoel=0;if(!window.vastgezet){__vast();window.vastgezet=1;}for(let i=0;i<90;i++){invuln=invulnStil=99;__stap(1000/60);}if(!window.cu){window.cu=camUpdate;camUpdate=(dt,px)=>{const z=camZoomNu;cu(dt,px);if(window.vastZ)camZoomNu=vastZ;camVoor=-2300-px;};}window.vastZ=camZoomNu;for(let i=0;i<10;i++)__stap(1000/60);DPR_MAX=2;resize();__stap(1000/60);window.L=[];if(!C.later)zetL();},[C,dpr]);
 const uit=path.join(uitmap,naam); fs.rmSync(uit,{recursive:true,force:true}); fs.mkdirSync(uit); let w=0; const log=[];
 for(let i=0;i<1300;i++){
  const d=await page.evaluate(([i,C,dpr,om])=>{
   const nw=nr+sp;const tik=(a,k)=>a+k>nr-1e-6&&a+k<=nw-1e-6||false;
   if(C.later&&start<0&&nr>=5)start=nr;if(C.later&&!L.length&&nr>=start+C.later)zetL();
   if(!C.later&&start<0&&nr>=5&&(C.bout1?krbPijlen.some(p=>Math.abs(p.x-playerX())<C.bout1*islotA()):Math.abs(playerX()-L[0].x)<C.bij*islotA()))start=nr;
   if(C.golf&&start>=0&&nr>=start+C.golf[0]&&L.length===C.L.length){const v=C.golf[1]*islotA();sbSpawn('bandiet',v<0?1:-1,playerX()-v);const o=islotVijanden().at(-1)[1];o.x=playerX()-v;o.hp=o.maxHp=1;L.push(o);}
   if(C.bout&&start>=0&&st2<0){if(nr>(C.houna?start+C.houna:104)&&!window.vast_){window.vast_=nr;window.dispatchEvent(new KeyboardEvent('keydown',{key:'f',bubbles:true}));}if(window.vast_&&nr-window.vast_>(C.hou||44)&&krbPijlen.some(p=>Math.abs(p.x-playerX())<C.bout*islotA()))st2=nr;}
   if(C.na&&st2<0&&start>=0&&nr>start+C.na&&!vsKlap&&!rol&&L.some(o=>o.hp>0&&Math.abs(playerX()-o.x)<C.bij2*islotA()))st2=nr;
   if(C.na3&&st3<0&&st2>=0&&nr>st2+C.na3&&!vsStoot&&L.some(o=>o.hp>0&&playerX()>o.x&&playerX()-o.x<C.bij3*islotA()))st3=nr;
   for(const [s0,E] of [[start,C.ev],[st2,C.ev2||{}],[st3,C.ev3||{}]])if(s0>=0)for(const kk in E)if(tik(s0,+kk))for(const e of E[kk]){const key=e.slice(1);window.dispatchEvent(new KeyboardEvent(e[0]==='+'?'keydown':'keyup',{key,bubbles:true}));}
   if(C.gat&&!(vsStoot&&vsStoot.raak)&&!L.some(o=>o.stokStun>0))L.forEach((o,i)=>{if(i&&i<C.gat.length)o.x=L[0].x-C.gat[i]*islotA();});if(C.nu&&start<0)vsVaartZet(5);
   if(C.wacht&&start>=0&&nr<start+C.wacht&&L[0].state==='na')L[0].naT=0;if(C.plek)L[0].x=-2300-C.plek*islotA();const xs=C.rem&&start>=0&&nr>start+C.rem[0]&&nr<start+C.rem[1]?L.slice(0,C.L.length).map(o=>o.x):null;nr=nw;if(C.vang&&start>=0&&st2<0&&stokBlok.gevangen)st2=nr;if(C.open)invuln=invulnStil=0;else invuln=invulnStil=99;__stap(sp*1000/60);if(xs)xs.forEach((x,i)=>{if(L[i].x>x)L[i].x=x+(L[i].x-x)*C.rem[2];});
   {const t=start>=0?nr-start:-99;const u=st2>=0?nr-st2:-99,w=st3>=0?nr-st3:-99;const traag=C.s&&t>=C.s[0]&&t<C.s[1]&&w<0||C.s2&&u>=C.s2[0]&&u<C.s2[1]&&w<0||C.s3&&w>=C.s3[0]&&w<C.s3[1],heel=C.s4&&w>=C.s4[0]&&w<C.s4[1];if(C.doof&&w>=C.doof)vsGloed=0;sp+=((heel?C.v4:traag?C.v||0.5:1)-sp)*0.15;}
   const s=i%15===0?[i,'b'+stokBlok.f+(stokBlok.gevangen?'!':''),nr.toFixed(0),start.toFixed(0),st2.toFixed(0),st3.toFixed(0),vsStoot?'STOOT':'',facing>0?'R':'L',vsLaad?'laad':'',vsVaart.toFixed(1),vsGloed.toFixed(1),'p'+vsPuntenNu().toFixed(1)+(vsDrinkT>0?'slok':''),rol?'rol':'',(playerX()/islotA()).toFixed(1),vsKlap?'KLAP':'','|',krbPijlen.map(p=>((playerX()-p.x)/islotA()).toFixed(1)).join(),...L.map(o=>((playerX()-o.x)/islotA()).toFixed(1)+'/'+(o.schild!=null?'S'+o.schild+'/':'')+o.hp+'/'+(o.state||'')+(o.stokStun>0?'s':'')+(vsKool.some(p=>vsPlasOp(p,o))?'V':''))].join(' '):null;
   if(i%om)return[s];kc.drawImage(cv,(C.x||240)*dpr,720*dpr-k.height,(C.b||800)*dpr,k.height,0,0,k.width,k.height);return[s,k.toDataURL('image/jpeg',0.97),start>=0&&nr-start>C.eind||st2>=0&&nr-st2>C.eind2||st3>=0&&nr-st3>C.eind3];},[i,C,dpr,om]);
  if(d[2])break; if(d[0])log.push(d[0]); if(d[1])fs.writeFileSync(path.join(uit,String(w++).padStart(4,'0')+'.jpg'),Buffer.from(d[1].split(',')[1],'base64'));}
 console.log(naam,'\n  '+log.join('\n  ')); maak(naam);} if(paar)maakPaar(); await b.close(); }catch(e){console.log('FOUT '+e.message);process.exitCode=1;} process.exit(); });
