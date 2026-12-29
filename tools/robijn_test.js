// De robijnfakkel in Mwenge 16 (ROB): laden met vuur, wisselen met 1, 2, 3, vuurpunten die niet opraken, en het zand dat er bij de zware klap afvliegt.
// node tools/robijn_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null, ALLEEN = process.argv[3] === 'beeld';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), fouten = new Set(); let mis = 0;
  const meld = (ok, wat, bij) => { console.log((ok ? 'ok   ' : 'MIS  ') + wat + (bij === undefined ? '' : '  ' + JSON.stringify(bij))); if (!ok) mis++; };
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), weg = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message)); page.on('response', r => { if (r.status() >= 400) weg.add(r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 90000 }); await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined', null, { timeout: 90000 }); await page.waitForTimeout(1000);
  await page.evaluate(() => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[VUUR_LEVELS.indexOf(VUUR_16)].click(); document.getElementById('btnplayVuur').click(); });
  await page.waitForTimeout(400); await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht && vuurAan(), null, { timeout: 90000 });
  await page.evaluate(() => {
    window.FT = { A: islotA(), raf: () => new Promise(requestAnimationFrame), d: (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })) };
    FT.tot = async (f, m = 6) => { const t = vsKlok; while (!f() && vsKlok - t < m) await FT.raf(); return !!f(); };
    FT.tik = async () => { FT.d('keydown', 'f'); await FT.raf(); FT.d('keyup', 'f'); };
    FT.klaar = async n => { FT.d('keyup', 'f'); await FT.tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); level.spawns = []; robN = n || 0; lives = 5; world = 0; facing = -1; duckT = 0; invuln = 99; invulnStil = 99; await FT.raf(); await FT.raf(); };
    FT.zet = (d, hp = 9) => { sbSpawn('bandiet', -1, playerX() - d * FT.A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - d * FT.A; o.hp = o.maxHp = hp; o.rust = 99; return o; };
  });
  if (!ALLEEN){
  const u = await page.evaluate(async () => {
    const { klaar, zet, tot, tik, d, raf } = FT, uit = {};
    await klaar(); uit.fakkel = [vaFakkelNu(), !!va.item.robijn_0, vaBinnen()];
    vsPuntBlast({ groot: false }); await tot(() => !vsBlast); uit.mis = robN;
    let o = zet(1); vsPuntBlast({ groot: false }); await tot(() => !vsBlast); uit.klein = [robN, o.gloei > 0, vsPuntenNu()];
    await klaar(); [0.8, 1.4, 2].forEach(x => zet(x)); vsPuntBlast({ groot: true }); await tot(() => !vsBlast); uit.groot = robN;
    await klaar(); vsBackjump(); uit.sprong = robN; await tot(() => onGround && !jump);
    await klaar(7); zet(1); vsPuntBlast({ groot: true }); await tot(() => !vsBlast); uit.vol = robN;
    o = zet(0.8); await tik(); await tot(() => vsKlap && vsKlap.geraakt.size); uit.naTik = robN; await tik(); await tot(() => robN === 0 || !vsKlap); uit.naKlap = robN;
    uit.punten = []; for (let i = 0; i < 5; i++){ await klaar(); vsPuntBlast({ groot: true }); await tot(() => !vsBlast); uit.punten.push(vsPuntenNu()); }
    uit.wissel = []; for (const k of ['1', '2', '3']){ d('keydown', k); d('keyup', k); await raf(); uit.wissel.push(robVuur); }
    return uit;
  });
  meld(u.fakkel.join() === 'r,true,true', 'hij draagt de robijnfakkel', u.fakkel);
  meld(u.mis === 0 && u.klein[0] === 2 && u.groot === 4 && u.sprong === 1, 'laden: mis 0, klein 2, groot 4, backjump 1', [u.mis, u.klein[0], u.groot, u.sprong]);
  meld(u.klein[1], 'wie geraakt is gloeit na'); meld(u.vol === 8 && u.naTik === 8 && u.naKlap === 0, 'vol bij 8; pas de zware klap smijt het zand eraf', [u.vol, u.naTik, u.naKlap]);
  meld(u.punten.every(n => n === 2), 'vuurpunten raken niet op', u.punten); meld(u.wissel.join() === '1,2,3', '1, 2 en 3 wisselen het vuur');
  }
  if (shots) for (const v of [1, 2, 3]) for (const n of [0, 8]){
    await page.evaluate(async ([v, n]) => { await FT.klaar(n); robVuur = v; vaVuur.aan = true; vaVuur.t = 9; vaVuur.rust = 0; FT.zet(2.2); await FT.tot(() => false, 0.5); if (n){ vsPuntBlast({ groot: true }); await FT.tot(() => false, 0.32); } }, [v, n]);
    await page.screenshot({ path: path.join(shots, 'vuur' + v + '_' + n + '.png') });
  }
  if (shots){ await page.evaluate(async () => { await FT.klaar(4); robVuur = 3; const o = FT.zet(1.2, 99); await FT.tot(() => false, 0.9); vsPuntBlast({ groot: false }); await FT.tot(() => !vsBlast); await FT.tot(() => false, 0.25); }); await page.screenshot({ path: path.join(shots, 'gloed.png') });
    await page.evaluate(async () => { await FT.klaar(8); robVuur = 3; FT.zet(0.8, 99); await FT.tik(); await FT.tot(() => vsKlap && vsKlap.geraakt.size); await FT.tik(); await FT.tot(() => robN === 0); await FT.tot(() => false, 0.15); }); await page.screenshot({ path: path.join(shots, 'smijt.png') });
    await page.evaluate(async () => { await FT.klaar(8); vsBackjump(); await FT.tot(() => false, 0.6); }); await page.screenshot({ path: path.join(shots, 'sprong.png') }); }
  for (const f of fouten) console.log(f); if (fouten.size) mis++;
  const eigen = [...weg].filter(x => /vuur\/(items|vlammen)/.test(x)); if (eigen.length){ console.log('ontbreekt', eigen); mis++; }
  console.log(mis ? mis + ' mis' : 'alles goed', '(' + weg.size + ' bestanden niet gevonden)'); await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
