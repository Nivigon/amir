// Schermafdruk van een proefopzet van het takel-level. node shot.js <level.json> <uit.png> [camX] [view]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = '/home/claude/nivigon/amir';
const lv = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const uit = process.argv[3];
const VIEW = process.argv[5] || '0.8';
const camX = process.argv[4] ? Number(process.argv[4]) : null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 3800, height: 1100 } });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_100 !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(lv => { setLevel(0, [lv]); beginPlay('medium'); }, lv);
  await page.waitForFunction(() => typeof running !== 'undefined' && running, null, { timeout: 30000 });
  await page.waitForFunction(() => !laadWacht, null, { timeout: 120000 });
  await page.evaluate(() => { SG_KOP.kans = [['B', 1]]; });
  await page.waitForTimeout(2500);
  if (camX !== null){
    await page.evaluate(([x, v]) => { world = x; level.view = Number(v); }, [camX, VIEW]);
    await page.waitForTimeout(2500);
  }
  await page.evaluate(() => { for (const e of document.querySelectorAll('div,p,span')) if (/^Pijltjes om te rennen/.test(e.textContent||'') && e.children.length < 3) e.style.display='none'; });
  await page.evaluate(() => { for (const e of document.body.querySelectorAll('*')){ if (e.tagName === 'CANVAS' || e.contains(document.querySelector('canvas'))) continue; const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'absolute') e.style.visibility = 'hidden'; } });
  await page.evaluate(() => { try { exeAmirWeg = true; } catch(e){} });
  await page.waitForTimeout(300);
  await page.screenshot({ path: uit });
  console.log(fouten.size ? [...fouten].slice(0, 15).join('\n') : 'geen fouten');
  await browser.close(); srv.close();
});
