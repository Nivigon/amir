// De lage zwaai op de Stoneglow (fosforKets): hij doodt alleen de dichtstbijzijnde en ketst zichtbaar af op de andere (vonken,
// geen duw), een keer per zwaai, ook met de stokken (zonder vonken). En de worp: alleen dalend.   node tools/fosfor_zwaai_test.js [uitmap]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await p.route('**/script.google.com/**', r => r.abort());
  await p.addInitScript(() => { localStorage['amir.tester'] = 'proef'; localStorage['amir.rol'] = 'tester'; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof wijkBegin === 'function' && document.readyState === 'complete');
  await p.evaluate(() => { wijkS = wijkNieuw(4); wijkBegin(4, true); });
  await p.waitForFunction(() => { const k = document.getElementById('laadstart'); return laadWacht && k.classList.contains('klaar') && !k.disabled; }, null, { timeout: 120000 });
  await p.evaluate(() => document.getElementById('laadstart').click()); await p.waitForFunction(() => running && !laadWacht, null, { timeout: 60000 });

  const zet = (ds, stok) => p.evaluate(([ds, stok]) => { for (const l of [bandieten, scorps, snakes, hyenas, zweepmannen, schildmannen, kruisbogen, kooimannen, fosforSlangen]) l.length = 0;
    world = -3000; ph = 0; dead = false; godMode = true; spear = true; facing = -1; banVonken.length = 0;
    if (!window.oud){ window.oud = fosforKets; fosforKets = function(s){ T.kets.push(fosforSlangen.indexOf(s)); const r = oud.apply(this, arguments); T.vonk = Math.max(T.vonk, banVonken.length); return r; }; const u = updateFosfor; updateFosfor = function(s, dt, a, b){ if (VAST && fosforLeeft(s) && s.state !== 'steen') fosforVersteen(s, 60); if (VAST && s.state === 'steen') s.t = 60; return u(s, dt, a, b); }; }
    window.T = { kets: [], vonk: 0 }; window.VAST = true; fosforGroep(world - 200, -1, 0); fosforSlangen.forEach((s, i) => { s.x = world - ds[i]; s.base = 0; s.side = ds[i] > 0 ? -1 : 1; s.vx = 0; fosforVersteen(s, 60); }); window.X = fosforSlangen.map(s => s.x); window.L = fosforSlangen.slice();
    if (stok){ STOK_AAN = true; stokLaad(); } }, [ds, stok]);
  const zwaai = async foto => { await p.waitForTimeout(250); await p.evaluate(() => { swLading = 3; startSweep(); });
    if (foto && UIT){ await p.waitForFunction(() => T.kets.length, null, { timeout: 2000, polling: 'raf' }).catch(() => {}); await p.screenshot({ path: path.join(UIT, 'fosfor_zwaai.png') }); }
    await p.waitForTimeout(1100); return p.evaluate(() => ({ dood: L.map(s => !fosforLeeft(s)), weg: L.map((s, i) => Math.round(X[i] - s.x)), kets: T.kets.slice().sort(), vonk: T.vonk })); };
  await zet([600, 700, 800]); await p.waitForFunction(() => L.every(s => imgReady(fosforFrame(s))), null, { timeout: 20000 }); await p.waitForTimeout(500);   // eerst zijn beelden: zonder beeld is hij niet te raken
  await zet([130, 180, 230]); let r = await zwaai(true);
  meld(r.dood.join() === 'true,false,false', 'alleen de dichtstbijzijnde gaat dood', r);
  meld(r.kets.join() === '1,2' && r.vonk > 0, 'op de andere twee ketst hij een keer af, met vonken');
  meld(r.weg.every(w => !w), 'en ze blijven staan waar ze stonden: het gevecht verandert niet');
  await zet([130, -170, 900]); r = await zwaai();
  meld(r.dood.join() === 'true,false,false' && r.kets.join() === '1' && !r.weg[1], 'ook achter hem, en buiten bereik gebeurt er niets', r);
  await zet([130, 180, 900], true); await p.waitForTimeout(1500); r = await zwaai();
  meld(await p.evaluate(() => stokAan()) && r.dood.join() === 'true,false,false' && r.kets.join() === '1' && r.vonk === 0, 'met de stokken ook, zonder vonken', r);
  // de worp: vanuit stand vliegt hij dichtbij over ze heen; van ver valt hij op een van hen en vallen de andere twee meteen aan
  for (const [d, raak] of [[600, false], [1100, true]]){
    await zet([900, 1e4, 1e4]); await p.evaluate(d => { VAST = false; STOK_AAN = false; const g = L[0].groep; g.fase = 'zie'; g.t = -9; L.forEach((s, i) => { s.x = playerX() - d - 60 * i; fosforSet(s, 'zie'); s.side = -1; }); jav = null; javLost = 0; losseSperen.length = 0; spear = true; spearX = null; }, d);
    await p.waitForTimeout(500); await p.keyboard.down('f'); await p.waitForTimeout(700); await p.keyboard.up('f'); await p.waitForTimeout(1000);
    const u = await p.evaluate(() => ({ dood: L.filter(s => !fosforLeeft(s)).length, fase: L[0].groep.fase }));
    meld(raak ? u.dood === 1 && u.fase === 'aanval' : u.dood === 0, 'worp van ' + d + ' px: ' + (raak ? 'hij valt op een van hen, de andere vallen aan' : 'hij vliegt over ze heen'), u);
  }
  // van steen ketst hij af, en een vlakke worp ook
  meld(await p.evaluate(() => fosforDaalt({ vx: -800, vh: -200 }) && !fosforDaalt({ vx: -800, vh: -80 })), 'alleen een duidelijk dalende speer telt');
  // een echt gevecht: hij zwaait zodra de eerste aanvalt; de andere horen hem dan te bijten
  let beet = 0; const N = 4;
  for (let i = 0; i < N; i++){
    await p.evaluate(() => { window.VAST = false; STOK_AAN = false; fosforSlangen.length = 0; godMode = false; lives = 3; invuln = 0; hurt = 0; knock = 0; dead = false; world = -3000; ph = 0; facing = -1; T.kets = [];
      if (!window.oudB){ window.oudB = fosforBijt; fosforBijt = function(s){ T.beet++; return oudB(s); }; } T.beet = 0; T.zw = false;
      const g = fosforGroep(world - 450, -1, 0); g.fase = 'zie'; g.t = 9; g.staar = 0; for (const s of g.leden){ s.base = 0; s.side = -1; fosforSet(s, 'zie'); } });
    await p.waitForFunction(() => fosforSlangen.some(s => fosforLeeft(s) && s.state !== 'zie' && Math.abs(s.x - playerX()) < 260), null, { timeout: 8000, polling: 'raf' }).catch(() => {});
    await p.evaluate(() => { swLading = 3; startSweep(); }); await p.waitForTimeout(3000);
    const u = await p.evaluate(() => ({ beet: T.beet, dood: 3 - fosforSlangen.filter(fosforLeeft).length, kets: T.kets.length })); console.log('  zwaai in de aanval', JSON.stringify(u)); if (u.beet) beet++;
  }
  meld(beet >= N - 1, 'zwaaien in hun aanval kost je nog steeds een beet (' + beet + ' van ' + N + ')');
  console.log(mis ? mis + ' FOUT' : 'alles OK'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
