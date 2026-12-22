// De reeks Fire Breather (VUUR_LEVELS): opent hem via het Test Lab, speelt elk level kort vanaf zijn kaart en kijkt of de
// goede versie van de vuurspuwer aanstaat. node tools/vuurlevels_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), fouten = new Set(); let mis = 0;
  const rit = async i => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
    page.on('pageerror', e => fouten.add('fout: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
    await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
    await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); }, i);
    if (shots && i === 0){ await page.waitForTimeout(400); await page.screenshot({ path: path.join(shots, 'menu.png') }); }
    await page.evaluate(() => document.getElementById('btnplayVuur').click());
    await page.waitForTimeout(500); if (shots) await page.screenshot({ path: path.join(shots, 'na_play_' + (i + 1) + '.png') });
    await page.evaluate(() => { if (!running) beginPlay('normal'); });
    await page.waitForFunction(() => running && !laadWacht && imgReady(stokBank.rennen[5]), null, { timeout: 60000 }); await page.waitForTimeout(800);
    const K = page.keyboard;
    await K.down('Shift'); await K.down('ArrowLeft'); await page.waitForTimeout(200); await K.down('f'); await page.waitForTimeout(600);
    if (shots) await page.screenshot({ path: path.join(shots, 'level_' + (i + 1) + '.png') });
    const r = await page.evaluate(() => ({ naam: level.name, aan: vsAan(), soort: vsSoort(), rol: vsRolMag(), embers: vsEmbers.length, plassen: vsPlassen.length, contact: vsPlassen.some(p => p.contact), sandbox }));
    await K.up('f'); await K.up('ArrowLeft'); await K.up('Shift');
    const e = [['embers', false], ['drank', false], ['contact', false], ['contact', true]][i];
    const ok = r.aan && !r.sandbox && r.soort === e[0] && r.rol === e[1] && (i ? r.plassen > 1 && r.contact === (i > 1) : r.embers > 1);
    if (!ok) mis++; console.log(ok ? 'OK  ' : 'MIS ', JSON.stringify(r)); await page.close();
  };
  await Promise.all([0, 1].map(rit)); await Promise.all([2, 3].map(rit));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten'); await browser.close(); srv.close(); process.exit(mis || fouten.size ? 1 : 0);
});
