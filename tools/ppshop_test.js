// De Play Points Shop (PP, ppWinVul) en je eigen outfit in single player (outfitEigen): passen, kopen met bevestiging, de tabs,
// de toetsen, beide ingangen, de balk van de lobby, Nederlands, een klein en een groot scherm. De Sheet is nagebootst.
//   node tools/ppshop_test.js [--deel shop|solo] [uitmap]   (standaard /tmp/ppshop)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), A = process.argv.slice(2), i0 = A.indexOf('--deel'), deel = i0 >= 0 ? A.splice(i0, 2)[1] : '';
const D = (A[0] || '/tmp/ppshop') + '/'; fs.mkdirSync(D, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0);
let f=0;const meld=(o,t)=>{console.log((o?'OK   ':'FOUT ')+t);if(!o)f++};
(async()=>{const b=await chromium.launch();
const nieuw=async(ls,vp,saldo=62,bez=['mk3','titel:Lazy Lion','naam:~tomcadeau1'],vers=false)=>{const c=await b.newContext({viewport:vp||{width:1366,height:768}});const p=await c.newPage();p.fouten=[];p.koop=[];
 p.on('pageerror',e=>p.fouten.push(e.message));p.on('response',r=>{if(r.status()==404)p.fouten.push('404 '+r.url())});
 const st={punten:saldo,bezit:bez.slice()};
 await p.route('**/script.google.com/**',r=>{const q=r.request();if(q.method()=='POST'){let m={};try{m=JSON.parse(q.postData())}catch(e){}if(m.soort=='pp_geef')st.punten+=m.punten;if(m.soort=='pp_koop'&&/^naam/.test(m.item))return r.fulfill({contentType:'application/json',body:'{"ok":false}'});if(m.soort=='pp_koop'){p.koop.push(m.item);st.punten-=/^titel/.test(m.item)?1:50;st.bezit.push(m.item)}}const nw=vers&&q.method()=='GET'&&/actie=pp&/.test(q.url());if(nw)vers=false;r.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,...st,pin:'1234',...(nw?{nieuw:true}:{})})})});
 await p.addInitScript(o=>{for(const k in o)if(localStorage.getItem(k)==null)localStorage.setItem(k,o[k])},{'amir.tester':'proef','amir.rol':'tester',...ls});
 await p.goto('http://127.0.0.1:'+srv.address().port+'/index.html',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>typeof ppMenuOpen==='function'&&typeof mpSoloOpen==='function');await p.waitForTimeout(1500);return p};
