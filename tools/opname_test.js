// De opname van de designer (OPN): het vinkje, de laatste 15 seconden, de schuif, en wat er naar de Sheet gaat (nagemaakt, er gaat
// niets naar de echte). Pakt de cijfers ook weer uit met tools/opname_lees.py, en meet wat het per beeld kost.
//   node tools/opname_test.js [map]      met schermbeelden in [map]
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
let chromium; for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright']){ try { ({ chromium } = require(m)); break; } catch (e) {} }
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'opn-'));
fs.mkdirSync(map, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } }), post = [];
  p.on('pageerror', e => zeg(false, 'pagina: ' + e.message));
  await p.route('https://script.google.com/**', r => { if (r.request().method() === 'POST') post.push(JSON.parse(r.request().postData())); return r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":true,"open":3,"foto":true}' }); });
  await p.addInitScript(() => { if (!localStorage.getItem('amir.rol')) localStorage.setItem('amir.rol', 'designer'); Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }); });   // 4 GB, zoals bij Tom: losse doeken in het werkgeheugen (DOEK_CPU)
  await p.goto('http://127.0.0.1:' + s.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof JAS_COOP !== 'undefined', null, { timeout: 60000 }); await p.waitForTimeout(800);
  zeg(await p.evaluate(() => OPN.aan && document.querySelector('.opnvink').checked), 'staat bij de designer vanzelf aan');
  const klik = aan => p.evaluate(aan => { const v = document.querySelector('.opnvink'); v.checked = aan; v.onchange(); return [OPN.aan, localStorage.getItem('amir.opname'), [...document.querySelectorAll('.opnvink')].every(v => v.checked === aan)]; }, aan);
  zeg(JSON.stringify([await klik(false), await klik(true)]) === '[[false,"0",true],[true,null,true]]', 'uitzetten blijft bewaard, op alle plekken, en aan kan weer');
  await p.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; mpStart(); });
  await p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop && pvp.coop.ronde >= 1, null, { timeout: 120000 }); await p.waitForTimeout(1000);
  // wat het kost: de echte lus, om en om 2,5 s zonder en met. (Op eigen klok meten kan niet: wat niet op het scherm komt, tekent de browser niet)
  const kost = await p.evaluate(async () => { const R = { zonder: [], met: [] }, s0 = opnStap; let n = 0; opnStap = (a, c) => { n++; lives = 3; invuln = 9; s0(a, c); };   // hij mag hier niet doodgaan
    for (let r = 0; r < 3; r++) for (const k of ['zonder', 'met']){ OPN.aan = k === 'met'; await new Promise(o => setTimeout(o, 300)); n = 0; const t = Date.now(); await new Promise(o => setTimeout(o, 2500)); R[k].push(+((Date.now() - t) / n).toFixed(1)); }
    opnStap = s0; OPN.aan = true; invuln = 0; return R; });
  zeg(Math.min(...kost.met) < Math.min(...kost.zonder) * 1.25 + 1, 'ms per beeld zonder en met de opname (zonder videokaart)', kost);
  zeg(await p.evaluate(() => DOEK_CPU && !OPN.g.getContextAttributes().willReadFrequently && !OPN.rg.getContextAttributes().willReadFrequently), 'de beelden blijven op de videokaart, ook bij 4 GB');
  // op eigen klok: ruim 16 s spelen op 30 beelden per seconde, met om de seconde een steek en een keer een echte terugslag
  const r = await p.evaluate(() => {
    cancelAnimationFrame(lusId); window.raf0 = requestAnimationFrame; window.requestAnimationFrame = () => 1; window.K = performance.now(); window.echt = performance.now.bind(performance); performance.now = () => K; last = K;
    opnLeeg(); mpcSpawn = () => {}; facing = -1; 
    window.tik = i => { lives = 3; if (i % 30 === 0) startAttack(); if (i === 400) knock = 400; K += 1000 / 30; safeLoop(K); };
    for (let i = 0; i < 500; i++) tik(i);
    return { n: OPN.l.length, sec: (OPN.l[OPN.l.length - 1].t - OPN.l[0].t) / 1000, fout: OPN.fout, met: OPN.l.filter(q => q.tegel >= 0).length };
  });
  zeg(r.sec > 14.5 && r.sec <= 15.05 && !r.fout, 'de laatste 15 seconden', r);
  await p.keyboard.press('Shift+T');
  zeg(await p.evaluate(() => noteEl.querySelector('.opn').classList.contains('on') && noteEl.querySelector('.mee').checked && OPN.vast), 'Shift+T: de schuif staat in het vak, meesturen staat aan');
  zeg(await p.evaluate(() => { const x = world, t = pvp.t; keys.ArrowLeft = true; for (let i = 0; i < 20; i++) tik(7); keys.ArrowLeft = false; return paused && world === x && pvp.t === t; }), 'alleen spelend staat het spel stil zolang het vak open is');
  await p.evaluate(() => { const z = noteEl.querySelector('.geleden'); z.value = -3.3; z.dispatchEvent(new Event('input')); });
  await p.keyboard.type('terug'); await p.screenshot({ path: map + '/vak.png', timeout: 90000 }).catch(() => {});
  zeg(await p.evaluate(() => noteEl.querySelector('.opn b').textContent === '3.3 seconds ago'), 'de schuif zegt hoe lang geleden');
  await p.keyboard.press('Enter');
  const t0 = Date.now(); while ((post.filter(q => q.soort === 'notitie' || q.soort === 'opname').length < 2) && Date.now() - t0 < 15000) await p.waitForTimeout(100);
  const N = post.find(q => q.soort === 'notitie'), O = post.find(q => q.soort === 'opname');
  zeg(N && O && N.tekst.includes(O.oid) && O.geleden === 3.3, 'de notitie en de opname horen bij elkaar', N && N.tekst);
  if (N){ const f = Buffer.from(N.foto, 'base64'); fs.writeFileSync(map + '/foto.jpg', f); zeg(f.length > 1e5 && f.length < 2e6, 'de beelden onder de schermafdruk, met het hele scherm erbij', f.length); }
  if (O){
    zeg(JSON.stringify(Object.assign({}, O)).length < 49000, 'past in een cel van de Sheet', [O.beelden, O.data.length]);
    fs.writeFileSync(map + '/cel.txt', JSON.stringify({ data: O.data }));
    const uit = a => execFileSync('python3', [ROOT + '/tools/opname_lees.py', map + '/cel.txt', ...a]).toString().trim().split('\n');
    const alles = uit([]), terug = uit(['--terug']).filter(q => /knock +[1-9]/.test(q));
    zeg(alles.length === O.beelden && /steek=steek\d/.test(alles.join()), 'de cijfers komen er weer uit', alles[alles.length >> 1]);
    zeg(terug.length > 3 && Math.abs(parseFloat(terug[0])) < 300, 'de terugslag staat op het aangewezen moment', terug[0]);
  }
  zeg(await p.evaluate(() => !paused && !OPN.vast && OPN.l.length === 0), 'daarna begint hij opnieuw');
  await p.evaluate(() => { for (let i = 1; i < 60; i++) tik(i); }); await p.keyboard.press('t');
  zeg(await p.evaluate(() => noteEl.querySelector('.opn').classList.contains('on') && !noteEl.querySelector('.mee').checked), 'gewoon T: wel te kiezen, niet vanzelf mee'); await p.keyboard.press('Escape');
  zeg(await p.evaluate(() => { localStorage.setItem('amir.rol', 'tester'); localStorage.setItem('amir.tester', 'proef'); tlogWieToon(); return !OPN.aan; }), 'een tester neemt niets op');
  await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
})().catch(e => { console.log('FOUT  ' + e.message.slice(0, 400)); process.exit(1); });
