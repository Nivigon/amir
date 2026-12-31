// De les van Z (SPEER_LES) en de melding bij een gekochte revive (BALK_WIJS), alleen (Co-op solo, het spel staat stil).
//   node tools/speerles_test.js [map voor de afdrukken]      exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null; if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i !== undefined ? '  ' + JSON.stringify(i) : '')); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1000);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; }); mpStart(); });
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 200000 });
  await page.evaluate(() => { godMode = true; pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; window.speerLesProef = true; }); await page.waitForTimeout(1500);
  const st = () => page.evaluate(() => ({ les: !!speerLesNu, paused, n: speerLesN, hand: speerNaam(speerBlauw), rug: rugSperen.map(r => speerNaam(r.blauw)) }));
  let u = await st(); meld(!u.les && !u.paused, 'twee dezelfde speren: geen les', u);
  await page.evaluate(() => { pvp.coop.koop.pathfinder = 1; pfLaad(); pfStap(0); speerSorteer(); });
  await page.waitForFunction(() => speerLesNu, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(400); u = await st(); meld(u.les && u.paused, 'een Pathfinder erbij: de les komt en het spel staat stil', u);
  if (shots) await page.screenshot({ path: path.join(shots, 'speerles_1.png') });
  await page.keyboard.press('Escape'); await page.keyboard.press('f'); u = await st(); meld(u.les && u.paused && !(await page.evaluate(() => pauseEl.classList.contains('on'))), 'een andere toets doet niets', u);
  const hand0 = u.hand;
  await page.keyboard.press('z'); await page.waitForTimeout(350); u = await st(); meld(u.n === 1 && u.hand !== hand0 && u.paused, 'Z wisselt, 1 van 3', u);
  if (shots) await page.screenshot({ path: path.join(shots, 'speerles_2.png') });
  await page.keyboard.press('z'); await page.waitForTimeout(200); await page.keyboard.press('z'); await page.waitForTimeout(200);
  if (shots) await page.screenshot({ path: path.join(shots, 'speerles_3.png') });
  await page.waitForTimeout(1500); u = await st(); meld(!u.les && !u.paused && u.n === 3, 'na drie keer gaat het spel verder', u);
  await page.waitForTimeout(1000); u = await st(); meld(!u.les, 'en hij komt niet terug', u);
  // de revive: volle tas, goud eraf, en na de winkel wijst het vak op de actiebalk zich aan
  u = await page.evaluate(() => { const C = pvp.coop; C.goud = 200; hppotionCarry = invMax(); C.inWinkel = true;
    const q = MPC_WINKEL.find(w => w.k === 'bennu'), g0 = C.goud; mpcWinkelKoop(q); const t = document.getElementById('wkuitleg').textContent; C.inWinkel = false; return { vol: invVol(), af: g0 - C.goud, bn: bnCarry, t }; });
  meld(u.vol && u.af > 0 && u.bn === 1 && /action bar/.test(u.t), 'revive met een volle tas: op de actiebalk, en dat staat er', u);
  await page.waitForTimeout(400);
  u = await page.evaluate(() => ({ t: balkWijsEl && balkWijsEl.textContent, aan: balkWijsEl && balkWijsEl.classList.contains('toon'), gloei: !!document.querySelector('.abvak.wijs') })); meld(u.aan && u.gloei, 'het vak wijst zich aan', u);
  if (shots) await page.screenshot({ path: path.join(shots, 'revive.png') });
  u = await page.evaluate(() => { const C = pvp.coop, g0 = C.goud; C.inWinkel = true; const q = MPC_WINKEL.find(w => w.k === 'gif'); mpcWinkelKoop(q); C.inWinkel = false; return { af: g0 - C.goud, gif: gifCarry }; });
  meld(u.af === 0 && u.gif === 0, 'iets dat wel in de tas moet: geen goud eraf als hij vol is', u);
  await page.waitForTimeout(3300); meld(await page.evaluate(() => !document.querySelector('.abvak.wijs')), 'en het gloeien stopt');
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
