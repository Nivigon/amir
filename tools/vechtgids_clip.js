// Neemt de filmpjes van de gids How to fight op (VECHTGIDS, design/vechtgids/<wapen>/): het echte spel op een nagemaakte klok, dus elk
// beeld is er en de vertraging is echte slow motion (kleinere stappen in het spel, geen uitgerekt filmpje).
//   NODE_PATH=$(npm root -g) node tools/vechtgids_clip.js torch tap_slam,shield --proef   snel kijken: een contactvel in de uitmap, niets in design/
//   NODE_PATH=$(npm root -g) node tools/vechtgids_clip.js torch tap_slam                  scherp: de webm in design/vechtgids/torch/, een mp4 in de uitmap
//   --uit map: de uitmap (standaard /tmp/vechtgidsclip)     een naam uit PAREN (momentum, wide_quake) neemt zijn twee delen zelf op en zet ze samen
// Meer clips tegelijk: start hem een paar keer naast elkaar, elk met een eigen clip (hooguit 3 of 4).
// Kijk elk filmpje na op het contactvel en in de log: elke 15 beelden een regel met de afstand, het leven en de stand van elke vijand.
//
// Een clip: soort en L (welke vijand, en hoe ver weg, in Amir), bij (is de voorste zo dichtbij, dan begint de actie), ev (de toetsen, op
// zoveel beelden van 1/60 s na het begin), s ([van, tot] slow motion op v, standaard 0.5; van -99 is vanaf het eerste beeld), eind. Een tweede moment: na (zo lang na het
// begin) en bij2, dan ev2, s2, eind2. Een derde net zo: na3, bij3, ev3, s3, eind3, met s4 en v4 (een tweede, tragere slow motion) en doof (vanaf dat beeld geen vlammetjes meer op Amir). Verder: x en b (de uitsnede; is b breder dan 800, dan wordt hij ook hoger), hp, knip (zoveel beelden van het begin eraf), later (de vijand pas na zoveel beelden), gat (vaste
// tussenruimte zolang er nog niets geraakt is), bout (het tweede moment als de pijl zo dichtbij is; bout1: het eerste moment ook; F gaat houna beelden na het begin omlaag en blijft minstens hou beelden vast), sterk, vaart, nu (de upgrades van
// Torch), golf ([na zoveel beelden, hoe ver]: nog een bandiet met 1 leven, met een min van achter Amir), open (hij kan geraakt worden) wacht (zoveel beelden na het begin herlaadt de kruisboog nog niet), plek (de eerste vijand blijft zo ver van het begin staan), hp mag een rij zijn, rem ([van, tot, deel]: zo lang komen ze trager vooruit, zodat ze in het vuur blijven) en vang (het tweede moment als hij een klap blokt).
// Voor Sticks: koop (wat er in de winkel gekocht is, zoals { wijd: 1 }; niets is de gratis kit van Survival), kwets (Amir is echt te raken: nodig voor
// een blok, en levens in de log), h en y (een lagere uitsnede), en dan: een rij momenten na elkaar, elk { als, ev, s, eind }. Met erbij komen er op dat moment vijanden bij (erbijHp: al gewond, erbijRen: meteen rennend). hpNu: levens bij het begin, geenRug: geen speer op de rug. als is een regel code die
// in het spel waar moet worden (L zijn de vijanden, ver(o) de afstand in Amir), dan pas begint het volgende moment. De log meldt elke treffer, blok en stun met een !.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css', '.woff2': 'font/woff2' };
// het level waarin een wapen opneemt, leeg gemaakt (alleen in het geheugen van de pagina). Een nieuw wapen krijgt hier een rij, en een in CLIPS
const START = {
  torch: ()=>{VUUR_13.props=[];VUUR_13.tips=[];beeldModus='scherp';showMenu('menuLab');document.getElementById('btnVuur').click();document.getElementById('cardsVuur').children[12].click();document.getElementById('btnplayVuur').click();},
  // dezelfde plek zonder het vuur, met de kit van Survival: de winkel (mpKoop) is leeg, dus de Ground slam raakt er twee, en geen stokexecutie (die zit niet in Co-op)
  sticks: ()=>{VUUR_13.props=[];VUUR_13.tips=[];delete VUUR_13.vuur;VUUR_13.grondklap=true;VUUR_13.gkCoop=true;VUUR_13.spawns.push({x:-1250,k:'hyenas',n:1});window.KOOP={};window.mpKoop=()=>window.KOOP;EXE.stok.aan=false;beeldModus='scherp';showMenu('menuLab');document.getElementById('btnVuur').click();document.getElementById('cardsVuur').children[12].click();document.getElementById('btnplayVuur').click();},
  spear: () => { REN_KLEM_OUD.delete(VUUR_13.name);   // de klem-ren, zoals in Survival en Co-op (dit testlevel heeft de oude)
    const lv = { ...VUUR_13, vuur: undefined, stokken: false, geenSpeer: false, speerInHand: true, rugMax: 1, stof: true, props: [], tips: [] };
    window.KOOP = {}; fcModus = () => 'basis';   // Full Circle zoals hij in Survival gratis is
    window.se = o => Math.abs(playerX() - o.x) / nowScale(); window.vrij = () => !shoveA && atkFrame < 0 && !thr && swFrame < 0 && swRecover <= 0 && !stofA && atkCooldown <= 0;
    showMenu('menuLab'); setLevel(0, [lv]); beginPlay('normal'); },
};
const ST = { 0: ['+ArrowDown'], 4: ['+ArrowLeft'], 5: ['+f'], 8: ['-f', '-ArrowLeft', '-ArrowDown'] };   // de schouderstoot
// Sticks: twee slagen, het blok als hij uithaalt, en de sprong met de Ground slam
const FF = { 0: ['+f'], 3: ['-f'], 23: ['+f'], 26: ['-f'] }, SLAAT = "L[0].state==='slag'&&L[0].frame>=1", GEVANGEN = 'stokBlok.gevangen';
const COUNTER = { 5: ['+f'], 8: ['-f', '-c'] }, SLAM = { 0: ['+ArrowUp'], 6: ['-ArrowUp'], 18: ['+ArrowDown'], 21: ['+f'], 24: ['-f'], 30: ['-ArrowDown'] };
const VIJF = [3.6, 3.95, 4.3, 4.65, 5.0], BAND = { h: 225, y: 368 };
const RONDE = [{ als: 'nr>start+45&&(' + SLAAT + ')', ev: { 0: ['+c'] } }, { als: GEVANGEN, ev: COUNTER, s: [-1, 50], eind: 120 }];
const SPRONG = "L[0].state==='strike'&&L[0].frame>=9";
// Mkuki: een tik op F (steek, duw of Full Circle), de worp, en gebukt F kort (Low sweep) of lang (Blinding Sweep)
const NAAR = { 0: ['+ArrowLeft'] }, DUW = { 0: ['-ArrowLeft', '+f'], 3: ['-f'] }, TIK = { 0: ['+f'], 3: ['-f'] }, WERP = { 0: ['+f'], 30: ['-f'] }, VEEG = { 0: ['+ArrowDown'], 10: ['+f'], 14: ['-f'], 50: ['-ArrowDown'] }, ZAND = { 0: ['+ArrowDown'], 8: ['+f'], 40: ['-f', '-ArrowDown'] };
const CLIPS = { sticks: {
  // het kaartje in de lobby: het blok, de counter en een slag na
  kaart:{hp:3,open:1,x:250,L:[3.6],bij:1.5,eind:900,ev:{0:['+c']},vang:1,s2:[0,45],eind2:95,ev2:{4:['+f'],7:['-f'],8:['-c']}},
  // de hele kern in een filmpje: twee slagen, blok, counter, en de Ground slam die hem en een al gewonde tweede bandiet doodt
  kit:{knip:30,x:240,kwets:1,L:[3.6],bij:1.3,s:[0,45],ev:FF,dan:[RONDE[0],{als:GEVANGEN,ev:COUNTER,s:[-1,40]},{als:'nr>ft[1]+96',erbij:[5],erbijHp:0.5,ev:{}},{als:'L[0].stokStun<=0&&ver(L[0])<1.9',ev:SLAM,s:[18,85],eind:165}]},
  two_strikes:{x:260,L:[3.6],bij:1.3,eind:72,s:[-4,62],ev:FF},
  block:{x:260,kwets:1,L:[3.6],bij:9,ev:{},dan:[{als:SLAAT,ev:{0:['+c'],75:['-c']},s:[4,70],eind:115}]},
  counter:{knip:20,x:260,kwets:1,hp:5,L:[3.6],bij:9,ev:{},dan:[{als:SLAAT,ev:{0:['+c']},s:[10,999]},{als:GEVANGEN,ev:COUNTER,s:[-1,60],eind:110}]},
  low_ver:{b:400,x:480,L:[3.6],bij:2.6,eind:72,s:[20,70],ev:{0:['+ArrowDown'],8:['+f'],11:['-f'],60:['-ArrowDown']}},
  low_dicht:{b:400,x:480,L:[3.6],bij:1.6,eind:72,s:[20,70],ev:{0:['+ArrowDown'],8:['+f'],11:['-f'],60:['-ArrowDown']}},
  ground_slam:{x:200,L:VIJF.slice(0,3),bij:2.2,eind:150,s:[14,95],ev:SLAM},
  rhythm:{knip:45,x:240,kwets:1,L:[3.6],bij:1.3,s:[0,45],ev:FF,dan:[{als:RONDE[0].als,ev:{0:['+c']},s:[4,999]},{als:GEVANGEN,ev:COUNTER,s:[-1,40]},{als:'L[0].stokStun>0&&!atkStok',ev:{0:['+ArrowLeft']}},{als:'ver(L[0])<1.2',ev:{0:['-ArrowLeft','+f'],3:['-f'],23:['+f'],26:['-f']},s:[14,60],eind:115}]},
  bolt:{knip:85,x:190,kwets:1,soort:'kruisboogbandiet',L:[3.8],bij:9,ev:{},dan:[{als:'krbPijlen.some(p=>ver(p)<2.2)',ev:{0:['+c'],50:['-c']},s:[-1,45],eind:80}]},
  shield:{x:220,kwets:1,soort:'schildman',L:[3.6],bij:9,ev:{},dan:[{als:SPRONG,ev:{0:['+c']},s:[2,999]},{als:GEVANGEN,ev:COUNTER,s:[-1,55],eind:92}]},
  hyena:{knip:230,x:220,kwets:1,soort:'hyena1',L:[3.6],bij:9,ev:{},dan:[{als:"L[0].state==='telegraaf'",ev:{0:['+ArrowDown']}},{als:"L[0].state==='storm'",ev:{0:['+f'],3:['-f'],55:['-ArrowDown']},s:[5,50],eind:75}]},
  wijd_zonder:{...BAND,x:200,L:VIJF,bij:2.2,eind:150,s:[14,95],ev:SLAM},
  wijd_met:{...BAND,koop:{wijd:1},x:200,L:VIJF,bij:2.2,eind:150,s:[14,95],ev:SLAM},
  schok_zonder:{...BAND,x:200,L:VIJF.slice(0,2),bij:2.2,eind:150,s:[14,95],ev:SLAM},
  schok_met:{...BAND,koop:{schok:1},x:200,L:VIJF.slice(0,2),bij:2.2,eind:150,s:[14,95],ev:SLAM},
  klauw_zonder:{...BAND,x:240,kwets:1,L:[3.6],bij:1.3,s:[0,45],ev:FF,dan:RONDE},
  klauw_met:{...BAND,x:240,kwets:1,koop:{hout:1,klauw:1},L:[3.6],bij:1.3,s:[0,45],ev:FF,dan:RONDE},
  goud_zonder:{...BAND,x:220,kwets:1,soort:'schildman',L:[3.6],bij:9,ev:{},dan:[{als:SPRONG,ev:{0:['+c']},s:[2,999]},{als:GEVANGEN,ev:COUNTER,s:[-1,55],eind:92}]},
  goud_met:{...BAND,x:220,kwets:1,koop:{hout:1,goud:1},soort:'schildman',L:[3.6],bij:9,ev:{},dan:[{als:SPRONG,ev:{0:['+c']},s:[2,999]},{als:GEVANGEN,ev:COUNTER,s:[-1,55],eind:92}]},
}, torch: {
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
spear:{
  // een worp van ver, en de speer van zijn rug voor de volgende: alleen voor het kaartje in de lobby
  kaart:{hp:1,x:200,L:[4.8,5.7],bij:4.6,eind:400,s:[34,62],ev:{0:['+f'],30:['-f']},na:70,bij2:1.4,s2:[-4,40],eind2:75,ev2:{0:['+f'],3:['-f']}},
  // de vijf van de kern (Survival: niets gekocht). se(o): de afstand in sprite-eenheden, vrij(): Amir kan weer iets
  stab_shove:{kwets:1,geenRug:1,x:240,hpNu:[2],L:[3.6],bij:1.9,s:[0,30],ev:TIK,dan:[{als:'nr>start+28&&vrij()&&ver(L[0])<1.15',ev:NAAR},{als:'shoveDoel()',ev:DUW,s:[0,45]},{als:'nr>ft[1]+20&&vrij()',ev:TIK,s:[0,30],eind:115}]},
  throw:{kwets:1,x:100,hpNu:[2],L:[5.6],bij:5,s:[34,62],ev:WERP,dan:[{als:'nr>start+60&&vrij()&&spear&&L[0].inv<=0.2',ev:TIK,s:[0,30]},{als:'L[0].hp<=0&&vrij()&&nr>ft[0]+70',ev:NAAR},{als:'losseSperen.some(l=>Math.abs(playerX()-l.x)<30)',ev:{0:['-ArrowLeft'],4:['+e'],8:['-e']},eind:70}]},
  // met maar een speer: na de worp lege handen, het E-knopje van het spel bij de speer, en E raapt hem op
  throw_pickup:{kwets:1,x:100,geenRug:1,hpNu:[1],L:[5.3],bij:4.8,s:[34,62],ev:WERP,dan:[{als:'L[0].hp<=0&&vrij()&&nr>start+75',ev:NAAR},{als:'!spear&&spearX!=null&&Math.abs(playerX()-spearX)<90',ev:{0:['-ArrowLeft'],32:['+e'],36:['-e']},s:[20,55],eind:95}]},
  low_sweep:{kwets:1,geenRug:1,x:380,hpNu:[1,1],L:[3.4,-3.2],bij:1.35,s:[4,60],ev:VEEG,dan:[{als:'nr>start+150',ev:{},eind:1}]},
  blinding_sweep:{kwets:1,x:240,geenRug:1,L:[3.6,4.0,4.4],bij:2.1,s:[20,75],ev:ZAND,dan:[{als:'nr>start+190',ev:{},eind:1}]},
  full_circle:{kwets:1,x:240,geenRug:1,hpNu:[2],L:[3.6],bij:2.1,s:[20,60],ev:ZAND,dan:[{als:'L[0].verblind>0&&vrij()&&fcOpenDoel()&&ver(L[0])>0.75',ev:TIK,s:[0,50],eind:140}]},
  // Amir stapt weg, de bandiet slaat echt mis (fcOpenTot), omdraaien en Full Circle
  full_circle_miss:{kwets:1,x:360,b:1000,geenRug:1,hpNu:[1],L:[3.6],bij:9,ev:{},dan:[{als:'ver(L[0])<1',ev:{0:['+ArrowRight']}},{als:"L[0].state==='slag'&&L[0].frame>=8",ev:{},s:[0,999]},{als:'(L[0].fcOpenTot||0)>bavKlok',ev:{0:['-ArrowRight','+ArrowLeft'],3:['-ArrowLeft']}},{als:'facing<0&&vrij()&&fcOpenDoel()',ev:TIK,s:[0,45],eind:120}]},
  // de verdieping: gooien uit de rol, de steek uit de sprint, en wegrollen en teruggooien (F op beeld 40 van de rol is een perfecte)
  roll_throw:{knip:110,kwets:1,x:30,b:1000,soort:'kruisboogbandiet',hpNu:[1],L:[5],bout1:1.6,s:[0,95],ev:{0:['+ArrowLeft'],1:['+v'],5:['-v'],40:['+f'],44:['-f','-ArrowLeft']},dan:[{als:'L[0].hp<=0',ev:{},eind:110}]},
  dash_stab:{kwets:1,x:60,b:1000,hpNu:[1],L:[5.5],bij:5.3,ev:{0:['+Shift','+ArrowLeft']},dan:[{als:'ver(L[0])<2.3',ev:{0:['+f'],3:['-f'],6:['-ArrowLeft','-Shift']},s:[0,45]},{als:'L[0].hp<=0',ev:{},eind:110}]},
  back_throw:{kwets:1,x:240,b:1000,hpNu:[1],L:[4.4],bij:2.4,s:[30,95],ev:{0:['+ArrowRight'],1:['+v'],5:['-v','-ArrowRight'],30:['+ArrowLeft'],40:['+f'],44:['-f','-ArrowLeft']},dan:[{als:'L[0].hp<=0',ev:{},eind:110}]},
  // de hele kern: steek, duw, steek; een worp; zand op drie tegelijk; Full Circle op de eerste en de lage zwaai op de andere twee (blind, dus dubbel)
  kit:{kwets:1,x:20,y:158,b:1000,h:562,hpNu:[2],L:[3.6],bij:1.9,s:[0,24],ev:TIK,dan:[{als:'nr>start+28&&vrij()&&ver(L[0])<1.15',ev:NAAR},{als:'shoveDoel()',ev:DUW,s:[0,40]},{als:'nr>ft[1]+20&&vrij()',ev:TIK},
    {als:'L[0].hp<=0&&vrij()',erbij:[6.4],erbijRen:1,ev:{}},{als:'vrij()&&ver(L[1])<5.5',ev:WERP,s:[34,56]},{als:'L[1].hp<3',erbij:[5.3,5.55],erbijRen:1,erbijHp:2,ev:{34:['+ArrowDown']}},{als:'nr>ft[4]+50&&vrij()&&spear',ev:{0:['+f'],32:['-f','-ArrowDown']},s:[22,52]},
    {als:'nr>ft[6]+50&&vrij()&&fcOpenDoel()&&ver(L[1])>0.5',ev:TIK,s:[0,45]},{als:'nr>ft[7]+30&&vrij()',ev:VEEG,s:[8,40],eind:150}]},
} };
// twee clips samen in een filmpje, met de naam erbij: naast elkaar (uitsnedes van 400 breed), of onder elkaar (vorm 'onder', uitsnedes van 225 hoog)
const PAREN = {
  torch: { momentum: { delen: ['mom_zonder', 'mom_met'], tekst: ['Without Momentum', 'With Momentum'] } },
  sticks: {
    low_strike: { delen: ['low_ver', 'low_dicht'], tekst: ['From a distance', 'Up close'] },
    wide_quake: { delen: ['wijd_zonder', 'wijd_met'], tekst: ['Without Wide quake', 'With Wide quake'], vorm: 'onder' },
    shockwave: { delen: ['schok_zonder', 'schok_met'], tekst: ['Without Shockwave', 'With Shockwave'], vorm: 'onder' },
    lion_claw: { delen: ['klauw_zonder', 'klauw_met'], tekst: ['Plain sticks', 'Lion Claw sticks'], vorm: 'onder' },
    gold_king: { delen: ['goud_zonder', 'goud_met'], tekst: ['Plain sticks', 'Gold King sticks'], vorm: 'onder' },
  },
};
const A = process.argv.slice(2), proef = A.includes('--proef'), ui = A.indexOf('--uit'), uitmap = path.resolve(ui >= 0 ? A.splice(ui, 2)[1] : '/tmp/vechtgidsclip');
const [wapen, lijst] = A.filter(a => !a.startsWith('--')), paren = Object.entries(PAREN[wapen] || {}).filter(([n]) => (lijst || '').split(',').includes(n)), dpr = proef ? 1 : 2, om = proef ? 8 : 1;
if (!CLIPS[wapen] || !lijst){ console.log('vechtgids_clip <wapen> <clip,clip>, uit ' + Object.keys(CLIPS).map(w => w + ': ' + Object.keys(CLIPS[w]).join(' ')).join(' | ')); process.exit(2); }
const namen = lijst.split(',').flatMap(n => PAREN[wapen] && PAREN[wapen][n] ? PAREN[wapen][n].delen : [n]);
for (const n of namen) if (!CLIPS[wapen][n]){ console.log('geen clip ' + n); process.exit(2); }
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }), bron = n => ['-framerate', String(60 / om), '-start_number', String(Math.floor((CLIPS[wapen][n].knip || 0) / om)), '-i', path.join(uitmap, n, '%04d.jpg')];
const VP9 = ['-c:v', 'libvpx-vp9', '-deadline', 'good', '-cpu-used', '3', '-b:v', '0', '-an'], D = path.join(ROOT, 'design/vechtgids', wapen);
function maak(n){                                     // van de losse beelden naar het contactvel, of naar de webm en de mp4
  if (proef) return ff([...bron(n), '-vf', 'scale=320:-2,tile=6x8', '-frames:v', '1', '-update', '1', path.join(uitmap, n + '.png')]);
  if (Object.values(PAREN[wapen] || {}).some(P => P.delen.includes(n))) return;
  fs.mkdirSync(D, { recursive: true });
  if (!ALLEENKAART.includes(n)) ff([...bron(n), '-vf', 'scale=1280:720:flags=lanczos,setsar=1,fps=30', '-crf', '34', ...VP9, path.join(D, n + '.webm')]);
  ff([...bron(n), '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', path.join(uitmap, wapen + '_' + n + '.mp4')]);
  foto(n);
  if (n === KAART[wapen]) ff([...bron(n), '-vf', 'scale=528:297:flags=lanczos,fps=24', '-crf', '38', ...VP9, path.join(D, 'card.webm')]);
}
function foto(n){ if (FOTO[n]) ff(['-ss', String(FOTO[n]), '-i', path.join(D, n + '.webm'), '-frames:v', '1', '-vf', 'scale=640:-2', '-quality', '80', path.join(D, n + '.webp')]); }
const ALLEENKAART = ['kaart'];                         // geen eigen aanval in de gids, dus alleen het kaartje in de lobby
const FOTO = { torch: { fire_roll: 3.35, lane: 7.3, burning_slam: 5.3, slam_fire: 2.6, bolt: 7.35, shield: 2.4 },
  spear: { roll_throw: 3.6, dash_stab: 1.08, back_throw: 2.4 }, sticks: { rhythm: 3.3, bolt: 1.3, shield: 2.5, hyena: 1.3,
    wide_quake: 2.5, shockwave: 3, lion_claw: 5.6, gold_king: 3.5 } }[wapen] || {};   // de verdieping: op deze seconde het plaatje op de kaart (webp)
