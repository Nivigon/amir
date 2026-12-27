// De designerknop Give spear back (DSV) en het lichtje boven een losse speer in The Raid (SPEER_BAKEN).
//   node tools/speer_terug_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2];
if (map) fs.mkdirSync(map, { recursive: true });
const TYPE = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } });
  let fout = 0; const ok = (w, n, x) => { if (!w) fout++; console.log((w ? 'OK    ' : 'FOUT  ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
  p.on('pageerror', e => ok(false, 'pagina: ' + e.message));
  await p.addInitScript(() => localStorage.setItem('amir.rol', 'designer'));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 200, kivVaak: 0 }); mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { pzOnst = true; mpKoop().ardhireach = 1; ardhiLaad(); }); await p.waitForTimeout(300);
  // het lichtje: op de rots, op de kooi en in het gras
  for (const [n, x, h, kijk] of [['rots', -3908, 383, -4150], ['kooi', -2508, 172, -2250], ['gras', -2628, 0, -2950]]){
    const v = await p.evaluate(([x, h, kijk]) => { world = kijk; ph = 0; jav = jav2 = null; javLost = 0; spearX = spearH = null; spear = spearFound = true; speerBlauw = false; losseSperen.length = 0; rugSperen.length = 0;
      losseSperen.push({ x, h, zij: -1, soort: 'eigen', blauw: 'ardhi', wiebel: 0 }); }, [x, h, kijk]);
    await p.waitForTimeout(500);
    ok(await p.evaluate(() => losseSperen[0] && losseSperen[0].bakenVan != null), 'het lichtje boven de speer: ' + n);
    if (map) await p.screenshot({ path: path.join(map, n + '.png') });
  }
  // je hand is leeg: de speer die je net gooide ligt er als jav, en moet het lichtje ook krijgen, tot je erbij staat
  for (const [n, x, h, kijk, wil] of [['leeg_rots', -3908, 373, -4150, true], ['leeg_gras', -2628, -10, -2950, true], ['leeg_bij', -2628, -10, -2640, false]]){
    await p.evaluate(([x, h, kijk]) => { world = kijk; ph = 0; losseSperen.length = 0; rugSperen.length = 0; spear = spearFound = false; jav2 = null; javLost = 0;
      jav = { x, h, dir: 1, state: 'grond', sa: 0.5, t: 0, wob: 0, sag: 0, los: 0, blauw: 'ardhi' }; spearX = x; spearH = h; }, [x, h, kijk]);
    await p.waitForTimeout(500);
    const v = await p.evaluate(() => !!jav && jav.bakenVan != null);
    ok(v === wil, (wil ? 'lege hand, het lichtje: ' : 'lege hand, erbij: de E, geen lichtje: ') + n, v);
    if (map) await p.screenshot({ path: path.join(map, n + '.png') });
  }
  // de knop: los op de grond, in de lucht, en onderweg terug (kwijt)
  for (const wat of ['los', 'lucht', 'kwijt']){
    await p.evaluate(wat => { losseSperen.length = 0; rugSperen.length = 0; jav = jav2 = null; javLost = 0; spear = spearFound = false; speerBlauw = false; spearX = spearH = null; lives = 2; world = -3000; ph = 0;
      if (wat === 'los') losseSperen.push({ x: -3908, h: 383, zij: -1, soort: 'eigen', blauw: 'ardhi', wiebel: 0 });
      else { jav = { x: world + 200, h: 3000, vx: 300, vh: 0, dir: 1, state: 'vlucht', sa: 0, t: 0, wob: 0, sag: 0, blauw: 'ardhi' }; if (wat === 'kwijt') javLose(null); } }, wat);
    await p.evaluate(() => { pauseGame(); document.getElementById('pzdsbtn').click(); });
    if (map && wat === 'los') await p.screenshot({ path: path.join(map, 'knop.png') });
    await p.click('#pzdsspeer'); await p.waitForTimeout(3600);
    const s = await p.evaluate(() => ({ spear, hand: speerBlauw, rug: rugSperen.map(r => r.blauw), los: losseSperen.length, jav: !!jav, ardhi: ardhiTel(), lives, x: Math.round(world), stil: paused }));
    ok(s.spear && s.ardhi === 1 && [s.hand, ...s.rug].includes('ardhi') && !s.los && !s.jav && s.lives === 2 && s.x === -3000 && !s.stil, 'Give spear back, de speer is ' + wat, s);
    await p.evaluate(() => document.getElementById('pzds').classList.remove('on'));
  }
  console.log(fout ? fout + ' fout' : 'alles goed');
  await b.close(); srv.close(); process.exit(fout ? 1 : 0);
});
