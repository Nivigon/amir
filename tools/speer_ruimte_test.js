// Ruimte houden voor je speciale speren (speerRuimte): met de schakelaar in de inventory raap je geen andere speer op
// (los, rek, skelet) als je daarna geen plek meer hebt voor een speciale speer die ergens anders ligt.
// node tools/speer_ruimte_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1000);
  await page.evaluate(() => startSandbox());
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  // een opstelling: hand (h), rug (r), een gewone speer vlak bij Amir, de Pathfinder ver weg (pf)
  const zet = (h, r, pf, aan) => page.evaluate(([h, r, pf, aan]) => {
    RUG_MAX = 1; rugSperen.length = 0; if (r) rugSperen.push({ blauw: r });
    jav = null; jav2 = null; javLost = 0; spearX = null; spearH = null;
    spearFound = h !== null; spear = spearFound; speerBlauw = h === null ? false : h;
    losseSperen.length = 0;
    losseSperen.push({ x: world, h: terrainH(world), zij: 1, soort: 'eigen', blauw: false, wiebel: 0 });
    if (pf) losseSperen.push({ x: world - 3000, h: terrainH(world - 3000), zij: 1, soort: 'eigen', blauw: 'pathfinder', wiebel: 0 });
    speerRuimteZet(aan);
  }, [h, r, pf, aan]);
  const pak = () => page.evaluate(() => { losTrek(); return { n: losseSperen.length, hand: spearFound, rug: rugSperen.length }; });

  await zet(false, null, true, true);
  let u = await pak();
  ok('aan, gewone speer in de hand, rug leeg, Pathfinder elders: weigert', u.n === 2 && u.rug === 0, u);
  u = await pak();
  ok('nog een keer E: nog steeds geweigerd', u.n === 2 && u.rug === 0, u);
  await page.keyboard.down('Control'); await page.keyboard.press('e'); await page.keyboard.up('Control');
  u = await page.evaluate(() => ({ n: losseSperen.length, rug: rugSperen.length }));
  ok('Ctrl+E pakt hem toch, meteen', u.n === 1 && u.rug === 1, u);
  await zet(false, null, true, true); await page.waitForTimeout(500); u = await pak();
  ok('daarna weer gewoon de bescherming', u.n === 2 && u.rug === 0, u);
  // de toets instelbaar: 3 in plaats van Ctrl+E
  await zet(false, null, true, true); await page.evaluate(() => speerDwingToetsZet('3')); await page.waitForTimeout(500);
  await page.keyboard.down('Control'); await page.keyboard.press('e'); await page.keyboard.up('Control');
  u = await page.evaluate(() => ({ n: losseSperen.length, rug: rugSperen.length }));
  ok('met 3 ingesteld doet Ctrl+E het niet', u.n === 2 && u.rug === 0, u);
  await page.waitForTimeout(500); await page.keyboard.press('Digit3');
  u = await page.evaluate(() => ({ n: losseSperen.length, rug: rugSperen.length }));
  ok('3 pakt hem toch, meteen', u.n === 1 && u.rug === 1, u);
  await page.evaluate(() => speerDwingToetsZet('ctrl'));
  // de speer altijd in de hand: E berg hem niet op
  u = await page.evaluate(() => {
    losseSperen.length = 0; rugSperen.length = 0; spearFound = true; spear = true;
    speerAltijdZet(false); toggleSpear(); const uit = spear;
    speerAltijdZet(true); const terug = spear; toggleSpear(); const aan = spear; speerAltijdZet(false);
    return { uitZonder: uit, terugBijAan: terug, blijftMet: aan };
  });
  ok('altijd in de hand: E berg hem niet op, aanzetten pakt hem terug', u.uitZonder === false && u.terugBijAan === true && u.blijftMet === true, u);
  await zet(false, null, true, false);
  u = await pak();
  ok('uit: hij gaat op je rug', u.n === 1 && u.rug === 1, u);
  await zet(null, null, true, true);
  u = await pak();
  ok('aan, lege hand: mag, er blijft een plek over', u.n === 1 && u.hand, u);
  await zet(false, null, false, true);
  u = await pak();
  ok('aan, geen speciale speer elders: gewoon oprapen', u.n === 0 && u.rug === 1, u);
  // de Pathfinder zelf raap je altijd op
  u = await page.evaluate(() => {
    RUG_MAX = 1; rugSperen.length = 0; spearFound = true; speerBlauw = false; losseSperen.length = 0;
    losseSperen.push({ x: world, h: terrainH(world), zij: 1, soort: 'eigen', blauw: 'pathfinder', wiebel: 0 });
    speerRuimteZet(true); losTrek(); return { n: losseSperen.length, rug: rugSperen.map(r => r.blauw) };
  });
  ok('de Pathfinder zelf raap je altijd op', u.n === 0, u);
  // een geworpen Pathfinder in de lucht telt ook
  await page.waitForTimeout(500);
  u = await page.evaluate(() => {
    RUG_MAX = 1; rugSperen.length = 0; spearFound = true; speerBlauw = false; losseSperen.length = 0;
    losseSperen.push({ x: world, h: terrainH(world), zij: 1, soort: 'eigen', blauw: false, wiebel: 0 });
    jav = { x: world - 2000, h: 200, blauw: 'pathfinder', state: 'vlucht', dir: -1 };
    speerRuimteZet(true); const n = speerSpeciaalElders().length; losTrek(); const r = { elders: n, n: losseSperen.length }; jav = null; return r;
  });
  ok('een Pathfinder in de lucht telt mee', u.elders === 1 && u.n === 1, u);
  // Spear settings: de knop in de inventory opent het paneel, de keuzes werken, Escape sluit het en de inventory blijft open
  u = await page.evaluate(() => {
    speerRuimteZet(false); speerAltijdZet(false); speerDwingToetsZet('ctrl'); invUIOpen();
    const b = document.getElementById('invruimte'); const zie = !b.classList.contains('weg'); b.click();
    const open = document.getElementById('speeropt').classList.contains('on');
    const rijen = [...document.querySelectorAll('#sorijen .sorij')];
    const klik = (r, t) => [...rijen[r].querySelectorAll('button')].find(k => k.textContent === t).click();
    const dwingUit = rijen[1].classList.contains('uit');
    klik(0, 'On'); const r2 = [...document.querySelectorAll('#sorijen .sorij')];
    [...r2[1].querySelectorAll('button')].find(k => k.textContent === '3').click();
    [...document.querySelectorAll('#sorijen .sorij')][2].querySelectorAll('button')[1].click();
    return { zie, open, n: rijen.length, dwingUit, ruimte: speerRuimte, toets: speerDwingToets, altijd: speerAltijd,
      uitleg: /Ctrl\+W/.test(document.getElementById('sorijen').textContent) };
  });
  ok('Spear settings: knop, paneel en keuzes', u.zie && u.open && u.n === 3 && u.dwingUit && u.ruimte && u.toets === '3' && u.altijd && u.uitleg, u);
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'speeropt.png') }); }
  await page.keyboard.press('Escape');
  u = await page.evaluate(() => ({ dicht: !document.getElementById('speeropt').classList.contains('on'), inv: invUIAan,
    opslag: [localStorage.getItem('amir_speerRuimte'), localStorage.getItem('amir_speerDwingToets'), localStorage.getItem('amir_speerAltijd')] }));
  ok('Escape sluit het paneel, de inventory blijft open, alles bewaard', u.dicht && u.inv && u.opslag.join() === '1,3,1', u);
  // ook uit de pauze
  u = await page.evaluate(() => { invUIDicht(); document.getElementById('pzspeeropt').click(); const o = speerOptAan; speerOptDicht();
    speerRuimteZet(false); speerAltijdZet(false); speerDwingToetsZet('ctrl'); return o; });
  ok('Spear settings uit de pauze', u === true, u);
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'inventory.png') }); }
  for (const f of fouten) { console.log('FOUT ' + f); fout++; }
  console.log(fout ? fout + ' fout(en)' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
