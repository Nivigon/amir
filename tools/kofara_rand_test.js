// Vijanden laten niemand met rust in Kofara (Co-op Survival, de map dye): op de dierenkooien rechts (opKooi) en bij een gast die door een
// groter venster voorbij de rand van de host staat (MPC_RAND). De gast is nagebootst, het spel is een host alleen. Ruim een minuut.
//   node tools/kofara_rand_test.js [map voor de afdrukken] [--kaart toren]        exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), map = (process.argv[2] || '').startsWith('--') ? '' : process.argv[2]; if (map) fs.mkdirSync(map, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1536, height: 702 } });
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1500);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(500);
  await page.evaluate(k => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); mpStart(); }, process.argv.includes('--kaart') ? process.argv[process.argv.indexOf('--kaart') + 1] : 'dye');
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 300000 });
  await page.waitForTimeout(500); const rand0 = await page.evaluate(() => [endWall(), cliffAt().wall]);   // de rand van deze map, om mee te vergelijken
  await page.evaluate(() => { window.T = { vast: null, gast: null, host: 0, bijGast: 0 };
    hurtPlayer = function(){ if (mpcWissel) T.bijGast++; else T.host++; }; pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9;
    setInterval(() => { lives = 3; if (T.vast){ [world, ph] = T.vast; pvh = 0; onGround = true; jump = null; } if (T.gast) pvp.anders[1] = { nu: { x: T.gast[0], h: 0, l: 3, d: 0 } }; }, 16); });
  // [naam, op welke kooi staat de host (-1: op straat), waar staat de gast (of geen)]. De gast links: de rand van een venster van 960 hoog
  for (const [naam, kooi, gast] of [['de lage kooi', 0, null], ['de hoge kooi', 1, null], ['de lage kooi, met een teamgenoot op straat', 0, -1300],
                                    ['een gast links voorbij de rand', -1, -3570], ['een gast rechts voorbij de rand', -1, 700]]){
    await page.evaluate(([n, gx]) => { for (const q of MPC_LIJSTEN) q.l().length = 0; let x = -1300, h = 0;
      if (n >= 0){ const m = dkMaat(dkLijst[n], nowScale()); x = (m.loopL + m.loopR) / 2; h = m.top; }
      T.vast = [x, h]; world = x; ph = h; T.host = T.bijGast = 0; T.gast = gx != null ? [gx] : null; pvp.spelers = gx != null ? [0, 1] : [0];
      if (gx != null) pvp.anders[1] = { nu: { x: gx, h: 0, l: 3, d: 0 } }; else delete pvp.anders[1];
      const m = n >= 0 ? x : gx, k0 = m > -1000 ? -1 : 1;
      ['bandiet', 'schildman', 'zweepman', 'bandiet', 'hyena', 'scorp'].forEach((k, i) => mpcNaMaak(mpcMaak({ k, hard: false }, m + k0 * (330 + i * 50), 1, 0), { k }, null)); }, [kooi, gast]);
    await page.waitForTimeout(8000);
    const r = await page.evaluate(gast => ({ host: T.host, gast: T.bijGast, eind: Math.round(endWall()), dicht: Math.min(...MPC_LIJSTEN.filter(q => !q.los).flatMap(q => q.l()).filter(mpcLeeft).map(o => Math.round(Math.abs(o.x - (gast != null ? gast : world))))) }), kooi < 0 ? gast : null);
    meld((kooi >= 0 ? r.host : r.gast) >= 1 && r.dicht < 130, naam + ': wordt geraakt ' + JSON.stringify(r));
    if (map) await page.screenshot({ path: path.join(map, naam.replace(/\W+/g, '_') + '.png') });
  }
  meld(await page.evaluate(v => Math.abs(endWall() - v[0]) < 2 && Math.abs(cliffAt().wall - v[1]) < 2, rand0), 'de rand voor de host zelf blijft waar hij was');
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
