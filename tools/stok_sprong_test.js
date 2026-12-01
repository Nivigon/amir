// Proefrit voor de sprong met de stokken (set springen, stokSprong): een vlak level met stokken, springen (stil en
// lopend), en per tik kijken welk beeld er staat: in de lucht hoort het springen te zijn, niet de sprong zonder stokken.
// node tools/stok_sprong_test.js [map voor de afdrukken] [klauw|goud|ardhi]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const skin = process.argv[3] || null;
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
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_74 !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const lv = JSON.parse(JSON.stringify(TEST_74));
    delete lv.stokKeuze; delete lv.onstKeuze; lv.onsterfelijk = true; lv.tips = []; lv.spawns = [];
    setLevel(0, [lv]); beginPlay('medium');
  });
  if (skin) await page.evaluate(n => { stokSkinLaad(n); window.mpKoop = () => ({ [n]: true }); }, skin);
  await page.waitForFunction(() => running && stokAan() && stokBank.springen && stokBank.springen.every(i => i.complete && i.naturalWidth), null, { timeout: 30000 });
  await page.waitForFunction(() => !laadWacht, null, { timeout: 90000 });
  if (skin) await page.waitForTimeout(1500);
  const stand = () => page.evaluate(() => ({ s: stokSetNu + ':' + stokFrameNu, jf: jumpFrame(), grond: onGround,
    bron: (stokSkinNu() ? ((stokSkinBank[stokSkinNu()].springen || [])[stokFrameNu] || {}).src || '' : '').split('/').slice(-3).join('/') }));
  let fout = 0, gezien = new Set();
  for (const lopend of [false, true]){
    if (lopend) await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowUp');
    for (let i = 0; i < 30; i++){
      await page.waitForTimeout(40);
      const st = await stand();
      if (st.jf >= 0){
        gezien.add(st.jf);
        if (st.s !== 'springen:' + st.jf){ fout++; console.log('FOUT', lopend ? 'lopend' : 'stil', JSON.stringify(st)); }
        if (shots && i % 3 === 0){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, (lopend ? 'l' : 's') + '_' + i + '.png') }); }
      }
      if (i > 3 && st.grond && st.jf < 0) break;
    }
    if (lopend) await page.keyboard.up('ArrowLeft');
    await page.waitForTimeout(500);
  }
  if (skin) console.log('winkelstok', skin, await page.evaluate(() => stokSkinNu()));
  console.log('sprongframes gezien:', [...gezien].sort().join(','), fout ? fout + ' keer het verkeerde beeld' : 'elk sprongframe met de stokken');
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await browser.close(); srv.close();
});
