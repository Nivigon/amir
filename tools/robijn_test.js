// De robijnfakkel in Mwenge 17 (ROB, Heating the Iron): heet worden, vastpakken en smijten, projectielen, Branded, een elite, en de stoomspuw.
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
  await page.evaluate(() => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[VUUR_LEVELS.indexOf(VUUR_17)].click(); document.getElementById('btnplayVuur').click(); });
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
    const { klaar, zet, tot, tik, d, raf, A } = FT, uit = {}, op = o => o.x - playerX();
    Object.assign(ROB.zet, robStandaard);
    const greep = async (o, af = 0.8) => { await tik(); await tot(() => vsKlap && vsKlap.geraakt.size); o.x = playerX() - af * A; await tik(); return tot(() => robGreep, 2); };
    await klaar(); uit.fakkel = [vaFakkelNu(), !!va.item.robijn_0, vaBinnen()];
    vsPuntBlast({ groot: false }); await tot(() => !vsBlast); uit.mis = Math.floor(robN);
    zet(1); vsPuntBlast({ groot: false }); await tot(() => !vsBlast); uit.klein = [Math.floor(robN), vsPuntenNu() < 2];
    await klaar(); [0.8, 1.4, 2].forEach(x => zet(x)); vsPuntBlast({ groot: true }); await tot(() => !vsBlast); uit.groot = Math.floor(robN);
    await klaar(); vaKalmT = 0; vsBackjump(); uit.sprong = Math.floor(robN); await tot(() => onGround && !jump);
    await klaar(); vaKalmT = 9; vsBackjump(); uit.sprongRust = Math.floor(robN); await tot(() => onGround && !jump);
    // koud ijzer pakt niemand vast
    await klaar(3); uit.koud = await greep(zet(0.8, 20));
    // buiten gevecht: hooguit tot de helft
    await klaar(3.99); for (let i = 0; i < 90; i++){ for (const q of MPC_LIJSTEN) q.l().length = 0; vaKalmT = 9; await raf(); } uit.half = robN;
    // vastpakken, smijten, projectielen, wie eromheen staat
    await klaar(8); let o = zet(0.8, 5), ander = zet(1.5, 5); uit.greep = await greep(o); uit.wie = robGreep && [robGreep.o === o, robGreep.smijt, o.finVast, robN]; ander.x = playerX() - 1.3 * A; const x1 = op(ander);
    await tot(() => robGreep && robGreep.t > robGreep.druk); venom.push({ x: playerX() - 0.8 * A, h: ph + 0.5 * CHAR_H, vx: 0, vh: 0, t: 0 }); banDolken.push({ x: playerX() + 0.7 * A, h: ph + 0.5 * CHAR_H, vx: 0, vh: 0, t: 0 });
    await tot(() => !robGreep || robGreep.los); uit.weg = [venom.length, banDolken.length]; uit.na = [op(o) > 0.4 * A, o.hp, o.merk, !!o.finVast, mobTraagK(o), facing, robStoomT > 0]; uit.duw = (x1 - op(ander)) / A;
    await tot(() => !robGreep); const hp = o.hp; await tot(() => false, 2); uit.brandt = [hp, o.hp, o.base];
    // met 2 levens of minder is hij dood
    await klaar(8); o = zet(0.8, 2.7); await greep(o); await tot(() => !robGreep); uit.dood = [mpcLeeft(o), robMerk.length];
    // de stoomspuw: gratis, iedereen, en warmt niets op
    await klaar(); vsLading = 0; robStoomT = 5; const R = [1, 2, 3, 4.3].map(x => zet(x, 9)); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.vol, 3); d('keyup', 'f'); await tot(() => vsBlast, 1); await tot(() => !vsBlast, 3); uit.stoom = [R.map(q => 9 - q.hp), Math.floor(robN), robStoomT, vsPuntenNu() < 0.5];
    // een schild en een kooiman: niet gesmeten, wel Branded
    uit.vast = []; for (const k of ['schildman', 'kooiman']){ await klaar(8); sbSpawn(k, -1, playerX() - 0.8 * A); o = islotVijanden().at(-1)[1]; o.hp = o.maxHp = 20; const g = await greep(o); const sm = robGreep && robGreep.smijt; await tot(() => !robGreep); uit.vast.push([k, g, sm, robMerk.length]); }
    // de elite
    await klaar(8); await tot(() => briData && briImgs, 5); const b = makeBrinta(playerX() - 0.9 * A, -1); b.base = ph; b.wacht = 99; b.zakT = 99; reinieren.push(b); await raf(); const h0 = b.hp; uit.elite = [await greep(b, 0.9), robGreep && robGreep.smijt, h0 - b.hp]; const bx = b.x; await tot(() => !robGreep); uit.eliteNa = [b.merkX, !!b.merk, mobTraagK(b), Math.abs(b.x - bx) / A < 1.5];
    b.inv = 0; b.anim = 'stil'; let h1 = b.hp; const open = briOpen(b) ? 2 : 1; hitReinier(b, 'steek'); uit.keer = (h1 - b.hp) / open; await tot(() => robMerk.length === 0, 7); b.inv = 0; b.anim = 'stil'; h1 = b.hp; const o2 = briOpen(b) ? 2 : 1; hitReinier(b, 'steek'); uit.keerNa = (h1 - b.hp) / o2;
    await klaar(8); o = zet(0.8, 5); await greep(o); vsReset(); uit.reset = [!!robGreep, !!o.finVast];
    uit.wissel = []; for (const k of ['1', '2', '3', '4']){ d('keydown', k); d('keyup', k); await raf(); uit.wissel.push(robBasis()); }
    return uit;
  });
  console.log(JSON.stringify(u));
  meld(u.fakkel.join() === 'r,true,true', 'hij draagt de robijnfakkel');
  meld(u.mis === 0 && u.klein[0] === 2 && u.klein[1] && u.groot === 4 && u.sprong === 1 && u.sprongRust === 0, 'heet worden: mis 0, klein 2, groot 4, backjump 1 en alleen in gevecht; vuur kost punten');
  meld(!u.koud && u.half <= 4.0001 && u.half > 3.99, 'koud ijzer pakt niemand vast, en buiten gevecht wordt het hooguit half heet');
  meld(u.greep && u.wie.join() === 'true,true,true,0', 'heet ijzer: de zware klap pakt hem vast en het ijzer is koud');
  meld(u.weg.join() === '0,0', 'de draai haalt projectielen aan beide kanten weg'); meld(u.duw > 0.1, 'wie eromheen staat gaat achteruit', u.duw);
  meld(u.na[0] && u.na[2] === 1 && !u.na[3] && u.na[4] <= 0.5 && u.na[5] === 1 && u.na[6], 'hij ligt aan de andere kant, is Branded en half zo snel, en Amir kijkt naar hem');
  meld(u.brandt[1] < u.brandt[0], 'Branded brandt langzaam door', u.brandt); meld(!u.dood[0] && u.dood[1] === 0, 'met weinig levens is hij meteen dood');
  meld(u.stoom[0].every(n => n >= 3) && u.stoom[1] === 0 && u.stoom[2] === 0 && u.stoom[3], 'de stoomspuw raakt iedereen, kost niets en warmt niets op');
  meld(u.vast.every(q => q[1] && q[2] === false && q[3] === 1), 'een schild en een kooiman: niet gesmeten, wel Branded');
  meld(u.elite[0] && u.elite[1] === false && u.elite[2] >= 1 && u.eliteNa[0] === 1.5 && !u.eliteNa[1] && u.eliteNa[2] === 1, 'een elite: niet gesmeten, 1 schade, niet trager');
  meld(Math.abs(u.keer - 1.5) < 0.01 && Math.abs(u.keerNa - 1) < 0.01, 'elke treffer op een elite telt 1,5 keer, tot het merk weg is', [u.keer, u.keerNa]);
  meld(!u.reset[0] && !u.reset[1], 'opnieuw beginnen laat niemand vasthangen'); meld(u.wissel.join() === 'rood,paars,blauw,turkoois', '1 tot 4 wisselen de kleur');
  }
  if (shots) for (const v of [1, 2, 3, 4]) for (const n of [0, 8]){
    await page.evaluate(async ([v, n]) => { await FT.klaar(n); robVuur = v; vaVuur.aan = true; vaVuur.t = 9; vaVuur.rust = 0; FT.zet(2.2); await FT.tot(() => false, 0.5); if (n){ vsPuntBlast({ groot: true }); await FT.tot(() => false, 0.32); } }, [v, n]);
    await page.screenshot({ path: path.join(shots, 'vuur' + v + '_' + n + '.png') });
  }
  for (const f of fouten) console.log(f); if (fouten.size) mis++;
  const eigen = [...weg].filter(x => /vuur\/(items|vlammen)/.test(x)); if (eigen.length){ console.log('ontbreekt', eigen); mis++; }
  console.log(mis ? mis + ' mis' : 'alles goed', '(' + weg.size + ' bestanden niet gevonden)'); await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
