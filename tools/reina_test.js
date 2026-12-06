// Proefrit voor Reina (de Rubywarden, Elite tests): laadt Reina: Test 1, laat Amir stilstaan en volgt haar toestanden
// (op gang komen, rennen, remmen, jab, dunk), dwingt dan de brul af en volgt Amir terwijl hij bang wegloopt tot de dash,
// en raakt haar daarna tot ze dood is. Meldt de toestanden, de levens van Amir en fouten in de console.
//   node tools/reina_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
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
  const foto = async naam => { if (!shots) return; fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(3, '0') + '_' + naam + '.png') }); };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REINA_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(0, REINA_LEVELS); duoKeuzeDoor = true; beginPlay('medium'); });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { world = -1300; lives = 99; });   // dichtbij: dan spawnt ze (zoals elke vijand)
  await page.waitForFunction(() => REINA_DATA && reinieren.length, null, { timeout: 30000 });
  await page.evaluate(() => { const s = reinieren[0]; world = s.x + s.face * reinaA() * 4.5; });   // in haar zicht
  await page.waitForTimeout(300);
  const stand = () => page.evaluate(() => { const s = reinieren[0]; return s ? { s: s.st + '/' + s.anim, fi: Math.floor(s.fi), x: Math.round(s.x), amir: Math.round(playerX()), lv: lives, bang: !!reinaBang } : null; });
  // 1. Amir staat stil: ze komt, en slaat
  const log = [];
  for (let i = 0; i < 90; i++){
    await page.waitForTimeout(100);
    const st = await stand(); if (st) log.push(st);
    if (shots && i % 7 === 0) await foto('nader_' + (st ? st.s.replace('/', '-') : 'x'));
  }
  const toest = []; for (const l of log) if (!toest.length || toest[toest.length - 1].s !== l.s) toest.push(l);
  console.log('nader en aanval:', toest.map(l => l.s + '@' + l.x + ' (Amir ' + l.amir + ', levens ' + l.lv + ')').join('  '));
  // 2. de brul: dwing hem af en kijk hoe Amir wegloopt tot de dash
  await page.evaluate(() => { const s = reinieren[0]; world = reinaLijfX(s) - s.face * reinaA() * 1.2; s.brulKlaar = true; reinaKlaar(s, 0); });
  const blog = [];
  for (let i = 0; i < 60; i++){
    await page.waitForTimeout(100);
    const st = await stand(); if (st) blog.push(st);
    if (shots && i % 4 === 0) await foto('brul_' + (st ? st.s.replace('/', '-') + '_' + st.fi : 'x'));
  }
  const bt = []; for (const l of blog) if (!bt.length || bt[bt.length - 1].s !== l.s || bt[bt.length - 1].bang !== l.bang) bt.push(l);
  console.log('brul:', bt.map(l => l.s + (l.bang ? ' BANG' : '') + '@' + l.x + ' (Amir ' + l.amir + ', levens ' + l.lv + ')').join('  '));
  // 3. raak haar tot ze dood is
  for (let k = 0; k < 24; k++){ await page.evaluate(() => { const s = reinieren[0]; if (s){ s.inv = 0; hitReinier(s, 'steek'); } }); await page.waitForTimeout(60); }
  await page.waitForTimeout(1500); await foto('dood');
  await page.waitForTimeout(6000);
  console.log('na de treffers:', await page.evaluate(() => { const s = reinieren[0]; return s ? { st: s.st, hp: s.hp, alpha: s.alpha } : 'weg'; }));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await browser.close(); srv.close();
});
