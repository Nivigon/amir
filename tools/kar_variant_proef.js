// Proef: de kar-varianten in Stad 20 op de brug, op laptopformaat (1536 x 864).
// node tools/kar_variant_proef.js  (leest design/karavaan/bron/varianten/maten.json, screenshots in /tmp/kar_proef/)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = '/tmp/kar_proef';
fs.mkdirSync(UIT, { recursive: true });
const maten = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/karavaan/bron/varianten/maten.json')));
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 864 } });
  p.on('pageerror', e => console.log('fout:', e.message));
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => { STAD_20.karavaan.dak = false; setLevel(STAD_LEVELS.indexOf(STAD_20), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 180000 });
  await p.evaluate(() => { godMode = true; const s = document.getElementById('start'); if (s) s.style.display = 'none'; });
  await p.waitForFunction(() => kv && kv.leden.length, null, { timeout: 60000 });
  // Amir rechts van de brug, buiten zicht; camera vast op de stopplek
  const stop = await p.evaluate(() => level.karavaan.stop);
  await p.evaluate(st => { window.__cam = st + 150; stadTrapCamX = () => window.__cam; exeAmirWeg = () => true;
    setInterval(() => { world = st + 2600; ph = terrainH(world); }, 30); }, stop);
  await p.waitForFunction(() => kv.fase !== 'wacht' && kv.v < 1 && Math.abs(kv.x - level.karavaan.stop) < 5, null, { timeout: 120000 }).catch(async () => console.log('kar:', await p.evaluate(() => JSON.stringify({ f: kv.fase, x: kv.x, v: kv.v, stop: level.karavaan.stop }))));
  await wacht(800);
  const lijst = [['origineel', { src: 'design/karavaan/kar.png', w: 1600, h: 395, hoog: 1.3, wielY: 0.81, wielR: 0.19 }]].concat(Object.entries(maten));
  for (const [naam, m] of lijst){
    await p.evaluate(m => new Promise(ok => { Object.assign(KV, { src: m.src, w: m.w, h: m.h, hoog: m.hoog, wielY: m.wielY, wielR: m.wielR });
      kv.zakken.forEach(z => z.st = 'weg'); const im = new Image(); im.onload = () => { kvImg = im; ok(); }; im.src = m.src; }), m);
    await wacht(400);
    await p.screenshot({ path: UIT + '/' + naam + '.png' });
    console.log('ok', naam);
  }
  await b.close(); srv.close(); process.exit(0);
});
