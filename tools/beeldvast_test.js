// Het vaste beeld (BEELDVAST): op elk scherm is de wereld even groot, liggen de grenzen op dezelfde plek en is het beeld precies even breed; het
// beeld vult het hele scherm, op een heel breed of heel smal scherm na (2400x700 en 900x900: een donkere rand). Een map wordt een keer geladen (solo Co-op) en daarna op vijf schermen nagemeten. Ongeveer een halve minuut per map.
// Met --hyena ook: een hyena blijft na zijn uitval in beeld en in het level.
//   node tools/beeldvast_test.js [--hyena] [--kaart dye,toren,ishmul,raid,karavaan,heist,arena] [--shots map]      exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const kaarten = opt('--kaart', 'dye,toren,ishmul,raid').split(','), shots = opt('--shots', null); if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const SCHERMEN = [[1280, 720], [1024, 560], [1536, 702], [1920, 1080], [1280, 960], [2400, 700], [900, 900]];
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
    let eerst = null; await page.evaluate(() => { window.__s = world - 700; });
    for (const [w, h] of SCHERMEN){
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(1200);
      const m = await page.evaluate(() => { const r = cv.getBoundingClientRect(); return { l: Math.round(endWall()), r: Math.round(cliffAt().wall), breed: Math.round(W / viewZoom()), maat: +nowScale().toFixed(4),
        min: W === BEELDVAST.w, vol: Math.abs(r.width - innerWidth) < 2 && Math.abs(r.height - innerHeight) < 2, past: r.width <= innerWidth + 1 && r.height <= innerHeight + 1 && (r.width > innerWidth - 2 || r.height > innerHeight - 2), scherp: cv.width >= r.width - 2 }; });
      const { past, scherp, min, vol, ...rest } = m, v = w / h, hoort = v >= 1.33 && v <= 2.4; const sl = JSON.stringify(rest); eerst = eerst || sl;
      meld(sl === eerst && min && past && scherp && vol === hoort, kaart + ' op ' + w + 'x' + h + ': ' + JSON.stringify(m));
      if (shots) await page.screenshot({ path: path.join(shots, 'beeldvast_' + kaart + '_' + w + 'x' + h + '.png') });
    }
    if (shots){                                           // op het hoogste dak bij de start in een laag laptopvenster: sta je er heel op en zie je genoeg boven je
      await page.setViewportSize({ width: 1536, height: 702 });
      const d = await page.evaluate(async () => { let beste = [0, world]; for (let x = world - 2200; x < world + 900; x += 40){ const h = vloerBij(x, 5000); if (h > beste[0] && h < 5000) beste = [h, x]; } world = beste[1]; ph = beste[0]; await new Promise(o => setTimeout(o, 2500)); return [Math.round(ph), Math.round(world)]; });
      console.log('     dak ' + d.join(' bij ')); await page.screenshot({ path: path.join(shots, 'beeldvast_' + kaart + '_dak.png') });
      await page.evaluate(() => { world = window.__s; ph = vloerBij(world, 0); });
    }
    if (process.argv.includes('--hyena')){                // een hyena rent na zijn uitval door, maar blijft in beeld en in het level (HY_OMKEER)
      for (const [naam, f] of [['midden', 0.5], ['links bij de grens', 0], ['rechts bij de grens', 1]]){
        const u = await page.evaluate(async f => { const l = endWall() + 200, r = cliffAt().wall - 200, x = f === 0.5 ? window.__s : l + (r - l) * f; world = x; ph = vloerBij(x, 0); await new Promise(o => setTimeout(o, 1500));
          for (const q of MPC_LIJSTEN) q.l().length = 0;
          mpcNaMaak(mpcMaak({ k: 'hyena', hard: false }, x + (f === 0 ? 420 : -420), 1, 0), { k: 'hyena' }, null);
          const T = { storm: 0, om: 0, buiten: 0, dicht: 1e9, min: 1e9, max: -1e9 }; let vs = ''; const t0 = performance.now();
          while (performance.now() - t0 < 14000){ await new Promise(o => requestAnimationFrame(o)); invuln = 9; const h = hyenas.find(h => h.state !== 'dood' && h.state !== 'gone'); if (!h) continue;
            const half = W / 2 / viewZoom(), cam = randAan() ? Math.min(world + camVoorNu(), randCam()) : world + camVoorNu();
            if (Math.abs(h.x - cam) > half) T.buiten++;
            if (h.state === 'storm' && vs !== 'storm') T.storm++; if (vs === 'storm' && h.state !== 'storm'){ T.om++; T.dicht = Math.min(T.dicht, Math.round(Math.abs(h.x - world))); }
            vs = h.state; T.min = Math.min(T.min, Math.round(h.x)); T.max = Math.max(T.max, Math.round(h.x)); }
          return { ...T, x: Math.round(world), l: Math.round(endWall()), r: Math.round(cliffAt().wall) }; }, f);
        meld(u.storm > 0 && u.om > 0 && !u.buiten && u.min > u.l && u.max < u.r, kaart + ', hyena ' + naam + ': ' + JSON.stringify(u));
      }
    }
    await page.close();
  }
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
