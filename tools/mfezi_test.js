// De Mfezi (MFEZI, Test 119): twee stukjes spuug (laag en snel, hoog en traag), de eerste worp ketst af, de tweede doodt, de Shield Piercer
// en elke steek of zwaai doden in een keer.   node tools/mfezi_test.js [uitmap] [film]      film: alleen beelden (30 per s) voor een filmpje
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2], FILM = process.argv[3] === 'film';
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: FILM ? 1700 : 1280, height: 720 } });
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await p.route('**/script.google.com/**', r => r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_119 !== 'undefined' && document.readyState === 'complete');
  await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_119), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 60000 });
  await p.waitForFunction(() => snk.mfezi && snk.mfezi.idle.concat(snk.mfezi.move, snk.mfezi.atk, snk.mfezi.dood, [venomMfeziImg]).every(imgReady), null, { timeout: 30000 });
  meld(await p.evaluate(() => level.spawns.filter(s => s.kind === 'mfezi').length === 5 && !spAantal()), 'Test 119: vijf Mfezi, en je begint met gewone speren');
  meld(await p.evaluate(() => { const w = world; world = -6200; const a = spAantal(); world = -5000; const b = spAantal(); world = 0; const c = spAantal(); world = w; return [a, b, c].join(); }) === '1,1,0', 'de Shield Piercer krijg je halverwege, en na opnieuw beginnen nog niet');
  // de klok met de hand: elke tik is 1/60 s
  await p.evaluate(() => { cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k;
    window.tik = (n = 1) => { while (n--){ window.__k += 1000 / 60; loop(window.__k); } };
    for (const s of level.spawns) s.used = true;
    window.zet = (d, kind = 'mfezi') => { snakes.length = 0; venom.length = 0; splat.length = 0; losseSperen.length = 0; jav = null; jav2 = null; javLost = 0; world = -2600; ph = 0; dead = false; lives = 9; invuln = 0; facing = -1; spearX = null; spearFound = true; spear = true; speerBlauw = false; level.piercerNu = false; for (const r of rugSperen) r.blauw = false;
      const s = makeSnake(kind); s.x = world - d; s.side = -1; s.base = 0; s.state = 'wait'; s.cool = 99; s.zicht = null; snakes.push(s); window.S = s; tik(20); s.x = world - d; return s; }; });
  let n = 0; const foto = async naam => { if (UIT) await p.screenshot({ path: path.join(UIT, FILM ? String(n++).padStart(4, '0') + '.jpg' : naam + '.jpg'), type: 'jpeg', quality: 92 }); };
  const loop = async (k, naam) => { for (let i = 0; i < k; i++){ await p.evaluate(() => tik(2)); if (FILM) await foto(naam); } };
  const gooi = async () => { await p.keyboard.down('f'); await loop(12); await p.keyboard.up('f'); };   // kort: langer vasthouden mikt omhoog, en van dichtbij vliegt hij over hem heen
  if (FILM){
    await p.evaluate(() => { zet(700, 'zwart'); S.cool = 0.4; godMode = false; }); await loop(75);
    await p.evaluate(() => { zet(700); S.cool = 0.4; }); await loop(80);
    await p.evaluate(() => { zet(880); S.cool = 99; }); await loop(8); await gooi(); await loop(45);
    await p.evaluate(() => { jav = null; losseSperen.length = 0; spearX = null; spearFound = true; spear = true; speerBlauw = false; S.cool = 99; }); await loop(5); await gooi(); await loop(50);
    await p.evaluate(() => { zet(880); level.piercerNu = true; speerBlauw = 'piercer'; }); await loop(8); await gooi(); await loop(50);
    console.log(n, 'beelden'); await b.close(); srv.close(); return;
  }
  // ---- het spuug ----
  for (const d of [500, 650, 800]){
    const r = await p.evaluate(d => { zet(d); godMode = true; S.cool = 0.01; const uit = [];
      for (let i = 0; i < 260; i++){ tik(); for (const v of venom){ let q = uit.find(q => q.v === v); if (!q) uit.push(q = { v, top: 0, van: i }); q.top = Math.max(q.top, v.h); q.tot = i; } S.cool = 99; }
      return uit.map(q => ({ mfezi: q.v.mfezi, top: Math.round(q.top / CHAR_H * 100) / 100, s: Math.round((q.tot - q.van) / 6) / 10 })); }, d);
    meld(r.length === 2 && r.every(q => q.mfezi) && r[1].top > r[0].top * 1.3 && r[1].s > r[0].s + 0.2, 'van ' + d + ' px: twee stukjes, een laag en snel, een hoog en traag', r);
  }
  let r = await p.evaluate(() => { zet(700); godMode = false; S.cool = 0.01; for (let i = 0; i < 30; i++){ tik(); S.cool = 99; } const l = lives; for (let i = 0; i < 200; i++) tik(); return { van: l, tot: lives }; });
  meld(r.tot < r.van, 'stilstaan kost levens, zoals bij de Nightfang', r);
  await p.evaluate(() => { zet(700); godMode = true; S.cool = 0.01; }); await loop(17); await foto('spuug');
  // ---- de worp ----
  const worp = async (d, soort, naam) => { await p.evaluate(([d, soort]) => { zet(d); godMode = true; if (soort){ level.piercerNu = true; speerBlauw = soort; } }, [d, soort]); await gooi();
    for (let i = 0; i < 90 && !(await p.evaluate(() => S.schubKapot || S.state === 'dying')); i++) await p.evaluate(() => tik());
    const u = await p.evaluate(() => ({ leeft: S.state !== 'dying', kapot: !!S.schubKapot, schubben: splat.filter(q => q.schub != null).length, vx: jav && Math.round(jav.vx) })); await p.evaluate(() => tik(5)); await foto(naam); return u; };
  r = await worp(900, false, 'kets'); meld(r.leeft && r.kapot && r.schubben > 5 && r.vx > 0, 'de eerste worp ketst af, met schubben, en de speer stuit terug', r);
  await p.evaluate(() => tik(70)); await foto('kale_plek');
  r = await p.evaluate(() => { const l = losseSperen[0] || jav || {}; return { x: l.x, slang: S.x, amir: world }; });
  meld(r.x > r.slang - 100 && r.x < r.amir, 'de speer ligt bij hem op de grond, aan Amirs kant te pakken', r);
  await p.evaluate(() => { jav = null; spearX = null; spearFound = true; spear = true; speerBlauw = false; S.x = world - 900; tik(5); }); await gooi(); await p.evaluate(() => tik(80));
  meld(await p.evaluate(() => S.state === 'dying' || S.state === 'gone'), 'de tweede worp doodt hem'); await foto('dood');
  r = await worp(900, 'piercer', 'piercer'); meld(!r.leeft && !r.kapot, 'de Shield Piercer doodt in een worp', r);
  // ---- al het andere: een klap ----
  for (const [wat, d, doe] of [['steek', 170, 'f'], ['zwaai', 170, 'zwaai']]){
    await p.evaluate(d => { zet(d); godMode = true; }, d);
    if (doe === 'f'){ await p.keyboard.down('f'); await p.evaluate(() => tik(3)); await p.keyboard.up('f'); } else await p.evaluate(() => { swLading = 3; startSweep(); });
    await p.evaluate(() => tik(45)); meld(await p.evaluate(() => S.state === 'dying'), 'een ' + wat + ' doodt hem in een keer');
  }
  // ---- een treffer van een gast in Co-op ----
  r = await p.evaluate(() => { const t = g => { zet(500); mfeziGast = g; const u = [enemyTakeHit(S), S.schubKapot]; S.inv = 0; u.push(enemyTakeHit(S)); mfeziGast = null; return u.map(Number).join(); }; return [t('worp'), t('piercer'), t('')]; });
  meld(r.join('|') === '0,1,1|1,NaN,1|1,NaN,1', 'de worp van een gast: eerst afketsen, dan dood; zijn Shield Piercer en zijn steek in een keer', r);
  console.log(mis ? mis + ' FOUT' : 'alles OK'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
