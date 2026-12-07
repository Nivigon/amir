// De stadswacht van Ishmul (WACHT): drie wachten in de sandbox (de wachthouding, het saluut en het zwaard op de schouder),
// alle frames geladen, de lussen lopen, praten als Amir dichtbij komt en daarna terug op zijn post, en even groot als
// een bandiet. Maakt schermafdrukken en meldt OK of FOUT.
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
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404 && /stadswacht/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }); await wacht(1200);
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  const paneel = aan => p.evaluate(aan => { const e = document.getElementById('sandbox'); if (e) e.style.visibility = aan ? '' : 'hidden'; }, aan);
  // drie wachten met de knoppen, ver genoeg van Amir dat de eerste nog niet praat
  await p.evaluate(() => { ['wacht', 'saluut', 'schouder'].forEach(k => document.querySelector('[data-wacht="' + k + '"]').click()); });
  const L = await p.evaluate(() => level.stadswachten.map(q => ({ x: q.x, h: q.houding })));
  meld(L.length === 3, 'drie wachten geplaatst (' + L.map(q => q.h + ' ' + q.x).join(', ') + ')');
  await p.waitForFunction(() => ['wacht', 'praat', 'saluut', 'schouder'].every(k => wachtImgs[k] && wachtImgs[k].every(imgReady)), null, { timeout: 60000 }).catch(() => {});
  meld(await p.evaluate(() => ['wacht', 'praat', 'saluut', 'schouder'].every(k => wachtImgs[k] && wachtImgs[k].every(imgReady))), 'alle frames geladen');
  // de camera op de drie (Amir rechts ervan, ver genoeg weg)
  await p.evaluate(() => { const L = level.stadswachten; window._x = (L[0].x + L[2].x) / 2; });
  const zet = x => p.evaluate(x => { world = x; ph = terrainH(x); }, x);
  // de lussen lopen
  const fr0 = await p.evaluate(() => wachtLijst.map(w => w.anim + ':' + w.fr));
  await wacht(1500);
  const fr1 = await p.evaluate(() => wachtLijst.map(w => w.anim + ':' + w.fr));
  meld(fr0.every((f, i) => f !== fr1[i]), 'de lussen lopen (' + fr0.join(' ') + ' -> ' + fr1.join(' ') + ')');
  await p.evaluate(() => { const L = level.stadswachten; window._houd = setInterval(() => { world = L[0].x + 420; ph = terrainH(world); }, 20); });
  await paneel(false); await wacht(600); await foto('drie_wachten'); await paneel(true);
  await p.evaluate(() => clearInterval(window._houd));
  // even groot als een bandiet (BAN_H_SHARE): de lengte zool tot helm op het scherm, in Amir
  const len = await p.evaluate(() => +(WACHT.tall).toFixed(2));
  meld(len >= 1.15 && len <= 1.3, 'lengte tot de helm ' + len + ' Amir (een volwassene is rond 1,22)');
  // praten: Amir naast de eerste wacht
  const w0 = L[0].x;
  await p.evaluate(x => { window._houd = setInterval(() => { world = x; ph = terrainH(x); }, 20); }, w0 + 120);
  const praat = await p.waitForFunction(() => wachtLijst[0].anim === 'praat', null, { timeout: 4000 }).then(() => true, () => false);
  meld(praat, 'de wacht in de wachthouding praat als Amir naast hem staat');
  await paneel(false); await wacht(2600); await foto('praat_gebaar'); await paneel(true);
  const andere = await p.evaluate(() => wachtLijst.slice(1).every(w => w.anim === w.set));
  meld(andere, 'de paleiswachten praten niet');
  const terug = await p.waitForFunction(() => wachtLijst[0].anim === 'wacht', null, { timeout: 8000 }).then(() => true, () => false);
  meld(terug, 'na het praten terug op zijn post');
  const geenHerhaal = await p.waitForFunction(() => wachtLijst[0].anim === 'praat', null, { timeout: 3000 }).then(() => false, () => true);
  meld(geenHerhaal, 'en hij praat niet meteen weer (pauze ' + (await p.evaluate(() => WACHT.praatPauze)) + ' s)');
  await p.evaluate(() => clearInterval(window._houd));
  // gespiegeld
  await p.evaluate(() => document.getElementById('sbwachtdraai').click()); await wacht(300);
  meld(await p.evaluate(() => level.stadswachten[2].f === true), 'Guard flip spiegelt de laatste');
  await foto('gespiegeld');
  await p.evaluate(() => document.getElementById('sbwachtweg').click()); await wacht(200);
  meld(await p.evaluate(() => !level.stadswachten.length && !wachtLijst.length), 'Weg haalt ze weg');
  console.log(fouten ? fouten + ' fout(en)' : 'alles OK', '- foto\'s in', UIT);
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
