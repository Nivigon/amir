// Proefrit voor de 3/4-Reinier (rei2, Reinier: Test 2): Amir blijft voor hem staan, zodat hij kapt, trekt en grijpt.
// node tools/rei2_test.js [map voor de afdrukken] [--weg]   --weg: Amir loopt weg na de kap, dan trekt hij de bijl los
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const weg = process.argv.includes('--weg');
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REI_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(1, REI_LEVELS); beginPlay('medium'); });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { godMode = true; world = -1500; });
  await page.waitForFunction(() => REI2_DATA && reinieren.length, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => { world = reinieren[0].x + 700; });
  const log = []; let n = 0, wegGedaan = false;
  for (let i = 0; i < 320; i++){
    await page.waitForTimeout(70);
    const st = await page.evaluate(() => { const s = reinieren[0]; return s ? { s: s.st + (rei2Greep ? ':' + rei2Greep.fase : '') + (s.st === 'trek' ? Math.floor(s.ti / 20) : ''), f: s.f, x: Math.round(s.x), amir: Math.round(playerX()), ph: Math.round(ph), lives } : null; });
    if (!st) break;
    log.push(st);
    if (weg && !wegGedaan && st.s.startsWith('trek')){ wegGedaan = true; await page.evaluate(() => { world = reinieren[0].x + 1400; }); }
    if (shots && (st.s.startsWith('grijp') || st.s.startsWith('kap') || st.s.startsWith('trek') || i % 4 === 0)){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'r' + String(n++).padStart(3, '0') + '.png') }); }
  }
  const toest = []; for (const l of log) if (!toest.length || toest[toest.length - 1].s !== l.s) toest.push(l);
  console.log(toest.map(l => l.s + '@' + l.x + ' amir ' + l.amir + ' h' + l.ph).join('\n'));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await browser.close(); srv.close();
});
