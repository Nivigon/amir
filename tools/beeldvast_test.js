// Het vaste beeld (BEELDVAST): iedereen ziet in Co-op evenveel van de map en de grenzen liggen overal op dezelfde plek, op elk venster en op
// volledig scherm. Een map wordt een keer geladen (solo Co-op) en daarna op vijf schermen nagemeten. Ongeveer een halve minuut per map.
//   node tools/beeldvast_test.js [--kaart dye,toren,ishmul,raid,karavaan,heist,arena] [--shots map]      exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const kaarten = opt('--kaart', 'dye,toren,ishmul,raid').split(','), shots = opt('--shots', null); if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const SCHERMEN = [[1280, 720], [1024, 560], [1536, 702], [1920, 1080], [1280, 960]];
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch();
  for (const kaart of kaarten){
    const page = await b.newPage({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
    page.on('pageerror', e => meld(false, kaart + ': fout in de pagina: ' + e.message));
    await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1000);
    await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
    await page.evaluate(k => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); mpStart(); }, kaart);
    await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 200000 });
    await page.evaluate(() => { godMode = true; pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; for (const q of MPC_LIJSTEN) q.l().length = 0; });
    let eerst = null;
    for (const [w, h] of SCHERMEN){
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(1200);
      const m = await page.evaluate(() => { const r = cv.getBoundingClientRect(); return { l: Math.round(endWall()), r: Math.round(cliffAt().wall), breed: Math.round(W / viewZoom()), hoog: Math.round(H / viewZoom()), maat: +nowScale().toFixed(4),
        vorm: +(r.width / r.height).toFixed(2), past: r.width <= innerWidth + 1 && r.height <= innerHeight + 1 && (r.width > innerWidth - 2 || r.height > innerHeight - 2), scherp: cv.width >= r.width - 2 }; });
      const { past, scherp, ...rest } = m, sl = JSON.stringify(rest); eerst = eerst || sl;
      meld(sl === eerst && m.vorm === 1.78 && past && scherp, kaart + ' op ' + w + 'x' + h + ': ' + JSON.stringify(m));
      if (shots) await page.screenshot({ path: path.join(shots, 'beeldvast_' + kaart + '_' + w + 'x' + h + '.png') });
    }
    await page.close();
  }
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
