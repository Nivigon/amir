// Proefrit voor het ontwapenen (ONTW) en de aggro van Reinier (REI.aggro): de draaizwaai slaat de stokken uit je hand,
// ook op je blok (dan geen Dazed en geen leven), ze landen, zonder stokken geen slag of blok, E raapt ze op; met de speer
// vliegt de speer weg en ligt hij los; de kap op een blok geeft geen Dazed meer; en de keuze van zijn doel uit de aggro.
// node tools/ontwapen_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REI_1 !== 'undefined');
  await page.waitForTimeout(1500);

  // een Reinier naast Amir, die net zijn draaizwaai doet: Amir staat tussen zijn lijf en het blad
  const zetKlaar = async stokken => {
    await page.evaluate(st => {
      duoKeuzeDoor = true;
      const lv = JSON.parse(JSON.stringify(REI_1)); lv.spawns = []; lv.tips = []; lv.wapenKeuze = false; lv.speerInHand = true;
      if (st){ lv.stokken = true; lv.geenSpeer = true; }
      setLevel(0, [lv]); beginPlay('medium');
    }, stokken);
    await page.waitForFunction(st => running && !laadWacht && (!st || stokAan()), stokken, { timeout: 120000 });
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      const s = makeReinier(playerX() - 400, 1); s.base = 0; s.face = 1; s.st = 'klaar'; s.t = 9; reinieren.push(s);
    });
    await page.waitForFunction(() => REI_DATA && imgReady(ontwStokImg('')) || REI_DATA, null, { timeout: 30000 });
    await page.waitForTimeout(600);
  };
  const zwaai = () => page.evaluate(() => {
    const s = reinieren[0], g = reiScale(), D = REI_DATA;
    const blad = s.x - s.face * D.draaiBlade * g, bij = s.x - s.face * (D.draaiHX[24] * g);
    world = (blad + bij) / 2; invuln = 0; dazed = null;
    const l0 = lives; reiZwaaiRaak(s, false);
    return { l0, l1: lives, dazed: !!dazed, kwijt: stokKwijt, vlucht: ontwVlucht.length, spear, spearFound };
  });

  // 1. de stokken, zonder blok: geraakt, versuft en ontwapend
  await zetKlaar(true);
  await schiet('0_klaar');
  let r = await zwaai();
  ok('stokken, geraakt: een leven, Dazed en de stokken vliegen weg', r.l1 < r.l0 && r.dazed && r.kwijt && r.vlucht === 2, r);
  await page.waitForTimeout(150); await schiet('1_vlucht');
  await page.waitForFunction(() => !ontwVlucht.length, null, { timeout: 20000 });   // op het spel wachten, niet op de klok: een trage computer
  r = await page.evaluate(() => ({ los: losseStokken.length, vlucht: ontwVlucht.length, xs: losseStokken.map(k => Math.round(k.x - playerX())), beeld: stokBeeld(false, false, 0) }));
  ok('de stokken liggen op de grond, Amir zonder stokbeeld', r.los === 2 && r.vlucht === 0 && r.beeld === null, r);
  await page.waitForTimeout(2000);
  ok('DISARMED blijft staan zolang ze er liggen', await page.evaluate(() => { dazed = null; return ontwNu(); }));
  await schiet('2_liggen');
  r = await page.evaluate(() => { dazed = null; atkFrame = -1; hurt = 0; startAttack(); keys['c'] = true; stokBlokStap(0.3); keys['c'] = false; return { atk: atkStok, blok: stokBlok.f, op: stokBlokOp() }; });
  ok('zonder stokken geen slag en geen blok', !r.atk && r.blok < 0 && !r.op, r);
  r = await page.evaluate(() => { world = losseStokken[0].x; ph = losseStokken[0].h; toggleSpear(); return { kwijt: stokKwijt, woord: ontwNu(), los: losseStokken.length, beeld: !!stokBeeld(false, false, 0) }; });
  ok('E bij de stokken: weer in je hand', !r.kwijt && !r.woord && r.los === 0 && r.beeld, r);

  // 2. de stokken, met blok: geen leven, geen Dazed, wel ontwapend
  r = await page.evaluate(() => {
    const s = reinieren[0]; facing = -1; keys['c'] = true; stokBlok.koel = 0; stokBlok.f = -1;
    for (let i = 0; i < 40; i++) stokBlokStap(1 / 60);
    keys['c'] = false; return { op: stokBlokOp(), f: stokBlok.f };
  });
  r = Object.assign(r, await page.evaluate(() => {
    const s = reinieren[0], g = reiScale(), D = REI_DATA;
    world = s.x - s.face * D.draaiBlade * g * 0.75; facing = s.x < world ? -1 : 1; keys['c'] = true;
    stokBlok.f = -1; stokBlok.koel = 0;   // het blok hierboven is net losgelaten: zonder dit staat de afkoeling (STOK.blokKoel) en komt het blok niet op
    for (let i = 0; i < 40; i++) stokBlokStap(1 / 60);
    invuln = 0; dazed = null; const l0 = lives, v0 = stokBlok.vang; reiZwaaiRaak(s, false); keys['c'] = false;
    return { l0, l1: lives, dazed: !!dazed, kwijt: stokKwijt, gevangen: stokBlok.vang > v0 };
  }));
  ok('stokken, geblokt: geen leven, geen Dazed, wel ontwapend', r.gevangen && r.l1 === r.l0 && !r.dazed && r.kwijt, r);
  await page.waitForTimeout(1500); await schiet('3_geblokt');
  // de kap op een blok: geen Dazed
  r = await page.evaluate(() => {
    ontwReset(); const s = reinieren[0], g = reiScale(), D = REI_DATA; lives = 3; dead = false; hurt = 0;   // intussen kan hij Amir geraakt hebben
    world = s.x - s.face * D.uitBlade * g * 0.95; facing = s.x < world ? -1 : 1; keys['c'] = true; stokBlok.f = -1; stokBlok.koel = 0;
    for (let i = 0; i < 40; i++) stokBlokStap(1 / 60);
    invuln = 0; dazed = null; const l0 = lives, v0 = stokBlok.vang; reiKapRaak(s); keys['c'] = false;
    return { l0, l1: lives, dazed: !!dazed, gevangen: stokBlok.vang > v0, kwijt: stokKwijt };
  });
  ok('de kap op een blok: geen leven, geen Dazed, niet ontwapend', r.gevangen && r.l1 === r.l0 && !r.dazed && !r.kwijt, r);

  // 3. de speer
  await zetKlaar(false);
  r = await page.evaluate(() => ({ spear, spearFound }));
  ok('met de speer in de hand', r.spear && r.spearFound, r);
  await page.evaluate(() => { rugSperen.length = 0; });   // geen reserve: anders trekt hij die na ONTW.rugNa en is hij niet meer ontwapend
  r = await zwaai();
  ok('speer, geraakt: de speer vliegt weg', !r.spear && !r.spearFound && r.vlucht === 1, r);
  await page.waitForTimeout(120); await schiet('4_speer_vlucht');
  await page.waitForTimeout(1500);
  r = await page.evaluate(() => ({ los: losseSperen.length, vlucht: ontwVlucht.length, dx: losseSperen.map(s => Math.round(s.x - playerX())) }));
  ok('de speer ligt los op de grond', r.los === 1 && r.vlucht === 0, r);
  await schiet('5_speer_ligt');
  r = await page.evaluate(() => { const voor = ontwNu(); const l = losseSperen[0]; world = l.x; ph = l.h; toggleSpear(); return { voor, na: ontwNu(), spearFound }; });
  ok('DISARMED tot je de speer weer pakt', r.voor && !r.na && r.spearFound, r);

  // 4. de aggro: de keuze in mpcDoel (zonder netwerk nagebootst met reiAggroDoel)
  r = await page.evaluate(() => {
    const o = { agg: { 0: 0, 1: 0 }, aggT: 0, mpDoel: 0, st: 'klaar' };
    const c = [{ p: 0, d: 100 }, { p: 1, d: 300 }];
    const uit = {};
    uit.gelijk = reiAggroDoel(o, c, 0);                       // gelijk: null (de dichtstbijzijnde)
    o.agg[1] = 2; uit.teVroeg = reiAggroDoel(o, c, 0);        // meer, maar nog geen min s op zijn doel
    o.aggT = 3; uit.wissel = reiAggroDoel(o, c, 0);           // nu wel
    o.mpDoel = 1; o.agg[0] = 1.5; uit.blijf = reiAggroDoel(o, c, 0);   // scheelt minder dan de marge: de dichtstbijzijnde
    o.agg[0] = 0; o.agg[1] = 5; uit.houd = reiAggroDoel(o, c, 0);      // zijn doel heeft veel meer: hij blijft
    return uit;
  });
  ok('aggro: gelijk dichtstbij, wissel pas na min s, en houdt vast', r.gelijk === null && r.teVroeg === 0 && r.wissel === 1 && r.blijf === null && r.houd === 1, r);

  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  console.log(fout ? fout + ' FOUT' : 'alles OK');
  await browser.close(); srv.close();
});
