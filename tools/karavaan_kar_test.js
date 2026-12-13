// De karren van de karavaan (KV.karren) in Stad 20 op de brug, 1536 x 864: de grote (vier hyena's) en de kleine (twee),
// in rust en na het alarm (de dissel valt, de verre hyena's komen per paar voor de dissel). Screenshots in de uitmap.
//   node tools/karavaan_kar_test.js [uitmap]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/karavaan_kar';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 864 } });
  let fouten = 0;
  p.on('pageerror', e => { fouten++; console.log('FOUT pageerror:', e.message); });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
  for (const soort of ['groot', 'klein']){
    await p.evaluate(soort => {
      const lv = JSON.parse(JSON.stringify(STAD_20));
      lv.karavaan.dak = false;
      if (soort === 'klein') lv.spawns = lv.spawns.filter(s => !(s.k === 'hyenas' && s.kv > 2));   // twee hyena's
      const i = STAD_LEVELS.indexOf(STAD_20); STAD_LEVELS[i] = lv; setLevel(i, STAD_LEVELS); STAD_LEVELS[i] = STAD_20;
      beginPlay('medium');
    }, soort);
    await p.waitForFunction(() => !laadWacht && running && kv, null, { timeout: 180000 });
    await p.evaluate(() => { godMode = true; const s = document.getElementById('start'); if (s) s.style.display = 'none';
      const st = level.karavaan.stop; window.__cam = st + 150; stadTrapCamX = () => window.__cam; exeAmirWeg = () => true;
      clearInterval(window.__h); window.__h = setInterval(() => { if (!kv || !kv.alarm){ world = st + 2600; ph = terrainH(world); } }, 30); });
    await p.waitForFunction(() => kv.fase === 'staat', null, { timeout: 120000 });
    await wacht(600);
    const info = await p.evaluate(() => ({ kar: kv.karSoort, leden: kv.leden.map(m => [m.kvPlek, m.kvDiep, !!m.kvTrek]) }));
    console.log(soort, JSON.stringify(info));
    if (info.kar !== soort){ fouten++; console.log('FOUT: kar', info.kar, 'verwacht', soort); }
    await p.screenshot({ path: UIT + '/' + soort + '_rust.png' });
    await p.evaluate(() => kvAlarm());
    for (const t of [200, 450, 800, 1500]){
      await wacht(t - (t === 200 ? 0 : 0)); await p.screenshot({ path: UIT + '/' + soort + '_alarm_' + t + '.png' });
    }
    const d = await p.evaluate(() => ({ hoek: kv.dissel.hoek, max: kv.kar.dissel.hoek, plof: kv.dissel.plof }));
    console.log(soort, 'dissel', JSON.stringify(d));
    if (!d.plof || Math.abs(d.hoek - d.max) > 0.01){ fouten++; console.log('FOUT: de dissel ligt niet op de grond'); }
  }
  console.log(fouten ? fouten + ' FOUT' : 'OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
