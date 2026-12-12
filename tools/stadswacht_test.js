// De stadswacht van Ishmul (WACHT, de Dornische wacht): in de sandbox (frames geladen, de ademlus loopt, een variatie,
// omdraaien naar rechts en weer terug, de speerslag met twee keer de plof) en in de Co-op op Ishmul bij de Water Court
// (de wacht op de grens en die bij de dichte stadspoort, op schermgrootte). Maakt schermafdrukken en meldt OK of FOUT.
// node tools/stadswacht_test.js [uitmap]      (standaard /tmp/stadswacht, met een eigen server)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/stadswacht';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404 && /stadswacht|bijl_grond/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms || 20000 }).then(() => true, () => false);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }); await wacht(1200);
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  const paneel = aan => p.evaluate(aan => { const e = document.getElementById('sandbox'); if (e) e.style.visibility = aan ? '' : 'hidden'; }, aan);
  await p.evaluate(() => { document.querySelector('[data-wacht="wacht"]').click(); window._plof = 0; const o = banStemSpeel; banStemSpeel = (k, v) => { if (k === wachtPlof) window._plof++; return o(k, v); }; });
  meld(await tot(() => Object.keys(WACHT.sets).every(k => wachtImgs[k] && wachtImgs[k].every(imgReady)), 60000), 'alle frames geladen');
  await p.evaluate(() => { const q = level.stadswachten[0]; window._houd = setInterval(() => { world = q.x + 300; ph = terrainH(world); }, 20); });
  const st = () => p.evaluate(() => { const w = wachtLijst[0]; return w.anim + ':' + w.fr + (w.rechts ? ' R' : ''); });
  const a0 = await st(); await wacht(1200); const a1 = await st();
  meld(a0 !== a1 && a1.startsWith('adem'), 'de ademlus loopt (' + a0 + ' -> ' + a1 + ')');
  await paneel(false); await foto('1_ademen'); await paneel(true);
  await p.evaluate(() => document.getElementById('sbwachtpraat').click());
  meld(await tot(() => WACHT.variaties.includes(wachtLijst[0].anim), 8000), 'een variatie begint (' + await st() + ')');
  await wacht(2600); await paneel(false); await foto('2_variatie'); await paneel(true);
  meld(await tot(() => wachtLijst[0].anim === 'adem', 12000), 'na de variatie weer ademen');
  await p.evaluate(() => document.getElementById('sbwachtom').click());
  meld(await tot(() => wachtLijst[0].anim === 'draai', 4000), 'hij draait');
  await wacht(1300); await paneel(false); await foto('3_draai'); await paneel(true);
  meld(await tot(() => wachtLijst[0].anim === 'adem_r' && wachtLijst[0].rechts, 6000), 'en staat naar rechts (' + await st() + ')');
  await wacht(500); await paneel(false); await foto('4_rechts'); await paneel(true);
  await p.evaluate(() => document.getElementById('sbwachtslag').click());
  meld(await tot(() => wachtLijst[0].anim === 'draai' && wachtLijst[0].terug, 4000), 'voor de speerslag draait hij eerst terug');
  meld(await tot(() => wachtLijst[0].anim === 'slag', 6000), 'de speerslag begint');
  await wacht(2200); await paneel(false); await foto('5_slag'); await paneel(true);
  meld(await tot(() => wachtLijst[0].anim === 'adem', 8000), 'na de speerslag weer ademen');
  meld((await p.evaluate(() => window._plof)) === 2, 'twee keer de plof (' + await p.evaluate(() => window._plof) + ')');
  await p.evaluate(() => clearInterval(window._houd));
  // de Co-op op Ishmul: de Water Court open, de wacht op de grens en die bij de stadspoort
  await p.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'ishmul'; mpStart(); });
  await p.waitForFunction(() => running && !laadWacht && level && level.stadswachten && level.stadswachten.length === 2, null, { timeout: 180000 }).catch(() => {});
  await wacht(3000);
  await p.evaluate(() => { wcOpen(false); level.spawns = []; });
  meld(await tot(() => Object.keys(WACHT.sets).every(k => wachtImgs[k] && wachtImgs[k].every(imgReady)), 60000), 'Co-op: frames geladen');
  for (const [rol, dx, n] of [['wc', -420, '6_coop_grens'], ['poort', -480, '7_coop_poort']]){
    await p.evaluate(({ rol, dx }) => { const q = level.stadswachten[wachtRol(rol)]; window._houd = setInterval(() => { world = q.x + dx; ph = terrainH(world); }, 20); }, { rol, dx });
    await wacht(1500); await foto(n);
    await p.evaluate(() => clearInterval(window._houd));
  }
  // de Water Court in: hij draait zich naar je om; iedereen Ready: de speerslag
  await p.evaluate(() => { window._houd = setInterval(() => { world = WC.grens + 120; ph = terrainH(world); }, 20); });
  meld(await tot(() => wachtLijst[wachtRol('wc')].rechts, 8000), 'Co-op: wie de Water Court in loopt, ziet hem omdraaien');
  await wacht(600); await foto('8_coop_welkom');
  await p.evaluate(() => { const C = pvp.coop; C.wc.fase = 'terug'; wachtDoe('wc', 'slag'); });
  meld(await tot(() => wachtLijst[wachtRol('wc')].anim === 'slag', 8000), 'Co-op: terug naar Ishmul, de speerslag');
  await wacht(2200); await foto('9_coop_slag');
  await p.evaluate(() => clearInterval(window._houd));
  // het licht op hem (PLICHT) en zijn schaduw (ZON_ELLIPS) in de andere versies: Clear night en de diepe nacht met fakkels
  for (const v of ['maan', 'donker']){
    await p.evaluate(v => { mpcVersieZet(v); const q = level.stadswachten[wachtRol('poort')]; window._houd = setInterval(() => { world = q.x - 480; ph = terrainH(world); }, 20); }, v);
    await wacht(1800); await foto('10_coop_' + v);
    await p.evaluate(() => clearInterval(window._houd));
  }
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
