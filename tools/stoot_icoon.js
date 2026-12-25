// Het plaatje van Shoulder slam in de winkel (items/winkel/stoot.png): zijn eigen stootbeeld uit het spel (de set stoot, het
// moment van raken, met de fakkel in zijn hand en de vlam erop), met stof onder zijn voet en een gouden klap voor zijn schouder.
// node tools/stoot_icoon.js      Daarna: python3 tools/gen-offline-manifest.py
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
    const J = va.data, S = J.sets.stoot, f = vaFrame(S, 0.46), e = S.b[f], K = 2, c = document.createElement('canvas'); c.width = J.W * K; c.height = J.H * K;
    const g = c.getContext('2d'); g.scale(K, K); g.imageSmoothingQuality = 'high';
    const voet = e.l[5] + e.l[3], sx = e.l[4] + 26, sy = e.l[5] + 78;                // zijn voet, en de schouder die raakt
    const wolk = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(206,164,112,' + a + ')'); q.addColorStop(1, 'rgba(190,146,96,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    for (let i = 0; i < 9; i++) wolk(e.l[4] + 40 + i * 25, voet - 4 - (i * 37 % 13), 20 + i * 19 % 14, 0.75);
    g.drawImage(vaDoek('stoot', f, VUUR_OUTFIT.lijst[0]), 0, 0, J.W, J.H);
    const [x, y] = vlKopVan(e); vlVlamTeken(x, y, 1.1, { set: 'stoot', hk: 0, lang: 1.05 }, g, 1.3);
    const lamp = g.createRadialGradient(sx, sy, 0, sx, sy, 46); lamp.addColorStop(0, 'rgba(255,226,140,0.95)'); lamp.addColorStop(0.35, 'rgba(255,170,60,0.55)'); lamp.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = lamp; g.fillRect(sx - 46, sy - 46, 92, 92);
    for (const [h, l, d] of [[-2.5, 64, 6], [-2.85, 84, 7], [3.14, 96, 8], [2.83, 84, 7], [2.45, 62, 6]]){   // de stralen van de klap, van zijn schouder af
      g.save(); g.translate(sx, sy); g.rotate(h); g.fillStyle = '#ffd36a'; g.strokeStyle = '#5a2408'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(26, -d); g.lineTo(l, 0); g.lineTo(26, d); g.closePath(); g.stroke(); g.fill(); g.restore(); }
    // bijsnijden op wat er staat, 256 breed zoals de andere winkelplaatjes
    const p = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (p[(j * c.width + i) * 4 + 3] > 12){ x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, u = document.createElement('canvas'); u.width = 256; u.height = Math.round(256 * h / w);
    const k = u.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(c, x0, y0, w, h, 0, 0, u.width, u.height); return u.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(ROOT, 'items', 'winkel', 'stoot.png'), Buffer.from(data.split(',')[1], 'base64'));
  await browser.close(); srv.close(); console.log('items/winkel/stoot.png');
});