const shop=async()=>{const p=await nieuw();const w=n=>p.waitForTimeout(n);
 await p.evaluate(()=>showMenu('menuMain'));await p.click('#btnppmenu');await w(3000);await p.screenshot({path:D+'n1.png'});
 await p.click('[data-kies=mk4]');await w(300);meld(await p.evaluate(()=>pvp.broek[0]==='mk1'&&!!document.querySelector('.spaar')),'mk4 passen: niets gekocht, balk 62/75');
 await p.click('[data-kies=mk2]');await p.dblclick('.ppdoe .ja');await w(300);meld(!p.koop.length&&await p.evaluate(()=>pp.zeker>0),'dubbelklik op Buy koopt niet');await p.screenshot({path:D+'n2.png'});
 await p.keyboard.press('Escape');meld(await p.evaluate(()=>pp.open&&!pp.zeker),'Esc haalt de vraag weg');
 await p.click('.ppdoe .ja');await w(500);await p.click('[data-doe=koop]');await w(900);
 meld(p.koop.join()=='mk2'&&await p.evaluate(()=>pvp.broek[0]==='mk2'&&localStorage['amir.mpoutfit']==='mk2'),'kopen: mk2, en hij draagt hem');
 await p.focus('[data-kies=mk2]');await p.keyboard.press('ArrowDown');meld(await p.evaluate(()=>pp.pas.speer==='mk5'&&document.activeElement.dataset.kies==='mk5'),'pijl omlaag');
 await p.click('[data-wapen=stok]');await w(2500);await p.screenshot({path:D+'n3.png'});meld(await p.evaluate(()=>pvp.wapen[0]!=='stok'),'Sticks bekijken wisselt je wapen niet');
 await p.click('[data-tab=huid]');await w(1500);await p.click('[data-kies=onyx]');await w(1500);await p.screenshot({path:D+'n4.png'});
 await p.click('[data-tab=titel]');await w(200);await p.click('[data-kies="Lazy Lion"]');await p.click('[data-doe=zet]');await w(200);await p.screenshot({path:D+'n5.png'});meld(await p.evaluate(()=>pvp.titel[0]==='Lazy Lion'),'titel');
 await p.click('[data-tab=fun]');await w(600);await p.click('[data-doe=uitleg]');await p.screenshot({path:D+'n6.png'});await p.keyboard.press('Escape');await p.keyboard.press('Escape');await w(300);
 meld(await p.evaluate(()=>!pvp&&!startEl.inert&&document.getElementById('menuMain').classList.contains('on')),'Esc: hoofdmenu');await p.screenshot({path:D+'n7.png'});
 await p.evaluate(()=>{taalZet('nl');ppMenuOpen()});await w(1000);await p.click('[data-kies=mk4]');await p.screenshot({path:D+'n8.png'});
 await p.evaluate(()=>{ppWinDicht();mpSoloOpen()});await w(500);await p.click('#mphuid [data-huid=ebony]');await w(400);meld(await p.evaluate(()=>pp.tab==='huid'&&pp.pas.huid==='ebony'),'slotje in de lobby opent Skin met die tint');
 await p.evaluate(()=>{pvp.solo=false;pvp.spelers=[0,1,2];pvp.naam[1]='Kofi';pvp.broek[1]='mk3';pvp.broek[2]='mk1';pvp.klaarVan={1:true};pvp.wapen[1]=pvp.wapen[2]='speer';mpKnoppen()});await w(300);await p.screenshot({path:D+'n9.png'});
 await p.keyboard.press('Escape');await p.evaluate(()=>{pvp.solo=true;pvp.spelers=[0];pvp.klaarVan={};mpKnoppen()});meld(await p.evaluate(()=>pvp&&!pp.open),'Esc: terug in de lobby');
 await p.evaluate(()=>{ppWinOpen()});await w(200);await p.evaluate(()=>mpStart());await w(1500);meld(await p.evaluate(()=>!pp.open&&!startEl.inert),'start: de shop sluit');
 meld(!p.fouten.length,'geen fouten '+p.fouten.join(' | '))};
// het welkomstcadeau: een nieuwe tester krijgt het een keer, een bestaande speler niet, met of zonder merkje
const cadeau=async()=>{const p=await nieuw({},null,20,[],true);await p.evaluate(()=>ppMenuOpen());await p.waitForSelector('#ppcadeau',{timeout:60000}).catch(()=>{});
 meld(await p.evaluate(()=>!!document.getElementById('ppcadeau')&&pp.punten===70&&!ppTitels().length),'nieuwe tester: 50 erbij, geen titel te zien');
 await p.evaluate(()=>{document.querySelector('#ppcadeau button').click();ppWinDicht();mpSoloOpen()});await p.waitForTimeout(2500);meld(await p.evaluate(()=>pp.punten===70&&!document.getElementById('ppcadeau')),'de tweede keer niet');
 const q=await nieuw({});await q.evaluate(()=>ppMenuOpen());await q.waitForFunction(()=>pp.punten!=null&&!pp.bezig,null,{timeout:60000});await q.waitForTimeout(2500);meld(await q.evaluate(()=>pp.punten===62)&&!q.koop.length,'met het oude merkje: niet nog eens');
 const o=await nieuw({},null,20,[]);await o.evaluate(()=>ppMenuOpen());await o.waitForFunction(()=>pp.punten!=null&&!pp.bezig,null,{timeout:60000});await o.waitForTimeout(2500);meld(await o.evaluate(()=>pp.punten===20&&!document.getElementById('ppcadeau'))&&!o.koop.length&&!o.fouten.length,'bestaande speler zonder merkje: geen cadeau');meld(!p.fouten.length&&!q.fouten.length,'cadeau zonder fouten '+p.fouten.concat(q.fouten).join())};
