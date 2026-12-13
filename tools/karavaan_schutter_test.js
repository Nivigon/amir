// De karavaan (KV): na het alarm vergeten de leden je niet meer. Een kruisboogschutter die Amir uit het oog verliest
// loopt hem in zijn gewone tempo achterna, in plaats van na ZICHT.vergeet terug in rust te gaan en stil te blijven staan.
// node tools/karavaan_schutter_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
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
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => { STAD_20.karavaan.dak = false; setLevel(STAD_LEVELS.indexOf(STAD_20), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }).catch(async () => console.log('stand:', await p.evaluate(() => JSON.stringify({ laadWacht, running, kv: !!kv, lv: level && level.name })))); await p.waitForFunction(() => kv && kv.leden.length, null, { timeout: 60000 });
  await p.evaluate(() => { godMode = true; });
  await p.waitForFunction(() => kv.fase !== 'wacht', null, { timeout: 30000 }).catch(() => {});
  await wacht(1500);
  // alarm, en Amir ver rechts van de schutters (ver buiten hun zicht van 1300)
  const start = await p.evaluate(() => { kvAlarm(); const ks = kv.leden.filter(m => kruisbogen.includes(m));
    const mx = Math.max(...ks.map(k => k.x)); world = mx + 2600; ph = terrainH(world); window._vast = setInterval(() => { world = mx + 2600; ph = terrainH(world); }, 30);
    return { xs: ks.map(k => k.x), n: ks.length, doel: world }; });
  meld(start.n === 2, 'twee schutters in de karavaan (' + start.n + ')');
  await wacht(9000);
  const eind = await p.evaluate(() => kv.leden.filter(m => kruisbogen.includes(m)).map(k => ({ x: k.x, st: k.state, wacht: !!k.zWacht })));
  eind.forEach((k, i) => {
    const d = k.x - start.xs[i];
    meld(d > 300 && !k.wacht, 'schutter ' + (i + 1) + ' loopt Amir achterna (' + Math.round(d) + ' px in 9 s, ' + k.st + ', rust ' + k.wacht + ')');
  });
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);
});
