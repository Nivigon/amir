// Proefrit voor N'dondo (NAN, notities/nando.md): laadt N'dondo: Test 1, doet elke toets een keer en meldt waar hij uitkomt
// en fouten in de console.   node tools/nando_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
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
  let n = 0;
  const foto = async naam => { if (!shots) return; fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); };
  const stand = () => page.evaluate(() => nanS && ({ a: nanS.anim, f: nanS.fr, x: Math.round(nanS.x), kant: nanS.face, lig: nanS.lig, vlieg: nanVlieg.length }));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof NANDO_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(0, NANDO_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
  await page.waitForFunction(() => nanS, null, { timeout: 90000 });
  await page.waitForTimeout(1500); await foto('stil');
  const houd = async (k, ms, naam) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await foto(naam); const s = await stand(); await page.keyboard.up(k); console.log(naam, JSON.stringify(s)); };
  const klaar = () => page.waitForFunction(() => nanS.anim === 'stil' || nanS.lig || /p$/.test(nanS.anim), null, { timeout: 60000 });
  const beeld = (a, f) => page.waitForFunction(([a, f]) => nanS.anim !== a || nanS.fr >= f, [a, f], { timeout: 60000 });
  await houd('a', 900, 'lopen'); await page.keyboard.down('Shift'); await houd('a', 900, 'rennen'); await page.keyboard.up('Shift'); await houd('d', 500, 'terug'); await houd('a', 200, 'links');
  for (const [k, a, f] of [['w', 'spring', 12], ['s', 'salto', 10], ['1', 'haal1', 15], ['3', 'haal4', 9], ['4', 'springw', 14], ['5', 'worpk', 19], ['6', 'worpg', 21], ['7', 'geraakt', 5]]){
    await page.keyboard.press(k); await beeld(a, f); await foto(a); await klaar(); console.log(k, JSON.stringify(await stand()));
  }
  await page.evaluate(() => { nanS.label = true; });
  await page.keyboard.press('2'); await beeld('haal2', 8); await page.keyboard.press('2'); await beeld('haal2x', 40); await foto('dubbel'); console.log('dubbel', JSON.stringify(await stand())); await klaar();
  for (const k of ['8', '9']){
    await page.keyboard.press(k); await klaar(); await page.waitForTimeout(900); await foto('praat' + k); console.log(k, JSON.stringify(await stand()));
    await page.keyboard.press(k); await page.waitForFunction(() => nanS.lig, null, { timeout: 60000 }); await foto('ligt' + k); console.log(k, JSON.stringify(await stand()));
    await page.keyboard.press(k); await page.waitForTimeout(300); console.log('op', JSON.stringify(await stand()));
  }
  console.log('fouten:', fouten.size ? [...fouten] : 'geen');
  await browser.close(); srv.close(); process.exit(fouten.size ? 1 : 0);
});