// Torch: Baobab Smoke van iedereen, een oude gratis keuze valt terug, kopen, en Skin en Fun vallen terug op Mkuki
const vuur=async()=>{const p=await nieuw({'amir.mpvuur':'1','amir.vuuroutfit':'vu10'},null,150,[]);const w=n=>p.waitForTimeout(n);p.setDefaultTimeout(60000);
 await p.evaluate(()=>mpSoloOpen());await p.evaluate(()=>mpWijzig(()=>{pvp.inst.modus='coop'}));await p.waitForFunction(()=>mpVuur()&&va&&va.data&&vaBinnen());await w(4000);
 await p.evaluate(()=>{const c=document.querySelector('#ppcadeau button');if(c)c.click()});
 meld(await p.evaluate(()=>pvp.broek[0]==='vu7'&&getComputedStyle(document.getElementById('pprij')).display!=='none'),'Torch: Sunbird niet gekocht, dus Baobab Smoke, en de shop is te openen');
 await p.click('#ppknop');await w(2500);await p.screenshot({path:D+'v1.png'});
 meld(await p.evaluate(()=>pp.wapen==='vuur'&&document.querySelectorAll('.ppkaart').length===8&&/Wearing/.test(document.querySelector('[data-kies=vu7]').textContent)&&/125/.test(document.querySelector('[data-kies=vu10]').textContent)),'Torch: acht kaarten met prijs');
 await p.click('[data-kies=vu8]');await w(1500);await p.screenshot({path:D+'v2.png'});await p.click('.ppdoe .ja');await w(500);await p.click('[data-doe=koop]');await w(900);
 meld(p.koop.includes('vu8')&&await p.evaluate(()=>pvp.broek[0]==='vu8'&&localStorage['amir.vuuroutfit']==='vu8'&&vaOutfitNu().id==='vu8'),'Torch: kopen, en hij draagt Bone Ember');
 for(const t of ['huid','fun'])await p.click('[data-tab='+t+']'),await w(800),await p.screenshot({path:D+'v_'+t+'.png'}),meld(await p.evaluate(()=>!document.querySelector('[data-wapen=vuur]')&&document.querySelector('.ppwap .on').dataset.wapen==='speer'),t+': terug op Mkuki');
 await p.click('[data-tab=outfit]');await p.click('[data-wapen=stok]');await w(500);await p.click('[data-wapen=vuur]');await w(300);meld(await p.evaluate(()=>ppDraagOutfit()==='vu8'),'terug onder Torch: nog Bone Ember');
 meld(!p.fouten.length,'Torch zonder fouten '+p.fouten.join(' | '))};
const klein=async()=>{const p=await nieuw({},{width:1280,height:600});await p.evaluate(()=>ppMenuOpen());await p.waitForTimeout(2000);await p.screenshot({path:D+'k1.png'});await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(1000);await p.screenshot({path:D+'k2.png'});meld(!p.fouten.length,'klein/groot '+p.fouten.join())};
const solo=async(naam,ls,fn,wil)=>{const p=await nieuw(ls,null,62,['mk5','firedancer','huid_onyx']);await p.waitForTimeout(1500);
 await p.evaluate(fn);await p.waitForFunction(()=>running&&!laadWacht,null,{timeout:100000}).catch(()=>meld(false,naam+' start niet'));await p.waitForTimeout(1500);
 const k=await p.evaluate(()=>{const k=broekNu();return k?k.id:null});meld(k===wil,naam+': '+k);await p.screenshot({path:D+naam+'.png'});meld(!p.fouten.length,naam+' '+p.fouten.join(' | '))};
const S={'amir.pp':JSON.stringify({naam:'proef',punten:62,bezit:['mk5','firedancer','huid_onyx']}),'amir.mpoutfit':'mk5','amir.mpvacht':'firedancer'};
if(deel!='solo')await Promise.all([shop(),klein(),cadeau(),vuur()]);
if(deel!='shop')await Promise.all([solo('speer',S,()=>{setLevel(0,TEST_LEVELS);beginPlay()},'mk5'),solo('tint',{...S,'amir.mphuid':'onyx'},()=>{setLevel(STOK_LEVELS.findIndex(l=>l.stokken&&!l.broekKeuze&&!l.vuur&&!l.skin),STOK_LEVELS);beginPlay()},'firedancer_vacht~onyx'),solo('klei',S,()=>{duoKeuze.wapen='speer';kleiCoopStart(0)},'mk5')]);
await b.close();process.exit(f?1:0)})().catch(e=>{console.log(e);process.exit(1)})
