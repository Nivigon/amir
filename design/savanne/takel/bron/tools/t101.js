const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = '/home/claude/amir';
const plekken = process.argv.slice(2).map(Number);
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
  page.on('console', m => { if (m.type() === 'error' && !/TUNNEL/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_101 !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(0, [TEST_101]); beginPlay('medium'); });
  await page.waitForFunction(() => running, null, { timeout: 30000 });
  await page.waitForFunction(() => !laadWacht, null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  for (const x of plekken){
    await page.evaluate(x => { world = x; py = 0; }, x);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: 't101_' + Math.abs(x) + '.png' });
  }
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten');
  await browser.close(); srv.close();
});