const KAART = { torch: 'scorched', sticks: 'kaart', spear: 'kaart' };   // welke clip het kaartje in de lobby is
function maakPaar(naam, P){                         // de twee delen samen, met de namen erboven
  if (proef) return;
  const onder = P.vorm === 'onder', plek = onder ? 'x=24:y=20' : 'x=(w-tw)/2:y=30';
  const tekst = t => "drawtext=text='" + t + "':fontsize=" + (onder ? 40 : 44) + ':fontcolor=white:borderw=4:' + plek;
  const f = '[0]' + tekst(P.tekst[0]) + '[a];[1]' + tekst(P.tekst[1]) + '[b];[a][b]' + (onder ? 'vstack,drawbox=x=0:y=447:w=iw:h=6' : 'hstack,drawbox=x=797:y=0:w=6:h=ih') + ':color=black:t=fill,scale=1280:720:flags=lanczos,fps=30';
  fs.mkdirSync(D, { recursive: true });
  const in2 = [...bron(P.delen[0]), ...bron(P.delen[1]), '-filter_complex', f];
  ff([...in2, '-crf', '34', ...VP9, path.join(D, naam + '.webm')]); foto(naam);
  ff([...in2, '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', path.join(uitmap, wapen + '_' + naam + '.mp4')]);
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
 if(wapen==='sticks'){await page.evaluate(K=>{window.KOOP=K;for(const n in STOK.skins)if(K[n])stokSkinLaad(n);},C.koop||{});   // de stok uit de winkel eerst laden, in alle frames
  for(let i=0;i<400;i++){const ok=await page.evaluate(()=>{if(window.vastgezet)__stap(1000/60);const n=stokSkinNu();if(!n)return true;return ['staan','rennen','blok','stapslag','slag2','draaislag','draaiterug'].every(q=>stokBank[q].every((im,f)=>stokUitBank(q,f)!==im));});if(ok)break;if(i===399)console.log('LET OP: de winkelstok is niet binnen');await page.waitForTimeout(50);}}
 await page.evaluate(([C,dpr])=>{beeldModus='scherp';DPR_MAX=1;resize();for(const q of MPC_LIJSTEN)q.l().length=0;for(const s of level.spawns)s.used=true;
  duoKeuze.vuurSterk=C.sterk?'aan':'uit';duoKeuze.vuurBeide='uit';duoKeuze.vuurBashVaart=C.vaart?'aan':'uit';vsReset();if(!level.stokken)mpcSperenTerug();if(C.geenRug)rugSperen.length=0;facing=-1;world=-2300;for(let i=0;i<1;i++);
  window.zetL=()=>{const A=islotA();window.L=C.L.map(v=>{sbSpawn(C.soort||'bandiet',v<0?1:-1,playerX()-v*A);const o=islotVijanden().at(-1)[1];o.x=playerX()-v*A;const h=Array.isArray(C.hp)?C.hp[C.L.indexOf(v)]:C.hp;if(h)o.hp=o.maxHp=h;return o;});(C.hpNu||[]).forEach((h,i)=>{L[i].hp=h;});};
  const k=document.createElement('canvas');k.width=(C.b||800)*dpr;k.height=(C.h||Math.max(450,(C.b||800)*9/16))*dpr;window.fi=0;window.ft=[];window.ver=o=>Math.abs(playerX()-o.x)/islotA();window.vorig={};window.k=k;window.kc=k.getContext('2d');window.start=-1;window.nr=0;window.sp=C.s&&C.s[0]<=-99?C.v||0.5:1;window.st2=-1;window.st3=-1;window.vast_=0;rolKoel=0;if(!window.vastgezet){__vast();window.vastgezet=1;}for(let i=0;i<90;i++){invuln=invulnStil=99;__stap(1000/60);}if(!window.cu){window.cu=camUpdate;camUpdate=(dt,px)=>{const z=camZoomNu;cu(dt,px);if(window.vastZ)camZoomNu=vastZ;camVoor=-2300-px;};}window.vastZ=camZoomNu;for(let i=0;i<10;i++)__stap(1000/60);DPR_MAX=2;resize();__stap(1000/60);window.L=[];
  if(C.koop||window.KOOP){let z=7;Math.random=()=>{z=(z*16807)%2147483647;return z/2147483647;};lives=5;stokBlok.koel=0;gkKoelT=0;swLading=1;stofKoel=0;shoveKoel=0;}   // Sticks: steeds hetzelfde toeval, zodat een paar gelijk opgaat
  if(!C.later)zetL();},[C,dpr]);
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
   if(C.dan&&start>=0&&fi<C.dan.length&&new Function('return '+C.dan[fi].als)()){ft[fi]=nr;window.stapLog=(window.stapLog||'')+' stap '+fi;for(const v of C.dan[fi].erbij||[]){sbSpawn(C.soort||'bandiet',-1,playerX()-v*islotA());const o=islotVijanden().at(-1)[1];o.x=playerX()-v*islotA();if(C.dan[fi].erbijHp)o.hp=C.dan[fi].erbijHp;if(C.dan[fi].erbijRen)o.zicht=false;L.push(o);}fi++;}
   for(const [s0,E] of [[start,C.ev],[st2,C.ev2||{}],[st3,C.ev3||{}],...(C.dan||[]).slice(0,fi).map((d,i)=>[ft[i],d.ev])])if(s0>=0)for(const kk in E)if(tik(s0,+kk))for(const e of E[kk]){const key=e.slice(1);window.dispatchEvent(new KeyboardEvent(e[0]==='+'?'keydown':'keyup',{key,bubbles:true}));}
   if(C.gat&&!(vsStoot&&vsStoot.raak)&&!L.some(o=>o.stokStun>0))L.forEach((o,i)=>{if(i&&i<C.gat.length)o.x=L[0].x-C.gat[i]*islotA();});if(C.nu&&start<0)vsVaartZet(5);
   if(C.wacht&&start>=0&&nr<start+C.wacht&&L[0].state==='na')L[0].naT=0;if(C.plek)L[0].x=-2300-C.plek*islotA();const xs=C.rem&&start>=0&&nr>start+C.rem[0]&&nr<start+C.rem[1]?L.slice(0,C.L.length).map(o=>o.x):null;nr=nw;if(C.vang&&start>=0&&st2<0&&stokBlok.gevangen)st2=nr;if(C.open)invuln=0;else if(!C.kwets)invuln=99;else if(i<2)invuln=0;invulnStil=99;__stap(sp*1000/60);if(xs)xs.forEach((x,i)=>{if(L[i].x>x)L[i].x=x+(L[i].x-x)*C.rem[2];});
   {const t=start>=0?nr-start:-99;const u=st2>=0?nr-st2:-99,w=st3>=0?nr-st3:-99;const traag=C.s&&t>=C.s[0]&&t<C.s[1]&&w<0||C.s2&&u>=C.s2[0]&&u<C.s2[1]&&w<0||C.s3&&w>=C.s3[0]&&w<C.s3[1]||(C.dan||[]).slice(0,fi).some((d,j)=>d.s&&(j===fi-1||d.s[1]<999)&&nr-ft[j]>=d.s[0]&&nr-ft[j]<d.s[1]),heel=C.s4&&w>=C.s4[0]&&w<C.s4[1];if(C.doof&&w>=C.doof)vsGloed=0;sp+=((heel?C.v4:traag?C.v||0.5:1)-sp)*0.15;}
   let let_='';if(window.KOOP){const nu={vang:stokBlok.vang,levens:lives};L.forEach((o,j)=>{nu['hp'+j]=o.hp<=0?'dood':o.hp;if(o.schild!=null)nu['schild'+j]=o.schild;nu['stun'+j]=o.stokStun>0;nu['blind'+j]=o.verblind>0;});nu.duw=shoveA?(shoveA.kort?'kort':'vol'):'nee';nu.speer=spear;nu.rug=rugSperen.length;for(const q in nu){if(q in vorig&&vorig[q]!==nu[q])let_+=' '+q+' '+vorig[q]+'>'+nu[q]+(q.startsWith('hp')?' op '+ver(L[+q.slice(2)]).toFixed(2)+' ('+(atkStok||(fcSoort&&atkCombo?'Full Circle':swFrame>=0?'Low sweep':atkFrame>=0?'steek':'worp'))+')':'');}vorig=nu;if(window.stapLog){let_+=stapLog+' ['+L.map(o=>ver(o).toFixed(2)).join(' ')+']';window.stapLog='';}if(let_)let_='! beeld '+i+' nr '+nr.toFixed(0)+let_;}
   const s=let_?let_:i%15===0?[i,nr.toFixed(0),start.toFixed(0),st2.toFixed(0),st3.toFixed(0),vsStoot?'STOOT':'',facing>0?'R':'L',vsLaad?'laad':'',vsVaart.toFixed(1),vsGloed.toFixed(1),'p'+vsPuntenNu().toFixed(1)+(vsDrinkT>0?'slok':''),rol?'rol':'',(playerX()/islotA()).toFixed(1),vsKlap?'KLAP':'',atkStok?atkStok+atkFrame:shoveA?'duw':stofA?'zand':swFrame>=0?'sweep':thr?'worp'+thr.frame:atkFrame>=0?'steek'+(atkCombo?'C':''):stokBlok.f>=0?'blok'+stokBlok.f:'','|',krbPijlen.map(p=>((playerX()-p.x)/islotA()).toFixed(1)).join(),...L.map(o=>((playerX()-o.x)/islotA()).toFixed(1)+'/'+(o.schild!=null?'S'+o.schild+'/':'')+o.hp+'/'+(o.state||'')+(o.stokStun>0?'s':'')+(vsKool.some(p=>vsPlasOp(p,o))?'V':''))].join(' '):null;
   if(i%om)return[s];kc.drawImage(cv,(C.x||240)*dpr,C.y?C.y*dpr:720*dpr-k.height,(C.b||800)*dpr,k.height,0,0,k.width,k.height);return[s,k.toDataURL('image/jpeg',0.97),start>=0&&nr-start>(C.eind||9999)||st2>=0&&nr-st2>C.eind2||st3>=0&&nr-st3>C.eind3||C.dan&&fi===C.dan.length&&nr-ft[fi-1]>C.dan[fi-1].eind];},[i,C,dpr,om]);
  if(d[2])break; if(d[0])log.push(d[0]); if(d[1])fs.writeFileSync(path.join(uit,String(w++).padStart(4,'0')+'.jpg'),Buffer.from(d[1].split(',')[1],'base64'));}
 console.log(naam,'\n  '+log.join('\n  ')); maak(naam);} for(const [n,P] of paren)maakPaar(n,P); await b.close(); }catch(e){console.log('FOUT '+e.message);process.exitCode=1;} process.exit(); });
