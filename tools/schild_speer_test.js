// Je speer in de borst van een dode schildbandiet blijft een speer van jou (speerEldersTel, exeSpeerNeer, exeAmirLos). Echte worpen in
// Kofara (solo Survival): de speer op je rug wordt geen tweede Ardhi's Reach, Pathfinder of Shield Piercer, en gooi je ook je tweede
// speer voordat het lijk valt, dan zijn ze er daarna allebei nog. Ook met de executie (E), die in Co-op uit staat.
//   node tools/schild_speer_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2];
if (map) fs.mkdirSync(map, { recursive: true });
const TYPE = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); })
.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } });
  let fout = 0; const ok = (w, n, x) => { if (!w) fout++; console.log((w ? 'OK    ' : 'FOUT  ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
  const tot = (f, ms = 9000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  p.on('pageerror', e => ok(false, 'pagina: ' + e.message));
  await p.route(u => !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u.href), r => r.abort());   // niets naar het testlog
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(800);
  await p.evaluate(() => { pvp.inst.kaart = 'dye'; Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 200 }); mpStart(); });
  ok(await tot(() => pvp && pvp.coop && running && !laadWacht && exeData, 150000), 'Kofara geladen'); await p.waitForTimeout(1500);
  // koop een speer van deze soort, met een gewone op je rug, en zet een schildbandiet zonder schild neer
  const klaar = (koop, soort) => p.evaluate(([koop, soort]) => {
    const K = mpKoop(), C = pvp.coop; K.ardhireach = K.pathfinder = K.piercer = 0; K[koop] = 1; godMode = true; C.fase = 'wacht'; C.klok = 9999;
    for (const l of MPC_LIJSTEN) l.l().length = 0;
    losseSperen.length = rugSperen.length = 0; jav = jav2 = thr = exeVries = null; javLost = rugTrekT = hitstop = 0; spearX = spearH = null; atkFrame = -1;
    spear = spearFound = true; speerBlauw = soort; rugSperen.push({ blauw: false }); setSpearLabel(); world = -300; ph = 0; facing = -1;
    const m = makeSchildman(playerX() - 3.5 * islotA(), 1, 'makkelijk'); m.base = 0; m.schild = 0; m.metSchild = false; m.hp = 1; schildmannen.push(m);
  }, [koop, soort]);
  const gooi = async () => { await tot(() => canThrow()); await p.evaluate(() => thrPress()); await p.waitForTimeout(450); await p.evaluate(() => thrRelease()); };
  const inLijf = () => tot(() => { const e = schildmannen[0] && schildmannen[0].exe; return e && e.wijze === 'worp' && !e.speerWeg && spearFound; });
  // alle speren van jou, buiten het lijf
  const stand = () => p.evaluate(() => { const n = b => b || 'gewoon';
    return { hand: spearFound ? n(speerBlauw) : '', rug: rugSperen.map(r => n(r.blauw)), jav: jav ? n(jav.blauw) : '', los: losseSperen.map(l => n(l.blauw)) }; });
  const alle = s => [s.hand, ...s.rug, s.jav, ...s.los].filter(Boolean).sort().join();
  for (const [koop, soort] of [['ardhireach', 'ardhi'], ['pathfinder', 'pathfinder'], ['piercer', 'piercer']]){
    await klaar(koop, soort); await gooi();
    const raak = await inLijf(); await p.waitForTimeout(600);
    let s = await stand(); ok(raak && alle(s) === 'gewoon', soort + ': in het lijf, je tweede speer blijft gewoon', s);
    if (map) await p.screenshot({ path: path.join(map, soort + '.png') });
    await tot(() => losseSperen.length); await p.waitForTimeout(200);
    s = await stand(); ok(s.hand === 'gewoon' && s.los.join() === soort, soort + ': daarna ligt hij op de grond', s);
  }
  // ook de tweede speer, voordat het lijk valt
  await klaar('ardhireach', 'ardhi'); await gooi(); await inLijf(); await gooi();
  let nog = await p.evaluate(() => !schildmannen[0].exe.speerWeg); await tot(() => schildmannen[0].exe.speerWeg); await p.waitForTimeout(2500);
  let s = await stand(); ok(nog && alle(s) === 'ardhi,gewoon', 'allebei gegooid: allebei nog te vinden', s);
  if (map) await p.screenshot({ path: path.join(map, 'allebei.png') });
  for (let i = 0; i < 2; i++){                          // en allebei met E op te rapen
    await p.evaluate(() => { world = jav ? jav.x : losseSperen.length ? losseSperen[0].x : world; ph = 0; }); await p.waitForTimeout(150);
    await p.keyboard.press('e'); await p.waitForTimeout(400); }
  s = await stand(); ok(s.hand && s.rug.length === 1 && !s.jav && !s.los.length && alle(s) === 'ardhi,gewoon', 'allebei weer opgeraapt', s);
  // de executie (buiten Co-op): Amir trekt de speer eruit, zijn tweede ligt ergens op de grond of steekt in een wand
  for (const st of ['grond', 'muur']){
    await klaar('ardhireach', 'ardhi'); await gooi(); await inLijf();
    await p.evaluate(st => { const m = schildmannen[0]; spear = spearFound = false; rugTrekT = 0;
      jav = { x: world - 500, h: 0, vx: 0, vh: 0, dir: -1, state: st, sa: Math.PI, t: 0, wob: 0, sag: 0, los: 0, blauw: false, dak: null }; spearX = jav.x; spearH = 0;
      exeAmirLos(m); }, st);
    s = await stand(); ok(s.hand === 'ardhi' && alle(s) === 'ardhi,gewoon', 'executie, tweede speer in ' + st, s);
  }
  console.log(fout ? fout + ' fout' : 'alles goed');
  await b.close(); srv.close(); process.exit(fout ? 1 : 0);
});
