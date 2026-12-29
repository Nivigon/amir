// Het plaatje van Heavy Iron Torch in de winkel (items/winkel/zwarefakkel.png): de ijzeren korf (VA.korf), schuin, met de vlam van het spel erop.
// node tools/zwarefakkel_icoon.js      Opnieuw draaien na tools/vuuramir/korf.py; daarna: python3 tools/gen-offline-manifest.py
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage(), url = 'http://127.0.0.1:' + srv.address().port;
  await page.route(u => !u.href.startsWith(url), r => r.abort());
  await page.goto(url + '/index.html'); await page.waitForFunction(() => typeof vaLaad === 'function'); await page.evaluate(() => vaLaad());
  await page.waitForFunction(() => va && va.data && vaBinnen() && vfKan('vlam'), null, { timeout: 60000 });
  const data = await page.evaluate(() => {
    const I = vaFakkelMaat('fakkel_0', 'z'), c = document.createElement('canvas'); c.width = c.height = 900;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.translate(450, 560); g.scale(3.2, 3.2); g.rotate(0.5);
    const teken = n => g.drawImage(va.item[n], -I.w / 2, -I.h / 2, I.w, I.h);   // de vlam zit in de korf: achter de voorste spijlen
    teken('zwaar_0'); vlVlamTeken(0, I.g[1] - I.h / 2 - I.kop, 1.1, { set: 'rust', hk: 0, lang: 1.05 }, g, 1.3); teken('zwaar_0_korf');
    const p = g.getImageData(0, 0, 900, 900).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let j = 0; j < 900; j++) for (let i = 0; i < 900; i++) if (p[(j * 900 + i) * 4 + 3] > 12){ x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, s = 256 / Math.max(w, h), u = document.createElement('canvas'); u.width = Math.round(w * s); u.height = Math.round(h * s);
    const k = u.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(c, x0, y0, w, h, 0, 0, u.width, u.height); return u.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(ROOT, 'items', 'winkel', 'zwarefakkel.png'), Buffer.from(data.split(',')[1], 'base64'));
  await browser.close(); srv.close(); console.log('items/winkel/zwarefakkel.png');
});
