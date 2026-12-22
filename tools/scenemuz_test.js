// De muziek van een scène (sceneMuz) in de sandbox: Duka en Kovu, en het amulet van Bibi Shani. De gewone muziek (en die van de
// Water Court) zakt ervoor en komt erna terug, het nummer loopt rond zolang de scène duurt, de opbloei valt op het goede
// moment, 'slaapt' zakt alleen, en overslaan laat het ook wegzakken. Meldt OK of FOUT.
// node tools/scenemuz_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  const tot = async (f, ms = 30000) => { try { await p.waitForFunction(f, null, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  const stand = () => p.evaluate(() => JSON.stringify({ m: +sceneMuz.m.toFixed(2), d: +sceneMuz.d.toFixed(2), pos: +sceneMuzPos().toFixed(1), n: sceneMuz.bronnen.length, bg: +bg.volume.toFixed(3), wc: wcMuz.gain ? +wcMuz.gain.gain.value.toFixed(3) : 0 }));
  const klik = k => p.evaluate(k => document.querySelector(k).click(), k);
  const rustig = () => tot(() => !shani.am && shani.anim === 'idle' && !shaniVarBezig());   // midden in een lange variatie start de reeks niet
  const pos = () => p.evaluate(() => sceneMuzPos());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { wantSound = true; started = false; tryPlay(); });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { window._vol = bg.volume; });
  const rust = () => tot(() => !sceneMuz.m && !sceneMuz.d && !sceneMuz.bronnen.length && Math.abs(bg.volume - _vol) < 0.01, 8000);
  meld(await p.evaluate(() => bg.volume > 0.2 && !sceneMuz.d), 'vooraf: alleen de gewone muziek ' + await stand());
  // het amulet, vol
  await klik('[data-shani="zet"]'); await tot(() => shani.plek === 'sb' && shani.a > 0.9, 60000);
  await rustig(); await klik('[data-shani="am:knock:vol"]');
  meld(await tot(() => shani.am && shani.am.stap === 'praat1' && sceneMuz.m === 1 && bg.volume < _vol * 0.15, 40000), 'amulet vol, voor: het nummer is op, de gewone muziek gezakt ' + await stand());
  meld(await tot(() => shani.am && shani.am.los, 60000), 'amulet vol: ze laat het los'); let q = await pos();
  meld(Math.abs(q - 24.5) < 1.2, 'de opbloei valt op het loslaten: ' + q.toFixed(1) + ' s');
  meld(await tot(() => shani.am && shani.am.los && !shani.am.V && sceneMuz.d < 1, 5000), 'na de landing zakt het weg ' + await stand());
  meld(await rust(), 'na: de gewone muziek is terug ' + await stand());
  // slaapt: alleen zakken
  await tot(() => !shani.am);
  await rustig(); await klik('[data-shani="am:zwart:slaapt"]');
  meld(await tot(() => shani.am && sceneMuz.d === 1, 20000) && await p.evaluate(() => !sceneMuz.m && !sceneMuz.bronnen.length && bg.volume < _vol * 0.15), 'slaapt: de gewone muziek zakt, geen nummer ' + await stand());
  meld(await tot(() => !shani.am, 60000) && await rust(), 'slaapt: weer terug ' + await stand());
  // de eerste keer met de slang: langer dan de lus
  await rustig(); await klik('[data-shani="am:knock:eerst"]'); await tot(() => sceneMuz.m === 1, 20000);
  await p.evaluate(() => { window._maxPos = 0; window._rond = 0; let v = 0; window._iv = setInterval(() => { const n = sceneMuzPos(); if (sceneMuz.wie && n < v - 5) _rond++; v = n; if (sceneMuz.wie) _maxPos = Math.max(_maxPos, n); }, 30); });
  meld(await tot(() => shani.am && shani.am.stap === 'terug', 90000) && await p.evaluate(() => _rond >= 1 && _maxPos < 18.3), 'eerste keer: het nummer loopt rond en stopt niet ' + await p.evaluate(() => JSON.stringify({ _rond, _maxPos })) + ' ' + await stand());
  meld(await rust(), 'eerste keer: weer terug ' + await stand());
  // in de Water Court zakt haar muziek mee, en overslaan laat alles terugkomen
  await tot(() => !shani.am); await klik('#sandbox button[data-muziek="watercourt"]'); await tot(() => wcMuz.m === 1, 15000); await p.waitForTimeout(400);
  const w0 = await p.evaluate(() => wcMuz.gain.gain.value);
  await rustig(); await klik('[data-shani="am:knock:vol"]'); await tot(() => sceneMuz.d === 1, 20000); await p.waitForTimeout(400);
  const w1 = await p.evaluate(() => wcMuz.gain.gain.value);
  meld(w1 < w0 * 0.15, 'de Water Court zakt mee: ' + w0.toFixed(3) + ' naar ' + w1.toFixed(3));
  await p.evaluate(() => shaniAmSpring());
  meld(await tot(() => !sceneMuz.d && !sceneMuz.bronnen.length, 5000), 'overgeslagen: het zakt weg ' + await stand());
  await p.waitForTimeout(400);
  meld(await p.evaluate(w => Math.abs(wcMuz.gain.gain.value - w) < 0.02, w0), 'de Water Court is terug ' + await stand());
  await klik('#sandbox button[data-muziek="darkafrica"]'); await tot(() => !wcMuz.m, 8000);
  // Duka en Kovu
  await p.evaluate(() => { document.getElementById('sbdkovu').click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = level.binnen[0]; world = b.winkel.x + 250; ph = 0; facing = -1; camVorig = null; });
  meld(await tot(() => dukaKovu && dukaKovu.stap === 1 && sceneMuz.m === 1 && sceneMuzPos() < 6, 150000), 'Kovu, voor: het nummer is op ' + await stand());
  meld(await tot(() => dukaKovu && dukaKovu.stap === 'vertel' && dukaKovu.t > 25, 120000) && await p.evaluate(() => sceneMuz.m === 1 && sceneMuzPos() < 18.5), 'Kovu: na ruim 32 s speelt het nog ' + await stand());
  meld(await tot(() => dukaKovu && dukaKovu.stap === 'fade', 90000), 'Kovu omhoog'); q = await pos();
  meld(Math.abs(q - 22) < 1.2, 'de opbloei valt op Kovu omhoog: ' + q.toFixed(1) + ' s');
  await tot(() => dukaKovu && dukaKovu.los, 20000); q = await pos(); meld(q > 26 && q < 30.5, 'bij de overhandiging speelt het nog: ' + q.toFixed(1) + ' s');
  await p.evaluate(() => { dukaKovuSb = null; });
  meld(await tot(() => !dukaKovu, 30000) && await tot(() => !sceneMuz.d && !sceneMuz.bronnen.length, 6000), 'Kovu, na: het nummer is weg ' + await stand());
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
