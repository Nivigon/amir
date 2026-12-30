// Proefrit voor Dagger Breaker (DOLKB): in Survival (alleen en samen, elke speler) ligt hij bij Duka, niet in een episode; de geworpen speer breekt een dolk, een
// bout, gif en de kleine dolk van N'dondo en vliegt door, niet zijn zwaard; een elite-garde krijgt daarna 2 schade en staat open, zonder
// gebroken dolk 1; zonder de aankoop breekt er niets. Er gaat niets naar buiten: elk verzoek naar een andere host wordt geweigerd.
// node tools/dolkbreker_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const eigen = 'http://127.0.0.1:' + srv.address().port, browser = await chromium.launch({ args: ['--mute-audio'] });
  const c = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }), page = await c.newPage(), fouten = new Set(); let fout = 0;
  await c.route(u => !u.href.startsWith(eigen), r => r.abort());
  page.on('pageerror', e => fouten.add('fout: ' + e.message + (e.stack || '').split('\n')[1]));
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  const tot = (f, a, ms = 20000) => page.waitForFunction(f, a, { timeout: ms, polling: 16 }).then(() => true, () => false);
  await page.addInitScript(foto => {                 // voor de afdrukken: het spel stil op het moment van breken, en beeld voor beeld verder
    const raf = requestAnimationFrame.bind(window); let rij = [], t = 0; window.__foto = foto;
    window.requestAnimationFrame = f => window.__stil ? rij.push(f) : raf(n => { if (window.__stil) rij.push(f); else { t = n; f(n); } });
    window.__stap = n => { while (n--){ const r = rij; rij = []; t += 1000 / 60; for (const f of r) f(t); } };
    window.__los = () => { window.__stil = false; const r = rij; rij = []; for (const f of r) raf(f); };
  }, !!shots);
  await page.goto(eigen + '/index.html'); await page.waitForFunction(() => typeof mpcMaak !== 'undefined' && typeof DOLKB !== 'undefined'); await page.waitForTimeout(1200);
  await page.evaluate(() => { localStorage.setItem(TLOG.rolKey, 'designer'); mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; }); mpWapenZet('speer'); });
  await page.waitForTimeout(300); await page.evaluate(() => mpStart());
  ok('solo Survival start', await tot(() => pvp && pvp.coop && running && !laadWacht, null, 150000)); await page.waitForTimeout(800);
  const q = "MPC_WINKEL.find(w => w.k === 'dolkbreker')";
  const zicht = await page.evaluate(q => { const w = eval(q), n = () => mpcWinkelVoorMij(w), uit = { ds: n() };
    const R = pvp.regels || pvp.inst; pvp.solo = false; uit.samen = n(); pvp.solo = true; R.modus = 'ep'; uit.ep = n(); R.modus = 'coop';
    localStorage.setItem(TLOG.rolKey, 'tester'); uit.tester = n(); pvp.coop.koop.dolkbreker = true; uit.testerAan = dolkbAan(); pvp.coop.koop.dolkbreker = false; localStorage.setItem(TLOG.rolKey, 'designer'); uit.kit = kitWaren('speer').includes(w); return uit; }, q);
  ok('iedereen, alleen en samen, alleen in Survival', zicht.ds && zicht.samen && !zicht.ep && zicht.tester && zicht.testerAan && !zicht.kit, zicht);
  // een worp vanaf een vaste plek; wat er vliegt hangt op 2 Amir voor hem, op de hoogte van de speer
  const worp = (ding, elite, koop) => page.waitForTimeout(700).then(() => page.evaluate(([ding, elite, koop]) => {   // eerst de vorige worp uit
    const C = pvp.coop, A = islotA(); C.fase = 'wacht'; C.klok = 9999; godMode = true; for (const l of MPC_LIJSTEN) l.l().length = 0; banDolken.length = krbPijlen.length = venom.length = nanVlieg.length = 0;
    mpcSperenTerug(); C.koop.dolkbreker = koop; world = -300; facing = -1; hitstop = 0; window.__b = null;
    if (elite){ const b = [].concat(mpcMaak({ k: 'bandiet', hard: true }, playerX() - 5 * A, 1, 0))[0]; b.rust = 99; window.__b = b; }
    thr = null; atkFrame = -1; jav = null; spear = spearFound = true; thrPress(); window.__ding = ding; window.__uit = null;
  }, [ding, elite, koop])).then(async () => {
    if (await page.evaluate(() => !thr)){ await tot(() => canThrow(), null, 8000); await page.evaluate(() => thrPress()); }   // hij was nog bezig
    await page.waitForTimeout(450); await page.evaluate(() => thrRelease());
    const vloog = await tot(() => {                  // meteen bij het loskomen, anders is hij op een trage machine al bij de vijand
      if (!jav || jav.state !== 'vlucht') return false;
      const A = islotA(), x = jav.x - 1.2 * A, h = jav.h, D = window.__ding; window.__hp = window.__b && window.__b.hp;
      if (D === 'dolk') banDolken.push({ x, h, vx: 300, vh: 0, t: 0, face: 1, stuck: false, lig: 0 });
      if (D === 'bout') krbPijlen.push({ x, h, px: x, ph: h, vx: 300, vh: 0, t: 0, st: 'vlieg' });
      if (D === 'gif') venom.push({ x, h, vx: 200, vh: 0, age: 0, trail: [], knock: false });
      if (D === 'klein' || D === 'groot') nanVlieg.push({ soort: D, x, y: 0.7, dir: 1, van: x, vy: 0, rot: 0, t: 0, vast: false, base: h - 0.7 * CHAR_H, schade: 1, id: 0 });
      window.__j = jav; return true; }, null, 5000);
    const brak = await tot(() => window.__j.brak > 0 && (window.__stil = !!window.__foto || undefined, true), null, 900), door = await page.evaluate(() => window.__j.state === 'vlucht');
    return { vloog, brak, door };
  });
  await page.evaluate(() => { godMode = true; mpcMaak({ k: 'bandiet', hard: true }, playerX() - 900, 1, 0); }); await tot(() => imgReady(banDolkRecht), null, 60000); await page.waitForTimeout(1500);   // eerst zijn beelden
  for (const d of ['dolk', 'bout', 'gif', 'klein']){
    const r = await worp(d, false, true); if (shots) for (const n of [2, 5, 7, 10]){ await page.evaluate(n => window.__stap(n), n); await schiet('breekt_' + d + '_' + n); } await page.evaluate(() => { window.__los(); });
    ok('de speer breekt: ' + d + ', en vliegt door', r.vloog && r.brak && r.door, r); await page.waitForTimeout(500);
  }
  let r = await worp('groot', false, true); ok("het zwaard van N'dondo breekt niet", r.vloog && !r.brak, r);
  r = await worp('dolk', false, false); ok('zonder de aankoop breekt er niets', r.vloog && !r.brak, r);
  const na = async () => { await page.evaluate(() => window.__los()); await tot(() => window.__b.hp < window.__hp, null, 3000); return page.evaluate(() => ({ voor: window.__hp, na: window.__b.hp, open: (window.__b.fcOpenTot || 0) - bavKlok })); };
  r = await worp('dolk', true, true); let e = await na(); await schiet('elite'); ok('door een dolk op een elite: 2 schade en open', r.vloog && r.brak && e.voor - e.na === 2 && e.open > 0, { ...r, ...e });
  r = await worp('niets', true, true); e = await na(); ok('een gewone worp op een elite: 1 schade, niet open', e.voor - e.na === 1 && !(e.open > 0), e);
  const log = await page.evaluate(() => { const e = (tlog.potje || { effect: {} }).effect; return Object.fromEntries(Object.entries(e).filter(([k]) => k.startsWith('dolkb'))); });
  ok('de log telt worpen, wat er brak, raak daarna en de elite', log.dolkbWorp === 7 && log.dolkbreker === 5 && log['dolkbreker.dolk'] === 2 && log['dolkbreker.bout'] === 1 && log['dolkbreker.gif'] === 1 && log['dolkbreker.ndo'] === 1 && log.dolkbRaak === 1 && log.dolkbElite === 1, log);
  // de winkel: hij ligt er, en hij kost 25
  const koop = await page.evaluate(q => { const C = pvp.coop, w = eval(q); C.koop.dolkbreker = false; C.goud = 25; mpcWinkelIn(); return [mpcWinkelNiet(w), wkkLijst('supplies').map(x => x.q.k)]; }, q);
  ok('hij ligt bij Supplies en is te koop', koop[0] === null && koop[1].includes('dolkbreker'), koop);
  await page.waitForTimeout(2500); await page.evaluate(() => { if (typeof winkelUIOpen === 'function' && !winkelUIAan) winkelUIOpen(); wkk.cat = wkkCats().findIndex(c => c.k === 'supplies'); wkk.i = wkkLijst('supplies').findIndex(x => x.q.k === 'dolkbreker'); }); await page.waitForTimeout(1200); await schiet('winkel');
  ok('geen fouten of 404', !fouten.size, [...fouten].slice(0, 6));
  await browser.close(); srv.close(); console.log(fout ? fout + ' mis' : 'alles goed'); process.exit(fout ? 1 : 0);
});
